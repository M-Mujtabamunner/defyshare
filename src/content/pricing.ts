// Pricing page text. Plain data so it is rendered by React and written into the static
// HTML at build time (scripts/prerender-seo.mjs). Plan names, limits and prices live in
// src/lib/plans.ts.

export const PRICING_NOTE =
  'Prices are in US dollars. Paid plans are monthly subscriptions that renew automatically until you cancel; applicable sales tax or VAT is added at checkout. Payments are processed by Paddle.com, our reseller and Merchant of Record. Full refund of any payment within 14 days.';

export const PRICING_FAQ: { q: string; a: string }[] = [
  { q: 'Is DefyShare really free?', a: 'Yes. The Free plan has no time limit and no sign-up. You can send files up to 30 MB each, plus text and links, between any devices on the same network.' },
  { q: 'What do Plus and Pro add?', a: 'Bigger files. Plus raises the limit to 500 MB per file, which suits phone videos and large documents. Pro raises it to 3 GB per file, for long 4K videos, RAW photos and big ZIP archives. Everything else works the same on every plan.' },
  { q: 'How do I pay?', a: 'Choose Plus or Pro, sign in with Google or your email address, and complete the secure checkout from Paddle. You can pay by card and other local methods Paddle offers in your country. Your plan unlocks as soon as the payment goes through.' },
  { q: 'Can I cancel anytime?', a: 'Yes. Open Settings in DefyShare and choose Manage billing, or use the link in your Paddle receipt. You keep your plan until the end of the month you paid for, and you are not charged again.' },
  { q: 'Can I get a refund?', a: 'Yes. You can get a full refund of any payment within 14 days of the charge, for any reason. See the Refund Policy for how to ask for one.' },
  { q: 'How long are shared files kept?', a: 'On every plan, shared files and text are deleted automatically 3 hours after they are shared. DefyShare is for moving files between devices, not for storing them.' },
];
