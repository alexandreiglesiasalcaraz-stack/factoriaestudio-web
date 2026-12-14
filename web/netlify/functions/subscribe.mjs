// Alta pública en la newsletter desde el formulario de la web.
// Usa doble confirmación (status "pending"): Mailchimp envía un correo para confirmar, como pide el RGPD.
import { mc, env, hash, EMAIL, json } from './_mailchimp.mjs';

export default async req => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  let email = '', website = '';
  try { ({ email = '', website = '' } = await req.json()); } catch {}
  if (website) return json({ ok: true }); // trampa para bots: se ignora sin avisar
  email = String(email).trim().toLowerCase();
  if (!EMAIL.test(email)) return json({ error: 'Correo no válido' }, 400);
  try {
    await mc(`/lists/${env('MAILCHIMP_LIST_ID')}/members/${hash(email)}`, {
      method: 'PUT', body: { email_address: email, status_if_new: 'pending' }
    });
    return json({ ok: true });
  } catch (e) {
    return json({ error: 'No se pudo completar la suscripción' }, 502);
  }
};
