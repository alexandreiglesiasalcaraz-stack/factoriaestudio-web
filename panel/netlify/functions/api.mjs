// API privada del panel. Exige sesión (contraseña + doble factor). Las claves de terceros nunca salen de aquí.
import { env, json, store, audit, str, mc, md5, EMAIL, netlify, gh, holded } from './_util.mjs';
import { session } from './_auth.mjs';
import { SITES } from './_ecosistema.mjs';
import { getStore } from '@netlify/blobs';
import { store as incStore, clean, nextId, plazos, listAll } from './_incidencias.mjs';

// Recursos de Holded que el panel puede leer (API v2). Escribir en Holded se hace en Holded.
const HOLDED = ['invoices', 'estimates', 'credit-notes', 'contacts', 'purchases', 'payments', 'treasury/accounts', 'taxes'];
const site = id => { const s = SITES[id]; if (!s) throw new Error('Web desconocida'); return s; };
const ruta = (s, path) => (s.carpeta ? s.carpeta + '/' : '') + path;
// Interruptor del tapón «Próximamente» de cada web: se guarda en los Netlify Blobs de ESA web
// (almacén «ajustes», clave «tapon»: "abierta" o "cerrada") y su función tapon.js lo lee al momento.
const ajustes = s => { if (!s.netlifyId) throw new Error('Web sin netlifyId'); const token = env('NETLIFY_API_TOKEN'); if (!token) throw new Error('Falta NETLIFY_API_TOKEN'); return getStore({ name: 'ajustes', siteID: s.netlifyId, token }); };
// Datos del panel guardados en el servidor (Netlify Blobs «datos»), con número de versión para no pisar
// cambios hechos desde otro dispositivo, y una copia por día en «copias» (se conservan todas).
const CLAVES = { panel: 'Datos del panel', 'lab-crm': 'Gestión de Factoría Lab' };
const clave = k => { if (!CLAVES[k]) throw new Error('Datos desconocidos'); return k; };
// Newsletter: una audiencia, una etiqueta por web
const lista = () => { const l = env('MAILCHIMP_LIST_ID'); if (!l) throw new Error('Falta MAILCHIMP_LIST_ID'); return l; };
async function segmento(etiqueta) {
  const d = await mc(`/lists/${lista()}/segments?type=static&count=1000&fields=segments.id,segments.name,segments.member_count`);
  return (d.segments || []).find(s => s.name === etiqueta) || null;
}
const editable = (s, path) => typeof path === 'string' && !path.includes('..') && s.editable.some(re => re.test(path));

