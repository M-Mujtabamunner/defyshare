import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Loader2, LogOut, RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Loc = { city?: string; region?: string; country?: string; countryCode?: string; isp?: string; timezone?: string } | null;
type Row = Record<string, unknown>;
interface Person { room: string; ip: string | null; names: string[]; emails: string[]; files: number; texts: number; bytes: number; first: string | null; last: string | null; location: Loc }
interface Account { id: string; email: string; name: string | null; avatar: string | null; provider: string | null; created_at: string; last_sign_in_at: string | null; plan: string; subscription: string | null }
interface Data {
  generated_at: string;
  stats: Record<string, number>;
  people: Person[];
  accounts: Account[];
  files: Row[];
  history: Row[];
  texts: Row[];
  subscriptions: Row[];
  customers: Row[];
  errors: Record<string, string>;
}

const KEY = 'defyshare:admin-passcode';
const store = {
  get: () => { try { return sessionStorage.getItem(KEY); } catch { return null; } },
  set: (v: string | null) => { try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch { /* blocked */ } },
};

const bytes = (b: unknown) => {
  const n = Number(b) || 0;
  if (!n) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(u.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${u[i]}`;
};
const when = (s: unknown) => (s ? new Date(String(s)).toLocaleString() : '—');
const place = (l: Loc) => (l ? [l.city, l.region, l.country].filter(Boolean).join(', ') : '—');
const txt = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : String(v));

const matches = (q: string, ...vals: unknown[]) => !q || vals.some((v) => JSON.stringify(v ?? '').toLowerCase().includes(q));

function toCsv(rows: Row[]) {
  if (!rows.length) return '';
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const cell = (v: unknown) => {
    const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n');
}
function downloadCsv(name: string, rows: Row[]) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv' }));
  a.download = `defyshare-${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

const Stat: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="rounded-xl border border-border bg-card p-4">
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
  </div>
);

const Section: React.FC<{ title: string; count: number; onExport: () => void; children: React.ReactNode }> = ({ title, count, onExport, children }) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title} · {count}</h2>
      <Button variant="outline" size="sm" className="gap-1.5" onClick={onExport}><Download className="w-3.5 h-3.5" />CSV</Button>
    </div>
    <div className="rounded-xl border border-border overflow-x-auto">{children}</div>
  </div>
);

const Gate: React.FC<{ onSubmit: (code: string) => void; busy: boolean; error: string | null }> = ({ onSubmit, busy, error }) => {
  const [code, setCode] = useState('');
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <form
        className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-6"
        onSubmit={(e) => { e.preventDefault(); if (code) onSubmit(code); }}
      >
        <div>
          <h1 className="text-xl font-semibold">DefyShare admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enter the admin passcode.</p>
        </div>
        <Input type="password" autoFocus autoComplete="current-password" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Passcode" />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy || !code}>
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}Open
        </Button>
      </form>
    </div>
  );
};

