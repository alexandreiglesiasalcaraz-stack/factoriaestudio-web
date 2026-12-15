// Modelo de incidencias (tickets INC-AAAA-NNNN), por área: Matriz, LAB, Proyectos y Producciones.
// Se guardan en Netlify Blobs, el almacén de datos de Netlify: no hace falta ninguna base de datos aparte.
// Debe coincidir con web/js/incidencias.js y panel/js/mods/operacion.js.
import { getStore } from '@netlify/blobs';

export const store = () => getStore({ name: 'incidencias', consistency: 'strong' });

export const ESTADOS = ['nuevo', 'en_analisis', 'en_curso', 'pendiente_cliente', 'resuelto', 'cerrado'];
export const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];
export const CANALES = ['interno', 'email', 'telefono', 'presencial', 'web', 'redes'];
export const AREAS = ['matriz', 'lab', 'proyectos', 'producciones'];

const DAY = 864e5;
// Suma días hábiles (lunes a viernes). Los festivos no se tienen en cuenta.
const addBusinessDays = (ts, n) => {
  let d = new Date(ts), left = n;
  while (left > 0) { d = new Date(d.getTime() + DAY); const w = d.getUTCDay(); if (w !== 0 && w !== 6) left--; }
  return d.getTime();
};
// Primera respuesta y fecha límite de resolución según la prioridad
export const plazos = t => {
  const ts = t.fecha_entrada;
  return {
    fecha_acuse: { critica: ts + 4 * 36e5, alta: addBusinessDays(ts, 1), media: addBusinessDays(ts, 2), baja: addBusinessDays(ts, 5) }[t.prioridad],
    fecha_limite: addBusinessDays(ts, { critica: 1, alta: 3, media: 10, baja: 20 }[t.prioridad])
  };
};

const str = (v, n) => String(v ?? '').trim().slice(0, n);
const one = (v, list, def) => (list.includes(v) ? v : def);
const num = v => (v !== '' && v != null && Number.isFinite(Number(v)) ? Number(v) : null);

// Limpia una incidencia: solo campos conocidos, con tipo y longitud acotados.
export const clean = t => ({
  area: one(t.area, AREAS, null),
  canal: one(t.canal, CANALES, 'interno'),
  prioridad: one(t.prioridad, PRIORIDADES, 'media'),
  estado: one(t.estado, ESTADOS, 'nuevo'),
  asunto: str(t.asunto, 160), proyecto: str(t.proyecto, 160), responsable: str(t.responsable, 120),
  nombre: str(t.nombre, 120), email: str(t.email, 160).toLowerCase(), referencia: str(t.referencia, 160),
  descripcion: str(t.descripcion, 5000), adjuntos: str(t.adjuntos, 1000), causa: str(t.causa, 2000), resolucion: str(t.resolucion, 5000),
  fecha_entrada: num(t.fecha_entrada), fecha_acuse: num(t.fecha_acuse), fecha_limite: num(t.fecha_limite),
  fecha_resuelto: num(t.fecha_resuelto), fecha_cierre: num(t.fecha_cierre),
  historial: (Array.isArray(t.historial) ? t.historial : []).slice(-500).map(h => ({ ts: num(h.ts) || Date.now(), autor: str(h.autor, 80), texto: str(h.texto, 4000) }))
});

// Siguiente número del año: INC-AAAA-NNNN
export const nextId = async () => {
  const base = `INC-${new Date().getUTCFullYear()}-`;
  const { blobs } = await store().list({ prefix: base });
  const max = blobs.reduce((m, b) => Math.max(m, Number(b.key.slice(base.length)) || 0), 0);
  return base + String(max + 1).padStart(4, '0');
};

export const listAll = async () => {
  const st = store(), { blobs } = await st.list();
  return (await Promise.all(blobs.map(b => st.get(b.key, { type: 'json' })))).filter(Boolean);
};
