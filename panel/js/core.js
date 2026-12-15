/* Factoría Estudio · Panel · núcleo
   Utilidades, almacén de datos, acceso, estructura, navegación, buscador (Ctrl/⌘+K),
   ventanas, cajones y avisos. Los módulos viven en js/mods/*.js y se registran en FE.mods. */
(() => {
  const FE = window.FE = { mods: {}, ui: {}, state: { area: 'todas' } };
  const DAY = 864e5;

  // ---------- Utilidades ----------
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = (n, d = 2) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: d, maximumFractionDigits: d }).format(n || 0);
  const eur0 = n => eur(n, 0);
  const nf = (n, d = 0) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d }).format(n || 0);
  const fd = ms => ms ? new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const fds = ms => ms ? new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '—';
  const fdt = ms => ms ? new Date(ms).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
  const ago = ms => { const m = Math.round((Date.now() - ms) / 6e4); if (m < 1) return 'ahora'; if (m < 60) return `hace ${m} min`; const h = Math.round(m / 60); if (h < 24) return `hace ${h} h`; const d = Math.round(h / 24); return d === 1 ? 'ayer' : `hace ${d} días`; };
  const rel = ms => { const d = Math.round((startOf(ms) - startOf(Date.now())) / DAY); return d === 0 ? 'hoy' : d === 1 ? 'mañana' : d === -1 ? 'ayer' : d > 0 ? `en ${d} días` : `hace ${-d} días`; };
  const startOf = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const toInput = ms => { if (!ms) return ''; const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fromInput = v => { if (!v) return null; const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d, 10).getTime(); };
  const uid = p => p + Math.random().toString(36).slice(2, 8);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  Object.assign(FE, { esc, eur, eur0, nf, fd, fds, fdt, ago, rel, startOf, toInput, fromInput, uid, $, $$, DAY });

  // ---------- Iconos (trazo, 24×24) ----------
  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    euro: 'M18 6.5A7 7 0 1 0 18 17.5M4 10h10M4 14h10',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    check: 'M4 12l5 5L20 6',
    tasks: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
    users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.8M16 4.2a3 3 0 0 1 0 5.6',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
    alert: 'M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
    book: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h8',
    cal: 'M4 6h16v15H4zM4 10h16M9 3v4M15 3v4',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
    plus: 'M12 5v14M5 12h14',
    bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    menu: 'M4 6h16M4 12h16M4 18h16',
    x: 'M6 6l12 12M18 6L6 18',
    up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    rocket: 'M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2M9 13l2 2M14 4c3 0 6 3 6 6l-7 7-6-6zM15 9h.01',
    receipt: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',
    file: 'M14 3H6v18h12V7zM14 3v4h4',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    key: 'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    upload: 'M12 15V3M7 8l5-5 5 5M4 15v6h16v-6',
    mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
    link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
    grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
    logout: 'M15 4h4v16h-4M10 17l5-5-5-5M15 12H3',
    left: 'M15 18l-6-6 6-6', right: 'M9 6l6 6-6 6'
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.file}"/></svg>`;
  FE.ic = ic;

  // ---------- Áreas ----------
  const AREAS = ['matriz', 'lab', 'proyectos', 'producciones', 'editorial'];
  const AN = { matriz: 'Matriz', lab: 'LAB', proyectos: 'Proyectos', producciones: 'Producciones', editorial: 'Editorial' };
  FE.AREAS = AREAS; FE.AN = AN;
  FE.chip = a => `<span class="chip ar-${esc(a)}">${esc(AN[a] || a)}</span>`;
  FE.inArea = a => FE.state.area === 'todas' || a === FE.state.area;
  FE.areaOpts = (sel, list = AREAS) => list.map(a => `<option value="${a}" ${a === sel ? 'selected' : ''}>${AN[a]}</option>`).join('');
  FE.opts = (map, sel) => Object.entries(map).map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');

  // ---------- Almacén ----------
  // Prototipo: guarda en este navegador. En producción, store.load/save hablan con
  // las funciones del servidor (admin.mjs) y Holded se consulta desde allí, nunca desde aquí.
  const KEY = 'fe-panel:v1';
  const store = FE.store = {
    load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} return null; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(FE.db)); } catch {} if (FE.nube) FE.nube.programar(); },
    reset() { FE.db = window.FE_SEED(); store.save(); }
  };
  FE.db = store.load() || window.FE_SEED();
  // Las webs que antes vivían como vista previa en Claude ahora están en Netlify: se actualiza su dirección
  FE.migrar = () => { const seed = window.FE_SEED(); for (const s of FE.db.sites || []) { const n = seed.sites.find(x => x.id === s.id); if (n && /claude\.ai\/artifact\//.test(s.url || '') && !/claude\.ai/.test(n.url)) Object.assign(s, { url: n.url, preview: n.preview, hosting: n.hosting, repo: n.repo }); } };
  FE.migrar();
  const undoStack = [];
  // Cambia datos, guarda, repinta y ofrece deshacer
  FE.mut = (fn, label, opts = {}) => {
    undoStack.push(JSON.stringify(FE.db)); if (undoStack.length > 30) undoStack.shift();
    const r = fn(FE.db);
    store.save(); FE.refresh();
    if (label) toast(label, opts.noUndo ? null : { t: 'Deshacer', fn: () => { const s = undoStack.pop(); if (s) { FE.db = JSON.parse(s); store.save(); FE.refresh(); toast('Cambio deshecho'); } } });
    return r;
  };
  FE.log = (area, ic_, txt) => { FE.db.actividad.unshift({ ts: Date.now(), area, ic: ic_, txt }); FE.db.actividad = FE.db.actividad.slice(0, 80); };
  FE.audit = txt => { FE.db.auditoria.unshift({ ts: Date.now(), txt, ip: 'navegador local' }); FE.db.auditoria = FE.db.auditoria.slice(0, 200); };
  FE.contact = id => FE.db.contactos.find(c => c.id === id) || { nombre: '—' };

  // Cálculos de facturas compartidos
  FE.inv = f => {
    const base = f.lineas.reduce((s, l) => s + (+l.q || 0) * (+l.p || 0), 0);
    const iva = f.lineas.reduce((s, l) => s + (+l.q || 0) * (+l.p || 0) * (+l.iva || 0) / 100, 0);
    const irpf = base * (+f.irpf || 0) / 100;
    return { base, iva, irpf, total: base + iva - irpf };
  };
  FE.invState = f => f.estado === 'emitida' && f.vence < Date.now() ? 'vencida' : f.estado;

  // ---------- Avisos ----------
  let toastsEl;
  const toast = FE.toast = (msg, action) => {
    if (!toastsEl) { toastsEl = document.createElement('div'); toastsEl.className = 'toasts'; toastsEl.setAttribute('role', 'status'); document.body.append(toastsEl); }
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.t)}</button>` : ''}`;
    if (action) t.querySelector('button').onclick = () => { action.fn(); t.remove(); };
    toastsEl.append(t); setTimeout(() => t.remove(), action ? 6000 : 3200);
  };

  // ---------- Ventanas y cajones ----------
  const layers = [];
  const openLayer = (html, cls, onMount) => {
    const scrim = document.createElement('div'); scrim.className = 'scrim ' + (cls.includes('drawer') ? 'drawer-scrim' : '');
    scrim.innerHTML = html; document.body.append(scrim);
    const box = scrim.firstElementChild; const prev = document.activeElement;
    const close = () => { scrim.remove(); layers.splice(layers.indexOf(close), 1); prev && prev.focus && prev.focus(); };
    layers.push(close);
    scrim.addEventListener('mousedown', e => { if (e.target === scrim) close(); });
    $$('[data-close]', scrim).forEach(b => b.addEventListener('click', close));
    onMount && onMount(box, close);
    setTimeout(() => { const f = box.querySelector('input:not([type=hidden]),select,textarea,button:not([data-close])'); f && f.focus(); }, 30);
    return close;
  };
  FE.modal = ({ title, body, foot = '', wide, onMount }) => openLayer(`<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="btn icon ghost" data-close aria-label="Cerrar">${ic('x')}</button></header><div class="body">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`, 'modal', onMount);
  FE.drawer = ({ title, sub = '', body, onMount }) => openLayer(`<aside class="drawer" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><div>${sub}<h2>${esc(title)}</h2></div><button class="btn icon ghost" data-close aria-label="Cerrar">${ic('x')}</button></header><div class="body">${body}</div></aside>`, 'drawer', onMount);
  FE.confirm = (text, okText, fn) => FE.modal({ title: 'Confirmar', body: `<p>${esc(text)}</p>`, foot: `<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>${esc(okText)}</button>`, onMount: (b, close) => b.querySelector('[data-ok]').onclick = () => { close(); fn(); } });
  FE.form = box => Object.fromEntries($$('[name]', box).map(i => [i.name, i.type === 'checkbox' ? i.checked : i.value.trim()]));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && layers.length) { e.preventDefault(); layers[layers.length - 1](); } });

  // ---------- Copiar ----------
  FE.copy = async (txt, ok = 'Copiado') => { try { await navigator.clipboard.writeText(txt); toast(ok); } catch { toast('No se pudo copiar desde aquí'); } };

  // ---------- Acceso (prototipo) ----------
  // En producción: login en el servidor con contraseña + TOTP (o llave de acceso), cookie de sesión
  // httpOnly y Secure, y el panel servido desde admin.factoriaestudio.com con Netlify Identity/Access.
  const SKEY = 'fe-panel:sess';
  const sess = { get() { try { return JSON.parse(sessionStorage.getItem(SKEY)); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem(SKEY, JSON.stringify(v)) : sessionStorage.removeItem(SKEY); } catch {} } };
  FE.sess = sess;
  const SYM = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="0" y="0" width="31" height="31" fill="currentColor"/><rect x="34.5" y="0" width="31" height="31" fill="currentColor"/><rect x="69" y="0" width="31" height="31" fill="currentColor"/><rect x="0" y="34.5" width="31" height="31" fill="currentColor"/><rect x="34.5" y="34.5" width="31" height="31" fill="currentColor"/><rect x="0" y="69" width="31" height="31" fill="currentColor"/><rect x="69" y="69" width="31" height="31" fill="var(--senal)"/></svg>`;
  FE.SYM = SYM;
  const LOGO = `<a class="logo" href="#inicio" aria-label="Factoría Estudio, inicio"><span class="mark">${SYM}</span><span class="wm"><b>FACTORÍA</b><i>ESTUDIO</i></span></a>`;

  // Con el panel publicado (FE_CONFIG.api = '/.netlify/functions'), el acceso lo comprueba el servidor:
  // contraseña + código TOTP, cookie httpOnly y bloqueo tras 5 fallos (netlify/functions/login.mjs).
  const API = (window.FE_CONFIG && window.FE_CONFIG.api) || '';
  let pw = '';
  FE.api = async (action, data = {}) => { const r = await fetch(API + '/api', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...data }) }); const d = await r.json().catch(() => ({})); if (r.status === 401) { sess.set(null); renderAuth(1, 'La sesión ha caducado.'); } if (!r.ok) throw new Error(d.error || 'Error'); return d; };
  function renderAuth(step = 1, err = '') {
    document.body.innerHTML = `<div class="auth">
      <div class="auth-art">${LOGO}<div class="big">${SYM}</div><div><h1>Todo Factoría, en un solo panel.</h1><p>Contabilidad, webs, proyectos, incidencias, editorial y documentación de la matriz y sus áreas.</p></div></div>
      <div class="auth-form">
        <form id="auth" novalidate>
          <div class="steps-dots"><i class="on"></i><i class="${step === 2 ? 'on' : ''}"></i></div>
          ${step === 1 ? `<h2>Acceso superadmin</h2>
            <label class="field"><span>Correo</span><input name="u" type="email" autocomplete="username" value="admin@factoriaestudio.com" required></label>
            <label class="field"><span>Contraseña</span><input name="p" type="password" autocomplete="current-password" required></label>
            <button class="btn sig" type="submit">Continuar</button>` : `<h2>Verificación en dos pasos</h2>
            <p class="mut">Escribe el código de 6 cifras de tu app de autenticación.</p>
            <div class="otp">${[0,1,2,3,4,5].map(i => `<input inputmode="numeric" maxlength="1" aria-label="Cifra ${i + 1}" autocomplete="${i ? 'off' : 'one-time-code'}">`).join('')}</div>
            <label class="check"><input type="checkbox" name="trust"> Confiar en este dispositivo 30 días</label>
            <button class="btn sig" type="submit">Entrar</button>
            <button class="btn ghost" type="button" id="back">Volver</button>`}
          <p class="err" role="alert">${esc(err)}</p>
          ${API ? '' : '<p class="note">Prototipo en modo demostración: vale cualquier contraseña y cualquier código de 6 cifras. No guarda ni envía credenciales.</p>'}
        </form>
      </div></div>`;
    const f = $('#auth');
    if (step === 2) {
      const ins = $$('.otp input');
      ins.forEach((inp, i) => {
        inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(-1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); if (ins.every(x => x.value)) f.requestSubmit(); });
        inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
        inp.addEventListener('paste', e => { const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (t.length) { e.preventDefault(); t.split('').forEach((c, j) => ins[j] && (ins[j].value = c)); if (t.length === 6) f.requestSubmit(); } });
      });
      $('#back').onclick = () => renderAuth(1);
      setTimeout(() => ins[0].focus(), 30);
    }
    const entrar = code => {
      $('.err').textContent = 'Comprobando…';
      fetch(API + '/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw, code }) })
        .then(r => r.json().then(d => ({ ok: r.ok, d }))).then(({ ok, d }) => { pw = ''; if (!ok) return renderAuth(1, d.error || 'No se pudo entrar.'); sess.set({ at: Date.now(), user: 'u1' }); boot(); })
        .catch(() => renderAuth(1, 'Sin conexión con el servidor.'));
    };
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (step === 1) { const d = FE.form(f); if (!d.u || !d.p) return renderAuth(1, 'Escribe el correo y la contraseña.'); pw = d.p;
        if (!API) return renderAuth(2);
        // Con el servidor: si el doble factor está desactivado (sin ADMIN_TOTP_SECRET), se entra solo con la contraseña
        $('.err').textContent = 'Comprobando…';
        return fetch(API + '/login', { credentials: 'same-origin' }).then(r => r.json()).then(i => i.dosPasos ? renderAuth(2) : entrar('')).catch(() => renderAuth(1, 'Sin conexión con el servidor.')); }
      const code = $$('.otp input').map(i => i.value).join('');
      if (!/^\d{6}$/.test(code)) return ($('.err').textContent = 'El código tiene 6 cifras.');
      if (API) {
        return entrar(code);
      }
      pw = '';
      sess.set({ at: Date.now(), user: 'u1' });
      FE.audit('Inicio de sesión con doble factor'); store.save();
      boot();
    });
  }

  // Bloqueo por inactividad (15 min)
  let idleT;
  const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => { if (sess.get()) { sess.set(null); toast('Sesión cerrada por inactividad'); renderAuth(1); } }, 15 * 60e3); };
  ['click', 'keydown', 'mousemove', 'touchstart'].forEach(ev => document.addEventListener(ev, idle, { passive: true }));
  FE.logout = () => { FE.audit('Cierre de sesión'); store.save(); sess.set(null); if (API) fetch(API + '/login', { method: 'DELETE', credentials: 'same-origin' }).catch(() => {}); location.hash = ''; renderAuth(1); };

  // ---------- Estructura ----------
  const NAV = [
    ['', [['inicio', 'Inicio', 'home']]],
    ['Negocio', [['contabilidad', 'Contabilidad', 'euro'], ['clientes', 'Clientes y ventas', 'users']]],
    ['Operación', [['proyectos', 'Proyectos', 'folder'], ['tareas', 'Tareas', 'tasks'], ['incidencias', 'Incidencias', 'alert'], ['calendario', 'Calendario', 'cal']]],
    ['Presencia', [['webs', 'Webs', 'globe'], ['editorial', 'Editorial', 'mail']]],
    ['Empresa', [['documentacion', 'Documentación', 'book'], ['ajustes', 'Ajustes y seguridad', 'gear']]]
  ];
  FE.NAV = NAV;
  const counts = () => {
    const db = FE.db, now = Date.now();
    const incOpen = db.incidencias.filter(t => !['resuelto', 'cerrado'].includes(t.estado) && FE.inArea(t.area));
    const pa = id => (db.proyectos.find(p => p.id === id) || {}).area;
    return {
      incidencias: [incOpen.length, incOpen.some(t => t.fecha_limite < now || t.prioridad === 'critica')],
      tareas: [db.tareas.filter(t => t.estado !== 'done' && FE.inArea(pa(t.proyecto))).length, db.tareas.some(t => t.estado !== 'done' && t.vence && t.vence < startOf(now) && FE.inArea(pa(t.proyecto)))],
      contabilidad: [db.facturas.filter(f => FE.invState(f) === 'vencida' && FE.inArea(f.area)).length, db.facturas.some(f => FE.invState(f) === 'vencida' && FE.inArea(f.area))],
      webs: [db.sites.filter(s => FE.inArea(s.area)).length, false]
    };
  };
  const navHTML = () => { const c = counts(); return NAV.map(([h, items]) => `${h ? `<h6>${h}</h6>` : ''}${items.map(([id, t, i]) => `<a href="#${id}" data-r="${id}">${ic(i)}<span>${t}</span>${c[id] && c[id][0] ? `<span class="cnt ${c[id][1] ? 'hot' : ''}">${c[id][0]}</span>` : ''}</a>`).join('')}`).join(''); };

  // ---------- Datos en el servidor ----------
  // Con el panel conectado (FE_CONFIG.api), todos los datos se guardan en el servidor (Netlify Blobs) y este
  // navegador solo guarda una copia de trabajo. Cada guardado lleva un número de versión: si otro dispositivo
  // guardó antes, se avisa y se cargan sus datos en lugar de pisarlos. El servidor guarda además una copia por día.
  FE.nube = API ? {
    version: 0, t: null, estado: 'ok',
    async cargar() {
      const d = await FE.api('datos.leer', { clave: 'panel' });
      if (d.datos && typeof d.datos === 'object' && Array.isArray(d.datos.sites)) { FE.db = d.datos; this.version = d.version; try { localStorage.setItem(KEY, JSON.stringify(FE.db)); } catch {} }
      else { this.version = d.version || 0; await this.subir(); } // primera vez: sube lo que había en este navegador
    },
    programar() { clearTimeout(this.t); this.estado = 'pendiente'; this.t = setTimeout(() => this.subir(), 1200); },
    async subir() {
      clearTimeout(this.t);
      try { const r = await FE.api('datos.guardar', { clave: 'panel', datos: FE.db, version: this.version }); this.version = r.version; this.estado = 'ok'; }
      catch (e) {
        this.estado = 'error';
        if (/otro dispositivo/.test(e.message)) { toast('Había cambios más nuevos de otro dispositivo. Se han cargado.'); await this.cargar().catch(() => {}); FE.refresh && FE.refresh(); }
        else toast('No se pudo guardar en el servidor: ' + e.message);
      }
    }
  } : null;
  addEventListener('beforeunload', e => { if (FE.nube && FE.nube.estado === 'pendiente') { FE.nube.subir(); e.preventDefault(); } });

  async function boot() {
    if (FE.nube && !FE.nube.listo) {
      document.body.innerHTML = '<div class="auth"><div class="auth-form"><p class="mut">Cargando datos…</p></div></div>';
      try { await FE.nube.cargar(); FE.migrar(); FE.nube.listo = true; }
      catch (e) { if (!sess.get()) return; document.body.innerHTML = `<div class="auth"><div class="auth-form"><p class="err">No se pudieron cargar los datos: ${esc(e.message)}</p><button class="btn sig" id="reintentar">Reintentar</button></div></div>`; $('#reintentar').onclick = () => location.reload(); return; }
      if (FE.alCargar) for (const f of FE.alCargar) { try { await f(); } catch {} }
    }
    document.body.innerHTML = `<div class="shell" id="shell">
      <aside class="side" id="side">${LOGO}<nav class="nav" id="nav" aria-label="Módulos"></nav>
        <div class="side-foot">
          <div class="me"><span class="av">AI</span><div><b>Alexandre Iglesias</b><small>Superadmin</small></div></div>
          <span class="sec-badge">${API ? 'Sesión en el servidor' : 'Modo demostración'}</span>
          <button class="btn sm ghost" id="lock">${ic('logout')} Cerrar sesión</button>
        </div></aside>
      <div class="main">
        <header class="topbar">
          <button class="btn icon ghost burger" id="burger" aria-label="Abrir menú">${ic('menu')}</button>
          <button class="search" id="search" type="button">${ic('search')}<span>Buscar o ejecutar…</span><kbd>Ctrl K</kbd></button>
          <div class="areasw" role="group" aria-label="Filtrar por área">${['todas', ...AREAS].map(a => `<button type="button" data-v="${a}" class="${a !== 'todas' ? 'ar-' + a : ''}" aria-pressed="${FE.state.area === a}">${a === 'todas' ? 'Todo' : AN[a]}</button>`).join('')}</div>
          <div class="tb-right">
            <div style="position:relative"><button class="btn icon ghost bell" id="bell" aria-label="Avisos">${ic('bell')}<span class="dotn"></span></button></div>
            <button class="btn sig" id="create">${ic('plus')}<span>Crear</span></button>
          </div>
        </header>
        <main class="view" id="view" tabindex="-1"></main>
      </div></div>`;
    $('#lock').onclick = FE.logout;
    $('#burger').onclick = () => $('#shell').classList.toggle('nav-open');
    $('#side').addEventListener('click', e => { if (e.target.closest('a')) $('#shell').classList.remove('nav-open'); });
    $('#shell').addEventListener('click', e => { if (e.target.id === 'shell') $('#shell').classList.remove('nav-open'); });
    $('#search').onclick = palette;
    $('#create').onclick = createMenu;
    $('#bell').onclick = bell;
    $$('.areasw button').forEach(b => b.onclick = () => { FE.state.area = b.dataset.v; try { localStorage.setItem('fe-panel:area', b.dataset.v); } catch {} $$('.areasw button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); FE.refresh(); });
    $('#view').addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (!a) return; const m = FE.mods[route()]; const fn = m && m.act && m.act[a.dataset.act]; if (fn) { e.preventDefault(); fn(a, e); } });
    $('#view').addEventListener('change', e => { const a = e.target.closest('[data-chg]'); if (!a) return; const m = FE.mods[route()]; const fn = m && m.chg && m.chg[a.dataset.chg]; if (fn) fn(a, e); });
    $('#view').addEventListener('input', e => { const a = e.target.closest('[data-inp]'); if (!a) return; const m = FE.mods[route()]; const fn = m && m.inp && m.inp[a.dataset.inp]; if (fn) fn(a, e); });
    FE.refresh(); idle();
  }

  const route = FE.route = () => { const h = location.hash.slice(1); return FE.mods[h] ? h : 'inicio'; };
  FE.go = (r, sub) => { if (sub) FE.ui[r] = { ...(FE.ui[r] || {}), ...sub }; if (location.hash.slice(1) === r) FE.refresh(); else location.hash = r; };
  FE.refresh = () => {
    const view = $('#view'); if (!view) return;
    const r = route(); const m = FE.mods[r];
    $('#nav').innerHTML = navHTML();
    $$('#nav a').forEach(a => a.dataset.r === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const y = window.scrollY, same = view.dataset.r === r;
    view.innerHTML = m.render(); view.dataset.r = r;
    m.mount && m.mount(view);
    document.title = `${m.title} · Panel · Factoría Estudio`;
    if (same) window.scrollTo(0, y);
  };
  window.addEventListener('hashchange', () => { if (!sess.get()) return; FE.refresh(); window.scrollTo(0, 0); $('#view') && $('#view').focus({ preventScroll: true }); });

  // Pestañas internas de un módulo
  FE.tabs = (mod, list, cur) => `<div class="tabs" role="tablist">${list.map(([id, t, n]) => `<button role="tab" type="button" aria-selected="${id === cur}" data-act="tab" data-v="${id}">${esc(t)}${n != null ? ` <span class="cnt">${n}</span>` : ''}</button>`).join('')}</div>`;
  FE.sub = (mod, def) => (FE.ui[mod] = FE.ui[mod] || { tab: def });

  // ---------- Crear ----------
  const CREATE = [
    ['Factura', 'euro', () => FE.mods.contabilidad.newInvoice()],
    ['Gasto', 'receipt', () => FE.mods.contabilidad.newExpense()],
    ['Presupuesto', 'file', () => FE.mods.contabilidad.newInvoice('presupuesto')],
    ['Proyecto', 'folder', () => FE.mods.proyectos.edit()],
    ['Tarea', 'tasks', () => FE.mods.tareas.edit()],
    ['Incidencia', 'alert', () => FE.mods.incidencias.edit()],
    ['Contacto', 'users', () => FE.mods.clientes.editContact()],
    ['Oportunidad', 'chart', () => FE.mods.clientes.editOpp()],
    ['Web', 'globe', () => FE.mods.webs.editSite()],
    ['Evento', 'cal', () => FE.mods.calendario.edit()],
    ['Documento', 'upload', () => FE.mods.documentacion.upload()]
  ];
  function createMenu() {
    FE.modal({ title: 'Crear', body: `<div class="grid3">${CREATE.map(([t, i], k) => `<button class="btn ghost" style="justify-content:flex-start;min-height:52px;border-radius:8px" data-k="${k}">${ic(i)} ${t}</button>`).join('')}</div>`,
      onMount: (b, close) => $$('[data-k]', b).forEach(x => x.onclick = () => { close(); CREATE[+x.dataset.k][2](); }) });
  }

  // ---------- Avisos ----------
  function bell(e) {
    const wrap = e.currentTarget.parentElement; const old = $('.pop', wrap); if (old) return old.remove();
    const db = FE.db, now = Date.now(), items = [];
    db.incidencias.filter(t => !['resuelto', 'cerrado'].includes(t.estado) && (t.prioridad === 'critica' || t.fecha_limite < now)).forEach(t => items.push([t.area, 'alert', `${t.id} · ${t.asunto}`, 'incidencias']));
    db.facturas.filter(f => FE.invState(f) === 'vencida').slice(0, 4).forEach(f => items.push([f.area, 'euro', `Factura ${f.id} vencida · ${eur(FE.inv(f).total)}`, 'contabilidad']));
    db.docs.filter(d => d.vence && d.vence - now < 30 * DAY).forEach(d => items.push([d.area, 'book', `${d.nombre} vence ${rel(d.vence)}`, 'documentacion']));
    FE.mods.calendario.taxes().filter(t => t.fecha > now && t.fecha - now < 45 * DAY).forEach(t => items.push(['matriz', 'cal', `${t.titulo} · ${fd(t.fecha)}`, 'calendario']));
    const p = document.createElement('div'); p.className = 'pop';
    p.innerHTML = `<div class="list feed">${items.length ? items.map(([a, i, t, r]) => `<a class="li ar-${a}" href="#${r}" style="text-decoration:none"><span class="ic">${ic(i)}</span><span class="grow">${esc(t)}</span></a>`).join('') : '<p class="empty">Nada pendiente.</p>'}</div>`;
    wrap.append(p);
    const off = ev => { if (!wrap.contains(ev.target) || ev.target.closest('a')) { p.remove(); document.removeEventListener('click', off); } };
    setTimeout(() => document.addEventListener('click', off));
  }

  // ---------- Buscador y órdenes (Ctrl/⌘+K) ----------
  function index() {
    const db = FE.db, out = [];
    NAV.flatMap(n => n[1]).forEach(([id, t, i]) => out.push({ g: 'Ir a', t, i, run: () => FE.go(id) }));
    CREATE.forEach(([t, i, fn]) => out.push({ g: 'Crear', t: 'Nueva ' + t.toLowerCase().replace(/^(proyecto|gasto|presupuesto|contacto|evento|documento)$/, m => m), i, run: fn, k: 'nuevo crear añadir' }));
    db.facturas.forEach(f => out.push({ g: 'Facturas', t: `${f.id} · ${FE.contact(f.cliente).nombre}`, s: eur(FE.inv(f).total), i: 'euro', run: () => { FE.go('contabilidad', { tab: 'facturas' }); setTimeout(() => FE.mods.contabilidad.openInvoice(f.id), 30); } }));
    db.proyectos.forEach(p => out.push({ g: 'Proyectos', t: p.nombre, s: AN[p.area], i: 'folder', run: () => { FE.go('proyectos'); setTimeout(() => FE.mods.proyectos.open(p.id), 30); } }));
    db.tareas.forEach(t => out.push({ g: 'Tareas', t: t.titulo, i: 'tasks', run: () => { FE.go('tareas'); setTimeout(() => FE.mods.tareas.edit(t.id), 30); } }));
    db.incidencias.forEach(t => out.push({ g: 'Incidencias', t: `${t.id} · ${t.asunto}`, s: AN[t.area], i: 'alert', run: () => { FE.go('incidencias'); setTimeout(() => FE.mods.incidencias.edit(t.id), 30); } }));
    db.contactos.forEach(c => out.push({ g: 'Contactos', t: c.nombre, s: c.tipo, i: 'users', run: () => { FE.go('clientes', { tab: 'contactos' }); setTimeout(() => FE.mods.clientes.editContact(c.id), 30); } }));
    db.sites.forEach(s => { out.push({ g: 'Webs', t: s.nombre, s: s.url.replace(/^https?:\/\//, ''), i: 'globe', run: () => FE.go('webs', { site: s.id, tab: 'paginas' }) }); s.paginas.forEach(p => out.push({ g: 'Páginas', t: `${s.nombre} · ${p.titulo}`, s: p.slug, i: 'file', run: () => { FE.go('webs', { site: s.id, tab: 'paginas' }); setTimeout(() => FE.mods.webs.editPage(s.id, p.id), 30); } })); });
    db.docs.forEach(d => out.push({ g: 'Documentos', t: d.nombre, i: 'book', run: () => FE.go('documentacion', { folder: d.carpeta, q: d.nombre }) }));
    out.push({ g: 'Acciones', t: 'Cerrar sesión', i: 'logout', run: FE.logout }, { g: 'Acciones', t: 'Exportar copia de datos', i: 'copy', run: () => FE.mods.ajustes.exportData() });
    return out;
  }
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function palette() {
    if ($('.pal')) return;
    const all = index(); let sel = 0, list = [];
    const scrim = document.createElement('div'); scrim.className = 'scrim';
    scrim.innerHTML = `<div class="pal" role="dialog" aria-modal="true" aria-label="Buscar"><input placeholder="Buscar facturas, proyectos, páginas, personas… o escribe «nueva factura»" aria-label="Buscar" role="combobox" aria-expanded="true" aria-controls="pal-l"><ul id="pal-l" role="listbox"></ul></div>`;
    document.body.append(scrim);
    const inp = $('input', scrim), ul = $('ul', scrim);
    const close = () => { scrim.remove(); layers.splice(layers.indexOf(close), 1); };
    layers.push(close);
    const draw = () => {
      const q = norm(inp.value.trim());
      list = q ? all.filter(x => q.split(/\s+/).every(w => norm(x.t + ' ' + (x.s || '') + ' ' + x.g + ' ' + (x.k || '')).includes(w))).slice(0, 40) : all.filter(x => x.g === 'Ir a' || x.g === 'Crear').slice(0, 22);
      sel = Math.min(sel, Math.max(0, list.length - 1));
      let g = ''; ul.innerHTML = list.length ? list.map((x, i) => { const h = x.g !== g ? `<li class="grp">${esc(g = x.g)}</li>` : ''; return `${h}<li><button type="button" role="option" data-i="${i}" aria-selected="${i === sel}">${ic(x.i)}<span>${esc(x.t)}</span>${x.s ? `<small>${esc(x.s)}</small>` : ''}</button></li>`; }).join('') : '<li class="empty">Sin resultados</li>';
      const cur = $('[aria-selected=true]', ul); cur && cur.scrollIntoView({ block: 'nearest' });
    };
    const run = i => { const x = list[i]; if (!x) return; close(); x.run(); };
    inp.addEventListener('input', () => { sel = 0; draw(); });
    inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, list.length - 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); } else if (e.key === 'Enter') { e.preventDefault(); run(sel); } });
    ul.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i); });
    scrim.addEventListener('mousedown', e => { if (e.target === scrim) close(); });
    draw(); inp.focus();
  }
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && sess.get()) { e.preventDefault(); palette(); } });
  FE.palette = palette;

  // Etiquetas de columna para las tablas apiladas en móvil
  new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, q = c; while ((q = q.previousElementSibling)) i += q.colSpan; const h = c.closest('table').rows[0].cells[i]; c.dataset.l = h ? h.textContent : ''; } }).observe(document.documentElement, { childList: true, subtree: true });

  // ---------- Arranque ----------
  FE.start = () => {
    try { const a = localStorage.getItem('fe-panel:area'); if (a) FE.state.area = a; } catch {}
    sess.get() ? boot() : renderAuth(1);
  };
})();
