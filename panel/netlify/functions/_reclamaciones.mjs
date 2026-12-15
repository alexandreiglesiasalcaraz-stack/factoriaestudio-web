// Reclamaciones (REC-AAAA-NNNN) que llegan firmadas desde las webs. Se guardan en Netlify Blobs «reclamaciones»
// y el panel las incorpora a sus datos al abrirse. Debe coincidir con panel/js/mods/matriz.js.
import { getStore } from '@netlify/blobs';

export const store = () => getStore({ name: 'reclamaciones', consistency: 'strong' });
const str = (v, n) => String(v ?? '').trim().slice(0, n);

// Un mes natural desde la entrada
export const limite = ts => { const d = new Date(ts); d.setUTCMonth(d.getUTCMonth() + 1); return d.getTime(); };

export const nextId = async () => {
  const base = `REC-${new Date().getUTCFullYear()}-`;
  const { blobs } = await store().list({ prefix: base });
  const max = blobs.reduce((m, b) => Math.max(m, Number(b.key.slice(base.length)) || 0), 0);
  return base + String(max + 1).padStart(4, '0');
};

// Datos tal como los envía la función «enlace» del kit de cada web
export const desdeWeb = (web, nombreWeb, d = {}, now = Date.now()) => {
  const hechos = str(d.motivo, 4000);
  return {
    web, canal: 'web', motivo: 'otro', estado: 'recibida',
    asunto: hechos.split(/\n/)[0].slice(0, 90), descripcion: hechos, pretension: str(d.solicitud, 2000),
    nombre: str(d.nombre, 120), email: str(d.email, 160).toLowerCase(), telefono: str(d.telefono, 40), nif: str(d.dni, 20), referencia: str(d.referencia, 160),
    respuesta: '', fecha_entrada: now, fecha_limite: limite(now),
    historial: [{ ts: now, autor: nombreWeb, texto: `Recibida desde la web ${nombreWeb}.` }]
  };
};

export const listAll = async () => {
  const st = store(), { blobs } = await st.list();
  return (await Promise.all(blobs.map(b => st.get(b.key, { type: 'json' })))).filter(Boolean);
};
