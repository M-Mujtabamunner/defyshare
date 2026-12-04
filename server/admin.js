// Admin data for /admin. Guarded by ADMIN_PASSCODE (Vercel env, never in the client bundle).
// Reads with the Supabase service role key, so it sees every room, file, text and account.
import { createHash, timingSafeEqual } from 'node:crypto';
import { b2Config, presign } from './b2.js';
import { PRODUCT_PLAN, sbAdmin, sbUrl, select } from './paddle.js';

const sha = (s) => createHash('sha256').update(String(s)).digest();

export function passcodeOk(given, env = process.env) {
  const want = env.ADMIN_PASSCODE;
  if (!want || !given) return false;
  return timingSafeEqual(sha(given), sha(want));
}

/** Room ids are the public IP with "." and ":" replaced by "-". */
export const roomToIp = (room) => {
  const parts = String(room).split('-');
  if (parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p))) return parts.join('.');
  if (parts.length > 4 && parts.every((p) => /^[0-9a-f]{0,4}$/i.test(p))) return parts.join(':');
  return null;
};

// Approximate location for an IP (city level at best), cached per server instance.
const geoCache = new Map();
async function locate(ips) {
  const todo = [...new Set(ips)].filter((ip) => ip && !geoCache.has(ip)).slice(0, 300);
  for (let i = 0; i < todo.length; i += 100) {
    try {
      const res = await fetch('http://ip-api.com/batch?fields=status,query,country,countryCode,regionName,city,isp,timezone', {
        method: 'POST',
        body: JSON.stringify(todo.slice(i, i + 100)),
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) break;
      for (const r of await res.json()) {
        geoCache.set(r.query, r.status === 'success'
          ? { city: r.city, region: r.regionName, country: r.country, countryCode: r.countryCode, isp: r.isp, timezone: r.timezone }
          : null);
      }
    } catch {
      break; // location is a nice-to-have; never fail the panel over it
    }
  }
  return (ip) => geoCache.get(ip) ?? null;
}

async function authUsers(env) {
  const users = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${sbUrl(env)}/auth/v1/admin/users?page=${page}&per_page=1000`, { headers: sbAdmin(env) });
    if (!res.ok) break;
    const batch = (await res.json()).users ?? [];
    users.push(...batch);
    if (batch.length < 1000) break;
  }
  return users;
}

const safe = (p) => p.catch((e) => ({ error: String(e?.message || e) }));

export async function handleAdmin(passcode, env = process.env) {
  if (!env.ADMIN_PASSCODE) return { status: 503, json: { error: 'ADMIN_PASSCODE is not set on the server' } };
  if (!passcodeOk(passcode, env)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { status: 401, json: { error: 'Wrong passcode' } };
  }

  const [files, texts, history, users, customers, subs] = await Promise.all([
    safe(select(env, 'shared_files', 'select=*&order=created_at.desc&limit=2000')),
    safe(select(env, 'shared_texts', 'select=*&order=created_at.desc&limit=2000')),
    safe(select(env, 'file_history', 'select=*&order=uploaded_at.desc&limit=5000')),
    safe(authUsers(env)),
    safe(select(env, 'customers', 'select=*')),
    safe(select(env, 'subscriptions', 'select=*&order=updated_at.desc')),
  ]);
  const list = (x) => (Array.isArray(x) ? x : []);
  const errors = Object.fromEntries(
    Object.entries({ files, texts, history, users, customers, subs }).filter(([, v]) => v && !Array.isArray(v)).map(([k, v]) => [k, v.error]),
  );

  // Live files get a short download link.
  const cfg = env.B2_KEY_ID && env.B2_APPLICATION_KEY ? b2Config(env) : null;
  const liveFiles = list(files).map((f) => ({
    ...f,
    url: cfg && f.file_path
      ? presign(cfg, 'GET', f.file_path, 3600, {
          'response-content-disposition': `attachment; filename="${String(f.name).replace(/["\r\n\\]/g, '_')}"`,
        })
      : null,
  }));

  // People: one row per network (room), with everything seen from it.
  const rooms = new Map();
  const room = (key) => {
    if (!rooms.has(key)) rooms.set(key, { room: key, ip: roomToIp(key), names: new Set(), emails: new Set(), files: 0, texts: 0, bytes: 0, first: null, last: null });
    return rooms.get(key);
  };
  const seen = (r, at) => {
    if (!at) return;
    if (!r.first || at < r.first) r.first = at;
    if (!r.last || at > r.last) r.last = at;
  };
  for (const h of list(history)) {
    const r = room(h.room_key);
    if (h.uploader_name) r.names.add(h.uploader_name);
    if (h.uploader_email) r.emails.add(h.uploader_email);
    r.files++;
    r.bytes += Number(h.size) || 0;
    seen(r, h.uploaded_at);
  }
  for (const f of liveFiles) {
    const r = room(f.room_key);
    if (f.uploader_name) r.names.add(f.uploader_name);
    if (f.uploader_email) r.emails.add(f.uploader_email);
    seen(r, f.created_at);
  }
  for (const t of list(texts)) {
    // "meta:<room>" rows are a room's saved groups (JSON with ownerName), not messages.
    const isMeta = String(t.room_key).startsWith('meta:');
    const r = room(isMeta ? String(t.room_key).slice(5) : t.room_key);
    if (isMeta) {
      try {
        const m = JSON.parse(t.content);
        if (m?.ownerName) r.names.add(m.ownerName);
      } catch {
        /* not JSON */
      }
    } else {
      if (t.sender_name) r.names.add(t.sender_name);
      r.texts++;
    }
    seen(r, t.created_at);
  }
  const where = await locate([...rooms.values()].map((r) => r.ip));
  const people = [...rooms.values()]
    .map((r) => ({ ...r, names: [...r.names], emails: [...r.emails], location: r.ip ? where(r.ip) : null }))
    .sort((a, b) => String(b.last).localeCompare(String(a.last)));

  // Accounts with their plan.
  const subsList = list(subs);
  const custList = list(customers);
  const accounts = list(users).map((u) => {
    const email = (u.email || '').toLowerCase();
    const custIds = custList.filter((c) => c.user_id === u.id || c.email === email).map((c) => c.customer_id);
    const mine = subsList.filter((s) => s.user_id === u.id || custIds.includes(s.customer_id));
    const live = mine.find((s) => ['active', 'trialing', 'past_due'].includes(s.status));
    return {
      id: u.id,
      email: u.email,
      name: u.user_metadata?.full_name || u.user_metadata?.name || null,
      avatar: u.user_metadata?.avatar_url || null,
      provider: u.app_metadata?.provider || null,
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at,
      plan: live ? PRODUCT_PLAN[live.product_id] || 'paid' : 'free',
      subscription: live?.status || mine[0]?.status || null,
    };
  });

  const totalBytes = list(history).reduce((n, h) => n + (Number(h.size) || 0), 0);
  return {
    status: 200,
    json: {
      generated_at: new Date().toISOString(),
      stats: {
        networks: people.length,
        accounts: accounts.length,
        paying: accounts.filter((a) => a.plan !== 'free').length,
        files_all_time: list(history).length,
        bytes_all_time: totalBytes,
        live_files: liveFiles.length,
        live_texts: list(texts).filter((t) => !String(t.room_key).startsWith("meta:")).length,
        countries: new Set(people.map((p) => p.location?.country).filter(Boolean)).size,
      },
      people,
      files: liveFiles,
      history: list(history),
      texts: list(texts).filter((t) => !String(t.room_key).startsWith("meta:")),
      accounts,
      subscriptions: subsList,
      customers: custList,
      errors,
    },
  };
}
