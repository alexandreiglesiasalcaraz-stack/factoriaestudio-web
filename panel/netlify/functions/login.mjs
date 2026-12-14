// Inicio de sesión del panel: contraseña + código TOTP. Bloqueo de 15 minutos tras 5 fallos.
import { json, store, wait, audit, str } from './_util.mjs';
import { passOk, totpOk, issue, clear, configured } from './_auth.mjs';

export default async req => {
  if (req.method === 'DELETE') return json({ ok: true }, 200, { 'Set-Cookie': clear() });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  if (!configured()) return json({ error: 'El panel aún no está configurado (ver GUIA.md)' }, 503);
  const o = req.headers.get('origin'); if (!o || new URL(o).host !== new URL(req.url).host) return json({ error: 'Origen no permitido' }, 403);
  const st = store('seguridad'), now = Date.now();
  const f = (await st.get('fallos', { type: 'json' })) || { n: 0, desde: now };
  if (f.n >= 5 && now - f.desde < 15 * 6e4) { await wait(1000); return json({ error: 'Demasiados intentos. Espera 15 minutos.' }, 429); }
  let b = {}; try { b = await req.json(); } catch {}
  if (passOk(str(b.password, 200)) && totpOk(str(b.code, 6))) {
    await st.setJSON('fallos', { n: 0, desde: now });
    await audit('Inicio de sesión con doble factor', req);
    return json({ ok: true }, 200, { 'Set-Cookie': issue() });
  }
  await st.setJSON('fallos', now - f.desde > 15 * 6e4 ? { n: 1, desde: now } : { n: f.n + 1, desde: f.desde });
  await audit('Intento de acceso fallido', req);
  await wait(1500);
  return json({ error: 'Contraseña o código incorrectos' }, 401);
};
