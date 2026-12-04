// POST /api/admin — everything for the /admin panel. Header: x-admin-passcode.
import { handleAdmin } from '../server/admin.js';

export async function POST(request) {
  try {
    const { status, json } = await handleAdmin(request.headers.get('x-admin-passcode'));
    return Response.json(json, { status, headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return Response.json({ error: String(e?.message || e) }, { status: 500 });
  }
}
