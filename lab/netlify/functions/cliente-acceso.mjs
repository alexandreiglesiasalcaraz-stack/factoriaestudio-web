// Comprueba el usuario y la contraseña del área de cliente de demostración, en el servidor.
// Así ni el usuario ni la contraseña (ni su resumen) aparecen en el código que descarga el visitante.
// Variables de entorno en Netlify:
//   CLIENTE_DEMO_USUARIO        el usuario de demostración (en minúsculas)
//   CLIENTE_DEMO_CLAVE_SHA256   el resumen SHA-256 (hex) de su contraseña
import crypto from 'node:crypto';

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const env = k => (process.env[k] || '').trim();
const norm = u => String(u ?? '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 60);
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const espera = ms => new Promise(r => setTimeout(r, ms));

export default async req => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const o = req.headers.get('origin');
  let mismo = false; try { mismo = !!o && new URL(o).host === new URL(req.url).host; } catch {}
  if (!mismo) return json({ error: 'Origen no permitido' }, 403);
  const usuario = norm(env('CLIENTE_DEMO_USUARIO')), clave = env('CLIENTE_DEMO_CLAVE_SHA256').toLowerCase();
  if (!usuario || !/^[a-f0-9]{64}$/.test(clave)) return json({ ok: false, error: 'Acceso no disponible' }, 503);
  let b = {}; try { b = await req.json(); } catch {}
  const p = String(b.p ?? '').slice(0, 200);
  const ok = igual(norm(b.u), usuario) & igual(crypto.createHash('sha256').update(p, 'utf8').digest('hex'), clave);
  if (!ok) { await espera(1200); return json({ ok: false }, 401); }
  return json({ ok: true });
};
