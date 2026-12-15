// Kit del ecosistema · utilidades del servidor de cada web (Factoría Estudio, Factoría Lab, Contraste, Sobremesa).
// Cada web tiene su propio panel de administración (/admin/) y guarda sus datos en sus propios Netlify Blobs.
// Solo lo común (incidencias y reclamaciones) viaja, firmado, al panel superadmin de la matriz.
//
// Variables de entorno de cada web en Netlify:
//   ADMIN_PASSWORD        contraseña del panel de esta web
//   ADMIN_SESSION_SECRET  (opcional) secreto de las sesiones; si no está, se deriva de la contraseña
//   MAILCHIMP_API_KEY, MAILCHIMP_LIST_ID   newsletter (una audiencia común; cada web es una etiqueta)
//   MAIL_REPLY_TO         correo de respuesta verificado en Mailchimp (también recibe las pruebas)
//   FE_SITE_ID            factoria-estudio · factoria-lab · contraste · sobremesa (también es la etiqueta de la newsletter)
//   FE_HUB_URL, FE_HUB_SECRET   dirección y secreto del panel superadmin (incidencias y reclamaciones)
import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';

export const env = k => (process.env[k] || '').trim();
export const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });
export const str = (v, n) => String(v ?? '').trim().slice(0, n);
export const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
export const store = name => getStore({ name, consistency: 'strong' });
export const rid = () => crypto.randomBytes(6).toString('hex');
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const same = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(String(a)).digest(), crypto.createHash('sha256').update(String(b)).digest());
export const mismoOrigen = req => { const o = req.headers.get('origin'); return !!o && new URL(o).host === new URL(req.url).host; };
export const sitio = () => env('FE_SITE_ID') || 'web';

// ---- Sesión del panel de esta web (cookie httpOnly firmada, 8 horas) ----
const COOKIE = '__Host-adm', HORAS = 8;
const secreto = () => env('ADMIN_SESSION_SECRET') || crypto.createHash('sha256').update('adm:' + sitio() + ':' + env('ADMIN_PASSWORD')).digest('hex');
const firma = p => crypto.createHmac('sha256', secreto()).update(p).digest('hex');
export const configurado = () => env('ADMIN_PASSWORD').length >= 3;
export const emitir = () => { const p = Buffer.from(JSON.stringify({ exp: Date.now() + HORAS * 36e5 })).toString('base64url'); return `${COOKIE}=${p}.${firma(p)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HORAS * 3600}`; };
export const borrar = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export const sesion = req => {
  if (!configurado()) return null;
  const c = (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='));
  if (!c) return null;
  const [p, f] = c.slice(COOKIE.length + 1).split('.');
  if (!p || !f || !same(f, firma(p))) return null;
  try { const s = JSON.parse(Buffer.from(p, 'base64url').toString()); return s.exp > Date.now() ? s : null; } catch { return null; }
};
export const registro = async txt => { try { const ts = Date.now(); await store('registro').setJSON(`${ts}-${rid()}`, { ts, txt: str(txt, 300) }); } catch {} };

// ---- Mailchimp ----
export async function mc(path, { method = 'GET', body } = {}) {
  const key = env('MAILCHIMP_API_KEY'), dc = key.split('-')[1];
  if (!key || !dc) throw new Error('Falta MAILCHIMP_API_KEY');
  const r = await fetch(`https://${dc}.api.mailchimp.com/3.0${path}`, { method, headers: { Authorization: 'Basic ' + Buffer.from('fe:' + key).toString('base64'), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(), d = t ? JSON.parse(t) : {};
  if (!r.ok) throw new Error(d.detail || d.title || 'Error de Mailchimp');
  return d;
}
export const md5 = s => crypto.createHash('md5').update(s.toLowerCase()).digest('hex');
export const lista = () => { const l = env('MAILCHIMP_LIST_ID'); if (!l) throw new Error('Falta MAILCHIMP_LIST_ID'); return l; };
export const etiqueta = () => env('NEWSLETTER_ETIQUETA') || sitio();
export async function alta(email, confirmar = true) {
  await mc(`/lists/${lista()}/members/${md5(email)}`, { method: 'PUT', body: { email_address: email, status_if_new: confirmar ? 'pending' : 'subscribed' } });
  await mc(`/lists/${lista()}/members/${md5(email)}/tags`, { method: 'POST', body: { tags: [{ name: etiqueta(), status: 'active' }] } });
}

// ---- Envío firmado a la matriz (incidencias y reclamaciones) ----
export async function aMatriz(evento) {
  const hub = env('FE_HUB_URL'), secret = env('FE_HUB_SECRET');
  if (!hub || secret.length < 32) throw new Error('Conexión con la matriz sin configurar');
  const body = JSON.stringify(evento), ts = Date.now();
  const f = crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');
  const r = await fetch(hub.replace(/\/$/, '') + '/.netlify/functions/ingest', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-FE-Site': sitio(), 'X-FE-Ts': String(ts), 'X-FE-Firma': f }, body });
  if (!r.ok) throw new Error('La matriz no respondió');
  return r.json().catch(() => ({}));
}
