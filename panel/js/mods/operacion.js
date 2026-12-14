/* Panel · Clientes y ventas, Proyectos, Tareas, Incidencias y Calendario */
(() => {
  const { esc, eur, eur0, nf, fd, fds, fdt, rel, ago, ic, chip, AN, AREAS, DAY, $, $$ } = FE;
  const pArea = id => (FE.db.proyectos.find(p => p.id === id) || {}).area;

  // =====================================================================
  // CLIENTES Y VENTAS
  // =====================================================================
  const FASES = { contacto: 'Primer contacto', propuesta: 'Propuesta', negociacion: 'Negociación', ganado: 'Ganado', perdido: 'Perdido' };
  const CL = FE.mods.clientes = {
    title: 'Clientes y ventas',
    render() {
      const u = FE.sub('clientes', 'embudo'), db = FE.db, A = FE.inArea;
      const opps = db.oportunidades.filter(o => A(o.area)), open = opps.filter(o => !['ganado', 'perdido'].includes(o.fase));
      const W = { contacto: .1, propuesta: .35, negociacion: .65 };
      return `<div class="vhead"><div><h1>Clientes y ventas</h1><p>Embudo comercial de todas las áreas y directorio de clientes y proveedores (se sincroniza con los contactos de Holded).</p></div>
        <div class="acts"><button class="btn" data-act="newc">${ic('users')} Contacto</button><button class="btn sig" data-act="newo">${ic('plus')} Oportunidad</button></div></div>
        <div class="kpis"><div class="kpi"><span>En juego</span><b>${eur0(open.reduce((s, o) => s + o.valor, 0))}</b><small>${open.length} oportunidades abiertas</small></div><div class="kpi"><span>Previsión ponderada</span><b>${eur0(open.reduce((s, o) => s + o.valor * W[o.fase], 0))}</b><small>Según la fase de cada una</small></div><div class="kpi"><span>Ganado (90 días)</span><b>${eur0(opps.filter(o => o.fase === 'ganado' && o.cierre > Date.now() - 90 * DAY).reduce((s, o) => s + o.valor, 0))}</b></div><div class="kpi"><span>Clientes</span><b>${db.contactos.filter(c => c.tipo === 'cliente' && A(c.area)).length}</b></div></div>
        ${FE.tabs('clientes', [['embudo', 'Embudo'], ['contactos', 'Contactos']], u.tab)}
        ${u.tab === 'embudo' ? `<div class="kanban" data-board="opp">${Object.entries(FASES).map(([k, t]) => { const l = opps.filter(o => o.fase === k); return `<section class="kcol"><header>${t}<span>${eur0(l.reduce((s, o) => s + o.valor, 0))}</span></header><div class="drop" data-col="${k}">${l.map(o => `<article class="kc ar-${o.area}" draggable="true" data-id="${o.id}" data-act="opp" data-v="${o.id}"><b>${esc(o.nombre)}</b><span class="mut" style="font-size:13px">${esc(FE.contact(o.cliente).nombre)}</span><div class="meta"><span class="num" style="color:var(--blanco);font-weight:600">${eur0(o.valor)}</span><span>${chip(o.area)}</span></div></article>`).join('')}</div></section>`; }).join('')}</div>`
        : (() => { const q = (u.q || '').toLowerCase(), t = u.t || 'todos'; const list = db.contactos.filter(c => A(c.area) || c.tipo === 'proveedor' && FE.state.area === 'todas').filter(c => t === 'todos' || c.tipo === t).filter(c => !q || (c.nombre + c.nif + c.ciudad).toLowerCase().includes(q));
          return `<div class="bar"><div class="seg">${[['todos', 'Todos'], ['cliente', 'Clientes'], ['proveedor', 'Proveedores']].map(([v, l]) => `<button data-act="ct" data-v="${v}" aria-pressed="${v === t}">${l}</button>`).join('')}</div><input class="grow" type="search" placeholder="Buscar por nombre, NIF o ciudad" value="${esc(u.q || '')}" data-inp="q"></div>
          <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Nombre</th><th>Tipo</th><th>NIF</th><th>Ciudad</th><th>Área</th><th class="r">Facturado</th></tr></thead><tbody>${list.map(c => `<tr class="click" data-act="c" data-v="${c.id}"><td><b>${esc(c.nombre)}</b><br><small class="mut">${esc(c.email)}</small></td><td>${c.tipo === 'cliente' ? 'Cliente' : 'Proveedor'}</td><td class="mono">${esc(c.nif)}</td><td>${esc(c.ciudad)}</td><td>${chip(c.area)}</td><td class="r num">${c.tipo === 'cliente' ? eur0(db.facturas.filter(f => f.cliente === c.id && f.estado !== 'borrador').reduce((s, f) => s + FE.inv(f).base, 0)) : eur0(db.gastos.filter(g => g.proveedor === c.id).reduce((s, g) => s + g.base, 0))}</td></tr>`).join('')}</tbody></table></div></div>`; })()}`;
    },
    mount(v) { FE.dnd(v, '[data-board=opp]', (id, col) => FE.mut(db => { const o = db.oportunidades.find(x => x.id === id); o.fase = col; if (col === 'ganado') FE.log(o.area, 'chart', `Oportunidad ganada: ${o.nombre}`); }, `Movida a ${FASES[col]}`)); const i = $('[data-inp]', v); if (i && FE.ui.clientes.focus) { i.focus(); FE.ui.clientes.focus = false; } },
    act: { tab: b => { FE.ui.clientes.tab = b.dataset.v; FE.refresh(); }, ct: b => { FE.ui.clientes.t = b.dataset.v; FE.refresh(); }, newc: () => CL.editContact(), newo: () => CL.editOpp(), opp: b => CL.editOpp(b.dataset.v), c: b => CL.editContact(b.dataset.v) },
    inp: { q: b => { FE.ui.clientes.q = b.value; FE.ui.clientes.focus = true; FE.refresh(); } },
    editContact(id) {
      const c = id ? FE.db.contactos.find(x => x.id === id) : { nombre: '', tipo: 'cliente', nif: '', email: '', tel: '', ciudad: '', area: FE.state.area !== 'todas' ? FE.state.area : 'lab' };
      const facs = id ? FE.db.facturas.filter(f => f.cliente === id).sort((a, b) => b.fecha - a.fecha) : [];
      FE.modal({ title: id ? c.nombre : 'Nuevo contacto', body: `<div class="grid2"><label class="field full"><span>Nombre o razón social</span><input name="nombre" value="${esc(c.nombre)}"></label>
        <label class="field"><span>Tipo</span><select name="tipo">${FE.opts({ cliente: 'Cliente', proveedor: 'Proveedor' }, c.tipo)}</select></label><label class="field"><span>Área principal</span><select name="area">${FE.areaOpts(c.area)}</select></label>
        <label class="field"><span>NIF</span><input name="nif" value="${esc(c.nif)}"></label><label class="field"><span>Ciudad</span><input name="ciudad" value="${esc(c.ciudad)}"></label>
        <label class="field"><span>Correo</span><input type="email" name="email" value="${esc(c.email)}"></label><label class="field"><span>Teléfono</span><input name="tel" value="${esc(c.tel || '')}"></label></div>
        ${facs.length ? `<div><p class="lbl" style="margin-bottom:6px">Últimas facturas</p><div class="list">${facs.slice(0, 5).map(f => `<div class="li"><span class="grow mono">${esc(f.id)}</span><span>${fd(f.fecha)}</span><span class="num" style="width:100px;text-align:right">${eur(FE.inv(f).total)}</span></div>`).join('')}</div></div>` : ''}`,
        foot: `<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>`,
        onMount: (box, close) => $('[data-ok]', box.closest('.modal')).onclick = () => { const d = FE.form(box); if (!d.nombre) return FE.toast('Falta el nombre'); close(); FE.mut(db => { if (id) Object.assign(db.contactos.find(x => x.id === id), d); else db.contactos.push({ id: FE.uid('c'), ...d }); }, 'Contacto guardado'); } });
    },
    editOpp(id) {
      const o = id ? FE.db.oportunidades.find(x => x.id === id) : { nombre: '', cliente: FE.db.contactos[0].id, area: FE.state.area !== 'todas' ? FE.state.area : 'lab', valor: '', fase: 'contacto', cierre: Date.now() + 30 * DAY };
      FE.modal({ title: id ? 'Oportunidad' : 'Nueva oportunidad', body: `<div class="grid2"><label class="field full"><span>Qué se vende</span><input name="nombre" value="${esc(o.nombre)}"></label>
        <label class="field"><span>Cliente</span><select name="cliente">${FE.db.contactos.filter(c => c.tipo === 'cliente').map(c => `<option value="${c.id}" ${c.id === o.cliente ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></label><label class="field"><span>Área</span><select name="area">${FE.areaOpts(o.area)}</select></label>
        <label class="field"><span>Valor (€, sin IVA)</span><input type="number" name="valor" value="${o.valor}"></label><label class="field"><span>Fase</span><select name="fase">${FE.opts(FASES, o.fase)}</select></label>
        <label class="field"><span>Cierre previsto</span><input type="date" name="cierre" value="${FE.toInput(o.cierre)}"></label></div>`,
        foot: `${id ? '<button class="btn ghost l" data-pres>Crear presupuesto</button>' : ''}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>`,
        onMount: (box, close) => { const m = box.closest('.modal');
          $('[data-ok]', m).onclick = () => { const d = FE.form(box); if (!d.nombre) return FE.toast('Describe la oportunidad'); close(); FE.mut(db => { const v = { ...d, valor: +d.valor || 0, cierre: FE.fromInput(d.cierre) }; if (id) Object.assign(db.oportunidades.find(x => x.id === id), v); else db.oportunidades.push({ id: FE.uid('o'), ...v }); }, 'Oportunidad guardada'); };
          const p = $('[data-pres]', m); if (p) p.onclick = () => { close(); FE.mods.contabilidad.newInvoice('presupuesto', { area: o.area, cliente: o.cliente, lineas: [{ c: o.nombre, q: 1, p: o.valor, iva: 21 }] }); }; } });
    }
  };

  // Arrastrar y soltar entre columnas (y botones para pantallas táctiles)
  FE.dnd = (root, sel, onDrop) => {
    const board = $(sel, root); if (!board) return; let dragId = null;
    board.addEventListener('dragstart', e => { const c = e.target.closest('.kc'); if (!c) return; dragId = c.dataset.id; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch {} });
    board.addEventListener('dragend', e => { const c = e.target.closest('.kc'); c && c.classList.remove('dragging'); $$('.drop', board).forEach(d => d.classList.remove('over')); });
    $$('.drop', board).forEach(d => {
      d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); });
      d.addEventListener('dragleave', () => d.classList.remove('over'));
      d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('over'); if (dragId) onDrop(dragId, d.dataset.col); dragId = null; });
    });
  };

  // =====================================================================
  // PROYECTOS
  // =====================================================================
  const PEST = { idea: 'Idea', en_curso: 'En curso', pausado: 'En pausa', entregado: 'Terminado' };
  const PESTC = { idea: 'off', en_curso: 'ok', pausado: 'warn', entregado: 'info' };
  const PR = FE.mods.proyectos = {
    title: 'Proyectos',
    render() {
      const u = FE.sub('proyectos', 'fichas'), db = FE.db;
      const list = db.proyectos.filter(p => FE.inArea(p.area)).filter(p => (u.st || 'activos') === 'todos' || (u.st || 'activos') === 'activos' ? (u.st === 'todos' || p.estado !== 'entregado') : p.estado === u.st);
      return `<div class="vhead"><div><h1>Proyectos</h1><p>Fichas de cada proyecto propio o de cliente, con presupuesto, facturación, hitos, tareas, incidencias y su web.</p></div><div class="acts"><button class="btn sig" data-act="new">${ic('plus')} Proyecto</button></div></div>
        ${FE.tabs('proyectos', [['fichas', 'Fichas', list.length], ['cronograma', 'Cronograma']], u.tab)}
        <div class="bar"><div class="seg">${[['activos', 'Activos'], ['idea', 'Ideas'], ['entregado', 'Terminados'], ['todos', 'Todos']].map(([v, l]) => `<button data-act="st" data-v="${v}" aria-pressed="${(u.st || 'activos') === v}">${l}</button>`).join('')}</div></div>
        ${u.tab === 'fichas' ? `<div class="cards">${list.map(p => this.card(p)).join('')}<button class="pc add-card" data-act="new"><span class="plus">+</span><b>Nuevo proyecto</b></button></div>` : this.gantt(list)}`;
    },
    stats(p) {
      const db = FE.db, ts = db.tareas.filter(t => t.proyecto === p.id), done = ts.filter(t => t.estado === 'done').length;
      const fact = db.facturas.filter(f => f.proyecto === p.id || (p.cliente && f.cliente === p.cliente && f.fecha >= p.inicio)).filter(f => f.estado !== 'borrador').reduce((s, f) => s + FE.inv(f).base, 0);
      const hit = p.hitos.length ? p.hitos.filter(h => h[1]).length / p.hitos.length : 0;
      const inc = db.incidencias.filter(t => t.proyecto && p.nombre.toLowerCase().includes(t.proyecto.toLowerCase().split(' ')[0]) && !['resuelto', 'cerrado'].includes(t.estado)).length;
      return { ts: ts.length, done, open: ts.length - done, fact, hit, inc };
    },
    card(p) {
      const s = this.stats(p), late = p.fin < Date.now() && p.estado !== 'entregado';
      return `<button class="pc ar-${p.area}" data-act="open" data-v="${p.id}"><div class="top">${chip(p.area)}<span class="st ${PESTC[p.estado]}">${PEST[p.estado]}</span></div>
        <div><h3>${esc(p.nombre)}</h3><p style="margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(p.desc)}</p></div>
        <div style="display:grid;gap:6px"><div class="row"><span>Hitos</span><b>${Math.round(s.hit * 100)} %</b></div><div class="prog"><i style="width:${s.hit * 100}%"></i></div></div>
        <div class="row"><span>${s.open} tareas abiertas${s.inc ? ` · <span style="color:var(--senal)">${s.inc} incidencias</span>` : ''}</span><span style="${late ? 'color:var(--senal)' : ''}">Fin ${fds(p.fin)}</span></div>
        <div class="row"><span>Presupuesto <b>${p.presupuesto ? eur0(p.presupuesto) : '—'}</b></span>${p.web ? `<span>${ic('globe')}</span>` : ''}</div></button>`;
    },
    gantt(list) {
      if (!list.length) return '<p class="empty">Sin proyectos.</p>';
      const s = Math.min(...list.map(p => p.inicio), Date.now() - 30 * DAY), e = Math.max(...list.map(p => p.fin), Date.now() + 60 * DAY), W = e - s, x = t => ((t - s) / W * 100).toFixed(2);
      const ms = []; const d = new Date(s); d.setDate(1); while (d.getTime() < e) { ms.push(d.getTime()); d.setMonth(d.getMonth() + 1); }
      return `<div class="card"><div class="gantt"><div class="gr"><span></span><div style="position:relative;height:18px">${ms.map(m => m >= s ? `<span class="mono mut" style="position:absolute;left:${x(m)}%;font-size:11px">${new Date(m).toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</span>` : '').join('')}</div></div>
        ${list.sort((a, b) => a.inicio - b.inicio).map(p => `<div class="gr ar-${p.area}"><button class="gn link" style="text-align:left" data-act="open" data-v="${p.id}">${esc(p.nombre)}</button><div class="gt"><span class="gb" style="left:${x(p.inicio)}%;width:${Math.max(.8, (p.fin - p.inicio) / W * 100).toFixed(2)}%" title="${fd(p.inicio)} – ${fd(p.fin)}"></span><span class="now" style="left:${x(Date.now())}%"></span></div></div>`).join('')}</div></div>`;
    },
    act: { tab: b => { FE.ui.proyectos.tab = b.dataset.v; FE.refresh(); }, st: b => { FE.ui.proyectos.st = b.dataset.v; FE.refresh(); }, new: () => PR.edit(), open: b => PR.open(b.dataset.v) },
    open(id) {
      const p = FE.db.proyectos.find(x => x.id === id); if (!p) return; const s = this.stats(p), db = FE.db;
      const ts = db.tareas.filter(t => t.proyecto === id), site = db.sites.find(x => x.id === p.web);
      FE.drawer({ title: p.nombre, sub: `<p style="margin-bottom:8px">${chip(p.area)} <span class="st ${PESTC[p.estado]}" style="margin-left:8px">${PEST[p.estado]}</span></p>`,
        body: `<p class="mut">${esc(p.desc)}</p>
        <div class="kpis"><div class="kpi"><span>Presupuesto</span><b>${p.presupuesto ? eur0(p.presupuesto) : '—'}</b></div><div class="kpi"><span>Tareas</span><b>${s.done}/${s.ts}</b></div><div class="kpi"><span>Plazo</span><b style="font-size:18px">${fds(p.inicio)} – ${fds(p.fin)}</b><small>Termina ${rel(p.fin)}</small></div></div>
        <dl class="dl"><dt>Responsable</dt><dd>${esc(p.resp)}</dd><dt>Cliente</dt><dd>${p.cliente ? esc(FE.contact(p.cliente).nombre) : 'Proyecto propio'}</dd><dt>Web</dt><dd>${site ? `<button class="link" data-x="site">${esc(site.nombre)}</button>` : '—'}</dd></dl>
        <div><p class="lbl" style="margin-bottom:8px">Hitos</p>${p.hitos.map((h, i) => `<label class="task-row ${h[1] ? 'done' : ''}"><input type="checkbox" class="check" style="width:18px;height:18px;accent-color:var(--senal)" data-h="${i}" ${h[1] ? 'checked' : ''}><span>${esc(h[0])}</span></label>`).join('')}
          <div class="bar" style="margin-top:8px"><input class="grow" placeholder="Nuevo hito" id="nh"><button class="btn sm" data-x="addh">Añadir</button></div></div>
        <div><div class="ch" style="margin-bottom:6px"><span class="lbl">Tareas</span><button class="btn sm ghost" data-x="addt">${ic('plus')} Tarea</button></div>${ts.map(t => `<div class="task-row ${t.estado === 'done' ? 'done' : ''}"><input type="checkbox" style="width:18px;height:18px;accent-color:var(--senal)" data-t="${t.id}" ${t.estado === 'done' ? 'checked' : ''} aria-label="Hecha"><span class="grow">${esc(t.titulo)}</span><small class="mut">${t.vence ? rel(t.vence) : ''}</small></div>`).join('') || '<p class="mut">Sin tareas.</p>'}</div>
        <div class="bar"><button class="btn" data-x="edit">${ic('edit')} Editar ficha</button><button class="btn" data-x="inc">${ic('alert')} Incidencia</button><button class="btn" data-x="fac">${ic('euro')} Facturar</button></div>`,
        onMount: (box, close) => {
          box.addEventListener('change', e => {
            const h = e.target.dataset.h, t = e.target.dataset.t;
            if (h != null) FE.mut(db => { db.proyectos.find(x => x.id === id).hitos[+h][1] = e.target.checked; });
            if (t) FE.mut(db => { db.tareas.find(x => x.id === t).estado = e.target.checked ? 'done' : 'todo'; });
            e.target.closest('.task-row').classList.toggle('done', e.target.checked);
          });
          box.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (!x) return; const a = x.dataset.x;
            if (a === 'addh') { const v = $('#nh', box).value.trim(); if (!v) return; close(); FE.mut(db => db.proyectos.find(z => z.id === id).hitos.push([v, false]), 'Hito añadido'); PR.open(id); }
            if (a === 'addt') { close(); FE.mods.tareas.edit(null, { proyecto: id }); }
            if (a === 'edit') { close(); PR.edit(id); }
            if (a === 'inc') { close(); FE.mods.incidencias.edit(null, { area: ['lab', 'proyectos', 'producciones'].includes(p.area) ? p.area : 'proyectos', proyecto: p.nombre }); }
            if (a === 'fac') { close(); FE.mods.contabilidad.newInvoice('factura', { area: p.area, cliente: p.cliente || undefined, lineas: [{ c: p.nombre, q: 1, p: 0, iva: 21 }] }); }
            if (a === 'site') { close(); FE.go('webs', { site: p.web, tab: 'paginas' }); }
          });
        } });
    },
    edit(id) {
      const p = id ? FE.db.proyectos.find(x => x.id === id) : { nombre: '', area: FE.state.area !== 'todas' ? FE.state.area : 'proyectos', cliente: '', estado: 'idea', inicio: Date.now(), fin: Date.now() + 90 * DAY, presupuesto: '', resp: 'Alexandre', desc: '', web: '', hitos: [] };
      FE.modal({ title: id ? 'Editar proyecto' : 'Nuevo proyecto', body: `<div class="grid2"><label class="field full"><span>Nombre</span><input name="nombre" value="${esc(p.nombre)}"></label>
        <label class="field"><span>Área</span><select name="area">${FE.areaOpts(p.area)}</select></label><label class="field"><span>Estado</span><select name="estado">${FE.opts(PEST, p.estado)}</select></label>
        <label class="field"><span>Cliente</span><select name="cliente"><option value="">Proyecto propio</option>${FE.db.contactos.filter(c => c.tipo === 'cliente').map(c => `<option value="${c.id}" ${c.id === p.cliente ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></label><label class="field"><span>Presupuesto (€)</span><input type="number" name="presupuesto" value="${p.presupuesto}"></label>
        <label class="field"><span>Inicio</span><input type="date" name="inicio" value="${FE.toInput(p.inicio)}"></label><label class="field"><span>Fin previsto</span><input type="date" name="fin" value="${FE.toInput(p.fin)}"></label>
        <label class="field"><span>Responsable</span><input name="resp" value="${esc(p.resp)}"></label><label class="field"><span>Web asociada</span><select name="web"><option value="">Ninguna</option>${FE.db.sites.map(s => `<option value="${s.id}" ${s.id === p.web ? 'selected' : ''}>${esc(s.nombre)}</option>`).join('')}</select></label>
        <label class="field full"><span>Descripción</span><textarea name="desc">${esc(p.desc)}</textarea></label></div>`,
        foot: `${id ? '<button class="btn ghost danger l" data-del>Eliminar</button>' : ''}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>`,
        onMount: (box, close) => { const m = box.closest('.modal');
          $('[data-ok]', m).onclick = () => { const d = FE.form(box); if (!d.nombre) return FE.toast('Ponle nombre'); close(); FE.mut(db => { const v = { ...d, presupuesto: +d.presupuesto || 0, inicio: FE.fromInput(d.inicio), fin: FE.fromInput(d.fin) }; if (id) Object.assign(db.proyectos.find(x => x.id === id), v); else { db.proyectos.push({ id: FE.uid('p'), hitos: [], ...v }); FE.log(v.area, 'folder', `Nuevo proyecto: ${v.nombre}`); } }, 'Proyecto guardado'); };
          const del = $('[data-del]', m); if (del) del.onclick = () => FE.confirm(`¿Eliminar «${p.nombre}» y sus tareas?`, 'Eliminar', () => { close(); FE.mut(db => { db.proyectos = db.proyectos.filter(x => x.id !== id); db.tareas = db.tareas.filter(t => t.proyecto !== id); }, 'Proyecto eliminado'); }); } });
    }
  };

  // =====================================================================
  // TAREAS
  // =====================================================================
  const TCOL = { todo: 'Por hacer', doing: 'En curso', review: 'En revisión', done: 'Hecho' };
  const PRIO = { baja: 'Baja', media: 'Media', alta: 'Alta' };
  const TA = FE.mods.tareas = {
    title: 'Tareas',
    render() {
      const u = FE.sub('tareas', 'tablero'), db = FE.db, today = FE.startOf(Date.now());
      const list = db.tareas.filter(t => FE.inArea(pArea(t.proyecto))).filter(t => !u.p || t.proyecto === u.p).filter(t => !u.q || t.titulo.toLowerCase().includes(u.q.toLowerCase()));
      const card = t => { const p = db.proyectos.find(x => x.id === t.proyecto) || {}; const late = t.vence && t.vence < today && t.estado !== 'done'; const ck = t.checks || []; const keys = Object.keys(TCOL), i = keys.indexOf(t.estado);
        return `<article class="kc ar-${p.area}" draggable="true" data-id="${t.id}" data-act="edit" data-v="${t.id}"><b>${esc(t.titulo)}</b><span class="mut" style="font-size:12px">${esc(p.nombre || '')}</span>
          <div class="meta"><span class="${late ? 'late' : ''}">${t.vence ? (late ? 'Vencida · ' : '') + fds(t.vence) : 'Sin fecha'}</span><span>${t.prio === 'alta' ? '<span class="st bad">Alta</span>' : t.prio === 'media' ? '<span class="st warn">Media</span>' : '<span class="st off">Baja</span>'}${ck.length ? ` · ${ck.filter(c => c[1]).length}/${ck.length}` : ''}</span></div>
          <div class="mv">${i > 0 ? `<button class="btn sm ghost" data-act="mv" data-v="${t.id}" data-to="${keys[i - 1]}" aria-label="Mover a ${TCOL[keys[i - 1]]}">${ic('left')}</button>` : ''}${i < 3 ? `<button class="btn sm ghost" data-act="mv" data-v="${t.id}" data-to="${keys[i + 1]}" aria-label="Mover a ${TCOL[keys[i + 1]]}">${ic('right')}</button>` : ''}</div></article>`; };
      return `<div class="vhead"><div><h1>Tareas</h1><p>Todas las tareas de todos los proyectos. Arrastra las tarjetas entre columnas.</p></div><div class="acts"><button class="btn sig" data-act="new">${ic('plus')} Tarea</button></div></div>
        ${FE.tabs('tareas', [['tablero', 'Tablero'], ['lista', 'Lista']], u.tab)}
        <div class="bar"><select data-chg="p" aria-label="Proyecto"><option value="">Todos los proyectos</option>${db.proyectos.filter(p => FE.inArea(p.area)).map(p => `<option value="${p.id}" ${u.p === p.id ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select><input class="grow" type="search" placeholder="Buscar tarea" value="${esc(u.q || '')}" data-inp="q"><span class="mut">${list.filter(t => t.estado !== 'done').length} abiertas · ${list.filter(t => t.vence && t.vence < today && t.estado !== 'done').length} vencidas</span></div>
        ${u.tab === 'tablero' ? `<div class="kanban" data-board="t">${Object.entries(TCOL).map(([k, n]) => { const l = list.filter(t => t.estado === k).sort((a, b) => (a.vence || 9e15) - (b.vence || 9e15)); return `<section class="kcol"><header>${n}<span>${l.length}</span></header><div class="drop" data-col="${k}">${l.map(card).join('')}<button class="btn sm ghost" data-act="new" data-col="${k}" style="justify-self:start">${ic('plus')} Añadir</button></div></section>`; }).join('')}</div>`
        : `<div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th></th><th>Tarea</th><th>Proyecto</th><th>Estado</th><th>Prioridad</th><th>Vence</th></tr></thead><tbody>${list.sort((a, b) => (a.estado === 'done') - (b.estado === 'done') || (a.vence || 9e15) - (b.vence || 9e15)).map(t => { const p = db.proyectos.find(x => x.id === t.proyecto) || {}; return `<tr><td><input type="checkbox" style="width:18px;height:18px;accent-color:var(--senal)" data-chg="done" data-v="${t.id}" ${t.estado === 'done' ? 'checked' : ''} aria-label="Hecha"></td><td class="click" data-act="edit" data-v="${t.id}" style="cursor:pointer"><b style="${t.estado === 'done' ? 'text-decoration:line-through;color:var(--acero)' : ''}">${esc(t.titulo)}</b></td><td>${chip(p.area)} ${esc(p.nombre || '')}</td><td>${TCOL[t.estado]}</td><td>${PRIO[t.prio]}</td><td style="${t.vence && t.vence < today && t.estado !== 'done' ? 'color:var(--senal)' : ''}">${t.vence ? fd(t.vence) : '—'}</td></tr>`; }).join('')}</tbody></table></div></div>`}`;
    },
    mount(v) { FE.dnd(v, '[data-board=t]', (id, col) => FE.mut(db => { const t = db.tareas.find(x => x.id === id); t.estado = col; if (col === 'done') FE.log(pArea(t.proyecto), 'check', `Tarea hecha: ${t.titulo}`); })); const i = $('[data-inp]', v); if (i && FE.ui.tareas.focus) { i.focus(); FE.ui.tareas.focus = false; } },
    act: { tab: b => { FE.ui.tareas.tab = b.dataset.v; FE.refresh(); }, new: b => TA.edit(null, b.dataset.col ? { estado: b.dataset.col } : {}), edit: (b, e) => { if (e.target.closest('[data-act=mv]')) return; TA.edit(b.dataset.v); }, mv: (b, e) => { e.stopPropagation(); FE.mut(db => { db.tareas.find(x => x.id === b.dataset.v).estado = b.dataset.to; }); } },
    chg: { p: b => { FE.ui.tareas.p = b.value; FE.refresh(); }, done: b => FE.mut(db => { db.tareas.find(x => x.id === b.dataset.v).estado = b.checked ? 'done' : 'todo'; }) },
    inp: { q: b => { FE.ui.tareas.q = b.value; FE.ui.tareas.focus = true; FE.refresh(); } },
    edit(id, pre = {}) {
      const t = id ? FE.db.tareas.find(x => x.id === id) : { titulo: '', proyecto: (FE.ui.tareas && FE.ui.tareas.p) || FE.db.proyectos.find(p => FE.inArea(p.area))?.id || FE.db.proyectos[0].id, estado: 'todo', prio: 'media', vence: Date.now() + 7 * DAY, resp: 'Alexandre', checks: [], notas: '', ...pre };
      let checks = JSON.parse(JSON.stringify(t.checks || []));
      const ckHTML = () => checks.map((c, i) => `<label class="task-row ${c[1] ? 'done' : ''}"><input type="checkbox" style="width:18px;height:18px;accent-color:var(--senal)" data-ck="${i}" ${c[1] ? 'checked' : ''}><span class="grow">${esc(c[0])}</span><button type="button" class="btn icon sm ghost" data-ckrm="${i}" aria-label="Quitar">${ic('x')}</button></label>`).join('');
      FE.modal({ title: id ? 'Tarea' : 'Nueva tarea', body: `<div class="grid2"><label class="field full"><span>Qué hay que hacer</span><input name="titulo" value="${esc(t.titulo)}"></label>
        <label class="field"><span>Proyecto</span><select name="proyecto">${FE.db.proyectos.map(p => `<option value="${p.id}" ${p.id === t.proyecto ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select></label><label class="field"><span>Estado</span><select name="estado">${FE.opts(TCOL, t.estado)}</select></label>
        <label class="field"><span>Prioridad</span><select name="prio">${FE.opts(PRIO, t.prio)}</select></label><label class="field"><span>Vence</span><input type="date" name="vence" value="${FE.toInput(t.vence)}"></label>
        <label class="field full"><span>Notas</span><textarea name="notas" rows="3">${esc(t.notas || '')}</textarea></label></div>
        <div><p class="lbl" style="margin-bottom:6px">Lista de pasos</p><div id="cks">${ckHTML()}</div><div class="bar" style="margin-top:8px"><input class="grow" id="nck" placeholder="Nuevo paso"><button type="button" class="btn sm" id="addck">Añadir</button></div></div>`,
        foot: `${id ? '<button class="btn ghost danger l" data-del>Eliminar</button>' : ''}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>`,
        onMount: (box, close) => { const m = box.closest('.modal'), cks = $('#cks', box);
          const add = () => { const v = $('#nck', box).value.trim(); if (!v) return; checks.push([v, false]); $('#nck', box).value = ''; cks.innerHTML = ckHTML(); };
          $('#addck', box).onclick = add; $('#nck', box).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
          cks.addEventListener('change', e => { const i = e.target.dataset.ck; if (i != null) { checks[+i][1] = e.target.checked; cks.innerHTML = ckHTML(); } });
          cks.addEventListener('click', e => { const r = e.target.closest('[data-ckrm]'); if (r) { checks.splice(+r.dataset.ckrm, 1); cks.innerHTML = ckHTML(); } });
          $('[data-ok]', m).onclick = () => { const d = FE.form(box); if (!d.titulo) return FE.toast('Escribe la tarea'); close(); FE.mut(db => { const v = { titulo: d.titulo, proyecto: d.proyecto, estado: d.estado, prio: d.prio, vence: FE.fromInput(d.vence), notas: d.notas, checks }; if (id) Object.assign(db.tareas.find(x => x.id === id), v); else db.tareas.push({ id: FE.uid('t'), resp: 'Alexandre', ...v }); }, 'Tarea guardada'); };
          const del = $('[data-del]', m); if (del) del.onclick = () => { close(); FE.mut(db => { db.tareas = db.tareas.filter(x => x.id !== id); }, 'Tarea eliminada'); }; } });
    }
  };

  // =====================================================================
  // INCIDENCIAS · mismo modelo que web/js/incidencias.js y netlify/functions/_incidencias.mjs
  // =====================================================================
  const L = {
    estado: { nuevo: 'Nuevo', en_analisis: 'En análisis', en_curso: 'En curso', pendiente_cliente: 'Pendiente del cliente', resuelto: 'Resuelto', cerrado: 'Cerrado' },
    prioridad: { baja: 'Baja', media: 'Media', alta: 'Alta', critica: 'Crítica' },
    canal: { interno: 'Detectada internamente', email: 'Correo', telefono: 'Teléfono', presencial: 'Presencial', web: 'Web', redes: 'Redes sociales' },
    area: { lab: 'LAB', proyectos: 'Proyectos', producciones: 'Producciones' }
  };
  const OPEN = s => s !== 'resuelto' && s !== 'cerrado';
  const addBD = (ts, n) => { let d = new Date(ts), l = n; while (l > 0) { d = new Date(d.getTime() + DAY); const w = d.getDay(); if (w && w !== 6) l--; } return d.getTime(); };
  const plazos = t => ({ fecha_acuse: { critica: t.fecha_entrada + 4 * 36e5, alta: addBD(t.fecha_entrada, 1), media: addBD(t.fecha_entrada, 2), baja: addBD(t.fecha_entrada, 5) }[t.prioridad], fecha_limite: addBD(t.fecha_entrada, { critica: 1, alta: 3, media: 10, baja: 20 }[t.prioridad]) });
  const plazoTxt = t => { if (!OPEN(t.estado)) return ''; const d = Math.round((t.fecha_limite - Date.now()) / DAY); return d < 0 ? `Vencida hace ${-d} d` : d === 0 ? 'Vence hoy' : `Vence en ${d} d`; };
  const PRC = { baja: 'off', media: 'warn', alta: 'bad', critica: 'bad' };
  const IN = FE.mods.incidencias = {
    title: 'Incidencias',
    render() {
      const u = FE.sub('incidencias', 'todas'), db = FE.db, now = Date.now();
      const sel = FE.state.area !== 'todas' && L.area[FE.state.area] ? FE.state.area : u.tab;
      const mine = db.incidencias.filter(t => sel === 'todas' || t.area === sel);
      const open = mine.filter(t => OPEN(t.estado)), late = open.filter(t => t.fecha_limite < now);
      const done = mine.filter(t => t.fecha_resuelto && t.fecha_limite);
      const inTime = done.length ? Math.round(100 * done.filter(t => t.fecha_resuelto <= t.fecha_limite).length / done.length) : null;
      const avg = done.length ? (done.reduce((s, t) => s + (t.fecha_resuelto - t.fecha_entrada), 0) / done.length / DAY).toFixed(1).replace('.', ',') : null;
      const f = u.f || 'abiertas', q = (u.q || '').toLowerCase();
      const list = mine.filter(t => f === 'todas' || (f === 'abiertas' ? OPEN(t.estado) : f === 'vencidas' ? late.includes(t) : t.estado === f)).filter(t => !q || [t.id, t.asunto, t.proyecto, t.nombre, t.responsable].join(' ').toLowerCase().includes(q)).sort((a, b) => OPEN(b.estado) - OPEN(a.estado) || ['critica', 'alta', 'media', 'baja'].indexOf(a.prioridad) - ['critica', 'alta', 'media', 'baja'].indexOf(b.prioridad) || a.fecha_limite - b.fecha_limite);
      return `<div class="vhead"><div><h1>Incidencias</h1><p>Tickets INC-AAAA-NNNN por área, con plazos de respuesta y resolución en días hábiles según la prioridad.</p></div><div class="acts"><button class="btn sig" data-act="new">${ic('plus')} Incidencia</button></div></div>
        ${FE.tabs('incidencias', [['todas', 'Todas', db.incidencias.filter(t => OPEN(t.estado)).length], ...Object.entries(L.area).map(([a, n]) => [a, n, db.incidencias.filter(t => t.area === a && OPEN(t.estado)).length])], sel)}
        <div class="kpis"><div class="kpi"><span>Abiertas</span><b>${open.length}</b></div><div class="kpi ${late.length ? 'warn' : ''}"><span>Vencidas</span><b>${late.length}</b></div><div class="kpi"><span>Resueltas en plazo</span><b>${inTime == null ? '—' : inTime + ' %'}</b></div><div class="kpi"><span>Tiempo medio de resolución</span><b>${avg == null ? '—' : avg + ' d'}</b></div></div>
        <div class="bar"><select data-chg="f" aria-label="Mostrar">${FE.opts({ abiertas: 'Abiertas', vencidas: 'Vencidas', todas: 'Todas', ...L.estado }, f)}</select><input class="grow" type="search" placeholder="ID, asunto, proyecto o persona" value="${esc(u.q || '')}" data-inp="q"></div>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>ID</th><th>Asunto</th><th>Área</th><th>Prioridad</th><th>Estado</th><th>Plazo</th></tr></thead><tbody>
        ${list.map(t => `<tr class="click" data-act="edit" data-v="${t.id}"><td class="mono">${esc(t.id)}</td><td><b>${esc(t.asunto)}</b><br><small class="mut">${esc([t.proyecto, t.nombre].filter(Boolean).join(' · '))}</small></td><td>${chip(t.area)}</td><td><span class="st ${PRC[t.prioridad]}">${L.prioridad[t.prioridad]}</span></td><td>${L.estado[t.estado]}</td><td style="${OPEN(t.estado) && t.fecha_limite < now ? 'color:var(--senal)' : ''}">${plazoTxt(t) || fd(t.fecha_resuelto || t.fecha_cierre)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">No hay incidencias con este filtro.</td></tr>'}
        </tbody></table></div></div>`;
    },
    mount(v) { const i = $('[data-inp]', v); if (i && FE.ui.incidencias.focus) { i.focus(); FE.ui.incidencias.focus = false; } },
    act: { tab: b => { FE.ui.incidencias.tab = b.dataset.v; if (FE.state.area !== 'todas') { FE.state.area = 'todas'; } FE.refresh(); }, new: () => IN.edit(), edit: b => IN.edit(b.dataset.v) },
    chg: { f: b => { FE.ui.incidencias.f = b.value; FE.refresh(); } },
    inp: { q: b => { FE.ui.incidencias.q = b.value; FE.ui.incidencias.focus = true; FE.refresh(); } },
    edit(id, pre = {}) {
      const u = FE.sub('incidencias', 'todas');
      const t = id ? FE.db.incidencias.find(x => x.id === id) : { area: L.area[FE.state.area] ? FE.state.area : (u.tab !== 'todas' ? u.tab : 'lab'), estado: 'nuevo', prioridad: 'media', canal: 'interno', historial: [], ...pre };
      const F = ['area', 'proyecto', 'canal', 'asunto', 'prioridad', 'estado', 'responsable', 'nombre', 'email', 'referencia', 'descripcion', 'adjuntos', 'causa', 'resolucion'];
      const fl = (k, lab, type = 'input', cls = '') => `<label class="field ${cls}"><span>${lab}</span>${type === 'ta' ? `<textarea name="${k}" rows="3">${esc(t[k] || '')}</textarea>` : `<input name="${k}" value="${esc(t[k] || '')}">`}</label>`;
      FE.drawer({ title: id ? `${t.id} · ${t.asunto}` : 'Nueva incidencia', sub: id ? `<p class="mut" style="font-size:13px;margin-bottom:6px">Entrada ${fdt(t.fecha_entrada)} · Primera respuesta antes de ${fd(t.fecha_acuse)} · Límite ${fd(t.fecha_limite)}</p>` : '<p class="mut" style="font-size:13px;margin-bottom:6px">Los plazos se calculan al guardar, según la prioridad.</p>',
        body: `<form class="grid2" id="incf">
          <label class="field"><span>Área</span><select name="area">${FE.opts(L.area, t.area)}</select></label>${fl('proyecto', 'Proyecto o producción')}
          ${fl('asunto', 'Asunto', 'input', 'full')}
          <label class="field"><span>Prioridad</span><select name="prioridad">${FE.opts(L.prioridad, t.prioridad)}</select></label><label class="field"><span>Estado</span><select name="estado">${FE.opts(L.estado, t.estado)}</select></label>
          <label class="field"><span>Cómo llega</span><select name="canal">${FE.opts(L.canal, t.canal)}</select></label>${fl('responsable', 'Responsable')}
          ${fl('nombre', 'Quién la comunica')}${fl('email', 'Su correo')}${fl('referencia', 'Referencia (contrato, factura o entrega)', 'input', 'full')}
          ${fl('descripcion', 'Qué ha pasado', 'ta', 'full')}${fl('adjuntos', 'Adjuntos (enlaces o descripción)', 'input', 'full')}${fl('causa', 'Causa', 'ta', 'full')}${fl('resolucion', 'Solución aplicada', 'ta', 'full')}
          <label class="field full"><span>Añadir nota al historial</span><textarea name="nota" rows="2"></textarea></label></form>
          <div class="bar"><button class="btn sig" data-x="save">Guardar</button>${id ? '<button class="btn ghost" data-x="tarea">Crear tarea</button>' : ''}</div>
          <div><p class="lbl" style="margin-bottom:8px">Historial</p><ol class="hist">${[...(t.historial || [])].reverse().map(h => `<li><small>${fdt(h.ts)}${h.autor ? ' · ' + esc(h.autor) : ''}</small><span>${esc(h.texto)}</span></li>`).join('') || '<li class="mut">Sin movimientos todavía.</li>'}</ol></div>`,
        onMount: (box, close) => box.addEventListener('click', e => {
          const x = e.target.closest('[data-x]'); if (!x) return;
          if (x.dataset.x === 'tarea') { close(); const pj = FE.db.proyectos.find(p => t.proyecto && p.nombre.toLowerCase().includes(t.proyecto.toLowerCase().split(' ')[0])); FE.mods.tareas.edit(null, { titulo: `${t.id}: ${t.asunto}`, prio: t.prioridad === 'baja' ? 'baja' : t.prioridad === 'media' ? 'media' : 'alta', vence: t.fecha_limite, ...(pj ? { proyecto: pj.id } : {}) }); return; }
          const d = FE.form($('#incf', box)); if (!d.asunto) return FE.toast('Pon al menos el asunto');
          close();
          FE.mut(db => {
            const prev = id ? db.incidencias.find(z => z.id === id) : null, n = { ...(prev || t) }, now = Date.now();
            for (const k of F) n[k] = d[k];
            const autor = n.responsable || 'Administración', hist = [...(n.historial || [])];
            if (!prev) {
              const base = `INC-${new Date().getFullYear()}-`, max = db.incidencias.map(z => z.id).filter(z => z.startsWith(base)).reduce((m, z) => Math.max(m, +z.slice(base.length) || 0), 0);
              n.id = base + String(max + 1).padStart(4, '0'); n.fecha_entrada = now; Object.assign(n, plazos(n));
              hist.push({ ts: now, autor, texto: `Alta en ${L.area[n.area]} (${L.canal[n.canal].toLowerCase()}).` });
            } else {
              if (prev.area !== n.area) hist.push({ ts: now, autor, texto: `Área: ${L.area[prev.area]} → ${L.area[n.area]}.` });
              if (prev.estado !== n.estado) hist.push({ ts: now, autor, texto: `Estado: ${L.estado[prev.estado]} → ${L.estado[n.estado]}.` });
              if (prev.prioridad !== n.prioridad) { hist.push({ ts: now, autor, texto: `Prioridad: ${L.prioridad[prev.prioridad]} → ${L.prioridad[n.prioridad]}.` }); Object.assign(n, plazos(n)); }
            }
            if (d.nota) hist.push({ ts: now, autor, texto: d.nota });
            if (n.estado === 'resuelto' && !n.fecha_resuelto) n.fecha_resuelto = now;
            if (n.estado === 'cerrado') { n.fecha_cierre = n.fecha_cierre || now; n.fecha_resuelto = n.fecha_resuelto || now; }
            n.historial = hist; n.updated = now;
            if (prev) Object.assign(prev, n); else { db.incidencias.unshift(n); FE.log(n.area, 'alert', `Nueva incidencia ${n.id}: ${n.asunto}`); }
          }, id ? 'Incidencia guardada' : 'Incidencia creada');
        }) });
    }
  };

  // =====================================================================
  // CALENDARIO
  // =====================================================================
  const CA = FE.mods.calendario = {
    title: 'Calendario',
    // Fechas habituales de la AEAT para una S.L. (los días exactos los confirma la gestoría)
    taxes() {
      const out = [], y = new Date().getFullYear();
      for (const yy of [y, y + 1]) {
        [[0, 30, 4, yy - 1], [3, 20, 1, yy], [6, 20, 2, yy], [9, 20, 3, yy]].forEach(([m, d, q, qy]) => {
          const qs = new Date(qy, (q - 1) * 3, 1).getTime(), qe = new Date(qy, q * 3, 1).getTime();
          const imp = qs <= Date.now() ? Math.max(0, FE.mods.contabilidad.taxQ({ s: qs, e: qe }).res) : null;
          out.push({ id: `303-${yy}-${q}`, titulo: `Modelo 303 · IVA ${q}T ${qy}`, desc: 'Autoliquidación trimestral de IVA', fecha: new Date(yy, m, d, 9).getTime(), area: 'matriz', tipo: 'tax', importe: imp });
          out.push({ id: `111-${yy}-${q}`, titulo: `Modelo 111 · Retenciones ${q}T ${qy}`, desc: 'Solo si has pagado a profesionales o nóminas con retención', fecha: new Date(yy, m, d, 9).getTime(), area: 'matriz', tipo: 'tax' });
        });
        out.push({ id: `390-${yy}`, titulo: `Modelo 390 · Resumen anual de IVA ${yy - 1}`, desc: 'Declaración informativa anual', fecha: new Date(yy, 0, 30, 9).getTime(), area: 'matriz', tipo: 'tax' });
        out.push({ id: `347-${yy}`, titulo: `Modelo 347 · Operaciones con terceros ${yy - 1}`, desc: 'Clientes y proveedores de más de 3.005,06 € al año', fecha: new Date(yy, 1, 28, 9).getTime(), area: 'matriz', tipo: 'tax' });
        out.push({ id: `200-${yy}`, titulo: `Modelo 200 · Impuesto sobre Sociedades ${yy - 1}`, desc: 'Declaración anual de la S.L.U.', fecha: new Date(yy, 6, 25, 9).getTime(), area: 'matriz', tipo: 'tax' });
        out.push({ id: `cc-${yy}`, titulo: `Depósito de cuentas anuales ${yy - 1}`, desc: 'Registro Mercantil, un mes tras aprobarlas', fecha: new Date(yy, 6, 30, 9).getTime(), area: 'matriz', tipo: 'tax' });
      }
      return out.sort((a, b) => a.fecha - b.fecha);
    },
    events() {
      const db = FE.db, out = [...db.eventos.map(e => ({ ...e, src: 'evento' })), ...this.taxes()];
      db.tareas.filter(t => t.vence && t.estado !== 'done').forEach(t => out.push({ id: t.id, titulo: t.titulo, fecha: t.vence, area: pArea(t.proyecto), tipo: 'tarea', src: 'tarea' }));
      db.facturas.filter(f => f.estado === 'emitida').forEach(f => out.push({ id: f.id, titulo: `Vence ${f.id}`, fecha: f.vence, area: f.area, tipo: 'cobro', src: 'factura' }));
      db.proyectos.filter(p => p.estado !== 'entregado').forEach(p => out.push({ id: p.id, titulo: `Fin · ${p.nombre}`, fecha: p.fin, area: p.area, tipo: 'hito', src: 'proyecto' }));
      // Sobremesa: cada viernes a las 14:00
      const d = new Date(); d.setHours(14, 0, 0, 0); d.setDate(d.getDate() - 35); while (d.getDay() !== 5) d.setDate(d.getDate() + 1);
      for (let i = 0; i < 16; i++) { out.push({ id: 'sob' + i, titulo: 'Sobremesa · nuevo episodio 14:00', fecha: d.getTime(), area: 'producciones', tipo: 'publicacion', src: 'auto' }); d.setDate(d.getDate() + 7); }
      db.docs.filter(x => x.vence).forEach(x => out.push({ id: x.id, titulo: `Renovar: ${x.nombre}`, fecha: x.vence, area: x.area, tipo: 'tax', src: 'doc' }));
      return out;
    },
    render() {
      const u = FE.sub('calendario', 'mes'); if (u.m == null) { const n = new Date(); u.y = n.getFullYear(); u.m = n.getMonth(); }
      const first = new Date(u.y, u.m, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
      const ev = this.events().filter(e => FE.inArea(e.area)), today = FE.startOf(Date.now());
      const days = []; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
      const up = ev.filter(e => e.fecha >= today).sort((a, b) => a.fecha - b.fecha).slice(0, 10);
      return `<div class="vhead"><div><h1>Calendario</h1><p>Impuestos, vencimientos de facturas, entregas, tareas, publicaciones y eventos de todas las áreas.</p></div><div class="acts"><button class="btn sig" data-act="new">${ic('plus')} Evento</button></div></div>
        <div class="cols"><section class="card c8"><div class="ch"><span style="font-size:20px;text-transform:capitalize">${first.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</span><span class="bar"><button class="btn icon sm ghost" data-act="mv" data-v="-1" aria-label="Mes anterior">${ic('left')}</button><button class="btn sm ghost" data-act="mv" data-v="0">Hoy</button><button class="btn icon sm ghost" data-act="mv" data-v="1" aria-label="Mes siguiente">${ic('right')}</button></span></div>
          <div class="cal">${['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(d => `<div class="dh">${d}</div>`).join('')}
          ${days.map(d => { const s = d.getTime(), e = s + DAY, list = ev.filter(x => x.fecha >= s && x.fecha < e); return `<div class="d ${d.getMonth() !== u.m ? 'out' : ''} ${s === today ? 'today' : ''}"><span class="n">${d.getDate()}</span>${list.slice(0, 3).map(x => `<button class="ev ar-${x.area} ${x.tipo === 'tax' ? 'tax' : ''}" data-act="ev" data-v="${esc(x.id)}" data-s="${x.src || ''}" title="${esc(x.titulo)}">${esc(x.titulo)}</button>`).join('')}${list.length > 3 ? `<small class="mut" style="font-size:11px">+${list.length - 3} más</small>` : ''}</div>`; }).join('')}</div></section>
          <section class="card c4"><div class="ch"><span>Próximo</span></div><div class="list">${up.map(e => { const d = new Date(e.fecha); return `<div class="li ar-${e.area}"><span class="datebox"><b>${d.getDate()}</b><small>${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</small></span><span class="grow"><b>${esc(e.titulo)}</b><small>${esc(AN[e.area] || '')} · ${rel(e.fecha)}</small></span></div>`; }).join('')}</div>
          <p class="mut" style="font-size:13px;margin-top:12px">Con Google Calendar conectado, los eventos se sincronizarán en ambos sentidos.</p></section></div>`;
    },
    act: {
      mv: b => { const u = FE.ui.calendario, v = +b.dataset.v; if (!v) { const n = new Date(); u.y = n.getFullYear(); u.m = n.getMonth(); } else { const d = new Date(u.y, u.m + v, 1); u.y = d.getFullYear(); u.m = d.getMonth(); } FE.refresh(); },
      new: () => CA.edit(),
      ev: b => { const s = b.dataset.s, id = b.dataset.v; if (s === 'evento') CA.edit(id); else if (s === 'tarea') FE.mods.tareas.edit(id); else if (s === 'factura') FE.mods.contabilidad.openInvoice(id); else if (s === 'proyecto') FE.mods.proyectos.open(id); else if (s === 'doc') FE.go('documentacion'); else { const e = CA.events().find(x => x.id === id); e && FE.modal({ title: e.titulo, body: `<p>${fd(e.fecha)} · ${rel(e.fecha)}</p>${e.desc ? `<p class="mut">${esc(e.desc)}</p>` : ''}${e.importe != null ? `<p>Importe estimado: <b>${eur(e.importe)}</b></p>` : ''}`, foot: '<button class="btn sig" data-close>Cerrar</button>' }); } }
    },
    edit(id) {
      const e = id ? FE.db.eventos.find(x => x.id === id) : { titulo: '', fecha: Date.now() + DAY, area: FE.state.area !== 'todas' ? FE.state.area : 'matriz', tipo: 'reunion' };
      FE.modal({ title: id ? 'Evento' : 'Nuevo evento', body: `<div class="grid2"><label class="field full"><span>Título</span><input name="titulo" value="${esc(e.titulo)}"></label><label class="field"><span>Fecha</span><input type="date" name="fecha" value="${FE.toInput(e.fecha)}"></label><label class="field"><span>Área</span><select name="area">${FE.areaOpts(e.area)}</select></label><label class="field"><span>Tipo</span><select name="tipo">${FE.opts({ reunion: 'Reunión', entrega: 'Entrega', publicacion: 'Publicación', otro: 'Otro' }, e.tipo)}</select></label></div>`,
        foot: `${id ? '<button class="btn ghost danger l" data-del>Eliminar</button>' : ''}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>`,
        onMount: (box, close) => { const m = box.closest('.modal');
          $('[data-ok]', m).onclick = () => { const d = FE.form(box); if (!d.titulo) return FE.toast('Pon un título'); close(); FE.mut(db => { const v = { ...d, fecha: FE.fromInput(d.fecha) }; if (id) Object.assign(db.eventos.find(x => x.id === id), v); else db.eventos.push({ id: FE.uid('e'), ...v }); }, 'Evento guardado'); };
          const del = $('[data-del]', m); if (del) del.onclick = () => { close(); FE.mut(db => { db.eventos = db.eventos.filter(x => x.id !== id); }, 'Evento eliminado'); }; } });
    }
  };
})();
