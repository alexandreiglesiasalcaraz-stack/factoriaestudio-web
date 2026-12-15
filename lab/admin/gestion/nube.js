/* Gestión de clientes de Factoría Lab (dentro del panel /admin/ de Lab): los datos («fl-crm») se guardan en el servidor de Lab.
   1. Comprueba que hay sesión en el panel y descarga los datos antes de arrancar la gestión.
   2. Cada vez que la gestión guarda, sube los datos al servidor (con número de versión para no pisar cambios
      hechos desde otro dispositivo). El servidor guarda además una copia por día.
   El acceso lo da la sesión del panel de Lab (contraseña comprobada en el servidor). */
(() => {
  const API = '/.netlify/functions/admin', KEY = 'fl-crm';
  // Tema antes de pintar
  let t = null; try { t = localStorage.getItem('fl-tema'); } catch (e) {}
  document.documentElement.dataset.tema = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');

  const call = async (action, data = {}) => {
    const r = await fetch(API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...data }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'Error ' + r.status); e.status = r.status; throw e; }
    return d;
  };
  let version = 0, timer = null, subiendo = false, pendiente = false;
  const aviso = (txt, err) => { let a = document.getElementById('nube-aviso'); if (!a) { a = document.createElement('p'); a.id = 'nube-aviso'; a.setAttribute('role', 'status'); a.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:99;padding:10px 14px;border-radius:8px;font:500 14px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.2)'; document.body.append(a); } a.textContent = txt; a.style.background = err ? '#d7262e' : '#0B0B0C'; a.style.color = '#fff'; a.hidden = !txt; };
  const subir = async () => {
    if (subiendo) { pendiente = true; return; }
    subiendo = true; pendiente = false;
    try {
      const datos = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (datos) { const r = await call('datos.guardar', { clave: 'crm', datos, version }); version = r.version; aviso(''); }
    } catch (e) {
      if (e.status === 409) { aviso('Había cambios más nuevos de otro dispositivo. Recarga la página para verlos.', true); }
      else if (e.status === 401) aviso('La sesión ha caducado. Vuelve a entrar en el panel de Lab.', true);
      else aviso('No se pudo guardar en el servidor: ' + e.message, true);
    } finally { subiendo = false; if (pendiente) subir(); }
  };
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { setItem.call(this, k, v); if (this === localStorage && k === KEY) { clearTimeout(timer); timer = setTimeout(subir, 800); } };
  addEventListener('beforeunload', e => { if (timer) { subir(); e.preventDefault(); } });

  const cargarScripts = () => ['gestion/biblioteca.js', 'gestion/app.js', 'gestion/tema.js'].reduce((p, src) => p.then(() => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.body.append(s); })), Promise.resolve());

  addEventListener('DOMContentLoaded', async () => {
    try {
      const d = await call('datos.leer', { clave: 'crm' });
      version = d.version || 0;
      if (d.datos) setItem.call(localStorage, KEY, JSON.stringify(d.datos));
      else if (localStorage.getItem(KEY)) await subir(); // primera vez: sube lo que hubiera en este navegador
      try { sessionStorage.setItem('fl-admin', '1'); } catch (e) {}
      await cargarScripts();
    } catch (e) {
      document.getElementById('gate').innerHTML = `<div class="gate-box"><h1>${e.status === 401 ? 'Entra primero en el panel de Lab' : 'No se pudieron cargar los datos'}</h1><p>${e.status === 401 ? 'La gestión de clientes usa la sesión del panel de administración de Lab.' : String(e.message).replace(/</g, '&lt;')}</p><p style="margin-top:16px"><a class="btn" href="./">Ir al panel</a></p></div>`;
    }
  });
})();
