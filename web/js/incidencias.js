/* Factoría Estudio · Incidencias (panel de administración)
   Cada incidencia es un ticket INC-AAAA-NNNN que pertenece a un área: LAB, Proyectos o Producciones.
   Los subapartados filtran por área. Plazos en días hábiles (lunes a viernes; los festivos no se descuentan).
   Los datos van a la base de datos de la vista previa o, en el hosting, a las funciones de Netlify. */
(() => {
  const $ = id => document.getElementById(id);
  const ADM = window.FEADM || {};
  const API = ADM.api || '';
  const root = $('p-inc');
  if (!root) return;

  const L = {
    estado: { nuevo: 'Nuevo', en_analisis: 'En análisis', en_curso: 'En curso', pendiente_cliente: 'Pendiente del cliente', resuelto: 'Resuelto', cerrado: 'Cerrado' },
    prioridad: { baja: 'Baja', media: 'Media', alta: 'Alta', critica: 'Crítica' },
    canal: { interno: 'Detectada internamente', email: 'Correo', telefono: 'Teléfono', presencial: 'Presencial', web: 'Web', redes: 'Redes sociales' },
    area: { lab: 'LAB', proyectos: 'Proyectos', producciones: 'Producciones' }
  };
  const AREA_CLS = { lab: 'a-lab', proyectos: 'a-proy', producciones: 'a-prod' };
  const OPEN = s => s !== 'resuelto' && s !== 'cerrado';

  // Plazos
  const DAY = 864e5;
  const addBD = (ts, n) => { let d = new Date(ts), left = n; while (left > 0) { d = new Date(d.getTime() + DAY); const w = d.getDay(); if (w !== 0 && w !== 6) left--; } return d.getTime(); };
  const plazos = t => ({
    fecha_acuse: { critica: t.fecha_entrada + 4 * 36e5, alta: addBD(t.fecha_entrada, 1), media: addBD(t.fecha_entrada, 2), baja: addBD(t.fecha_entrada, 5) }[t.prioridad],
    fecha_limite: addBD(t.fecha_entrada, { critica: 1, alta: 3, media: 10, baja: 20 }[t.prioridad])
  });
  const fmt = ms => ms ? new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const fmtT = ms => ms ? new Date(ms).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const plazoTxt = t => {
    if (!OPEN(t.estado) || !t.fecha_limite) return '';
    const d = Math.round((t.fecha_limite - Date.now()) / DAY);
    return d < 0 ? `Vencida hace ${-d} d` : d === 0 ? 'Vence hoy' : `Vence en ${d} d`;
  };

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const opts = (sel, map) => { sel.textContent = ''; for (const [v, t] of Object.entries(map)) { const o = el('option', null, t); o.value = v; sel.append(o); } };
  const setMsg = (n, t, err) => { n.textContent = t; n.className = 'msg' + (err ? ' err' : ''); };

  // Datos
  let db = null, items = [], area = 'todas', cur = null;
  const save = async t => {
    if (API) { const { incidencia } = await ADM.call('incidencias.save', { incidencia: t }); items = [incidencia, ...items.filter(x => x.id !== incidencia.id)]; render(); return incidencia; }
    if (!db) throw new Error('Sin base de datos');
    const now = Date.now(), inc = { ...t, updated: now };
    if (!inc.id) {
      const base = `INC-${new Date().getFullYear()}-`;
      const max = items.map(x => x.id).filter(id => id && id.startsWith(base)).reduce((m, id) => Math.max(m, Number(id.slice(base.length)) || 0), 0);
      inc.id = base + String(max + 1).padStart(4, '0');
      inc.fecha_entrada = inc.fecha_entrada || now;
    }
    if (!inc.fecha_limite) Object.assign(inc, plazos(inc));
    await db.doc('tickets/' + inc.id).set(inc);
    items = [inc, ...items.filter(x => x.id !== inc.id)]; render();
    return inc;
  };

  // Estructura
  root.innerHTML = `
    <nav class="subtabs" aria-label="Áreas">
      <button type="button" data-area="todas" aria-pressed="true">Todas <span></span></button>
      <button type="button" class="a-lab" data-area="lab" aria-pressed="false">LAB <span></span></button>
      <button type="button" class="a-proy" data-area="proyectos" aria-pressed="false">Proyectos <span></span></button>
      <button type="button" class="a-prod" data-area="producciones" aria-pressed="false">Producciones <span></span></button>
    </nav>
    <div class="kpis"></div>
    <div class="tk-bar">
      <button class="btn sig small" type="button" data-new>Nueva incidencia</button>
      <div class="field"><label for="inc-filter">Mostrar</label><select id="inc-filter"></select></div>
      <div class="field grow"><label for="inc-q">Buscar</label><input id="inc-q" type="search" placeholder="ID, asunto, proyecto o persona"></div>
    </div>
    <ul class="tk-list"></ul>
    <form class="card tk-form" hidden novalidate>
      <div class="tk-head"><h3 data-title></h3><span class="tk-dates" data-dates></span></div>
      <div class="tk-grid">
        <div class="field"><label for="inc-area">Área</label><select id="inc-area"></select></div>
        <div class="field"><label for="inc-proyecto">Proyecto o producción</label><input id="inc-proyecto" type="text" placeholder="Contraste, Orbita, Sobremesa…"></div>
        <div class="field"><label for="inc-canal">Cómo llega</label><select id="inc-canal"></select></div>
        <div class="field full"><label for="inc-asunto">Asunto</label><input id="inc-asunto" type="text"></div>
        <div class="field"><label for="inc-prioridad">Prioridad</label><select id="inc-prioridad"></select></div>
        <div class="field"><label for="inc-estado">Estado</label><select id="inc-estado"></select></div>
        <div class="field"><label for="inc-responsable">Responsable</label><input id="inc-responsable" type="text"></div>
        <div class="field"><label for="inc-nombre">Quién la comunica</label><input id="inc-nombre" type="text"></div>
        <div class="field"><label for="inc-email">Su correo</label><input id="inc-email" type="email"></div>
        <div class="field"><label for="inc-referencia">Referencia (contrato, factura o entrega)</label><input id="inc-referencia" type="text"></div>
        <div class="field full"><label for="inc-descripcion">Qué ha pasado</label><textarea id="inc-descripcion" rows="4"></textarea></div>
        <div class="field full"><label for="inc-adjuntos">Adjuntos (enlaces o descripción)</label><input id="inc-adjuntos" type="text"></div>
        <div class="field full"><label for="inc-causa">Causa</label><textarea id="inc-causa" rows="3"></textarea></div>
        <div class="field full"><label for="inc-resolucion">Solución aplicada</label><textarea id="inc-resolucion" rows="3"></textarea></div>
      </div>
      <div class="field full"><label for="inc-note">Añadir nota al historial</label><textarea id="inc-note" rows="2"></textarea></div>
      <div class="send-row">
        <button class="btn sig small" type="submit">Guardar</button>
        <button class="btn ghost small" type="button" data-close>Cerrar ficha</button>
      </div>
      <p class="msg" role="status" aria-live="polite" data-msg></p>
      <div class="hist"><h4>Historial</h4><ol data-hist></ol></div>
    </form>`;
  const q = s => root.querySelector(s);
  const form = q('.tk-form'), msg = q('[data-msg]');
  opts($('inc-filter'), { abiertas: 'Abiertas', vencidas: 'Vencidas', todas: 'Todas', ...L.estado });
  opts($('inc-area'), L.area); opts($('inc-canal'), L.canal); opts($('inc-prioridad'), L.prioridad); opts($('inc-estado'), L.estado);
  const FIELDS = ['area', 'proyecto', 'canal', 'asunto', 'prioridad', 'estado', 'responsable', 'nombre', 'email', 'referencia', 'descripcion', 'adjuntos', 'causa', 'resolucion'];

  const tint = a => { form.classList.remove('a-lab', 'a-proy', 'a-prod'); if (AREA_CLS[a]) form.classList.add(AREA_CLS[a]); };
  $('inc-area').addEventListener('change', e => tint(e.target.value));

  const open = t => {
    cur = t; form.hidden = false; setMsg(msg, ''); tint(t.area);
    q('[data-title]').textContent = t.id ? `${t.id} · ${t.asunto || 'Sin asunto'}` : `Nueva incidencia · ${L.area[t.area]}`;
    q('[data-dates]').textContent = t.id ? [`Entrada: ${fmtT(t.fecha_entrada)}`, `Primera respuesta antes de: ${fmt(t.fecha_acuse)}`, `Límite: ${fmt(t.fecha_limite)}`].join(' · ') : 'Los plazos se calculan al guardar, según la prioridad.';
    for (const k of FIELDS) $('inc-' + k).value = t[k] ?? '';
    $('inc-note').value = '';
    const ol = q('[data-hist]'); ol.textContent = '';
    for (const h of [...(t.historial || [])].reverse()) { const li = el('li'); li.append(el('span', 'd', `${fmtT(h.ts)}${h.autor ? ' · ' + h.autor : ''}`), el('p', null, h.texto)); ol.append(li); }
    if (!ol.children.length) ol.append(el('li', 'empty', 'Sin movimientos todavía.'));
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const blank = () => ({ area: area === 'todas' ? 'lab' : area, estado: 'nuevo', prioridad: 'media', canal: 'interno', historial: [] });

  q('[data-new]').addEventListener('click', () => open(blank()));
  q('[data-close]').addEventListener('click', () => { form.hidden = true; cur = null; });
  $('inc-filter').addEventListener('change', () => render());
  $('inc-q').addEventListener('input', () => render());
  root.querySelectorAll('.subtabs button').forEach(b => b.addEventListener('click', () => {
    area = b.dataset.area;
    root.querySelectorAll('.subtabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const prev = cur || blank(), t = { ...prev };
    for (const k of FIELDS) t[k] = $('inc-' + k).value.trim();
    if (!t.asunto) return setMsg(msg, 'Pon al menos el asunto.', true);
    const autor = t.responsable || 'Administración', now = Date.now(), hist = [...(prev.historial || [])];
    if (!prev.id) hist.push({ ts: now, autor, texto: `Alta en ${L.area[t.area]} (${L.canal[t.canal].toLowerCase()}).` });
    else {
      if (prev.area !== t.area) hist.push({ ts: now, autor, texto: `Área: ${L.area[prev.area]} → ${L.area[t.area]}.` });
      if (prev.estado !== t.estado) hist.push({ ts: now, autor, texto: `Estado: ${L.estado[prev.estado]} → ${L.estado[t.estado]}.` });
      if (prev.prioridad !== t.prioridad) { hist.push({ ts: now, autor, texto: `Prioridad: ${L.prioridad[prev.prioridad]} → ${L.prioridad[t.prioridad]}.` }); Object.assign(t, plazos(t)); }
    }
    const note = $('inc-note').value.trim();
    if (note) hist.push({ ts: now, autor, texto: note });
    if (t.estado === 'resuelto' && !prev.fecha_resuelto) t.fecha_resuelto = now;
    if (t.estado === 'cerrado') { t.fecha_cierre = prev.fecha_cierre || now; t.fecha_resuelto = t.fecha_resuelto || now; }
    t.historial = hist;
    const btn = e.submitter; if (btn) btn.disabled = true;
    setMsg(msg, 'Guardando…');
    try { const saved = await save(t); open(saved); setMsg(msg, `Guardada: ${saved.id}.`); }
    catch { setMsg(msg, API ? 'No se pudo guardar. Revisa la conexión.' : 'No se pudo guardar. Solo el propietario de la web puede hacerlo.', true); }
    finally { if (btn) btn.disabled = false; }
  });

  function render() {
    // Recuento abierto por área en los subapartados
    root.querySelectorAll('.subtabs button').forEach(b => {
      const n = items.filter(t => OPEN(t.estado) && (b.dataset.area === 'todas' || t.area === b.dataset.area)).length;
      b.querySelector('span').textContent = n ? String(n) : '';
    });
    const mine = items.filter(t => area === 'todas' || t.area === area);
    const open_ = mine.filter(t => OPEN(t.estado));
    const late = open_.filter(t => t.fecha_limite && t.fecha_limite < Date.now());
    const done = mine.filter(t => t.fecha_resuelto && t.fecha_limite);
    const inTime = done.length ? Math.round(100 * done.filter(t => t.fecha_resuelto <= t.fecha_limite).length / done.length) : null;
    const avg = done.length ? (done.reduce((s, t) => s + (t.fecha_resuelto - t.fecha_entrada), 0) / done.length / DAY).toFixed(1).replace('.', ',') : null;
    const k = q('.kpis'); k.textContent = '';
    k.className = 'kpis ' + (AREA_CLS[area] || '');
    for (const [n, l, warn] of [[open_.length, 'Abiertas'], [late.length, 'Vencidas', late.length > 0], [inTime == null ? '—' : inTime + ' %', 'Resueltas en plazo'], [avg == null ? '—' : avg + ' d', 'Tiempo medio de resolución']]) {
      const d = el('div', 'kpi' + (warn ? ' warn' : '')); d.append(el('b', null, String(n)), el('span', null, l)); k.append(d);
    }
    const f = $('inc-filter').value, s = $('inc-q').value.trim().toLowerCase();
    const list = mine
      .filter(t => f === 'todas' || (f === 'abiertas' ? OPEN(t.estado) : f === 'vencidas' ? late.includes(t) : t.estado === f))
      .filter(t => !s || [t.id, t.asunto, t.proyecto, t.nombre, t.email, t.responsable].some(x => String(x || '').toLowerCase().includes(s)))
      .sort((a, b) => (OPEN(b.estado) - OPEN(a.estado)) || ((a.fecha_limite || 9e15) - (b.fecha_limite || 9e15)));
    const ul = q('.tk-list'); ul.textContent = '';
    if (!list.length) { ul.append(el('li', 'empty', mine.length ? 'Ninguna incidencia coincide.' : area === 'todas' ? 'Todavía no hay incidencias.' : `Todavía no hay incidencias en ${L.area[area]}.`)); return; }
    for (const t of list) {
      const li = el('li', AREA_CLS[t.area]), b = el('button', 'tk-item'); b.type = 'button';
      const left = el('div'), top = el('div', 't');
      top.append(el('span', 'ref', t.id), document.createTextNode(' ' + (t.asunto || 'Sin asunto')));
      left.append(top, el('div', 'd', [L.area[t.area], t.proyecto, 'Prioridad ' + (L.prioridad[t.prioridad] || '').toLowerCase(), t.responsable, fmt(t.fecha_entrada)].filter(Boolean).join(' · ')));
      const right = el('div', 'tk-right');
      right.append(el('span', 'badge s-' + t.estado, L.estado[t.estado] || t.estado));
      const pz = plazoTxt(t); if (pz) right.append(el('span', 'pz' + (pz.startsWith('Vencida') ? ' late' : ''), pz));
      b.append(left, right); b.addEventListener('click', () => open(t));
      li.append(b); ul.append(li);
    }
  }
  render();

  document.addEventListener('fe:enter', async () => {
    if (!API) return;
    try { items = (await ADM.call('incidencias.list')).incidencias || []; render(); }
    catch { setMsg($('db-msg'), 'No se pudieron cargar las incidencias.', true); }
  });
  document.addEventListener('fe:db', ev => {
    if (API) return;
    db = ev.detail;
    db.collection('tickets').onSnapshot(snap => { items = snap.docs.map(s => ({ id: s.id, ...s.data() })).filter(t => t.id && t.id.startsWith('INC-')); render(); }, () => {});
  });
})();
