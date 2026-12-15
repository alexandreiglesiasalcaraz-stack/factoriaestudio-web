// Tapón de «Próximamente» para toda la web.
// Mientras la web no esté abierta, cualquier visitante ve solo esta página (sin indexar).
// La web real sigue publicada debajo y la puede ver quien tenga la clave de vista previa:
//   https://<dominio>/?vista=<CLAVE_VISTA_PREVIA>   → guarda una cookie 30 días y enseña la web real
//   https://<dominio>/?vista=salir                  → borra la cookie y vuelve al tapón
// Cómo se abre la web (lo primero que haya manda):
//   1. El interruptor del panel (Webs › la web › Tapón). Se guarda en Netlify Blobs de este sitio,
//      almacén «ajustes», clave «tapon»: "abierta" o "cerrada". Cambia al momento, sin volver a publicar.
//   2. La variable de entorno SITIO_PUBLICO = si (y volver a publicar).
import { getStore } from '@netlify/blobs';

const COOKIE = 'fl_vista';
const LIBRES = [/^\/assets\/favicon\.svg$/, /^\/\.netlify\//];

let cache = { v: null, t: 0 };
async function interruptor() {
  if (Date.now() - cache.t < 20000) return cache.v;
  let v = null;
  try { v = await getStore('ajustes').get('tapon'); } catch {}
  cache = { v, t: Date.now() };
  return v;
}

const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fl_vista:' + t)))]
  .map(b => b.toString(16).padStart(2, '0')).join('');

const privado = res => {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Cache-Control', 'no-store');
  return res;
};

export default async (request, context) => {
  const estado = await interruptor();
  if (estado === 'abierta') return; // abierta desde el panel
  if (estado !== 'cerrada' && (Netlify.env.get('SITIO_PUBLICO') || '').toLowerCase() === 'si') return; // abierta por variable

  const url = new URL(request.url);
  const clave = Netlify.env.get('CLAVE_VISTA_PREVIA') || '';
  const vista = url.searchParams.get('vista');

  if (vista !== null) {
    url.searchParams.delete('vista');
    const destino = url.pathname + (url.search || '');
    if (vista === 'salir') {
      return privado(new Response(null, { status: 303, headers: { Location: destino, 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } }));
    }
    if (clave.length >= 12 && vista === clave) {
      return privado(new Response(null, { status: 303, headers: { Location: destino, 'Set-Cookie': `${COOKIE}=${await hash(clave)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax` } }));
    }
  }

  if (clave.length >= 12 && context.cookies.get(COOKIE) === await hash(clave)) {
    return privado(await context.next()); // vista previa: la web real, sin indexar
  }

  if (LIBRES.some(re => re.test(url.pathname))) return;

  if (url.pathname === '/robots.txt') {
    return privado(new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  }

  return privado(new Response(PAGINA, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
};

export const config = { path: '/*' };

const PAGINA = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Factoría Lab · Próximamente</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0B0B0C">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; }
body { background: #0B0B0C; color: #FFFFFF; font: 400 16px/1.6 "Inter", system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased;
  display: grid; grid-template-rows: auto 1fr auto; padding: clamp(20px, 4vw, 48px); }
header { font-weight: 700; letter-spacing: -0.01em; font-size: 18px; display: flex; align-items: center; gap: 10px; }
header::before { content: ""; width: 12px; height: 12px; background: #4C6BFF; border-radius: 0; }
main { align-self: center; max-width: 900px; }
h1 { font-size: clamp(56px, 11vw, 140px); font-weight: 700; letter-spacing: -0.04em; line-height: 0.95; }
p.sub { margin-top: 24px; font-size: clamp(18px, 2vw, 22px); opacity: .72; max-width: 36ch; }
footer { font-size: 13px; opacity: .6; }
</style>
</head>
<body>
<header>Factoría Lab</header>
<main>
  <h1>Próxima&shy;mente.</h1>
  <p class="sub">Estrategia, comunicación, gestión e IA para autónomos y pequeñas empresas. Muy pronto.</p>
</main>
<footer>© Factoría Lab</footer>
</body>
</html>`;
