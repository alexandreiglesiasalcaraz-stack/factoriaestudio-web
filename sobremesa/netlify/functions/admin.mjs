// Kit del ecosistema · panel de administración de ESTA web (/admin/).
// GET    → { configurado }                POST { password } → entra (cookie de sesión de 8 horas)
// DELETE → sale                            POST { action, … } con sesión → acciones del panel
// Bloqueo de 15 minutos tras 5 contraseñas incorrectas. Todo queda en el registro de esta web.
import { env, json, str, EMAIL, store, wait, same, mismoOrigen, configurado, emitir, borrar, sesion, registro, mc, md5, lista, etiqueta, alta, sitio } from './_kit.mjs';
import { getStore } from '@netlify/blobs';

const COLECCION = /^[a-z0-9-]{1,40}$/, DATOS = /^[a-z0-9-]{1,40}$/;
const todos = async (st, prefix) => { const { blobs } = await st.list(prefix ? { prefix } : {}); return (await Promise.all(blobs.map(x => st.get(x.key, { type: 'json' }).then(v => v && { key: x.key, ...v })))).filter(Boolean); };

async function segmento() {
  const d = await mc(`/lists/${lista()}/segments?type=static&count=1000&fields=segments.id,segments.name`);
  return (d.segments || []).find(s => s.name === etiqueta()) || null;
}

