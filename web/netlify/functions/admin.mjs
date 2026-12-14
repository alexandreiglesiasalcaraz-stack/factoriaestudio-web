// Acciones del panel de administración. Todas exigen ADMIN_PASSWORD (comprobada aquí, en el servidor).
//   subscribers  → lista de suscriptores
//   add          → añade correos { emails: [...] }
//   remove       → da de baja un correo { email }
//   send         → crea y envía una campaña { subject, title, html }
//   ping         → solo comprueba la contraseña
//   incidencias.list / incidencias.save { incidencia } → incidencias de LAB, Proyectos y Producciones
import crypto from 'node:crypto';
import { mc, env, hash, EMAIL, json } from './_mailchimp.mjs';
import { store, clean, nextId, plazos, listAll } from './_incidencias.mjs';

const same = (a, b) => { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };
const wait = ms => new Promise(r => setTimeout(r, ms));

export default async req => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  let b = {};
  try { b = await req.json(); } catch {}
  const pass = env('ADMIN_PASSWORD');
  if (pass.length < 12) return json({ error: 'Configura ADMIN_PASSWORD con 12 caracteres o más' }, 503);
  if (!same(b.password || '', pass)) { await wait(1500); return json({ error: 'No autorizado' }, 401); }
  const list = env('MAILCHIMP_LIST_ID');

  try {
    if (b.action === 'ping') return json({ ok: true });
    if (b.action === 'incidencias.list') return json({ incidencias: await listAll() });
    if (b.action === 'incidencias.save') {
      const t = clean(b.incidencia || {});
      if (!t.area) return json({ error: 'Falta el área' }, 400);
      const st = store();
      let id = String(b.incidencia?.id || '');
      const prev = id ? await st.get(id, { type: 'json' }) : null;
      if (id && !prev) return json({ error: 'Incidencia no encontrada' }, 404);
      if (!id) id = await nextId();
      const now = Date.now();
      const inc = { ...(prev || {}), ...t, id, updated: now };
      inc.fecha_entrada = prev?.fecha_entrada || t.fecha_entrada || now;
      const p = plazos(inc);
      if (!inc.fecha_acuse) inc.fecha_acuse = p.fecha_acuse;
      if (!inc.fecha_limite) inc.fecha_limite = p.fecha_limite;
      await st.setJSON(id, inc);
      return json({ incidencia: inc });
    }
    if (b.action === 'subscribers') {
      const out = [];
      for (let offset = 0; ; offset += 1000) {
        const d = await mc(`/lists/${list}/members?count=1000&offset=${offset}&fields=members.email_address,members.status,members.timestamp_opt,members.timestamp_signup,total_items`);
        for (const m of d.members || []) if (m.status === 'subscribed' || m.status === 'pending') out.push({ email: m.email_address, status: m.status, ts: Date.parse(m.timestamp_opt || m.timestamp_signup || '') || null });
        if (offset + 1000 >= (d.total_items || 0)) break;
      }
      return json({ subscribers: out });
    }
    if (b.action === 'add') {
      const emails = [...new Set((b.emails || []).map(x => String(x).trim().toLowerCase()).filter(x => EMAIL.test(x)))];
      let n = 0;
      for (const email of emails) {
        await mc(`/lists/${list}/members/${hash(email)}`, { method: 'PUT', body: { email_address: email, status_if_new: 'subscribed' } });
        n++;
      }
      return json({ added: n });
    }
    if (b.action === 'remove') {
      const email = String(b.email || '').trim().toLowerCase();
      await mc(`/lists/${list}/members/${hash(email)}`, { method: 'PATCH', body: { status: 'unsubscribed' } });
      return json({ ok: true });
    }
    if (b.action === 'send') {
      if (!b.subject || !b.html) return json({ error: 'Falta asunto o contenido' }, 400);
      const c = await mc('/campaigns', { method: 'POST', body: {
        type: 'regular',
        recipients: { list_id: list },
        settings: { subject_line: String(b.subject).slice(0, 150), title: String(b.title || b.subject).slice(0, 100), from_name: env('MAIL_FROM_NAME') || 'Factoría Estudio', reply_to: env('MAIL_REPLY_TO') }
      } });
      await mc(`/campaigns/${c.id}/content`, { method: 'PUT', body: { html: b.html } });
      await mc(`/campaigns/${c.id}/actions/send`, { method: 'POST' });
      return json({ ok: true, id: c.id, archive: c.long_archive_url || c.archive_url || null });
    }
    return json({ error: 'Acción desconocida' }, 400);
  } catch (e) {
    return json({ error: e.message || 'Error' }, 502);
  }
};
