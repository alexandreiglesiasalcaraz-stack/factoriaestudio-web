// Acceso restringido para toda la web.
// Mientras la web no esté abierta, cualquier visitante ve solo una pantalla de «Acceso restringido» (sin indexar)
// que pide una contraseña. Con la contraseña correcta se guarda una cookie 30 días y se ve la web real.
// La contraseña NO está en el código: es la variable de entorno CLAVE_ACCESO de este sitio en Netlify
// (también vale CLAVE_VISTA_PREVIA y el enlace https://<dominio>/?vista=<clave>). ?vista=salir cierra la sesión.
// Cómo se abre la web a todo el mundo (lo primero que haya manda):
//   1. El interruptor del panel (Webs › la web › Acceso). Se guarda en Netlify Blobs de este sitio,
//      almacén «ajustes», clave «tapon»: "abierta" o "cerrada". Cambia al momento, sin volver a publicar.
//   2. La variable de entorno SITIO_PUBLICO = si (y volver a publicar).
import { getStore } from '@netlify/blobs';
import { sesionValida } from '../compartido/panel.js';

const COOKIE = 'fl_vista';
const LIBRES = [/^\/assets\/favicon\.svg$/, /^\/\.netlify\//, /^\/gestion\//, /^\/_interno\//]; // el panel tiene su propio control (panel-acceso.js)
const MARCA = { nombre: 'Factoría Lab', fondo: '#0B0B0C', tinta: '#FFFFFF', acento: '#4C6BFF', radio: '0', fuente: 'system-ui, -apple-system, "Segoe UI", sans-serif', icono: '/assets/favicon.svg' };

let cache = { v: null, t: 0 };
async function interruptor() {
  if (Date.now() - cache.t < 20000) return cache.v;
  let v = null;
  try { v = await getStore('ajustes').get('tapon'); } catch {}
  cache = { v, t: Date.now() };
  return v;
}

const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(COOKIE + ':' + t)))]
  .map(b => b.toString(16).padStart(2, '0')).join('');
const claves = () => [Netlify.env.get('CLAVE_ACCESO') || '', Netlify.env.get('CLAVE_VISTA_PREVIA') || ''].filter(c => c.length >= 3);
const iguales = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const espera = ms => new Promise(r => setTimeout(r, ms));

const privado = res => {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Cache-Control', 'no-store');
  return res;
};
const entra = async (clave, destino) => privado(new Response(null, { status: 303, headers: { Location: destino, 'Set-Cookie': `${COOKIE}=${await hash(clave)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax` } }));

export default async (request, context) => {
  const estado = await interruptor();
  if (estado === 'abierta') return; // abierta desde el panel
  if (estado !== 'cerrada' && (Netlify.env.get('SITIO_PUBLICO') || '').toLowerCase() === 'si') return; // abierta por variable

  const url = new URL(request.url);
  const validas = claves();

  // Ya tiene la cookie de acceso: la web real, sin indexar
  const ck = context.cookies.get(COOKIE);
  if (ck) for (const c of validas) if (iguales(ck, await hash(c))) return privado(await context.next());
  // Con la sesión del panel abierta también se ve la web (el panel usa sus estilos y scripts)
  if (await sesionValida(context)) return privado(await context.next());

  if (LIBRES.some(re => re.test(url.pathname))) return;

  // Enlace directo ?vista=<clave> y ?vista=salir
  const vista = url.searchParams.get('vista');
  if (vista !== null) {
    url.searchParams.delete('vista');
    const destino = url.pathname + (url.search || '');
    if (vista === 'salir') return privado(new Response(null, { status: 303, headers: { Location: destino, 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } }));
    const ok = validas.find(c => iguales(vista, c));
    if (ok) return entra(ok, destino);
  }

  if (url.pathname === '/robots.txt') {
    return privado(new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  }

  const en = url.pathname.startsWith('/en');
  let error = false;
  if (request.method === 'POST') {
    let clave = '';
    try { clave = String((await request.formData()).get('clave') || '').trim().slice(0, 200); } catch {}
    const ok = validas.find(c => iguales(clave, c));
    if (ok) return entra(ok, url.pathname + (url.search || ''));
    await espera(1200); // frena los intentos a ciegas
    error = true;
  }
  return privado(new Response(pagina(en, error, url.pathname + url.search), { status: error ? 401 : 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'", 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff' } }));
};

export const config = { path: '/*' };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pagina = (en, error, accion) => `<!DOCTYPE html>
<html lang="${en ? 'en' : 'es'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${MARCA.nombre} · ${en ? 'Restricted access' : 'Acceso restringido'}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${MARCA.fondo}">
${MARCA.icono ? `<link rel="icon" href="${MARCA.icono}" type="image/svg+xml">` : ''}
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; }
body { background: ${MARCA.fondo}; color: ${MARCA.tinta}; font: 400 16px/1.6 ${MARCA.fuente}; -webkit-font-smoothing: antialiased;
  display: grid; grid-template-rows: auto 1fr auto; padding: clamp(20px, 4vw, 48px); }
header { font-weight: 700; letter-spacing: -0.01em; font-size: 18px; display: flex; align-items: center; gap: 10px; }
header::before { content: ""; width: 12px; height: 12px; background: ${MARCA.acento}; border-radius: ${MARCA.radio}; }
main { align-self: center; width: 100%; max-width: 520px; }
h1 { font-size: clamp(40px, 8vw, 72px); font-weight: 700; letter-spacing: -0.03em; line-height: 1; }
p.sub { margin-top: 16px; font-size: 18px; opacity: .72; }
form { margin-top: 32px; display: flex; gap: 10px; flex-wrap: wrap; }
input { flex: 1; min-width: 180px; font: inherit; font-size: 18px; padding: 14px 16px; color: inherit; background: transparent;
  border: 1.5px solid currentColor; border-radius: 10px; opacity: .9; }
input:focus { outline: 3px solid ${MARCA.acento}; outline-offset: 2px; }
button { font: inherit; font-size: 18px; font-weight: 700; padding: 14px 22px; border: 0; border-radius: 10px; background: ${MARCA.acento}; color: #fff; cursor: pointer; }
.err { margin-top: 14px; font-weight: 600; color: ${MARCA.acento}; min-height: 1.6em; }
footer { font-size: 13px; opacity: .6; }
</style>
</head>
<body>
<header>${MARCA.nombre}</header>
<main>
  <h1>${en ? 'Restricted access' : 'Acceso restringido'}</h1>
  <p class="sub">${en ? 'Enter the password to continue.' : 'Escribe la contraseña para entrar.'}</p>
  <form method="post" action="${esc(accion)}">
    <input name="clave" type="password" autocomplete="current-password" aria-label="${en ? 'Password' : 'Contraseña'}" placeholder="${en ? 'Password' : 'Contraseña'}" required autofocus>
    <button type="submit">${en ? 'Enter' : 'Entrar'}</button>
  </form>
  <p class="err" role="alert">${error ? (en ? 'Wrong password.' : 'Contraseña incorrecta.') : ''}</p>
</main>
<footer>© ${MARCA.nombre}</footer>
</body>
</html>`;
