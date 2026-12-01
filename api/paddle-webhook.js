// POST /api/paddle-webhook — Paddle notification deliveries.
// Reads the RAW body (signature verification fails on re-serialized JSON).
import { handleWebhook } from '../server/paddle.js';

export async function POST(request) {
  const raw = await request.text();
  try {
    const { status, json } = await handleWebhook(raw, request.headers.get('paddle-signature'));
    return Response.json(json, { status });
  } catch (e) {
    console.error('paddle webhook failed', e);
    return Response.json({ error: 'processing failed' }, { status: 500 }); // Paddle retries
  }
}
