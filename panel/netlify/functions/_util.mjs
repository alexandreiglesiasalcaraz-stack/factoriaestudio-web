// Utilidades del servidor del panel. Todas las claves llegan por variables de entorno.
import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';

export const env = k => (process.env[k] || '').trim();
export const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
export const store = name => getStore({ name, consistency: 'strong' });
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const same = (a, b) => { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };
export const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');
export const rid = () => crypto.randomBytes(6).toString('hex');
export const str = (v, n) => String(v ?? '').trim().slice(0, n);
export const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

// Registro de auditoría (quién hizo qué y cuándo)
export const audit = async (txt, req) => {
  try { const ts = Date.now(); await store('auditoria').setJSON(`${ts}-${rid()}`, { ts, txt: str(txt, 300), ip: req?.headers.get('x-nf-client-connection-ip') || '' }); } catch {}
};

// ---- Mailchimp (una sola audiencia; cada web es una etiqueta) ----
export async function mc(path, { method = 'GET', body } = {}) {
  const key = env('MAILCHIMP_API_KEY'), dc = key.split('-')[1];
  if (!key || !dc) throw new Error('Falta MAILCHIMP_API_KEY');
  const r = await fetch(`https://${dc}.api.mailchimp.com/3.0${path}`, { method, headers: { Authorization: 'Basic ' + Buffer.from('fe:' + key).toString('base64'), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(), d = t ? JSON.parse(t) : {};
  if (!r.ok) throw new Error(d.detail || d.title || 'Error de Mailchimp');
  return d;
}
export const md5 = s => crypto.createHash('md5').update(s.toLowerCase()).digest('hex');

// ---- Netlify (estado y publicación de cada web) ----
export async function netlify(path, { method = 'GET' } = {}) {
  const tok = env('NETLIFY_API_TOKEN'); if (!tok) throw new Error('Falta NETLIFY_API_TOKEN');
  const r = await fetch('https://api.netlify.com/api/v1' + path, { method, headers: { Authorization: 'Bearer ' + tok } });
  if (!r.ok) throw new Error('Netlify respondió ' + r.status);
  return r.json();
}

// ---- GitHub (leer y guardar archivos de cada web; cada cambio es un commit) ----
export async function gh(path, { method = 'GET', body } = {}) {
  const tok = env('GITHUB_TOKEN'); if (!tok) throw new Error('Falta GITHUB_TOKEN');
  const r = await fetch('https://api.github.com' + path, { method, headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'factoria-panel' }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || 'GitHub respondió ' + r.status);
  return d;
}

// ---- Holded (API v2, solo lectura desde el panel) ----
export async function holded(path) {
  const key = env('HOLDED_API_KEY'); if (!key) throw new Error('Falta HOLDED_API_KEY');
  const r = await fetch('https://api.holded.com/api/v2' + path, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' } });
  if (!r.ok) throw new Error('Holded respondió ' + r.status);
  return r.json();
}
