// Utilidades compartidas para hablar con la API de Mailchimp (v3).
// Variables de entorno (se configuran en Netlify, nunca en el código):
//   MAILCHIMP_API_KEY   clave de la API, termina en -usXX
//   MAILCHIMP_LIST_ID   id de la audiencia (lista)
//   ADMIN_PASSWORD      contraseña del panel de administración
//   MAIL_FROM_NAME      nombre del remitente (p. ej. Factoría Estudio)
//   MAIL_REPLY_TO       correo de respuesta, verificado en Mailchimp
import crypto from 'node:crypto';

export const env = k => (process.env[k] || '').trim();

export async function mc(path, { method = 'GET', body } = {}) {
  const key = env('MAILCHIMP_API_KEY');
  const dc = key.split('-')[1];
  if (!key || !dc) throw new Error('Falta MAILCHIMP_API_KEY');
  const res = await fetch(`https://${dc}.api.mailchimp.com/3.0${path}`, {
    method,
    headers: { Authorization: 'Basic ' + Buffer.from('fe:' + key).toString('base64'), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) { const e = new Error(data.detail || data.title || 'Error de Mailchimp'); e.status = res.status; e.title = data.title; throw e; }
  return data;
}

export const hash = email => crypto.createHash('md5').update(email.toLowerCase()).digest('hex');
export const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
export const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
