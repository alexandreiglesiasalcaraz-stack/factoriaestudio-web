// API privada del panel. Exige sesión (contraseña + doble factor). Las claves de terceros nunca salen de aquí.
import { env, json, store, audit, str, mc, netlify, gh, holded } from './_util.mjs';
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

      // Contenido: leer y guardar archivos permitidos del repositorio (cada guardado es un commit; Netlify publica solo)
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