export default async req => {
  if (req.method === 'GET') return json({ configurado: configurado(), sesion: !!sesion(req) });
  if (req.method === 'DELETE') return json({ ok: true }, 200, { 'Set-Cookie': borrar() });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  if (!mismoOrigen(req)) return json({ error: 'Origen no permitido' }, 403);
  if (!configurado()) return json({ error: 'Falta ADMIN_PASSWORD en las variables de esta web en Netlify' }, 503);
  let b = {}; try { b = await req.json(); } catch {}

  // Entrar
  if (b.password !== undefined) {
    const st = store('seguridad'), now = Date.now(), f = (await st.get('fallos', { type: 'json' })) || { n: 0, desde: now };
    if (f.n >= 5 && now - f.desde < 15 * 6e4) { await wait(1000); return json({ error: 'Demasiados intentos. Espera 15 minutos.' }, 429); }
    if (same(str(b.password, 200), env('ADMIN_PASSWORD'))) { await st.setJSON('fallos', { n: 0, desde: now }); await registro('Inicio de sesión'); return json({ ok: true }, 200, { 'Set-Cookie': emitir() }); }
    await st.setJSON('fallos', now - f.desde > 15 * 6e4 ? { n: 1, desde: now } : { n: f.n + 1, desde: f.desde });
    await registro('Contraseña incorrecta'); await wait(1200);
    return json({ error: 'Contraseña incorrecta' }, 401);
  }

  if (!sesion(req)) return json({ error: 'No autorizado' }, 401);
  try {
    switch (b.action) {
      case 'me': return json({ ok: true, web: sitio() });

      // Formularios recibidos en esta web
      case 'formularios.lista': return json({ formularios: (await todos(store('formularios'))).sort((a, c) => c.ts - a.ts).slice(0, 500) });
      case 'formularios.estado': { const st = store('formularios'), k = str(b.key, 120), v = await st.get(k, { type: 'json' }); if (!v) throw new Error('No existe'); v.estado = ['nueva', 'vista', 'resuelta'].includes(b.estado) ? b.estado : 'vista'; await st.setJSON(k, v); return json({ ok: true }); }
      case 'formularios.borrar': { await store('formularios').delete(str(b.key, 120)); await registro('Formulario borrado'); return json({ ok: true }); }

      // Newsletter de esta web (su etiqueta en la audiencia común de Mailchimp)
      case 'newsletter.miembros': {
        const seg = await segmento(), out = [];
        if (seg) for (let off = 0; ; off += 1000) {
          const d = await mc(`/lists/${lista()}/segments/${seg.id}/members?count=1000&offset=${off}&fields=members.email_address,members.status,members.timestamp_opt,members.timestamp_signup,total_items`);
          for (const m of d.members || []) out.push({ email: m.email_address, estado: m.status, ts: Date.parse(m.timestamp_opt || m.timestamp_signup || '') || null });
          if (off + 1000 >= (d.total_items || 0)) break;
        }
        return json({ etiqueta: etiqueta(), miembros: out });
      }
      case 'newsletter.alta': { const emails = [...new Set((b.emails || []).map(x => str(x, 160).toLowerCase()).filter(x => EMAIL.test(x)))].slice(0, 500); for (const e of emails) await alta(e, true); await registro(`Newsletter: ${emails.length} altas`); return json({ ok: true, altas: emails.length }); }
      case 'newsletter.baja': { const e = str(b.email, 160).toLowerCase(); if (!EMAIL.test(e)) throw new Error('Correo no válido'); await mc(`/lists/${lista()}/members/${md5(e)}/tags`, { method: 'POST', body: { tags: [{ name: etiqueta(), status: 'inactive' }] } }); await registro(`Newsletter: baja de ${e}`); return json({ ok: true }); }
      case 'newsletter.enviados': { const seg = await segmento(); const d = await mc(`/campaigns?status=sent&list_id=${lista()}&count=100&sort_field=send_time&sort_dir=DESC&fields=campaigns.id,campaigns.settings.subject_line,campaigns.send_time,campaigns.long_archive_url,campaigns.recipients.segment_opts,campaigns.emails_sent,campaigns.report_summary`); return json({ enviados: (d.campaigns || []).filter(x => seg && x.recipients?.segment_opts?.saved_segment_id === seg.id).map(x => ({ id: x.id, asunto: x.settings?.subject_line, ts: Date.parse(x.send_time) || null, url: x.long_archive_url, enviados: x.emails_sent, aperturas: x.report_summary?.open_rate ?? null, clics: x.report_summary?.click_rate ?? null })) }); }
      case 'newsletter.enviar': {
        const asunto = str(b.asunto, 150), html = String(b.html || '');
        if (!asunto || !html) throw new Error('Falta asunto o contenido');
        if (html.length > 500000) throw new Error('El correo es demasiado grande');
        const seg = await segmento(); if (!seg) throw new Error('Aún no hay suscriptores de esta web');
        const replyTo = env('MAIL_REPLY_TO'); if (!replyTo) throw new Error('Falta MAIL_REPLY_TO (correo de respuesta verificado en Mailchimp)');
        const c = await mc('/campaigns', { method: 'POST', body: { type: 'regular', recipients: { list_id: lista(), segment_opts: { saved_segment_id: seg.id } }, settings: { subject_line: asunto, title: asunto.slice(0, 100), from_name: env('MAIL_FROM_NAME') || str(b.remitente, 80) || sitio(), reply_to: replyTo } } });
        await mc(`/campaigns/${c.id}/content`, { method: 'PUT', body: { html } });
        if (b.prueba) { await mc(`/campaigns/${c.id}/actions/test`, { method: 'POST', body: { test_emails: [replyTo], send_type: 'html' } }); return json({ ok: true, prueba: true }); }
        await mc(`/campaigns/${c.id}/actions/send`, { method: 'POST' }); await registro(`Newsletter enviada: ${asunto}`);
        return json({ ok: true, id: c.id });
      }

      // Contenido publicado en esta web (publicaciones, episodios…): una colección = una lista de elementos
      case 'contenido.leer': { const c = str(b.coleccion, 40); if (!COLECCION.test(c)) throw new Error('Colección no válida'); const r = await store('contenido').getWithMetadata(c, { type: 'json' }); return json({ items: r?.data ?? null, version: r?.metadata?.version || 0 }); }
      case 'contenido.guardar': {
        const c = str(b.coleccion, 40); if (!COLECCION.test(c)) throw new Error('Colección no válida');
        if (!Array.isArray(b.items)) throw new Error('Lista no válida');
        const st = store('contenido'), prev = await st.getMetadata(c), v = prev?.metadata?.version || 0;
        if (b.version !== undefined && Number(b.version) !== v) return json({ error: 'Hay cambios más nuevos guardados desde otro dispositivo. Recarga.', conflicto: true }, 409);
        if (JSON.stringify(b.items).length > 4e6) throw new Error('Demasiado grande');
        await st.setJSON(c, b.items, { metadata: { version: v + 1, ts: Date.now() } });
        await store('copias').setJSON(`contenido-${c}/${new Date().toISOString().slice(0, 10)}`, b.items);
        await registro(`Contenido «${c}» guardado (${b.items.length} elementos)`);
        return json({ ok: true, version: v + 1 });
      }

      // Datos de trabajo del panel de esta web (por ejemplo, la gestión de clientes de Lab)
      case 'datos.leer': { const k = str(b.clave, 40); if (!DATOS.test(k)) throw new Error('Clave no válida'); const r = await store('datos').getWithMetadata(k, { type: 'json' }); return json({ datos: r?.data ?? null, version: r?.metadata?.version || 0 }); }
      case 'datos.guardar': {
        const k = str(b.clave, 40); if (!DATOS.test(k)) throw new Error('Clave no válida');
        const st = store('datos'), prev = await st.getMetadata(k), v = prev?.metadata?.version || 0;
        if (b.version !== undefined && Number(b.version) !== v) return json({ error: 'Hay cambios más nuevos guardados desde otro dispositivo', conflicto: true }, 409);
        if (b.datos == null || typeof b.datos !== 'object') throw new Error('Datos vacíos');
        if (JSON.stringify(b.datos).length > 4.5e6) throw new Error('Los datos superan 4,5 MB');
        await st.setJSON(k, b.datos, { metadata: { version: v + 1, ts: Date.now() } });
        await store('copias').setJSON(`${k}/${new Date().toISOString().slice(0, 10)}`, b.datos);
        return json({ ok: true, version: v + 1 });
      }

      // Acceso restringido de esta web (lo lee netlify/edge-functions/tapon.js)
      case 'acceso.estado': return json({ estado: (await getStore('ajustes').get('tapon')) || 'sin-definir' });
      case 'acceso.cambiar': { const abierta = b.abierta === true; await getStore('ajustes').set('tapon', abierta ? 'abierta' : 'cerrada'); await registro(abierta ? 'Web abierta al público' : 'Web con contraseña'); return json({ ok: true, estado: abierta ? 'abierta' : 'cerrada' }); }

      case 'registro': { const st = store('registro'), { blobs } = await st.list(); const ks = blobs.map(x => x.key).sort().slice(-100); return json({ registro: (await Promise.all(ks.map(k => st.get(k, { type: 'json' })))).filter(Boolean).reverse() }); }
      default: return json({ error: 'Acción desconocida' }, 400);
    }
  } catch (e) { return json({ error: e.message || 'Error' }, 502); }
};
