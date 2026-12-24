const json = (body, status = 200) => new Response(body, { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const ok = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('authorization') === 'Bearer ' + encodeURIComponent(env.ADMIN_PASSWORD);

export async function onRequestGet({ env }) {
  return json((await env.MAP_KV.get('data')) || 'null');
}
// ログイン確認
export async function onRequestPost({ request, env }) {
  return ok(request, env) ? json('{}') : json('{}', 401);
}
export async function onRequestPut({ request, env }) {
  if (!ok(request, env)) return json('{}', 401);
  const text = await request.text();
  if (text.length > 1000000) return json('{}', 413);
  try { const d = JSON.parse(text); if (!Array.isArray(d.cats) || typeof d.pins !== 'object') throw 0; }
  catch { return json('{}', 400); }
  await env.MAP_KV.put('data', text);
  return json('{}');
}
