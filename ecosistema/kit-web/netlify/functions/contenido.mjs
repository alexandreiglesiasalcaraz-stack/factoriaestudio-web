// Kit del ecosistema · contenido público de esta web: GET /.netlify/functions/contenido?c=<colección>
// Devuelve los elementos que no están ocultos. items: null si la colección nunca se ha guardado desde el panel
// (entonces la web usa su archivo JSON del repositorio).
import { getStore } from '@netlify/blobs';

export default async req => {
  const c = new URL(req.url).searchParams.get('c') || '';
  if (!/^[a-z0-9-]{1,40}$/.test(c)) return new Response('{"error":"Colección no válida"}', { status: 400, headers: { 'Content-Type': 'application/json' } });
  let items = null;
  try { items = await getStore('contenido').get(c, { type: 'json' }); } catch {}
  if (Array.isArray(items)) items = items.filter(x => x && !x.oculta);
  return new Response(JSON.stringify({ items }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=30' } });
};
