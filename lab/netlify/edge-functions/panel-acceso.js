// Acceso al panel de administración.
// El panel ya no tiene dirección pública: solo se abre desde el enlace secreto
//   https://<dominio>/gestion/<PANEL_RUTA>
// y, además, pide la contraseña, que se comprueba aquí, en el servidor (nunca en el navegador).
// Los archivos del panel viven en /_interno/ y solo se sirven con la sesión abierta.
// Cualquier otra dirección del panel (incluida la antigua /admin.html) responde «No encontrado».
import { COOKIE_PANEL, ajustesPanel, iguales, resumen, sesionValida, valorSesion } from '../compartido/panel.js';

const DURACION = 12 * 3600; // la sesión dura 12 horas
const espera = ms => new Promise(r => setTimeout(r, ms));

const privado = res => {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Cache-Control', 'no-store');
  res.headers.set('Referrer-Policy', 'no-referrer'); // el enlace secreto no sale de la web
  return res;
};
const CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";
const html = (cuerpo, status = 200, extra = {}) => privado(new Response(cuerpo, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': CSP, 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', ...extra } }));
const noEncontrado = () => html(pagina('No encontrado', 'Esta página no existe.', false), 404);

export default async (request, context) => {
  const url = new URL(request.url);
  const p = url.pathname;

  // Archivos del panel: solo con la sesión abierta
  if (p.startsWith('/_interno/')) {
    if (!(await sesionValida(context))) return noEncontrado();
    return privado(await context.next());
  }

  if (!p.startsWith('/gestion/')) return noEncontrado(); // /admin.html y similares

  if (p === '/gestion/salir') {
    return privado(new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': `${COOKIE_PANEL}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` } }));
  }

  const a = await ajustesPanel();
  const codigo = decodeURIComponent(p.slice('/gestion/'.length).replace(/\/$/, ''));
  if (!a || !iguales(codigo, a.ruta)) { await espera(300); return noEncontrado(); }

  if (await sesionValida(context)) return new URL('/_interno/admin.html', request.url);

  let error = false;
  if (request.method === 'POST') {
    let clave = '';
    try { clave = String((await request.formData()).get('clave') || '').trim().slice(0, 200); } catch {}
    if (clave && iguales(await resumen(clave), a.clave)) {
      return privado(new Response(null, { status: 303, headers: { Location: p, 'Set-Cookie': `${COOKIE_PANEL}=${await valorSesion(a)}; Path=/; Max-Age=${DURACION}; HttpOnly; Secure; SameSite=Strict` } }));
    }
    await espera(1500); // frena los intentos a ciegas
    error = true;
  }
  return html(pagina('Administración', 'Escribe la contraseña del panel.', true, error), error ? 401 : 200);
};

export const config = { path: ['/gestion/*', '/_interno/*', '/admin.html'] };

const pagina = (titulo, texto, form, error = false) => `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} · Factoría Lab</title><meta name="robots" content="noindex, nofollow"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<style>
*{box-sizing:border-box;margin:0;padding:0}html,body{height:100%}
body{background:#0B0B0C;color:#fff;font:400 16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;display:grid;place-items:center;padding:24px}
main{width:100%;max-width:440px}h1{font-size:40px;letter-spacing:-.03em;line-height:1.05}p{margin-top:12px;opacity:.75}
form{margin-top:28px;display:flex;gap:10px;flex-wrap:wrap}
input{flex:1;min-width:180px;font:inherit;font-size:17px;padding:13px 15px;color:inherit;background:transparent;border:1.5px solid currentColor;border-radius:10px}
input:focus{outline:3px solid #4C6BFF;outline-offset:2px}
button{font:inherit;font-weight:700;font-size:17px;padding:13px 20px;border:0;border-radius:10px;background:#4C6BFF;color:#fff;cursor:pointer}
.err{color:#8FA3FF;font-weight:600;opacity:1}
</style></head><body><main>
<h1>${titulo}</h1><p>${texto}</p>
${form ? `<form method="post"><input name="clave" type="password" autocomplete="current-password" aria-label="Contraseña" placeholder="Contraseña" required autofocus><button type="submit">Entrar</button></form>
<p class="err" role="alert">${error ? 'Contraseña incorrecta.' : ''}</p>` : ''}
</main></body></html>`;