const Admin: React.FC = () => {
  const [code, setCode] = useState<string | null>(store.get);
  const [data, setData] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');

  const load = useCallback(async (passcode: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin', { method: 'POST', headers: { 'x-admin-passcode': passcode } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `Error ${res.status}`);
      store.set(passcode);
      setCode(passcode);
      setData(json as Data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load');
      if (!data) { store.set(null); setCode(null); }
    } finally {
      setBusy(false);
    }
  }, [data]);

  useEffect(() => {
    if (code && !data) load(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    document.title = 'Admin — DefyShare';
    return () => m.remove();
  }, []);

  const s = q.trim().toLowerCase();
  const f = useMemo(() => {
    if (!data) return null;
    return {
      people: data.people.filter((p) => matches(s, p)),
      accounts: data.accounts.filter((a) => matches(s, a)),
      files: data.files.filter((x) => matches(s, x)),
      history: data.history.filter((x) => matches(s, x)),
      texts: data.texts.filter((x) => matches(s, x)),
      subscriptions: data.subscriptions.filter((x) => matches(s, x)),
    };
  }, [data, s]);

  if (!data || !f) {
    if (code && busy) {
      return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
    }
    return <Gate onSubmit={load} busy={busy} error={error} />;
  }

  const st = data.stats;
  const errs = Object.entries(data.errors || {});

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">DefyShare admin</h1>
            <p className="text-xs text-muted-foreground">Updated {when(data.generated_at)}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search everything" className="ps-9 w-64" />
            </div>
            <Button variant="outline" size="icon" title="Refresh" onClick={() => code && load(code)} disabled={busy}>
              <RefreshCw className={busy ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} />
            </Button>
            <Button variant="outline" size="icon" title="Lock" onClick={() => { store.set(null); setCode(null); setData(null); }}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {errs.length > 0 && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
            Some data could not load: {errs.map(([k, v]) => `${k} (${v})`).join('; ')}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="Networks (rooms)" value={st.networks} />
          <Stat label="Countries" value={st.countries} />
          <Stat label="Signed-in accounts" value={st.accounts} />
          <Stat label="Paying" value={st.paying} />
          <Stat label="Files sent (all time)" value={st.files_all_time} />
          <Stat label="Data sent (all time)" value={bytes(st.bytes_all_time)} />
          <Stat label="Files live now" value={st.live_files} />
          <Stat label="Texts live now" value={st.live_texts} />
        </div>

        <Tabs defaultValue="people">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="people">People</TabsTrigger>
            <TabsTrigger value="accounts">Accounts</TabsTrigger>
            <TabsTrigger value="files">Live files</TabsTrigger>
            <TabsTrigger value="history">Upload history</TabsTrigger>
            <TabsTrigger value="texts">Texts</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          <TabsContent value="people" className="mt-4">
            <Section title="By network" count={f.people.length} onExport={() => downloadCsv('people', f.people.map((p) => ({ ...p, names: p.names.join('; '), emails: p.emails.join('; '), location: place(p.location), isp: p.location?.isp ?? '' })))}>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Location (approx.)</TableHead><TableHead>IP</TableHead><TableHead>Device names</TableHead><TableHead>Emails</TableHead>
                  <TableHead className="text-end">Files</TableHead><TableHead className="text-end">Texts</TableHead><TableHead className="text-end">Data</TableHead>
                  <TableHead>First seen</TableHead><TableHead>Last seen</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {f.people.map((p) => (
                    <TableRow key={p.room}>
                      <TableCell><div>{place(p.location)}</div>{p.location?.isp && <div className="text-xs text-muted-foreground">{p.location.isp}</div>}</TableCell>
                      <TableCell className="font-mono text-xs">{p.ip ?? p.room}</TableCell>
                      <TableCell>{p.names.join(', ') || '—'}</TableCell>
                      <TableCell>{p.emails.join(', ') || '—'}</TableCell>
                      <TableCell className="text-end tabular-nums">{p.files}</TableCell>
                      <TableCell className="text-end tabular-nums">{p.texts}</TableCell>
                      <TableCell className="text-end tabular-nums">{bytes(p.bytes)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(p.first)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(p.last)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
          </TabsContent>

          <TabsContent value="accounts" className="mt-4">
            <Section title="Signed-in accounts" count={f.accounts.length} onExport={() => downloadCsv('accounts', f.accounts as unknown as Row[])}>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Sign-in</TableHead><TableHead>Plan</TableHead>
                  <TableHead>Joined</TableHead><TableHead>Last sign-in</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {f.accounts.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="flex items-center gap-2">
                        {a.avatar && <img src={a.avatar} alt="" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />}
                        {a.name ?? '—'}
                      </TableCell>
                      <TableCell>{a.email}</TableCell>
                      <TableCell>{txt(a.provider)}</TableCell>
                      <TableCell className="capitalize">{a.plan}{a.subscription && a.plan !== 'free' ? ` (${a.subscription})` : ''}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(a.created_at)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(a.last_sign_in_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
          </TabsContent>

          <TabsContent value="files" className="mt-4">
            <Section title="Files live now (deleted after 3 hours)" count={f.files.length} onExport={() => downloadCsv('live-files', f.files.map(({ url: _u, ...r }) => r))}>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>File</TableHead><TableHead className="text-end">Size</TableHead><TableHead>Sent by</TableHead><TableHead>Network</TableHead>
                  <TableHead>Sent</TableHead><TableHead>Expires</TableHead><TableHead />
                </TableRow></TableHeader>
                <TableBody>
                  {f.files.map((x) => (
                    <TableRow key={String(x.id)}>
                      <TableCell className="max-w-xs truncate" title={String(x.name)}>{txt(x.name)}<div className="text-xs text-muted-foreground">{txt(x.type)}</div></TableCell>
                      <TableCell className="text-end tabular-nums">{bytes(x.size)}</TableCell>
                      <TableCell>{txt(x.uploader_name)}{x.uploader_email ? <div className="text-xs text-muted-foreground">{String(x.uploader_email)}</div> : null}</TableCell>
                      <TableCell className="font-mono text-xs">{txt(x.room_key)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(x.created_at)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(x.expires_at)}</TableCell>
                      <TableCell>{x.url ? <a href={String(x.url)} className="text-primary text-sm underline">Download</a> : null}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <Section title="Every upload (names only, files are gone after 3 hours)" count={f.history.length} onExport={() => downloadCsv('upload-history', f.history)}>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>File</TableHead><TableHead className="text-end">Size</TableHead><TableHead>Sent by</TableHead><TableHead>Email</TableHead>
                  <TableHead>Network</TableHead><TableHead>When</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {f.history.slice(0, 1000).map((x) => (
                    <TableRow key={String(x.id)}>
                      <TableCell className="max-w-xs truncate" title={String(x.name)}>{txt(x.name)}</TableCell>
                      <TableCell className="text-end tabular-nums">{bytes(x.size)}</TableCell>
                      <TableCell>{txt(x.uploader_name)}</TableCell>
                      <TableCell>{txt(x.uploader_email)}</TableCell>
                      <TableCell className="font-mono text-xs">{txt(x.room_key)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(x.uploaded_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
            {f.history.length > 1000 && <p className="mt-2 text-xs text-muted-foreground">Showing 1,000 of {f.history.length}. Search to narrow it down, or export CSV for all.</p>}
          </TabsContent>

          <TabsContent value="texts" className="mt-4">
            <Section title="Texts live now" count={f.texts.length} onExport={() => downloadCsv('texts', f.texts)}>
              <Table>
                <TableHeader><TableRow><TableHead>Text</TableHead><TableHead>Network</TableHead><TableHead>Sent</TableHead></TableRow></TableHeader>
                <TableBody>
                  {f.texts.map((x) => (
                    <TableRow key={String(x.id)}>
                      <TableCell className="max-w-xl whitespace-pre-wrap break-words text-sm">{txt(x.content)}</TableCell>
                      <TableCell className="font-mono text-xs">{txt(x.room_key)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(x.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
          </TabsContent>

          <TabsContent value="payments" className="mt-4">
            <Section title="Paddle subscriptions" count={f.subscriptions.length} onExport={() => downloadCsv('subscriptions', f.subscriptions)}>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Subscription</TableHead><TableHead>Customer</TableHead><TableHead>Email</TableHead><TableHead>Status</TableHead>
                  <TableHead>Price</TableHead><TableHead>Renews / ends</TableHead><TableHead>Scheduled</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {f.subscriptions.map((x) => (
                    <TableRow key={String(x.subscription_id)}>
                      <TableCell className="font-mono text-xs">{txt(x.subscription_id)}</TableCell>
                      <TableCell className="font-mono text-xs">{txt(x.customer_id)}</TableCell>
                      <TableCell>{txt(data.customers.find((c) => c.customer_id === x.customer_id)?.email)}</TableCell>
                      <TableCell>{txt(x.status)}</TableCell>
                      <TableCell className="font-mono text-xs">{txt(x.price_id)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{when(x.current_period_ends_at)}</TableCell>
                      <TableCell className="text-xs">{x.scheduled_change_action ? `${x.scheduled_change_action} ${when(x.scheduled_change_at)}` : '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
          </TabsContent>
        </Tabs>
        <p className="text-xs text-muted-foreground">Locations are estimated from the network's public IP address and are usually accurate to a city or region, not a street address.</p>
      </main>
    </div>
  );
};

export default Admin;
