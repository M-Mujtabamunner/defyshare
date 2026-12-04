// Server-only Paddle billing: webhook verification + routing, mirroring customers and
// subscriptions into Supabase, the access rule, and customer portal sessions.
// Env (Vercel → Settings → Environment Variables; .env.local for dev):
//   PADDLE_API_KEY            live API key (pdl_live_apikey_...)
//   PADDLE_ENVIRONMENT        production | sandbox
//   PADDLE_WEBHOOK_SECRET     notification destination signing secret (NOT the API key)
//   SUPABASE_SERVICE_ROLE_KEY Supabase secret key, so the server can write billing tables
import { Environment, EventName, Paddle } from '@paddle/paddle-node-sdk';

const DEFAULT_SUPABASE_URL = 'https://oqnuodlxrbgkhhzxrgnu.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_77X9nyTHiMofs2lHUI4Fig_k0w8KbF8';

/** Paddle product → plan. Created in the live catalog on 2026-12-02. */
export const PRODUCT_PLAN = {
  pro_01m8sj5cw3execbrr7xw3j1exp: 'plus', // DefyShare Plus, pri_01m8sj5d4ewwvtyyacybh79ztp ($2.99/mo)
  pro_01m8sj5e8b2rvygje2rzj40hss: 'pro', // DefyShare Pro,  pri_01m8sj5enq30sbtdgxfz7zv55f ($4.99/mo)
};
const RANK = { free: 0, plus: 1, pro: 2 };

let client = null;
const paddle = (env) =>
  (client ??= new Paddle(env.PADDLE_API_KEY, {
    environment: env.PADDLE_ENVIRONMENT === 'sandbox' ? Environment.sandbox : Environment.production,
  }));

// --- Supabase (service role: these tables are closed to browsers) ---
export const sbUrl = (env) => env.SUPABASE_URL || env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
export const sbAdmin = (env) => {
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
};

async function rpc(env, fn, args) {
  const res = await fetch(`${sbUrl(env)}/rest/v1/rpc/${fn}`, { method: 'POST', headers: sbAdmin(env), body: JSON.stringify(args) });
  if (!res.ok) throw new Error(`${fn} ${res.status}: ${await res.text()}`);
}

export async function select(env, table, query) {
  const res = await fetch(`${sbUrl(env)}/rest/v1/${table}?${query}`, { headers: sbAdmin(env) });
  if (!res.ok) throw new Error(`${table} ${res.status}: ${await res.text()}`);
  return res.json();
}

