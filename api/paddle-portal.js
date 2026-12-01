// POST /api/paddle-portal — one-time Paddle customer portal link for the signed-in user.
// Send the Supabase access token as "Authorization: Bearer <token>".
import { handlePortal } from '../server/paddle.js';

export async function POST(request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  try {
    const { status, json } = await handlePortal(token);
    return Response.json(json, { status, headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('paddle portal failed', e);
    return Response.json({ error: 'could not open billing portal' }, { status: 500 });
  }
}
