// Paddle.js v2 overlay checkout. The client-side token is public by design.

type PaddleEvent = { name?: string; data?: unknown };
declare global {
  interface Window {
    Paddle?: {
      Initialize: (o: { token: string; eventCallback?: (e: PaddleEvent) => void }) => void;
      Checkout: { open: (o: Record<string, unknown>) => void; close: () => void };
    };
  }
}

const TOKEN = import.meta.env.VITE_PADDLE_CLIENT_TOKEN as string | undefined;
const SCRIPT = 'https://cdn.paddle.com/paddle/v2/paddle.js';

let loading: Promise<boolean> | null = null;
let onCompleted: () => void = () => undefined;

const load = () =>
  (loading ??= new Promise<boolean>((resolve) => {
    if (!TOKEN) return resolve(false);
    const init = () => {
      try {
        window.Paddle!.Initialize({
          token: TOKEN,
          eventCallback: (e) => {
            if (e.name === 'checkout.completed') onCompleted();
          },
        });
        resolve(true);
      } catch {
        resolve(false);
      }
    };
    if (window.Paddle) return init();
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.async = true;
    s.onload = init;
    s.onerror = () => {
      loading = null;
      resolve(false);
    };
    document.head.appendChild(s);
  }));

export const checkoutAvailable = () => Boolean(TOKEN);

/** Start loading Paddle.js early so the overlay opens instantly. */
export const preloadCheckout = () => {
  load();
};

export const openCheckout = async (
  priceId: string,
  opts: { email?: string | null; userId?: string | null; dark?: boolean; onPaid: () => void },
) => {
  onCompleted = opts.onPaid;
  if (!(await load())) throw new Error('Checkout could not load. Disable ad blockers and try again.');
  window.Paddle!.Checkout.open({
    items: [{ priceId, quantity: 1 }],
    ...(opts.email ? { customer: { email: opts.email } } : {}),
    // Lets the webhook tie the subscription to this DefyShare account.
    ...(opts.userId ? { customData: { user_id: opts.userId } } : {}),
    settings: { displayMode: 'overlay', theme: opts.dark ? 'dark' : 'light', allowLogout: false },
  });
};
