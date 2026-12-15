// Entrada interna de la matriz. Solo la llaman las funciones «enlace» de cada web, nunca un navegador.
// Cada petición va firmada: X-FE-Site, X-FE-Ts y X-FE-Firma = HMAC-SHA256(secreto de la web, `${ts}.${cuerpo}`).
// Solo recibe lo común del grupo: incidencias (INC) y reclamaciones (REC). Formularios y newsletter
// se quedan en cada web y se gestionan en su propio panel /admin/.
import { env, json, same, hmac } from './_util.mjs';
import { SITES, secretVar } from './_ecosistema.mjs';
import { store as incStore, clean, nextId, plazos } from './_incidencias.mjs';
import { store as recStore, nextId as nextRec, desdeWeb } from './_reclamaciones.mjs';

export default async req => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const site = req.headers.get('x-fe-site') || '', ts = +(req.headers.get('x-fe-ts') || 0), firma = req.headers.get('x-fe-firma') || '';
  const cfg = SITES[site], secret = cfg ? env(secretVar(site)) : '';
  const body = await req.text();
  if (!cfg || secret.length < 32 || Math.abs(Date.now() - ts) > 5 * 6e4 || body.length > 20000 || !same(firma, hmac(secret, `${ts}.${body}`))) return json({ error: 'No autorizado' }, 401);
  let e; try { e = JSON.parse(body); } catch { return json({ error: 'JSON no válido' }, 400); }
  const now = Date.now();

  if (e.tipo === 'incidencia') {
    const t = clean({ ...e.datos, area: cfg.areaIncidencias || e.datos?.area, canal: 'web', estado: 'nuevo', proyecto: e.datos?.proyecto || cfg.nombre, fecha_entrada: now, historial: [{ ts: now, autor: cfg.nombre, texto: `Recibida desde la web ${cfg.nombre}.` }] });
    if (!t.area || !t.asunto) return json({ error: 'Falta el asunto' }, 400);
    const id = await nextId(), inc = { ...t, id, ...plazos(t), updated: now };
    await incStore().setJSON(id, inc);
    return json({ ok: true, id });
  }

  if (e.tipo === 'reclamacion') {
    const r = desdeWeb(site, cfg.nombre, e.datos, now);
    if (!r.descripcion || !r.email) return json({ error: 'Faltan los hechos o el correo' }, 400);
    const id = await nextRec();
    await recStore().setJSON(id, { ...r, id });
    return json({ ok: true, id });
  }
  return json({ error: 'Tipo desconocido' }, 400);
};
