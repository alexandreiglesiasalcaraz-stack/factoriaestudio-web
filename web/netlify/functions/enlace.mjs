// Kit del ecosistema · función «enlace»: recibe los formularios públicos de ESTA web.
//   formulario   → se guarda en esta web (Netlify Blobs «formularios») y se gestiona en su panel /admin/
//   suscripcion  → alta en la newsletter con la etiqueta de esta web y doble confirmación (RGPD)
//   incidencia   → se envía, firmada, a la matriz (panel superadmin): ticket INC del área de esta web
//   reclamacion  → se envía, firmada, a la matriz: hoja de reclamación REC
// El visitante solo habla con su propia web: no ve la matriz, ni su dirección, ni ninguna clave.
import { json, str, EMAIL, store, rid, mismoOrigen, alta, aMatriz, sitio } from './_kit.mjs';

export default async req => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  if (!mismoOrigen(req)) return json({ error: 'Origen no permitido' }, 403);
  let b = {}; try { b = await req.json(); } catch {}
  if (b.website) return json({ ok: true }); // trampa para bots: se ignora sin avisar

  try {
    if (b.tipo === 'suscripcion') {
      const email = str(b.email, 160).toLowerCase();
      if (!EMAIL.test(email)) return json({ error: 'Correo no válido' }, 400);
      await alta(email, true);
      return json({ ok: true });
    }
    if (b.tipo === 'incidencia') {
      const d = b.datos || {};
      if (!str(d.asunto, 160)) return json({ error: 'Cuéntanos qué ha pasado' }, 400);
      const r = await aMatriz({ tipo: 'incidencia', datos: { asunto: str(d.asunto, 160), descripcion: str(d.descripcion, 5000), nombre: str(d.nombre, 120), email: str(d.email, 160), referencia: str(d.referencia, 160), prioridad: ['baja', 'media', 'alta'].includes(d.prioridad) ? d.prioridad : 'media' } });
      return json({ ok: true, ...(r.id ? { id: r.id } : {}) });
    }
    if (b.tipo === 'reclamacion') {
      const d = b.datos || {};
      if (!str(d.motivo, 4000) || !EMAIL.test(str(d.email, 160))) return json({ error: 'Faltan el motivo o un correo válido' }, 400);
      const r = await aMatriz({ tipo: 'reclamacion', datos: { nombre: str(d.nombre, 120), email: str(d.email, 160), telefono: str(d.telefono, 40), dni: str(d.dni, 20), motivo: str(d.motivo, 4000), solicitud: str(d.solicitud, 2000), referencia: str(d.referencia, 160) } });
      return json({ ok: true, ...(r.id ? { id: r.id } : {}) });
    }
    const datos = Object.fromEntries(Object.entries(b.datos || {}).slice(0, 30).map(([k, v]) => [str(k, 40), str(v, 4000)]));
    if (!Object.values(datos).some(Boolean)) return json({ error: 'El formulario está vacío' }, 400);
    const ts = Date.now();
    await store('formularios').setJSON(`${ts}-${rid()}`, { ts, web: sitio(), formulario: str(b.formulario, 60) || 'contacto', datos, estado: 'nueva' });
    return json({ ok: true });
  } catch (e) {
    return json({ error: 'No se pudo enviar. Inténtalo de nuevo en unos minutos.' }, 502);
  }
};