export default async req => {
  const ses = session(req);
  if (!ses) return json({ error: 'No autorizado' }, 401);
  let b = {}; if (req.method === 'POST') { try { b = await req.json(); } catch {} } else b = Object.fromEntries(new URL(req.url).searchParams);
  try {
    switch (b.action) {
      case 'me': return json({ ok: true, user: ses.u, exp: ses.exp });

      // Ecosistema: registro de webs y estado de las conexiones (sin revelar claves)
      case 'ecosistema': return json({ sites: Object.fromEntries(Object.entries(SITES).map(([id, s]) => [id, { nombre: s.nombre, area: s.area, dominio: s.dominio, repo: s.repo, netlify: !!s.netlifyId, secreto: !!env('FE_SECRET_' + id.toUpperCase().replace(/-/g, '_')) }])), servicios: { netlify: !!env('NETLIFY_API_TOKEN'), github: !!env('GITHUB_TOKEN'), mailchimp: !!env('MAILCHIMP_API_KEY'), holded: !!env('HOLDED_API_KEY') } });

      // Publicaciones de cada web en Netlify
      case 'deploys': { const s = site(b.site); if (!s.netlifyId) return json({ deploys: [] }); const d = await netlify(`/sites/${s.netlifyId}/deploys?per_page=10`); return json({ deploys: d.map(x => ({ id: x.id, estado: x.state, ts: Date.parse(x.created_at), msg: x.title || x.commit_ref || '', url: x.deploy_ssl_url })) }); }
      case 'publicar': { const s = site(b.site); if (!s.netlifyId) throw new Error('Web sin netlifyId'); await netlify(`/sites/${s.netlifyId}/builds`, { method: 'POST' }); await audit(`Publicación lanzada: ${s.nombre}`, req); return json({ ok: true }); }

      // Tapón «Próximamente»: ver y cambiar si cada web está abierta al público
      case 'tapon.estado': { const out = {}; for (const [id, s] of Object.entries(SITES)) { try { out[id] = { estado: (await ajustes(s).get('tapon')) || 'sin-definir' }; } catch (e) { out[id] = { error: e.message }; } } return json({ tapon: out }); }
      case 'tapon.cambiar': { const s = site(b.site), abierta = b.abierta === true || b.abierta === 'true'; await ajustes(s).set('tapon', abierta ? 'abierta' : 'cerrada'); await audit(`${s.nombre}: ${abierta ? 'contraseña quitada (web abierta al público)' : 'contraseña puesta (acceso restringido)'}`, req); return json({ ok: true, estado: abierta ? 'abierta' : 'cerrada' }); }

      // Datos del panel (antes solo en el navegador)
      case 'datos.leer': { const k = clave(b.clave), r = await store('datos').getWithMetadata(k, { type: 'json' }); return json({ datos: r?.data ?? null, version: r?.metadata?.version || 0, ts: r?.metadata?.ts || null }); }
      case 'datos.guardar': {
        const k = clave(b.clave), st = store('datos'), prev = await st.getMetadata(k), v = prev?.metadata?.version || 0;
        if (b.version !== undefined && Number(b.version) !== v) return json({ error: 'Hay cambios más nuevos guardados desde otro dispositivo', conflicto: true, version: v }, 409);
        if (b.datos == null || typeof b.datos !== 'object') throw new Error('Datos vacíos');
        if (JSON.stringify(b.datos).length > 4.5e6) throw new Error('Los datos superan 4,5 MB');
        const ts = Date.now(); await st.setJSON(k, b.datos, { metadata: { version: v + 1, ts } });
        await store('copias').setJSON(`${k}/${new Date(ts).toISOString().slice(0, 10)}`, b.datos);
        return json({ ok: true, version: v + 1, ts });
      }
      case 'datos.copias': { const k = clave(b.clave), { blobs } = await store('copias').list({ prefix: k + '/' }); return json({ copias: blobs.map(x => x.key.slice(k.length + 1)).sort().reverse() }); }
      case 'datos.copia': { const k = clave(b.clave), dia = str(b.dia, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) throw new Error('Fecha no válida'); return json({ datos: await store('copias').get(`${k}/${dia}`, { type: 'json' }) }); }

      // Newsletter de cada web (etiqueta de la audiencia común)
      case 'newsletter.miembros': {
        const s = site(b.site), seg = await segmento(s.etiquetaNewsletter), out = [];
        if (seg) for (let off = 0; ; off += 1000) {
          const d = await mc(`/lists/${lista()}/segments/${seg.id}/members?count=1000&offset=${off}&fields=members.email_address,members.status,members.timestamp_opt,members.timestamp_signup,total_items`);
          for (const m of d.members || []) out.push({ email: m.email_address, estado: m.status, ts: Date.parse(m.timestamp_opt || m.timestamp_signup || '') || null });
          if (off + 1000 >= (d.total_items || 0)) break;
        }
        return json({ etiqueta: s.etiquetaNewsletter, miembros: out });
      }
      case 'newsletter.alta': {
        const s = site(b.site), emails = [...new Set((b.emails || []).map(x => str(x, 160).toLowerCase()).filter(x => EMAIL.test(x)))].slice(0, 500);
        for (const email of emails) {
          await mc(`/lists/${lista()}/members/${md5(email)}`, { method: 'PUT', body: { email_address: email, status_if_new: b.confirmar === false ? 'subscribed' : 'pending' } });
          await mc(`/lists/${lista()}/members/${md5(email)}/tags`, { method: 'POST', body: { tags: [{ name: s.etiquetaNewsletter, status: 'active' }] } });
        }
        await audit(`Newsletter ${s.nombre}: ${emails.length} altas`, req); return json({ ok: true, altas: emails.length });
      }
      case 'newsletter.baja': { const s = site(b.site), email = str(b.email, 160).toLowerCase(); if (!EMAIL.test(email)) throw new Error('Correo no válido'); await mc(`/lists/${lista()}/members/${md5(email)}/tags`, { method: 'POST', body: { tags: [{ name: s.etiquetaNewsletter, status: 'inactive' }] } }); if (b.todas) await mc(`/lists/${lista()}/members/${md5(email)}`, { method: 'PATCH', body: { status: 'unsubscribed' } }); await audit(`Newsletter ${s.nombre}: baja de ${email}`, req); return json({ ok: true }); }
      case 'newsletter.enviados': { const s = site(b.site), seg = await segmento(s.etiquetaNewsletter); const d = await mc(`/campaigns?status=sent&list_id=${lista()}&count=100&sort_field=send_time&sort_dir=DESC&fields=campaigns.id,campaigns.settings.subject_line,campaigns.send_time,campaigns.long_archive_url,campaigns.recipients.segment_opts,campaigns.emails_sent,campaigns.report_summary`); return json({ enviados: (d.campaigns || []).filter(x => !seg || x.recipients?.segment_opts?.saved_segment_id === seg.id).map(x => ({ id: x.id, asunto: x.settings?.subject_line, ts: Date.parse(x.send_time) || null, url: x.long_archive_url, enviados: x.emails_sent, aperturas: x.report_summary?.open_rate ?? null, clics: x.report_summary?.click_rate ?? null })) }); }
      case 'newsletter.enviar': {
        const s = site(b.site), asunto = str(b.asunto, 150), html = String(b.html || '');
        if (!asunto || !html) throw new Error('Falta asunto o contenido');
        if (html.length > 500000) throw new Error('El correo es demasiado grande');
        const seg = await segmento(s.etiquetaNewsletter); if (!seg) throw new Error(`Aún no hay suscriptores con la etiqueta ${s.etiquetaNewsletter}`);
        const replyTo = env('MAIL_REPLY_TO'); if (!replyTo) throw new Error('Falta MAIL_REPLY_TO (correo de respuesta verificado en Mailchimp)');
        const cmp = await mc('/campaigns', { method: 'POST', body: { type: 'regular', recipients: { list_id: lista(), segment_opts: { saved_segment_id: seg.id } }, settings: { subject_line: asunto, title: `${s.nombre} · ${asunto}`.slice(0, 100), from_name: s.remitente || s.nombre, reply_to: replyTo } } });
        await mc(`/campaigns/${cmp.id}/content`, { method: 'PUT', body: { html } });
        if (b.prueba) { await mc(`/campaigns/${cmp.id}/actions/test`, { method: 'POST', body: { test_emails: [replyTo], send_type: 'html' } }); return json({ ok: true, prueba: true, id: cmp.id }); }
        await mc(`/campaigns/${cmp.id}/actions/send`, { method: 'POST' });
        await audit(`Newsletter ${s.nombre} enviada: ${asunto}`, req); return json({ ok: true, id: cmp.id });
      }

      // Contenido: leer y guardar archivos permitidos del repositorio (cada guardado es un commit; Netlify publica solo)
      case 'contenido.lista': { const s = site(b.site); const t = await gh(`/repos/${s.repo}/git/trees/${s.rama}?recursive=1`); const pre = s.carpeta ? s.carpeta + '/' : ''; return json({ archivos: (t.tree || []).filter(x => x.type === 'blob' && x.path.startsWith(pre)).map(x => x.path.slice(pre.length)).filter(p => editable(s, p)).sort() }); }
      case 'contenido.leer': { const s = site(b.site); if (!editable(s, b.path)) throw new Error('Archivo no editable'); const f = await gh(`/repos/${s.repo}/contents/${ruta(s, b.path)}?ref=${s.rama}`); return json({ path: b.path, sha: f.sha, contenido: Buffer.from(f.content, 'base64').toString('utf8') }); }
      case 'contenido.guardar': { const s = site(b.site); if (!editable(s, b.path)) throw new Error('Archivo no editable'); const r = await gh(`/repos/${s.repo}/contents/${ruta(s, b.path)}`, { method: 'PUT', body: { message: str(b.mensaje, 120) || `Panel: actualiza ${b.path}`, content: Buffer.from(String(b.contenido ?? ''), 'utf8').toString('base64'), sha: b.sha, branch: s.rama } }); await audit(`Editado ${b.path} en ${s.nombre}`, req); return json({ ok: true, sha: r.content?.sha }); }

      // Formularios recibidos de todas las webs
      case 'entradas': { const st = store('entradas'), { blobs } = await st.list(b.site ? { prefix: b.site + '/' } : {}); const items = (await Promise.all(blobs.slice(-300).map(x => st.get(x.key, { type: 'json' }).then(v => v && { key: x.key, ...v })))).filter(Boolean); return json({ entradas: items.sort((a, c) => c.ts - a.ts) }); }
      case 'entrada.estado': { const st = store('entradas'), v = await st.get(str(b.key, 200), { type: 'json' }); if (!v) throw new Error('No existe'); v.estado = ['nueva', 'vista', 'resuelta'].includes(b.estado) ? b.estado : 'vista'; await st.setJSON(b.key, v); return json({ ok: true }); }

      // Incidencias de todas las áreas (mismo modelo que la web)
      case 'incidencias.list': return json({ incidencias: await listAll() });
      case 'incidencias.save': {
        const t = clean(b.incidencia || {}); if (!t.area) throw new Error('Falta el área');
        const st = incStore(); let id = str(b.incidencia?.id, 20); const prev = id ? await st.get(id, { type: 'json' }) : null;
        if (id && !prev) throw new Error('Incidencia no encontrada'); if (!id) id = await nextId();
        const now = Date.now(), inc = { ...(prev || {}), ...t, id, updated: now }; inc.fecha_entrada = prev?.fecha_entrada || t.fecha_entrada || now;
        const p = plazos(inc); inc.fecha_acuse ||= p.fecha_acuse; inc.fecha_limite ||= p.fecha_limite;
        await st.setJSON(id, inc); return json({ incidencia: inc });
      }

      // Newsletter: una audiencia, una etiqueta por web
      case 'newsletter.resumen': { const d = await mc(`/lists/${env('MAILCHIMP_LIST_ID')}/segments?type=static&count=100&fields=segments.name,segments.member_count`); return json({ etiquetas: (d.segments || []).map(x => ({ nombre: x.name, suscriptores: x.member_count })) }); }

      // Holded, solo lectura
      case 'holded': { const r = str(b.recurso, 40); if (!HOLDED.includes(r)) throw new Error('Recurso no permitido'); const q = new URLSearchParams(Object.entries(b.query || {}).map(([k, v]) => [str(k, 30), str(v, 60)])); return json(await holded(`/${r}${q.toString() ? '?' + q : ''}`)); }

      case 'auditoria': { const st = store('auditoria'), { blobs } = await st.list(); const keys = blobs.map(x => x.key).sort().slice(-100); return json({ auditoria: (await Promise.all(keys.map(k => st.get(k, { type: 'json' })))).filter(Boolean).reverse() }); }
      default: return json({ error: 'Acción desconocida' }, 400);
    }
  } catch (e) { return json({ error: e.message || 'Error' }, 502); }
};
