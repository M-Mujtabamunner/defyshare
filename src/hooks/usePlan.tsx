import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { PADDLE_PRICES, planById, type PlanId } from '@/lib/plans';
import { checkoutAvailable, openCheckout, preloadCheckout } from '@/lib/paddle';
import { setPlanAuthProvider } from '@/lib/storageUrls';

const PLAN_CACHE = 'defyshare:plan';
const PENDING_KEY = 'defyshare:pending-plan';

export interface PlanStatus {
  plan: PlanId;
  limit: number;
  source?: 'subscription';
  status?: string;
  email?: string | null;
  renewsAt?: string | null;
  endsAt?: string | null;
  /** Has a Paddle customer record, so the billing portal can open. */
  hasBilling?: boolean;
}

const FREE: PlanStatus = { plan: 'free', limit: planById('free').limit };

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* storage blocked */
  }
};

const readCachedPlan = (): PlanStatus => {
  try {
    const p = JSON.parse(read(PLAN_CACHE) || 'null') as PlanStatus | null;
    return p?.plan ? { ...p, limit: planById(p.plan).limit } : FREE;
  } catch {
    return FREE;
  }
};

export const signInWithGoogle = () =>
  supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname },
  });

async function fetchPlan(token: string): Promise<PlanStatus> {
  const res = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) throw new Error(`plan check failed (${res.status})`);
  return (await res.json()) as PlanStatus;
}

interface PlanContextValue extends PlanStatus {
  checking: boolean;
  signedIn: boolean;
  plansOpen: boolean;
  setPlansOpen: (open: boolean) => void;
  signInOpen: boolean;
  setSignInOpen: (open: boolean) => void;
  /** Sign in first if needed, then open the Paddle checkout. */
  choosePlan: (plan: PlanId) => Promise<'checkout' | 'signin' | 'unavailable'>;
  /** Paddle customer portal: payment method, cancel, invoices. */
  openBillingPortal: () => Promise<void>;
  refresh: () => Promise<void>;
}

const PlanContext = createContext<PlanContextValue | null>(null);

export const PlanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user } = useAuth();
  const [status, setStatus] = useState<PlanStatus>(readCachedPlan);
  const [checking, setChecking] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const tokenRef = useRef<string | undefined>();
  tokenRef.current = session?.access_token;

  // Every upload signing request carries the signed-in user's token.
  useEffect(() => {
    setPlanAuthProvider(async () => {
      const { data } = await supabase.auth.getSession();
      return { token: data.session?.access_token };
    });
  }, []);

  const apply = useCallback((s: PlanStatus) => {
    setStatus(s);
    write(PLAN_CACHE, s.plan === 'free' ? null : JSON.stringify(s));
  }, []);

  const refresh = useCallback(async () => {
    const token = tokenRef.current;
    if (!token) {
      apply(FREE);
      return;
    }
    setChecking(true);
    try {
      apply(await fetchPlan(token));
    } catch {
      /* offline: keep the last known plan */
    } finally {
      setChecking(false);
    }
  }, [apply]);

  useEffect(() => {
    refresh();
  }, [session?.access_token, refresh]);

  const startCheckout = useCallback(
    async (plan: PlanId) => {
      const priceId = PADDLE_PRICES[plan];
      if (!priceId || !checkoutAvailable()) return 'unavailable' as const;
      await openCheckout(priceId, {
        email: user?.email,
        userId: user?.id,
        dark: document.documentElement.classList.contains('dark'),
        onPaid: () => {
          // The webhook records the subscription a few seconds after payment.
          [2000, 5000, 10000, 20000, 40000].forEach((ms) => setTimeout(() => refresh(), ms));
        },
      });
      return 'checkout' as const;
    },
    [user, refresh],
  );

  const choosePlan = useCallback(
    async (plan: PlanId) => {
      if (!PADDLE_PRICES[plan] || !checkoutAvailable()) return 'unavailable' as const;
      if (!user) {
        // Checkout continues automatically once they're signed in.
        write(PENDING_KEY, plan);
        setPlansOpen(false);
        setSignInOpen(true);
        return 'signin' as const;
      }
      setPlansOpen(false);
      return startCheckout(plan);
    },
    [user, startCheckout],
  );

  // Back from sign-in with a plan picked: continue to checkout.
  useEffect(() => {
    if (!user) return;
    setSignInOpen(false);
    const pending = read(PENDING_KEY) as PlanId | null;
    if (!pending) return;
    write(PENDING_KEY, null);
    startCheckout(pending);
  }, [user, startCheckout]);

  useEffect(() => {
    if (plansOpen) preloadCheckout();
  }, [plansOpen]);

  // Paddle payment links and "update payment method" emails land on the default payment
  // link (/pricing?_ptxn=txn_...). Paddle.js opens that transaction's checkout on load.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('_ptxn')) preloadCheckout();
  }, []);

  const openBillingPortal = useCallback(async () => {
    const token = tokenRef.current;
    if (!token) {
      setSignInOpen(true);
      return;
    }
    const res = await fetch('/api/paddle-portal', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.url) throw new Error(json.error || 'Could not open billing');
    window.location.href = json.url;
  }, []);

  const value = useMemo<PlanContextValue>(
    () => ({
      ...status,
      checking,
      signedIn: Boolean(user),
      plansOpen,
      setPlansOpen,
      signInOpen,
      setSignInOpen,
      choosePlan,
      openBillingPortal,
      refresh,
    }),
    [status, checking, user, plansOpen, signInOpen, choosePlan, openBillingPortal, refresh],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
};

export const usePlan = () => {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error('usePlan must be used inside PlanProvider');
  return ctx;
};