/** The signed-in Supabase user behind an access token (verified by Supabase, never trusted from the client). */
export async function userFromToken(env, token) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 4096) return null;
  const key = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_SUPABASE_KEY;
  const res = await fetch(`${sbUrl(env)}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  const u = await res.json().catch(() => null);
  return u?.id ? { id: u.id, email: u.email ? String(u.email).toLowerCase() : null } : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const userIdFrom = (customData) => (UUID.test(String(customData?.user_id ?? '')) ? customData.user_id : null);

// --- Access rule ---
/**
 * Does this subscription currently give paid access?
 * active / trialing: yes. past_due: yes while Paddle retries the payment (it moves to
 * canceled or paused if retries fail). paused / canceled: no. A scheduled change to
 * cancel or pause does NOT remove access; only the status changing does.
 */
export const grantsAccess = (sub) => ['active', 'trialing', 'past_due'].includes(sub?.status);

// --- Mirroring ---
async function saveCustomer(env, c, occurredAt, userId = null) {
  await rpc(env, 'paddle_upsert_customer', {
    p_customer_id: c.id,
    p_email: c.email,
    p_user_id: userId,
    p_occurred_at: occurredAt,
  });
}

/** Subscriptions reference customers; if the customer event hasn't arrived yet, fetch it. */
async function ensureCustomer(env, customerId, userId) {
  const rows = await select(env, 'customers', `select=customer_id&customer_id=eq.${encodeURIComponent(customerId)}`);
  if (rows.length > 0 && !userId) return;
  const c = await paddle(env).customers.get(customerId);
  // API data is current, so stamp it with "now"; older queued events won't overwrite it.
  await saveCustomer(env, { id: c.id, email: c.email }, new Date().toISOString(), userId);
}

async function saveSubscription(env, s, occurredAt) {
  const item = s.items?.[0];
  const userId = userIdFrom(s.customData);
  await ensureCustomer(env, s.customerId, userId);
  await rpc(env, 'paddle_upsert_subscription', {
    p_subscription_id: s.id,
    p_customer_id: s.customerId,
    p_user_id: userId,
    p_status: s.status,
    p_price_id: item?.price?.id ?? '',
    p_product_id: item?.price?.productId ?? item?.product?.id ?? '',
    p_scheduled_action: s.scheduledChange?.action ?? null,
    p_scheduled_at: s.scheduledChange?.effectiveAt ?? null,
    p_period_ends_at: s.currentBillingPeriod?.endsAt ?? null,
    p_occurred_at: occurredAt,
  });
}

const HANDLERS = {
  [EventName.CustomerCreated]: (env, e) => saveCustomer(env, e.data, e.occurredAt),
  [EventName.CustomerUpdated]: (env, e) => saveCustomer(env, e.data, e.occurredAt),
  [EventName.SubscriptionCreated]: (env, e) => saveSubscription(env, e.data, e.occurredAt),
  [EventName.SubscriptionUpdated]: (env, e) => saveSubscription(env, e.data, e.occurredAt),
  [EventName.SubscriptionCanceled]: (env, e) => saveSubscription(env, e.data, e.occurredAt),
  // Links the buyer to their DefyShare account as soon as payment completes.
  [EventName.TransactionCompleted]: async (env, e) => {
    if (e.data.customerId) await ensureCustomer(env, e.data.customerId, userIdFrom(e.data.customData));
  },
};

/**
 * Verify and route one webhook delivery. rawBody must be the exact request text.
 * Returns a non-2xx when verification or processing fails so Paddle retries.
 */
export async function handleWebhook(rawBody, signature, env = process.env) {
  if (!env.PADDLE_WEBHOOK_SECRET) return { status: 500, json: { error: 'webhook secret not configured' } };
  if (!signature) return { status: 401, json: { error: 'missing signature' } };
  let event;
  try {
    event = await paddle(env).webhooks.unmarshal(rawBody, env.PADDLE_WEBHOOK_SECRET, signature);
  } catch {
    return { status: 401, json: { error: 'invalid signature' } };
  }
  const handler = HANDLERS[event.eventType];
  if (!handler) return { status: 200, json: { ignored: event.eventType } };
  await handler(env, event); // throws → 500 → Paddle retries
  return { status: 200, json: { ok: true } };
}

// --- Plan lookup ---
/** The best plan any of this user's subscriptions grants, plus the customer for the portal. */
export async function planForUser(env, user) {
  if (!user || !env.SUPABASE_SERVICE_ROLE_KEY) return { plan: 'free' };
  const customers = await select(
    env,
    'customers',
    `select=customer_id&or=(user_id.eq.${user.id}${user.email ? `,email.eq."${encodeURIComponent(user.email)}"` : ''})`,
  );
  const ids = customers.map((c) => c.customer_id);
  const filter = ids.length ? `or=(user_id.eq.${user.id},customer_id.in.(${ids.map(encodeURIComponent).join(',')}))` : `user_id=eq.${user.id}`;
  const subs = await select(env, 'subscriptions', `select=subscription_id,customer_id,status,product_id,scheduled_change_action,scheduled_change_at,current_period_ends_at&${filter}`);
  let best = { plan: 'free', customerId: ids[0] ?? null };
  for (const s of subs) {
    if (!grantsAccess(s)) continue;
    const plan = PRODUCT_PLAN[s.product_id] ?? 'free';
    if (RANK[plan] > RANK[best.plan]) {
      best = {
        plan,
        source: 'subscription',
        customerId: s.customer_id,
        subscriptionId: s.subscription_id,
        status: s.status,
        renewsAt: s.scheduled_change_action === 'cancel' ? null : s.current_period_ends_at,
        endsAt: s.scheduled_change_action === 'cancel' ? s.scheduled_change_at : null,
      };
    }
  }
  return best;
}

// --- Customer portal ---
/** POST /api/paddle-portal with the user's Supabase token → a one-time portal URL. */
export async function handlePortal(token, env = process.env) {
  const user = await userFromToken(env, token);
  if (!user) return { status: 401, json: { error: 'sign in first' } };
  const { customerId, subscriptionId } = await planForUser(env, user);
  if (!customerId) return { status: 404, json: { error: 'no billing account for this user' } };
  const session = await paddle(env).customerPortalSessions.create(customerId, subscriptionId ? [subscriptionId] : []);
  return { status: 200, json: { url: session.urls.general.overview } };
}
