// Sesión del panel de administración, compartida por panel-acceso.js y tapon.js.
// Nada de esto es secreto: los secretos son las variables de entorno de Netlify
//   PANEL_RUTA           el código largo del enlace secreto: https://<dominio>/gestion/<PANEL_RUTA>
//   PANEL_CLAVE          la contraseña del panel (recomendado: larga, y se cambia en Netlify sin tocar código)
//   PANEL_CLAVE_SHA256   alternativa: el resumen SHA-256 (hex) de la contraseña (solo si no hay PANEL_CLAVE)
export const COOKIE_PANEL = 'fl_panel';

const hex = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
  .map(b => b.toString(16).padStart(2, '0')).join('');

export const iguales = (a, b) => {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};

// Devuelve { ruta, clave } con clave = SHA-256 (hex) de la contraseña, o null si falta algo
export const ajustesPanel = async () => {
  const ruta = (Netlify.env.get('PANEL_RUTA') || '').trim();
  const plana = (Netlify.env.get('PANEL_CLAVE') || '').trim();
  const clave = plana ? await hex(plana) : (Netlify.env.get('PANEL_CLAVE_SHA256') || '').trim().toLowerCase();
  // Sin un enlace largo y una contraseña configurados, el panel queda cerrado
  return ruta.length >= 32 && /^[a-f0-9]{64}$/.test(clave) ? { ruta, clave } : null;
};

export const resumen = hex;

// Valor de la cookie de sesión: depende de los dos secretos, así que cambiar cualquiera cierra todas las sesiones
export const valorSesion = async a => hex(`${COOKIE_PANEL}:${a.ruta}:${a.clave}`);

export const sesionValida = async context => {
  const a = await ajustesPanel();
  const ck = context.cookies.get(COOKIE_PANEL);
  return !!(a && ck && iguales(ck, await valorSesion(a)));
};
