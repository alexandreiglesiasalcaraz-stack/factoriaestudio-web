// Sesión del panel: contraseña + código de 6 cifras (TOTP, RFC 6238) comprobados aquí, en el servidor.
// Variables: ADMIN_PASSWORD (6+ caracteres; mejor 16+), PANEL_SESSION_SECRET (32+ caracteres) y, opcional, ADMIN_TOTP_SECRET
// (base32, ver GUIA). Sin ADMIN_TOTP_SECRET el panel entra solo con contraseña; al ponerlo, vuelve el doble factor.
import crypto from 'node:crypto';
import { env, same, hmac } from './_util.mjs';

const COOKIE = '__Host-fe_sess';
const HOURS = 8;

const b32 = s => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '', out = []; for (const c of s.replace(/=+$/, '').toUpperCase().replace(/\s/g, '')) { const v = A.indexOf(c); if (v < 0) throw new Error('Secreto TOTP no válido'); bits += v.toString(2).padStart(5, '0'); } for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return Buffer.from(out); };
const hotp = (key, counter) => { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(counter)); const h = crypto.createHmac('sha1', key).update(b).digest(); const o = h[h.length - 1] & 15; return String(((h.readUInt32BE(o) & 0x7fffffff) % 1e6)).padStart(6, '0'); };
export const dosPasos = () => env('ADMIN_TOTP_SECRET').length >= 16;
export const totpOk = (code, now = Date.now()) => {
  if (!dosPasos()) return true;
  const key = b32(env('ADMIN_TOTP_SECRET')), t = Math.floor(now / 30000);
  return /^\d{6}$/.test(code) && [-1, 0, 1].some(w => same(hotp(key, t + w), code));
};
export const passOk = p => { const real = env('ADMIN_PASSWORD'); return real.length >= 6 && same(p, real); };
export const configured = () => env('ADMIN_PASSWORD').length >= 6 && env('PANEL_SESSION_SECRET').length >= 32;

export const issue = () => {
  const payload = Buffer.from(JSON.stringify({ u: 'admin', exp: Date.now() + HOURS * 36e5 })).toString('base64url');
  const v = `${payload}.${hmac(env('PANEL_SESSION_SECRET'), payload)}`;
  return `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HOURS * 3600}`;
};
export const clear = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

// Devuelve la sesión o null. Las peticiones que cambian datos deben venir del propio panel.
export const session = req => {
  if (!configured()) return null;
  if (req.method !== 'GET') { const o = req.headers.get('origin'); if (!o || new URL(o).host !== new URL(req.url).host) return null; }
  const c = (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='));
  if (!c) return null;
  const [payload, sig] = c.slice(COOKIE.length + 1).split('.');
  if (!payload || !sig || !same(sig, hmac(env('PANEL_SESSION_SECRET'), payload))) return null;
  try { const s = JSON.parse(Buffer.from(payload, 'base64url').toString()); return s.exp > Date.now() ? s : null; } catch { return null; }
};
