// Kit del ecosistema · función «enlace» (va en cada web: Factoría Estudio, Factoría LAB, Contraste, Sobremesa).
// Recibe los formularios de ESTA web y los reenvía, firmados, al servidor privado del panel.
// El visitante solo habla con su propia web: no ve el panel, ni su dirección, ni ninguna clave.
//
// Variables de entorno de cada web en Netlify:
//   FE_SITE_ID     factoria-estudio · factoria-lab · contraste · sobremesa
//   FE_HUB_URL     https://admin.factoriaestudio.com   (la dirección del panel)
//   FE_HUB_SECRET  el secreto de esta web (el mismo valor que FE_SECRET_<WEB> en el panel)
import crypto from 'node:crypto';

const env = k => (process.env[k] || '').trim();
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const str = (v, n) => String(v ?? '').trim().slice(0, n);
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

export default async req => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const o = req.headers.get('origin');
  let mismo = false; try { mismo = !!o && new URL(o).host === new URL(req.url).host; } catch {}
  if (!mismo) return json({ error: 'Origen no permitido' }, 403);
  let b = {}; try { b = await req.json(); } catch {}
  if (b.website) return json({ ok: true }); // trampa para bots: se ignora sin avisar

  let evento;
  if (b.tipo === 'suscripcion') {
    const email = str(b.email, 160).toLowerCase();
    if (!EMAIL.test(email)) return json({ error: 'Correo no válido' }, 400);
    evento = { tipo: 'suscripcion', email };
  } else if (b.tipo === 'incidencia') {
    const d = b.datos || {};
    if (!str(d.asunto, 160)) return json({ error: 'Cuéntanos qué ha pasado' }, 400);
    evento = { tipo: 'incidencia', datos: { asunto: str(d.asunto, 160), descripcion: str(d.descripcion, 5000), nombre: str(d.nombre, 120), email: str(d.email, 160), referencia: str(d.referencia, 160), prioridad: ['baja', 'media', 'alta'].includes(d.prioridad) ? d.prioridad : 'media' } };
  } else {
    const datos = Object.fromEntries(Object.entries(b.datos || {}).slice(0, 30).map(([k, v]) => [str(k, 40), str(v, 4000)]));
    if (!Object.values(datos).some(Boolean)) return json({ error: 'El formulario está vacío' }, 400);
    evento = { tipo: 'formulario', formulario: str(b.formulario, 60) || 'contacto', datos };
  }

  const site = env('FE_SITE_ID'), hub = env('FE_HUB_URL'), secret = env('FE_HUB_SECRET');
  if (!site || !hub || secret.length < 32) return json({ error: 'Formulario no disponible todavía' }, 503);
  const body = JSON.stringify(evento), ts = Date.now();
  const firma = crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');
  try {
    const r = await fetch(hub.replace(/\/$/, '') + '/.netlify/functions/ingest', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-FE-Site': site, 'X-FE-Ts': String(ts), 'X-FE-Firma': firma }, body });
    if (!r.ok) throw new Error();
    const d = await r.json().catch(() => ({}));
    return json({ ok: true, ...(d.id ? { id: d.id } : {}) });
  } catch {
    return json({ error: 'No se pudo enviar. Inténtalo de nuevo en unos minutos.' }, 502);
  }
};
