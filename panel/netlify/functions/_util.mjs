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

// ---- Holded (API v2, solo lectura desde el panel) ----
export async function holded(path) {
  const key = env('HOLDED_API_KEY'); if (!key) throw new Error('Falta HOLDED_API_KEY');
  const r = await fetch('https://api.holded.com/api/v2' + path, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' } });
  if (!r.ok) throw new Error('Holded respondió ' + r.status);
  return r.json();
}
