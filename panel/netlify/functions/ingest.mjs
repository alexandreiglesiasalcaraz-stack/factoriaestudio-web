// Entrada interna del ecosistema. Solo la llaman las funciones «enlace» de cada web, nunca un navegador.
// Cada petición va firmada: X-FE-Site, X-FE-Ts y X-FE-Firma = HMAC-SHA256(secreto de la web, `${ts}.${cuerpo}`).
// Tipos: formulario · suscripcion · incidencia
import { env, json, store, same, hmac, rid, str, EMAIL, mc, md5 } from './_util.mjs';
import { SITES, secretVar } from './_ecosistema.mjs';
import { store as incStore, clean, nextId, plazos } from './_incidencias.mjs';

export default async req => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const site = req.headers.get('x-fe-site') || '', ts = +(req.headers.get('x-fe-ts') || 0), firma = req.headers.get('x-fe-firma') || '';
  const cfg = SITES[site], secret = cfg && env(secretVar(site));
  const body = await req.text();
  if (!cfg || secret.length < 32 || Math.abs(Date.now() - ts) > 5 * 6e4 || body.length > 20000 || !same(firma, hmac(secret, `${ts}.${body}`))) return json({ error: 'No autorizado' }, 401);
  let e; try { e = JSON.parse(body); } catch { return json({ error: 'JSON no válido' }, 400); }
  const now = Date.now();

  if (e.tipo === 'suscripcion') {
    const email = str(e.email, 160).toLowerCase();
    if (!EMAIL.test(email)) return json({ error: 'Correo no válido' }, 400);
    const list = env('MAILCHIMP_LIST_ID');
    await mc(`/lists/${list}/members/${md5(email)}`, { method: 'PUT', body: { email_address: email, status_if_new: 'pending' } }); // doble confirmación (RGPD)
    await mc(`/lists/${list}/members/${md5(email)}/tags`, { method: 'POST', body: { tags: [{ name: cfg.etiquetaNewsletter, status: 'active' }] } });
    return json({ ok: true });
  }

  if (e.tipo === 'incidencia') {
    const area = cfg.areaIncidencias || str(e.area, 20);
    const t = clean({ ...e.datos, area, canal: 'web', estado: 'nuevo', proyecto: e.datos?.proyecto || cfg.nombre, fecha_entrada: now, historial: [{ ts: now, autor: cfg.nombre, texto: `Recibida desde la web ${cfg.nombre}.` }] });
    if (!t.area || !t.asunto) return json({ error: 'Falta el asunto' }, 400);
    const id = await nextId(), inc = { ...t, id, ...plazos(t), updated: now };
    await incStore().setJSON(id, inc);
    return json({ ok: true, id });
  }

  if (e.tipo === 'formulario') {
    const datos = Object.fromEntries(Object.entries(e.datos || {}).slice(0, 30).map(([k, v]) => [str(k, 40), str(v, 4000)]));
    await store('entradas').setJSON(`${site}/${now}-${rid()}`, { site, ts: now, formulario: str(e.formulario, 60), datos, estado: 'nueva' });
    return json({ ok: true });
  }
  return json({ error: 'Tipo desconocido' }, 400);
};
