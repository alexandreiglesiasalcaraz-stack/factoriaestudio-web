// Tapón de «Próximamente» para toda la web.
// Mientras la variable de entorno SITIO_PUBLICO no valga "si", cualquier visitante ve solo esta página
// (sin indexar). La web real sigue publicada debajo y la puede ver quien tenga la clave de vista previa:
//   https://<dominio>/?vista=<CLAVE_VISTA_PREVIA>   → guarda una cookie 30 días y enseña la web real
//   https://<dominio>/?vista=salir                  → borra la cookie y vuelve al tapón
// Cómo se abre la web (lo primero que haya manda):
//   1. El interruptor del panel (Webs › Factoría Estudio › Tapón). Se guarda en Netlify Blobs de este sitio,
//      almacén «ajustes», clave «tapon»: "abierta" o "cerrada". Cambia al momento, sin volver a publicar.
//   2. La variable de entorno SITIO_PUBLICO = si (y volver a publicar).
import { getStore } from '@netlify/blobs';

const COOKIE = 'fe_vista';
const LIBRES = [/^\/fonts\//, /^\/favicon\.svg$/];

let cache = { v: null, t: 0 };
async function interruptor() {
  if (Date.now() - cache.t < 20000) return cache.v;
  let v = null;
  try { v = await getStore('ajustes').get('tapon'); } catch {}
  cache = { v, t: Date.now() };
  return v;
}

const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fe-vista:' + t)))]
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

  if (LIBRES.some(re => re.test(url.pathname))) return; // tipografías y favicon del propio tapón

  if (url.pathname === '/robots.txt') {
    return privado(new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  }

  const en = url.pathname.startsWith('/en');
  return privado(new Response(pagina(en), { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
};

export const config = { path: '/*' };

const pagina = en => `<!DOCTYPE html>
<html lang="${en ? 'en' : 'es'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Factoría Estudio · ${en ? 'Coming soon' : 'Próximamente'}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0B0B0C">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
@font-face { font-family: "Inter"; font-weight: 100 900; font-display: swap; src: url("/fonts/inter-latin-var.woff2") format("woff2"); }
@font-face { font-family: "JetBrains Mono"; font-weight: 400; font-display: swap; src: url("/fonts/jetbrains-mono-latin-400.woff2") format("woff2"); }
:root { color-scheme: dark; --negro: #0B0B0C; --grafito: #2B2B30; --acero: #8C8C93; --blanco: #FFFFFF; --senal: #FF5A1F; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; }
body { background: var(--negro); color: var(--blanco); font: 400 16px/1.6 "Inter", system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased;
  display: grid; grid-template-rows: auto 1fr auto; padding: clamp(20px, 4vw, 48px);
  background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
  background-size: 80px 80px; background-position: center; }
header { display: flex; align-items: center; gap: 12px; font-weight: 600; letter-spacing: -0.02em; }
svg { width: 28px; height: 28px; }
main { align-self: center; max-width: 900px; }
.tag { font: 400 12px/1 "JetBrains Mono", ui-monospace, monospace; letter-spacing: 0.08em; text-transform: uppercase; color: var(--acero); display: flex; align-items: center; gap: 10px; margin-bottom: 24px; }
.tag::before { content: ""; width: 8px; height: 8px; background: var(--senal); }
h1 { font-size: clamp(56px, 11vw, 140px); font-weight: 600; letter-spacing: -0.04em; line-height: 0.95; }
p.sub { margin-top: 24px; font-size: clamp(18px, 2vw, 22px); color: var(--acero); max-width: 36ch; }
footer { font: 400 12px/1.4 "JetBrains Mono", ui-monospace, monospace; color: var(--acero); display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
footer a { color: inherit; }
</style>
</head>
<body>
<header>
  <svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#fff"><rect width="31" height="31"/><rect x="34.5" width="31" height="31"/><rect x="69" width="31" height="31"/><rect y="34.5" width="31" height="31"/><rect x="34.5" y="34.5" width="31" height="31"/><rect y="69" width="31" height="31"/></g><rect x="69" y="69" width="31" height="31" fill="#FF5A1F"/></svg>
  Factoría Estudio
</header>
<main>
  <p class="tag">${en ? 'Ideas in motion' : 'Ideas en marcha'}</p>
  <h1>${en ? 'Coming<br>soon.' : 'Próxima&shy;mente.'}</h1>
  <p class="sub">${en ? 'We are getting the studio ready. Strategy, projects and content.' : 'Estamos preparando el estudio. Estrategia, proyectos y contenidos.'}</p>
</main>
<footer>
  <span>© Factoría Estudio</span>
  <a href="${en ? '/' : '/en/'}" hreflang="${en ? 'es' : 'en'}">${en ? 'Español' : 'English'}</a>
</footer>
</body>
</html>`;
