// API privada del superadmin. Exige sesión. Solo lo común de la matriz: datos del panel (contabilidad,
// proveedores, reclamaciones, incidencias y compliance), bandejas que llegan de las webs y Holded en lectura.
// Formularios, newsletter, contenido y acceso de cada web se gestionan en el panel /admin/ de esa web.
import { json, store, str, holded } from './_util.mjs';
import { session } from './_auth.mjs';
import { store as incStore, clean, nextId, plazos, listAll } from './_incidencias.mjs';
import { listAll as reclamaciones } from './_reclamaciones.mjs';

// Recursos de Holded que el panel puede leer (API v2). Escribir en Holded se hace en Holded.
const HOLDED = ['invoices', 'estimates', 'credit-notes', 'contacts', 'purchases', 'payments', 'treasury/accounts', 'taxes'];
// Datos del panel guardados en el servidor (Netlify Blobs «datos»), con número de versión para no pisar
// cambios hechos desde otro dispositivo, y una copia por día en «copias» (se conservan todas).
const CLAVES = { panel: 'Datos del superadmin' };
const clave = k => { if (!CLAVES[k]) throw new Error('Datos desconocidos'); return k; };

export default async req => {
  const ses = session(req);
  if (!ses) return json({ error: 'No autorizado' }, 401);
  let b = {}; if (req.method === 'POST') { try { b = await req.json(); } catch {} } else b = Object.fromEntries(new URL(req.url).searchParams);
  try {
    switch (b.action) {
      case 'me': return json({ ok: true, user: ses.u, exp: ses.exp });

      // Datos del superadmin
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

      // Incidencias de todas las áreas (llegan desde las webs o se crean aquí)
      case 'incidencias.list': return json({ incidencias: await listAll() });
      case 'incidencias.save': {
        const t = clean(b.incidencia || {}); if (!t.area) throw new Error('Falta el área');
        const st = incStore(); let id = str(b.incidencia?.id, 20); const prev = id ? await st.get(id, { type: 'json' }) : null;
        if (id && !prev) throw new Error('Incidencia no encontrada'); if (!id) id = await nextId();
        const now = Date.now(), inc = { ...(prev || {}), ...t, id, updated: now }; inc.fecha_entrada = prev?.fecha_entrada || t.fecha_entrada || now;
        const p = plazos(inc); inc.fecha_acuse ||= p.fecha_acuse; inc.fecha_limite ||= p.fecha_limite;
        await st.setJSON(id, inc); return json({ incidencia: inc });
      }

      // Reclamaciones que llegan desde las webs
      case 'reclamaciones.list': return json({ reclamaciones: await reclamaciones() });

      // Holded, solo lectura
      case 'holded': { const r = str(b.recurso, 40); if (!HOLDED.includes(r)) throw new Error('Recurso no permitido'); const q = new URLSearchParams(Object.entries(b.query || {}).map(([k, v]) => [str(k, 30), str(v, 60)])); return json(await holded(`/${r}${q.toString() ? '?' + q : ''}`)); }

      case 'auditoria': { const st = store('auditoria'), { blobs } = await st.list(); const keys = blobs.map(x => x.key).sort().slice(-100); return json({ auditoria: (await Promise.all(keys.map(k => st.get(k, { type: 'json' })))).filter(Boolean).reverse() }); }
      default: return json({ error: 'Acción desconocida' }, 400);
    }
  } catch (e) { return json({ error: e.message || 'Error' }, 502); }
};
