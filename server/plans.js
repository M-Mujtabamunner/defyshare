// Server-only: which plan (free / plus / pro) a request is entitled to.
// Paid plans come from Paddle subscriptions mirrored into Supabase by the webhook
// (server/paddle.js); the request proves who it is with a Supabase access token.

import { planForUser, userFromToken } from './paddle.js';

const MB = 1024 * 1024;
export const PLAN_LIMITS = { free: 30 * MB, plus: 500 * MB, pro: 3 * 1024 * MB };

/** Best plan for the signed-in user behind `auth.token`. Never throws. */
export async function resolvePlan(auth = {}, env = process.env) {
  try {
    const user = await userFromToken(env, auth.token);
    if (!user) return { plan: 'free', limit: PLAN_LIMITS.free };
    const r = await planForUser(env, user);
    const { customerId, subscriptionId, ...pub } = r; // ids stay on the server
    return { ...pub, email: user.email, hasBilling: Boolean(customerId), limit: PLAN_LIMITS[r.plan] };
  } catch {
    return { plan: 'free', limit: PLAN_LIMITS.free };
  }
}

/** POST /api/plan body: { token } */
export async function handlePlanRequest(body, env = process.env) {
  return { status: 200, json: await resolvePlan({ token: body?.token }, env) };
}
