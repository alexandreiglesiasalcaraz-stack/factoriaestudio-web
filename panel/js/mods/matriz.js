/* Panel superadmin · lo común de la matriz
   El superadmin solo centraliza lo que se gestiona desde Factoría Estudio para todo el grupo:
   Contabilidad, Proveedores comunes, Reclamaciones, Incidencias y Compliance.
   Formularios, newsletter, contenido y acceso de cada web se gestionan en el panel de cada web (/admin/). */
(() => {
  const { esc, eur0, fd, fdt, rel, ic, chip, AN, AREAS, DAY, $ } = FE;

  // Webs del grupo y su panel propio
  const WEBS = {
    'factoria-estudio': { n: 'Factoría Estudio', url: 'https://factoriaestudio-web.netlify.app', area: 'matriz' },
    'factoria-lab': { n: 'Factoría LAB', url: 'https://factoria-lab.netlify.app', area: 'lab' },
    contraste: { n: 'Contraste', url: 'https://contraste-web.netlify.app', area: 'proyectos' },
    sobremesa: { n: 'Sobremesa', url: 'https://sobremesa-web.netlify.app', area: 'producciones' },
    otro: { n: 'Otro canal', url: '', area: 'matriz' }
  };
  FE.WEBS = WEBS;

  // Solo estos módulos tienen ruta en el superadmin; el resto de código queda como apoyo interno (p. ej. clientes para facturar)
  FE.RUTAS = ['inicio', 'contabilidad', 'proveedores', 'reclamaciones', 'incidencias', 'documentacion', 'ajustes'];

  // ---------- Bandejas que llegan desde las webs ----------
  // Cada web envía incidencias y reclamaciones firmadas a la función «ingest». Al abrir el panel
  // se incorporan a los datos (sin duplicar) y a partir de ahí se gestionan aquí.
  const traer = async (accion, campo, nombre) => {
    const r = await FE.api(accion); const lista = r[campo] || [];
    const db = FE.db; db[campo] = db[campo] || []; let n = 0;
    for (const t of lista) { if (t && t.id && !db[campo].some(x => x.id === t.id)) { db[campo].push(t); n++; } }
    if (n) { FE.store.save(); setTimeout(() => FE.toast(`${n} ${nombre}${n > 1 ? 's' : ''} nueva${n > 1 ? 's' : ''} desde las webs`), 600); }
  };
  (FE.alCargar = FE.alCargar || []).push(() => traer('incidencias.list', 'incidencias', 'incidencia'), () => traer('reclamaciones.list', 'reclamaciones', 'reclamación'));

  // =====================================================================
  // RECLAMACIONES
  // =====================================================================
  // Plazo de respuesta: un mes desde la entrada (normativa de consumo; algunas comunidades fijan plazos más cortos).
  const RL = {
    estado: { recibida: 'Recibida', en_tramite: 'En trámite', respondida: 'Respondida', cerrada: 'Cerrada', arbitraje: 'Derivada a arbitraje o consumo' },
    canal: { web: 'Formulario web', email: 'Correo', hoja: 'Hoja oficial de reclamaciones', telefono: 'Teléfono', presencial: 'Presencial', consumo: 'Oficina de consumo (OMIC)' },
    motivo: { servicio: 'Servicio prestado', factura: 'Facturación o cobro', plazo: 'Plazos o entregas', datos: 'Protección de datos', contenido: 'Contenido publicado', otro: 'Otro' }
  };
  FE.RL = RL;
  const ABIERTA = s => s === 'recibida' || s === 'en_tramite';
  const mes = ts => { const d = new Date(ts); d.setMonth(d.getMonth() + 1); return d.getTime(); };
  const plazoRec = r => { if (!ABIERTA(r.estado)) return r.fecha_respuesta ? 'Respondida ' + fd(r.fecha_respuesta) : ''; const d = Math.round((r.fecha_limite - Date.now()) / DAY); return d < 0 ? `Vencida hace ${-d} d` : d === 0 ? 'Vence hoy' : `Vence en ${d} d`; };
  const ST = { recibida: 'warn', en_tramite: 'info', respondida: 'ok', cerrada: 'off', arbitraje: 'bad' };

  const RC = FE.mods.reclamaciones = {
    title: 'Reclamaciones',
    render() {
      const u = FE.sub('reclamaciones', 'todas'), db = FE.db, now = Date.now(); db.reclamaciones = db.reclamaciones || [];
      const mine = db.reclamaciones.filter(r => u.tab === 'todas' || r.web === u.tab);
      const open = mine.filter(r => ABIERTA(r.estado)), late = open.filter(r => r.fecha_limite < now);
      const resp = mine.filter(r => r.fecha_respuesta);
      const enPlazo = resp.length ? Math.round(100 * resp.filter(r => r.fecha_respuesta <= r.fecha_limite).length / resp.length) : null;
      const f = u.f || 'abiertas', q = (u.q || '').toLowerCase();
      const list = mine.filter(r => f === 'todas' || (f === 'abiertas' ? ABIERTA(r.estado) : f === 'vencidas' ? late.includes(r) : r.estado === f))
        .filter(r => !q || [r.id, r.nombre, r.email, r.asunto, r.descripcion].join(' ').toLowerCase().includes(q))
        .sort((a, b) => ABIERTA(b.estado) - ABIERTA(a.estado) || a.fecha_limite - b.fecha_limite);
      return `<div class="vhead"><div><h1>Reclamaciones</h1><p>Reclamaciones de clientes y usuarios de las cuatro webs y de cualquier otro canal, con número REC-AAAA-NNNN y plazo de respuesta de un mes.</p></div><div class="acts"><button class="btn sig" data-act="new">${ic('plus')} Reclamación</button></div></div>
        ${FE.tabs('reclamaciones', [['todas', 'Todas', db.reclamaciones.filter(r => ABIERTA(r.estado)).length], ...Object.entries(WEBS).map(([k, w]) => [k, w.n, db.reclamaciones.filter(r => r.web === k && ABIERTA(r.estado)).length])], u.tab)}
        <div class="kpis"><div class="kpi"><span>Abiertas</span><b>${open.length}</b></div><div class="kpi ${late.length ? 'warn' : ''}"><span>Fuera de plazo</span><b>${late.length}</b></div><div class="kpi"><span>Respondidas en plazo</span><b>${enPlazo == null ? '—' : enPlazo + ' %'}</b></div><div class="kpi"><span>Total registradas</span><b>${mine.length}</b></div></div>
        <div class="bar"><select data-chg="f" aria-label="Mostrar">${FE.opts({ abiertas: 'Abiertas', vencidas: 'Fuera de plazo', todas: 'Todas', ...RL.estado }, f)}</select><input class="grow" type="search" placeholder="Número, persona o asunto" value="${esc(u.q || '')}" data-inp="q"></div>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Número</th><th>Asunto</th><th>Web</th><th>Estado</th><th>Plazo</th></tr></thead><tbody>
        ${list.map(r => `<tr class="click" data-act="edit" data-v="${esc(r.id)}"><td class="mono">${esc(r.id)}</td><td><b>${esc(r.asunto || RL.motivo[r.motivo] || 'Reclamación')}</b><br><small class="mut">${esc([r.nombre, r.email].filter(Boolean).join(' · '))}</small></td><td>${esc((WEBS[r.web] || WEBS.otro).n)}</td><td><span class="st ${ST[r.estado] || 'off'}">${esc(RL.estado[r.estado] || r.estado)}</span></td><td style="${ABIERTA(r.estado) && r.fecha_limite < now ? 'color:var(--senal)' : ''}">${plazoRec(r)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No hay reclamaciones con este filtro.</td></tr>'}
        </tbody></table></div></div>
        <p class="note">Guarda la copia de la respuesta y, si llegó en hoja oficial, el ejemplar para la empresa. Si no hay acuerdo, la persona puede acudir a consumo o al arbitraje: anótalo en el estado.</p>`;
    },
    mount(v) { const i = $('[data-inp]', v); if (i && FE.ui.reclamaciones.focus) { i.focus(); FE.ui.reclamaciones.focus = false; } },
    act: { tab: b => { FE.ui.reclamaciones.tab = b.dataset.v; FE.refresh(); }, new: () => RC.edit(), edit: b => RC.edit(b.dataset.v) },
    chg: { f: b => { FE.ui.reclamaciones.f = b.value; FE.refresh(); } },
    inp: { q: b => { FE.ui.reclamaciones.q = b.value; FE.ui.reclamaciones.focus = true; FE.refresh(); } },
    edit(id) {
      const u = FE.sub('reclamaciones', 'todas'); FE.db.reclamaciones = FE.db.reclamaciones || [];
      const r = id ? FE.db.reclamaciones.find(x => x.id === id) : { web: u.tab !== 'todas' ? u.tab : 'factoria-estudio', canal: 'email', motivo: 'servicio', estado: 'recibida', historial: [] };
      const F = ['web', 'canal', 'motivo', 'estado', 'asunto', 'nombre', 'email', 'telefono', 'nif', 'referencia', 'descripcion', 'pretension', 'respuesta'];
      const fl = (k, lab, type = 'input', cls = '') => `<label class="field ${cls}"><span>${lab}</span>${type === 'ta' ? `<textarea name="${k}" rows="3">${esc(r[k] || '')}</textarea>` : `<input name="${k}" value="${esc(r[k] || '')}">`}</label>`;
      FE.drawer({ title: id ? `${r.id} · ${r.asunto || 'Reclamación'}` : 'Nueva reclamación',
        sub: id ? `<p class="mut" style="font-size:13px;margin-bottom:6px">Entrada ${fdt(r.fecha_entrada)} · Responder antes de ${fd(r.fecha_limite)}</p>` : '<p class="mut" style="font-size:13px;margin-bottom:6px">El plazo de un mes se calcula al guardar.</p>',
        body: `<form class="grid2" id="recf">
          <label class="field"><span>Web o actividad</span><select name="web">${FE.opts(Object.fromEntries(Object.entries(WEBS).map(([k, w]) => [k, w.n])), r.web)}</select></label>
          <label class="field"><span>Cómo llega</span><select name="canal">${FE.opts(RL.canal, r.canal)}</select></label>
          <label class="field"><span>Motivo</span><select name="motivo">${FE.opts(RL.motivo, r.motivo)}</select></label>
          <label class="field"><span>Estado</span><select name="estado">${FE.opts(RL.estado, r.estado)}</select></label>
          ${fl('asunto', 'Asunto', 'input', 'full')}
          ${fl('nombre', 'Nombre de quien reclama')}${fl('nif', 'DNI o NIF')}${fl('email', 'Correo')}${fl('telefono', 'Teléfono')}
          ${fl('referencia', 'Referencia (factura, contrato, pedido o número de hoja oficial)', 'input', 'full')}
          ${fl('descripcion', 'Hechos que reclama', 'ta', 'full')}${fl('pretension', 'Qué solicita', 'ta', 'full')}${fl('respuesta', 'Respuesta de la empresa', 'ta', 'full')}
          <label class="field full"><span>Añadir nota al historial</span><textarea name="nota" rows="2"></textarea></label></form>
          <div class="bar"><button class="btn sig" data-x="save">Guardar</button>${id && r.email ? `<a class="btn ghost" href="mailto:${esc(r.email)}?subject=${encodeURIComponent('Respuesta a su reclamación ' + r.id)}">Responder por correo</a>` : ''}</div>
          <div><p class="lbl" style="margin-bottom:8px">Historial</p><ol class="hist">${[...(r.historial || [])].reverse().map(h => `<li><small>${fdt(h.ts)}${h.autor ? ' · ' + esc(h.autor) : ''}</small><span>${esc(h.texto)}</span></li>`).join('') || '<li class="mut">Sin movimientos todavía.</li>'}</ol></div>`,
        onMount: (box, close) => box.addEventListener('click', e => {
          const x = e.target.closest('[data-x]'); if (!x) return;
          const d = FE.form($('#recf', box)); if (!d.asunto && !d.descripcion) return FE.toast('Pon al menos el asunto o los hechos');
          close();
          FE.mut(db => {
            db.reclamaciones = db.reclamaciones || [];
            const prev = id ? db.reclamaciones.find(z => z.id === id) : null, n = { ...(prev || r) }, now = Date.now(), autor = 'Administración';
            for (const k of F) n[k] = d[k];
            const hist = [...(n.historial || [])];
            if (!prev) {
              const base = `REC-${new Date().getFullYear()}-`, max = db.reclamaciones.map(z => z.id).filter(z => z.startsWith(base)).reduce((m, z) => Math.max(m, +z.slice(base.length) || 0), 0);
              n.id = base + String(max + 1).padStart(4, '0'); n.fecha_entrada = now; n.fecha_limite = mes(now);
              hist.push({ ts: now, autor, texto: `Alta (${RL.canal[n.canal].toLowerCase()}).` });
            } else if (prev.estado !== n.estado) hist.push({ ts: now, autor, texto: `Estado: ${RL.estado[prev.estado] || prev.estado} → ${RL.estado[n.estado]}.` });
            if (n.respuesta && (!prev || prev.respuesta !== n.respuesta)) { n.fecha_respuesta = now; hist.push({ ts: now, autor, texto: 'Respuesta registrada.' }); }
            if (d.nota) hist.push({ ts: now, autor, texto: d.nota });
            n.historial = hist;
            if (prev) Object.assign(prev, n); else db.reclamaciones.unshift(n);
            FE.audit(`${prev ? 'Actualizada' : 'Registrada'} la reclamación ${n.id}`);
          }, id ? 'Reclamación guardada' : 'Reclamación registrada');
        })
      });
    }
  };

  // =====================================================================
  // PROVEEDORES COMUNES
  // =====================================================================
  const CAT = { gestoria: 'Gestoría y asesoría', software: 'Software y servicios en la nube', seguros: 'Seguros', banca: 'Banca y pagos', administracion: 'Administración pública', produccion: 'Producción e imprenta', otros: 'Otros' };
  const gastoAnual = (id, yS) => FE.db.gastos.filter(g => g.proveedor === id && g.fecha >= yS).reduce((s, g) => s + g.base * (1 + g.iva / 100), 0);
  const PV = FE.mods.proveedores = {
    title: 'Proveedores',
    render() {
      const u = FE.sub('proveedores', 'todos'), db = FE.db, now = Date.now(), yS = new Date(new Date().getFullYear(), 0, 1).getTime();
      const todos = db.contactos.filter(c => c.tipo === 'proveedor');
      const q = (u.q || '').toLowerCase();
      const list = todos.filter(c => FE.inArea(c.area) || c.area === 'matriz').filter(c => !q || [c.nombre, c.nif, c.ciudad, c.servicio].join(' ').toLowerCase().includes(q))
        .map(c => ({ c, g: gastoAnual(c.id, yS) })).sort((a, b) => b.g - a.g);
      const sinContrato = todos.filter(c => c.datos_personales && !c.encargado).length;
      const renov = todos.filter(c => c.renovacion && c.renovacion - now < 60 * DAY);
      return `<div class="vhead"><div><h1>Proveedores</h1><p>Proveedores comunes del grupo: gestoría, seguros, software y servicios que pagan o usan varias áreas. Los gastos se imputan en Contabilidad.</p></div><div class="acts"><button class="btn sig" data-act="new">${ic('plus')} Proveedor</button></div></div>
        <div class="kpis"><div class="kpi"><span>Proveedores</span><b>${todos.length}</b></div><div class="kpi"><span>Gasto este año (con IVA)</span><b>${eur0(list.reduce((s, x) => s + x.g, 0))}</b></div><div class="kpi ${renov.length ? 'warn' : ''}"><span>Renovaciones en 60 días</span><b>${renov.length}</b></div><div class="kpi ${sinContrato ? 'warn' : ''}"><span>Tratan datos sin contrato RGPD</span><b>${sinContrato}</b></div></div>
        <div class="bar"><input class="grow" type="search" placeholder="Buscar por nombre, NIF, ciudad o servicio" value="${esc(u.q || '')}" data-inp="q"></div>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Proveedor</th><th>Servicio</th><th>Áreas</th><th>Renovación</th><th>RGPD</th><th class="r">Gasto año</th></tr></thead><tbody>
        ${list.map(({ c, g }) => `<tr class="click" data-act="edit" data-v="${esc(c.id)}"><td><b>${esc(c.nombre)}</b><br><small class="mut">${esc([c.nif, c.ciudad].filter(Boolean).join(' · '))}</small></td><td>${esc(c.servicio || CAT[c.cat] || '—')}</td><td>${(c.areas && c.areas.length ? c.areas : [c.area]).map(a => chip(a)).join(' ')}</td><td>${c.renovacion ? `<span style="${c.renovacion - now < 60 * DAY ? 'color:var(--senal)' : ''}">${fd(c.renovacion)}</span>` : '—'}</td><td>${c.datos_personales ? (c.encargado ? '<span class="st ok">Contrato firmado</span>' : '<span class="st warn">Falta contrato</span>') : '<span class="mut">No trata datos</span>'}</td><td class="r num">${g ? eur0(g) : '—'}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">No hay proveedores.</td></tr>'}
        </tbody></table></div></div>`;
    },
    mount(v) { const i = $('[data-inp]', v); if (i && FE.ui.proveedores.focus) { i.focus(); FE.ui.proveedores.focus = false; } },
    act: { new: () => PV.edit(), edit: b => PV.edit(b.dataset.v) },
    inp: { q: b => { FE.ui.proveedores.q = b.value; FE.ui.proveedores.focus = true; FE.refresh(); } },
    edit(id) {
      const c = id ? FE.db.contactos.find(x => x.id === id) : { tipo: 'proveedor', nombre: '', nif: '', email: '', tel: '', ciudad: '', area: 'matriz', areas: ['matriz'], cat: 'otros', servicio: '', renovacion: null, datos_personales: false, encargado: false, notas: '' };
      const areas = c.areas && c.areas.length ? c.areas : [c.area];
      const yS = new Date(new Date().getFullYear(), 0, 1).getTime();
      const gastos = id ? FE.db.gastos.filter(g => g.proveedor === id).sort((a, b) => b.fecha - a.fecha).slice(0, 6) : [];
      FE.modal({ title: id ? c.nombre : 'Nuevo proveedor', wide: true,
        body: `<form class="grid2" id="pvf">
          <label class="field full"><span>Nombre o razón social</span><input name="nombre" value="${esc(c.nombre)}"></label>
          <label class="field"><span>NIF</span><input name="nif" value="${esc(c.nif || '')}"></label><label class="field"><span>Ciudad</span><input name="ciudad" value="${esc(c.ciudad || '')}"></label>
          <label class="field"><span>Correo</span><input name="email" type="email" value="${esc(c.email || '')}"></label><label class="field"><span>Teléfono</span><input name="tel" value="${esc(c.tel || '')}"></label>
          <label class="field"><span>Categoría</span><select name="cat">${FE.opts(CAT, c.cat || 'otros')}</select></label><label class="field"><span>Servicio que presta</span><input name="servicio" value="${esc(c.servicio || '')}"></label>
          <label class="field"><span>Renovación o fin de contrato</span><input type="date" name="renovacion" value="${FE.toInput(c.renovacion)}"></label>
          <fieldset class="field full"><span>Áreas que lo usan</span><div class="bar">${AREAS.map(a => `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-area="${a}" ${areas.includes(a) ? 'checked' : ''}> ${esc(AN[a])}</label>`).join('')}</div></fieldset>
          <label class="field" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" name="datos_personales" ${c.datos_personales ? 'checked' : ''}> <span>Trata datos personales por cuenta nuestra</span></label>
          <label class="field" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" name="encargado" ${c.encargado ? 'checked' : ''}> <span>Contrato de encargado del tratamiento firmado</span></label>
          <label class="field full"><span>Notas</span><textarea name="notas" rows="2">${esc(c.notas || '')}</textarea></label></form>
          ${id ? `<div><p class="lbl" style="margin:14px 0 8px">Últimos gastos · ${eur0(gastoAnual(id, yS))} este año</p><div class="list">${gastos.map(g => `<div class="li"><span class="grow">${esc(g.concepto)}<small>${fd(g.fecha)} · ${esc(AN[g.area] || g.area)}</small></span><b class="num">${eur0(g.base * (1 + g.iva / 100))}</b></div>`).join('') || '<p class="empty">Sin gastos registrados.</p>'}</div></div>` : ''}`,
        foot: `${id ? '<button class="btn ghost danger l" data-del>Eliminar</button>' : ''}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>`,
        onMount: (box, close) => { const m = box.closest('.modal');
          $('[data-ok]', m).onclick = () => {
            const d = FE.form($('#pvf', box)); if (!d.nombre) return FE.toast('Pon el nombre');
            const ar = AREAS.filter(a => $(`[data-area="${a}"]`, box).checked); if (!ar.length) ar.push('matriz');
            close();
            FE.mut(db => {
              const x = { ...d, tipo: 'proveedor', areas: ar, area: ar.length > 1 ? 'matriz' : ar[0], renovacion: FE.fromInput(d.renovacion) };
              if (id) Object.assign(db.contactos.find(z => z.id === id), x); else db.contactos.push({ id: FE.uid('c'), ...x });
              FE.audit(`${id ? 'Actualizado' : 'Alta del'} proveedor ${d.nombre}`);
            }, 'Proveedor guardado');
          };
          const del = $('[data-del]', m); if (del) del.onclick = () => {
            if (FE.db.gastos.some(g => g.proveedor === id)) return FE.toast('Tiene gastos en Contabilidad: no se puede eliminar');
            close(); FE.mut(db => { db.contactos = db.contactos.filter(z => z.id !== id); }, 'Proveedor eliminado');
          };
        } });
    }
  };

  // =====================================================================
  // INICIO DE LA MATRIZ
  // =====================================================================
  FE.mods.inicio = {
    title: 'Inicio',
    render() {
      const db = FE.db, now = Date.now(), A = FE.inArea, h = new Date().getHours(); db.reclamaciones = db.reclamaciones || [];
      const facs = db.facturas.filter(f => A(f.area) && f.estado !== 'borrador');
      const pend = facs.filter(f => f.estado === 'emitida').reduce((s, f) => s + FE.inv(f).total, 0);
      const venc = facs.filter(f => FE.invState(f) === 'vencida');
      const caja = db.cuentas.reduce((s, c) => s + c.saldo, 0);
      const incO = db.incidencias.filter(t => A(t.area) && !['resuelto', 'cerrado'].includes(t.estado));
      const incL = incO.filter(t => t.fecha_limite < now || t.prioridad === 'critica');
      const recO = db.reclamaciones.filter(r => ABIERTA(r.estado)), recL = recO.filter(r => r.fecha_limite < now + 7 * DAY);
      const cumpl = db.cumplimiento || { libro_socio: true, unipersonalidad: true, lssi: true, seguro_rc: true }, total = FE.CUMPL ? FE.CUMPL.length : 0, ok = FE.CUMPL ? FE.CUMPL.filter(c => cumpl[c[0]]).length : 0;
      const docs = db.docs.filter(d => d.vence && d.vence - now < 45 * DAY).sort((a, b) => a.vence - b.vence);
      const prov = db.contactos.filter(c => c.tipo === 'proveedor' && c.renovacion && c.renovacion - now < 60 * DAY);
      const taxes = FE.mods.calendario ? FE.mods.calendario.taxes().filter(t => t.fecha > now && t.fecha - now < 60 * DAY).slice(0, 5) : [];
      const item = (r, i, t, s, hot) => `<a class="li" href="#${r}" style="text-decoration:none"><span class="ic">${ic(i)}</span><span class="grow">${esc(t)}<small style="display:block">${esc(s)}</small></span>${hot ? '<span class="st bad">Urgente</span>' : ''}</a>`;
      const pendientes = [
        ...incL.map(t => item('incidencias', 'alert', `${t.id} · ${t.asunto}`, `${AN[t.area] || t.area} · límite ${fd(t.fecha_limite)}`, true)),
        ...recL.map(r => item('reclamaciones', 'file', `${r.id} · ${r.asunto || 'Reclamación'}`, `${(WEBS[r.web] || WEBS.otro).n} · responder antes de ${fd(r.fecha_limite)}`, r.fecha_limite < now)),
        ...venc.slice(0, 5).map(f => item('contabilidad', 'euro', `Factura ${f.id} vencida`, `${FE.contact(f.cliente).nombre} · ${eur0(FE.inv(f).total)}`)),
        ...taxes.map(t => item('contabilidad', 'cal', t.titulo, fd(t.fecha) + (t.importe ? ' · ' + eur0(t.importe) : ''))),
        ...docs.map(d => item('documentacion', 'book', `${d.nombre} vence`, rel(d.vence))),
        ...prov.map(c => item('proveedores', 'users', `Renovación: ${c.nombre}`, fd(c.renovacion)))
      ];
      return `<div class="vhead"><div><h1>${h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'}, Alexandre.</h1>
        <p>Superadmin de la matriz: contabilidad, proveedores, reclamaciones, incidencias y compliance del grupo. Lo propio de cada web se gestiona en su panel.</p></div>
        <div class="acts"><button class="btn" data-act="go" data-v="reclamaciones">${ic('file')} Reclamaciones</button><button class="btn sig" data-act="newinv">${ic('plus')} Nueva factura</button></div></div>
      <div class="kpis">
        <div class="kpi hero"><span>Saldo en cuentas</span><b>${eur0(caja)}</b><small>${eur0(pend)} pendiente de cobro</small></div>
        <div class="kpi ${venc.length ? 'warn' : ''}"><span>Facturas vencidas</span><b>${venc.length}</b></div>
        <div class="kpi ${incL.length ? 'warn' : ''}"><span>Incidencias abiertas</span><b>${incO.length}</b><small>${incL.length} urgentes o fuera de plazo</small></div>
        <div class="kpi ${recL.length ? 'warn' : ''}"><span>Reclamaciones abiertas</span><b>${recO.length}</b><small>${recL.length} vencen en 7 días o menos</small></div>
        <div class="kpi"><span>Compliance</span><b>${ok}/${total}</b><small>obligaciones al día</small></div>
      </div>
      <div class="cols">
        <section class="card c8"><div class="ch"><span>Pendiente</span><small>${pendientes.length}</small></div><div class="list feed">${pendientes.join('') || '<p class="empty">Nada pendiente. Todo al día.</p>'}</div></section>
        <section class="card c4"><div class="ch"><span>Paneles de cada web</span></div>
          <p class="mut" style="font-size:13px;margin-bottom:10px">Formularios, newsletter, contenido y acceso se gestionan en cada web.</p>
          <div class="list">${Object.entries(WEBS).filter(([k]) => k !== 'otro').map(([k, w]) => `<a class="li" href="${esc(w.url)}/admin/" target="_blank" rel="noopener" style="text-decoration:none"><span class="grow"><b>${esc(w.n)}</b><small>${esc(w.url.replace(/^https:\/\//, ''))}/admin/</small></span>${ic('link')}</a>`).join('')}</div></section>
      </div>`;
    },
    act: { go: b => FE.go(b.dataset.v), newinv: () => FE.mods.contabilidad.newInvoice() }
  };

})();
