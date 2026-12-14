/* Panel · Inicio y Contabilidad (preparada para Holded) */
(() => {
  const { esc, eur, eur0, nf, fd, fds, rel, ago, ic, chip, AN, AREAS, DAY, $, $$ } = FE;

  // ---------- Ayudas de periodos y gráficos ----------
  FE.months = n => { const out = [], d = new Date(); for (let i = n - 1; i >= 0; i--) { const s = new Date(d.getFullYear(), d.getMonth() - i, 1), e = new Date(d.getFullYear(), d.getMonth() - i + 1, 1); out.push({ s: s.getTime(), e: e.getTime(), l: s.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '') }); } return out; };
  FE.quarter = (ts = Date.now()) => { const d = new Date(ts), q = Math.floor(d.getMonth() / 3); return { q: q + 1, y: d.getFullYear(), s: new Date(d.getFullYear(), q * 3, 1).getTime(), e: new Date(d.getFullYear(), q * 3 + 3, 1).getTime() }; };
  const gTotal = g => g.base * (1 + g.iva / 100);

  // Barras agrupadas dibujadas al ancho real del contenedor
  FE.bars = (svg, groups, series) => {
    const draw = () => {
      const W = svg.clientWidth || 600, H = svg.clientHeight || 240, pl = 52, pb = 24, pt = 8;
      const max = Math.max(1, ...groups.flatMap(g => g.v)) * 1.1;
      const step = Math.pow(10, Math.floor(Math.log10(max))) * (max / Math.pow(10, Math.floor(Math.log10(max))) > 5 ? 2 : 1);
      const ticks = []; for (let t = 0; t <= max; t += step) ticks.push(t);
      const y = v => H - pb - (v / max) * (H - pb - pt);
      const gw = (W - pl) / groups.length, bw = Math.max(3, Math.min(18, (gw - 10) / series.length));
      let s = ticks.map(t => `<line x1="${pl}" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="#2B2B30"/><text x="${pl - 8}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? nf(t / 1000) + 'k' : nf(t)}</text>`).join('');
      groups.forEach((g, i) => {
        const x0 = pl + i * gw + (gw - bw * series.length - 2 * (series.length - 1)) / 2;
        g.v.forEach((v, j) => { s += `<rect x="${x0 + j * (bw + 2)}" y="${y(v)}" width="${bw}" height="${Math.max(0, H - pb - y(v))}" rx="2" fill="${series[j].c}"><title>${esc(g.l)} · ${esc(series[j].n)}: ${eur0(v)}</title></rect>`; });
        if (gw >= 34 || i % 2 === 0) s += `<text x="${pl + i * gw + gw / 2}" y="${H - 6}" text-anchor="middle">${esc(g.l)}</text>`;
      });
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
    };
    const ro = new ResizeObserver(draw); ro.observe(svg); draw();
  };

  // =====================================================================
  // INICIO
  // =====================================================================
  FE.mods.inicio = {
    title: 'Inicio',
    render() {
      const db = FE.db, now = Date.now(), A = FE.inArea, h = new Date().getHours();
      const facs = db.facturas.filter(f => A(f.area) && f.estado !== 'borrador');
      const gs = db.gastos.filter(g => A(g.area));
      const m = FE.months(1)[0], pm = FE.months(2)[0];
      const ingM = facs.filter(f => f.fecha >= m.s && f.fecha < m.e).reduce((s, f) => s + FE.inv(f).base, 0);
      const ingPM = facs.filter(f => f.fecha >= pm.s && f.fecha < pm.e).reduce((s, f) => s + FE.inv(f).base, 0);
      const yS = new Date(new Date().getFullYear(), 0, 1).getTime();
      const ingY = facs.filter(f => f.fecha >= yS).reduce((s, f) => s + FE.inv(f).base, 0);
      const gasY = gs.filter(g => g.fecha >= yS).reduce((s, g) => s + g.base, 0);
      const pend = facs.filter(f => f.estado === 'emitida').reduce((s, f) => s + FE.inv(f).total, 0);
      const venc = facs.filter(f => FE.invState(f) === 'vencida');
      const caja = db.cuentas.reduce((s, c) => s + c.saldo, 0);
      const pa = id => (db.proyectos.find(p => p.id === id) || {}).area;
      const tOpen = db.tareas.filter(t => t.estado !== 'done' && A(pa(t.proyecto)));
      const tHoy = tOpen.filter(t => t.vence && t.vence < FE.startOf(now) + 3 * DAY).sort((a, b) => a.vence - b.vence);
      const incO = db.incidencias.filter(t => A(t.area) && !['resuelto', 'cerrado'].includes(t.estado));
      const diff = ingPM ? Math.round((ingM - ingPM) / ingPM * 100) : null;
      const agenda = FE.mods.calendario.events().filter(e => e.fecha >= FE.startOf(now) && A(e.area)).sort((a, b) => a.fecha - b.fecha).slice(0, 7);
      const sites = db.sites.filter(s => A(s.area));
      const scope = FE.state.area === 'todas' ? 'toda Factoría' : AN[FE.state.area];
      const porArea = AREAS.filter(a => a !== 'matriz').map(a => [a, db.facturas.filter(f => f.area === a && f.estado !== 'borrador' && f.fecha >= yS).reduce((s, f) => s + FE.inv(f).base, 0)]);
      const maxA = Math.max(1, ...porArea.map(x => x[1]));
      return `
      <div class="vhead"><div><h1>${h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'}, Alexandre.</h1>
        <p>${incO.some(t => t.prioridad === 'critica') ? `Tienes una incidencia crítica abierta y ${venc.length} facturas vencidas.` : `${tOpen.length} tareas abiertas y ${venc.length} facturas vencidas.`} Viendo ${esc(scope)}.</p></div>
        <div class="acts"><button class="btn" data-act="go" data-v="contabilidad">${ic('euro')} Contabilidad</button><button class="btn sig" data-act="newinv">${ic('plus')} Nueva factura</button></div></div>

      <div class="kpis">
        <div class="kpi hero"><span>Facturado este mes (base)</span><b>${eur0(ingM)}</b><small>${diff == null ? 'Primer mes con datos' : `${diff >= 0 ? '▲' : '▼'} ${Math.abs(diff)} % frente al mes anterior`}</small></div>
        <div class="kpi"><span>Resultado del año</span><b>${eur0(ingY - gasY)}</b><small>${eur0(ingY)} ingresos · ${eur0(gasY)} gastos</small></div>
        <div class="kpi ${venc.length ? 'warn' : ''}"><span>Pendiente de cobro</span><b>${eur0(pend)}</b><small>${venc.length} facturas vencidas</small></div>
        <div class="kpi"><span>Tesorería</span><b>${eur0(caja)}</b><small>${db.cuentas.length} cuentas</small></div>
        <div class="kpi ${incO.length ? 'warn' : ''}"><span>Incidencias abiertas</span><b>${incO.length}</b><small>${incO.filter(t => t.fecha_limite < now).length} fuera de plazo</small></div>
      </div>

      <div class="cols">
        <section class="card c8"><div class="ch"><span>Ingresos y gastos · 12 meses</span><span class="legend"><span style="--a:var(--senal)"><i></i>Ingresos</span><span style="--a:#8C8C93"><i></i>Gastos</span></span></div><svg class="chart" id="ch-home" role="img" aria-label="Ingresos y gastos por mes"></svg></section>
        <section class="card c4"><div class="ch"><span>Facturación por área · ${new Date().getFullYear()}</span></div>
          <div class="hbars">${porArea.map(([a, v]) => `<div class="hbar ar-${a}"><div class="t"><span>${AN[a]}</span><b>${eur0(v)}</b></div><div class="track"><i style="width:${(v / maxA * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>
          <p class="mut" style="font-size:13px;margin-top:16px">La matriz factura en nombre de las áreas y reparte los costes comunes.</p></section>

        <section class="card c4"><div class="ch"><span>Para hoy y los próximos días</span><button class="btn sm ghost" data-act="go" data-v="tareas">Ver tareas</button></div>
          <div class="list">${tHoy.length ? tHoy.slice(0, 6).map(t => { const p = db.proyectos.find(x => x.id === t.proyecto) || {}; return `<label class="li ar-${p.area}"><input type="checkbox" style="width:18px;height:18px;accent-color:var(--senal)" data-chg="done" data-id="${t.id}" aria-label="Hecha"><span class="grow"><b>${esc(t.titulo)}</b><small>${esc(p.nombre || '')}</small></span><span class="when ${t.vence < FE.startOf(now) ? 'hot' : ''}">${rel(t.vence)}</span></label>`; }).join('') : '<p class="empty">Nada urgente. Buen momento para avanzar proyectos.</p>'}</div></section>
        <section class="card c4"><div class="ch"><span>Agenda</span><button class="btn sm ghost" data-act="go" data-v="calendario">Calendario</button></div>
          <div class="list">${agenda.map(e => { const d = new Date(e.fecha); return `<div class="li"><span class="datebox"><b>${d.getDate()}</b><small>${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</small></span><span class="grow"><b>${esc(e.titulo)}</b><small>${esc(AN[e.area] || '')} · ${rel(e.fecha)}</small></span></div>`; }).join('') || '<p class="empty">Sin eventos.</p>'}</div></section>
        <section class="card c4"><div class="ch"><span>Actividad</span></div>
          <div class="list feed">${db.actividad.filter(x => A(x.area)).slice(0, 6).map(x => `<div class="li ar-${x.area}"><span class="ic">${ic(x.ic)}</span><span class="grow"><span style="font-size:14px">${esc(x.txt)}</span><br><small>${ago(x.ts)}</small></span></div>`).join('') || '<p class="empty">Sin actividad.</p>'}</div></section>

        <section class="card c12"><div class="ch"><span>Webs</span><button class="btn sm ghost" data-act="go" data-v="webs">Gestionar webs</button></div>
          <div class="tbl-wrap"><table class="stack"><thead><tr><th>Web</th><th>Área</th><th>Estado</th><th class="r">Visitas (30 d)</th><th>Último cambio</th><th>Formularios</th></tr></thead><tbody>
          ${sites.map(s => `<tr class="click" data-act="site" data-v="${s.id}"><td><b>${esc(s.nombre)}</b></td><td>${chip(s.area)}</td><td>${FE.mods.webs.status(s)}</td><td class="r num">${s.visitas ? nf(s.visitas) : '—'}</td><td>${s.deploys[0] ? ago(s.deploys[0].ts) : '—'}</td><td>${s.forms.length} entradas</td></tr>`).join('')}</tbody></table></div></section>
      </div>`;
    },
    mount() {
      const db = FE.db, A = FE.inArea, ms = FE.months(12);
      FE.bars($('#ch-home'), ms.map(m => ({ l: m.l, v: [db.facturas.filter(f => A(f.area) && f.estado !== 'borrador' && f.fecha >= m.s && f.fecha < m.e).reduce((s, f) => s + FE.inv(f).base, 0), db.gastos.filter(g => A(g.area) && g.fecha >= m.s && g.fecha < m.e).reduce((s, g) => s + g.base, 0)] })), [{ n: 'Ingresos', c: '#FF5A1F' }, { n: 'Gastos', c: '#8C8C93' }]);
    },
    act: { go: b => FE.go(b.dataset.v), newinv: () => FE.mods.contabilidad.newInvoice(), site: b => FE.go('webs', { site: b.dataset.v, tab: 'paginas' }) },
    chg: { done: b => FE.mut(db => { const t = db.tareas.find(x => x.id === b.dataset.id); t.estado = 'done'; FE.log('matriz', 'check', `Tarea hecha: ${t.titulo}`); }, 'Tarea completada') }
  };

  // =====================================================================
  // CONTABILIDAD
  // =====================================================================
  const EST = { borrador: 'Borrador', emitida: 'Pendiente', cobrada: 'Cobrada', vencida: 'Vencida' };
  const ESTC = { borrador: 'off', emitida: 'info', cobrada: 'ok', vencida: 'bad' };
  const PEST = { borrador: 'Borrador', enviado: 'Enviado', aceptado: 'Aceptado', rechazado: 'Rechazado', facturado: 'Facturado' };
  const PESTC = { borrador: 'off', enviado: 'info', aceptado: 'ok', rechazado: 'bad', facturado: 'ok' };
  const SERIE = { matriz: 'FE', lab: 'LAB', proyectos: 'PRY', producciones: 'PRO', editorial: 'EDI' };
  const CATS = ['Software', 'Personal', 'Seguridad Social', 'Gestoría', 'Seguros', 'Producción', 'Imprenta', 'Equipos', 'Viajes', 'Publicidad', 'Formación', 'Suministros', 'Otros'];
  const nextNum = (area, ts, pres) => {
    const y = new Date(ts).getFullYear(), base = pres ? `P-${y}-` : `${SERIE[area]}-${y}-`;
    const list = pres ? FE.db.presupuestos : FE.db.facturas;
    const max = list.map(f => f.id).filter(id => id.startsWith(base)).reduce((m, id) => Math.max(m, +id.slice(base.length) || 0), 0);
    return base + String(max + 1).padStart(pres ? 3 : 4, '0');
  };

  const holdedBanner = () => `<div class="banner"><span class="lg">H</span><div class="grow"><b>Holded sin conectar · datos de muestra</b><small>La estructura ya sigue la de Holded: contactos, facturas por serie, gastos, tesorería e impuestos. Al conectar, cada área será una serie y una etiqueta.</small></div><button class="btn sm" data-act="holded">Cómo conectarlo</button></div>`;

  const C = FE.mods.contabilidad = {
    title: 'Contabilidad',
    render() {
      const u = FE.sub('contabilidad', 'resumen'); const db = FE.db, A = FE.inArea;
      const venc = db.facturas.filter(f => A(f.area) && FE.invState(f) === 'vencida').length;
      return `<div class="vhead"><div><h1>Contabilidad</h1><p>Facturación, gastos, tesorería e impuestos de la matriz y de cada área, con contabilidad analítica.</p></div>
        <div class="acts"><button class="btn" data-act="newexp">${ic('receipt')} Gasto</button><button class="btn" data-act="newpres">${ic('file')} Presupuesto</button><button class="btn sig" data-act="newinv">${ic('plus')} Factura</button></div></div>
        ${holdedBanner()}
        ${FE.tabs('contabilidad', [['resumen', 'Resumen'], ['facturas', 'Facturas', venc ? venc + ' vencidas' : null], ['presupuestos', 'Presupuestos'], ['gastos', 'Gastos'], ['tesoreria', 'Tesorería'], ['impuestos', 'Impuestos']], u.tab)}
        ${this['t_' + u.tab]()}`;
    },
    t_resumen() {
      const db = FE.db, A = FE.inArea, yS = new Date(new Date().getFullYear(), 0, 1).getTime();
      const facs = db.facturas.filter(f => f.estado !== 'borrador' && f.fecha >= yS), gs = db.gastos.filter(g => g.fecha >= yS);
      const ing = a => facs.filter(f => f.area === a).reduce((s, f) => s + FE.inv(f).base, 0);
      const gas = a => gs.filter(g => g.area === a).reduce((s, g) => s + g.base, 0);
      const comunes = gas('matriz'), totIng = AREAS.reduce((s, a) => s + ing(a), 0) || 1;
      const rows = AREAS.filter(a => a !== 'matriz').map(a => { const i = ing(a), g = gas(a), rep = comunes * i / totIng; return { a, i, g, rep, m: i - g - rep }; });
      const tot = rows.reduce((s, r) => ({ i: s.i + r.i, g: s.g + r.g, rep: s.rep + r.rep, m: s.m + r.m }), { i: 0, g: 0, rep: 0, m: 0 });
      const q = FE.quarter(), tq = this.taxQ(q);
      const fA = db.facturas.filter(f => A(f.area) && f.estado !== 'borrador' && f.fecha >= yS);
      const iA = fA.reduce((s, f) => s + FE.inv(f).base, 0), gA = db.gastos.filter(g => A(g.area) && g.fecha >= yS).reduce((s, g) => s + g.base, 0);
      return `<div class="kpis">
        <div class="kpi"><span>Ingresos ${new Date().getFullYear()} (base)</span><b>${eur0(iA)}</b><small>${fA.length} facturas</small></div>
        <div class="kpi"><span>Gastos ${new Date().getFullYear()} (base)</span><b>${eur0(gA)}</b></div>
        <div class="kpi"><span>Resultado antes de impuestos</span><b>${eur0(iA - gA)}</b><small>Margen ${iA ? Math.round((iA - gA) / iA * 100) : 0} %</small></div>
        <div class="kpi ${tq.res > 0 ? 'warn' : ''}"><span>IVA ${q.q}T a liquidar (estimado)</span><b>${eur0(tq.res)}</b><small>Modelo 303</small></div>
      </div>
      <div class="cols">
        <section class="card c8"><div class="ch"><span>Ingresos por área · 12 meses</span><span class="legend">${AREAS.filter(a => a !== 'matriz').map(a => `<span class="ar-${a}"><i></i>${AN[a]}</span>`).join('')}</span></div><svg class="chart" id="ch-acc"></svg></section>
        <section class="card c4"><div class="ch"><span>Gastos por categoría</span></div><div class="hbars">${(() => { const by = {}; db.gastos.filter(g => A(g.area) && g.fecha >= yS).forEach(g => by[g.cat] = (by[g.cat] || 0) + g.base); const arr = Object.entries(by).sort((a, b) => b[1] - a[1]); const mx = Math.max(1, ...arr.map(x => x[1])); return arr.map(([c, v]) => `<div class="hbar"><div class="t"><span>${esc(c)}</span><b>${eur0(v)}</b></div><div class="track" style="--a:#8C8C93"><i style="width:${v / mx * 100}%"></i></div></div>`).join('') || '<p class="empty">Sin gastos.</p>'; })()}</div></section>
        <section class="card c12"><div class="ch"><span>Cuenta de resultados por área · ${new Date().getFullYear()}</span><small>Los costes comunes de la matriz se reparten según lo que factura cada área.</small></div>
          <div class="tbl-wrap"><table class="stack"><thead><tr><th>Área</th><th class="r">Ingresos</th><th class="r">Gastos directos</th><th class="r">Costes comunes</th><th class="r">Margen</th><th>Peso</th></tr></thead><tbody>
          ${rows.map(r => `<tr><td>${chip(r.a)}</td><td class="r num">${eur0(r.i)}</td><td class="r num">${eur0(r.g)}</td><td class="r num">${eur0(r.rep)}</td><td class="r num"><b style="color:${r.m < 0 ? 'var(--bad)' : 'inherit'}">${eur0(r.m)}</b></td><td style="min-width:120px"><div class="prog ar-${r.a}"><i style="width:${(r.i / totIng * 100).toFixed(1)}%;background:var(--a)"></i></div></td></tr>`).join('')}
          <tr><td><b>Total</b></td><td class="r num"><b>${eur0(tot.i)}</b></td><td class="r num"><b>${eur0(tot.g)}</b></td><td class="r num"><b>${eur0(tot.rep)}</b></td><td class="r num"><b>${eur0(tot.m)}</b></td><td></td></tr></tbody></table></div></section>
      </div>`;
    },
    t_facturas() {
      const u = FE.ui.contabilidad, db = FE.db, A = FE.inArea, f = u.f || 'todas', q = (u.q || '').toLowerCase();
      const list = db.facturas.filter(x => A(x.area)).filter(x => f === 'todas' || FE.invState(x) === f).filter(x => !q || (x.id + ' ' + FE.contact(x.cliente).nombre + ' ' + x.lineas.map(l => l.c).join(' ')).toLowerCase().includes(q)).sort((a, b) => b.fecha - a.fecha);
      const sum = list.reduce((s, x) => s + FE.inv(x).total, 0);
      return `<div class="bar"><div class="seg">${['todas', 'borrador', 'emitida', 'vencida', 'cobrada'].map(v => `<button data-act="filt" data-v="${v}" aria-pressed="${v === f}">${v === 'todas' ? 'Todas' : EST[v]}</button>`).join('')}</div>
        <input class="grow" type="search" placeholder="Buscar por número, cliente o concepto" value="${esc(u.q || '')}" data-inp="q"><span class="mut num">${list.length} facturas · ${eur(sum)}</span></div>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Número</th><th>Cliente</th><th>Área</th><th>Fecha</th><th>Vence</th><th class="r">Total</th><th>Estado</th></tr></thead><tbody>
        ${list.map(x => { const st = FE.invState(x); return `<tr class="click" data-act="inv" data-v="${esc(x.id)}"><td class="mono">${x.estado === 'borrador' ? '<span class="mut">Borrador</span>' : esc(x.id)}</td><td><b>${esc(FE.contact(x.cliente).nombre)}</b><br><small class="mut">${esc(x.lineas[0]?.c || '')}</small></td><td>${chip(x.area)}</td><td>${fd(x.fecha)}</td><td>${fd(x.vence)}</td><td class="r num"><b>${eur(FE.inv(x).total)}</b></td><td><span class="st ${ESTC[st]}">${EST[st]}</span></td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Sin facturas con este filtro.</td></tr>'}
        </tbody></table></div></div>`;
    },
    t_presupuestos() {
      const db = FE.db, A = FE.inArea, list = db.presupuestos.filter(x => A(x.area)).sort((a, b) => b.fecha - a.fecha);
      const open = list.filter(p => p.estado === 'enviado');
      return `<div class="kpis"><div class="kpi"><span>Enviados pendientes</span><b>${open.length}</b><small>${eur0(open.reduce((s, p) => s + FE.inv({ ...p, irpf: 0 }).base, 0))} en juego</small></div><div class="kpi"><span>Tasa de aceptación</span><b>${(() => { const d = list.filter(p => ['aceptado', 'rechazado', 'facturado'].includes(p.estado)); return d.length ? Math.round(d.filter(p => p.estado !== 'rechazado').length / d.length * 100) + ' %' : '—'; })()}</b></div></div>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Número</th><th>Cliente</th><th>Área</th><th>Fecha</th><th>Válido hasta</th><th class="r">Base</th><th>Estado</th><th></th></tr></thead><tbody>
        ${list.map(p => `<tr><td class="mono">${esc(p.id)}</td><td><b>${esc(FE.contact(p.cliente).nombre)}</b><br><small class="mut">${esc(p.lineas[0]?.c || '')}</small></td><td>${chip(p.area)}</td><td>${fd(p.fecha)}</td><td>${fd(p.validez)}</td><td class="r num">${eur(FE.inv({ ...p, irpf: 0 }).base)}</td><td><span class="st ${PESTC[p.estado]}">${PEST[p.estado]}</span></td>
          <td class="r">${p.estado === 'enviado' ? `<button class="btn sm ghost" data-act="pres-ok" data-v="${esc(p.id)}">Aceptado</button> ` : ''}${['enviado', 'aceptado'].includes(p.estado) ? `<button class="btn sm" data-act="pres-inv" data-v="${esc(p.id)}">Facturar</button>` : ''}</td></tr>`).join('')}
        </tbody></table></div></div>`;
    },
    t_gastos() {
      const u = FE.ui.contabilidad, db = FE.db, A = FE.inArea, q = (u.gq || '').toLowerCase();
      const list = db.gastos.filter(g => A(g.area)).filter(g => !q || (g.concepto + ' ' + FE.contact(g.proveedor).nombre + ' ' + g.cat).toLowerCase().includes(q)).sort((a, b) => b.fecha - a.fecha);
      const sinPagar = list.filter(g => !g.pagado);
      return `<div class="bar"><input class="grow" type="search" placeholder="Buscar gasto, proveedor o categoría" value="${esc(u.gq || '')}" data-inp="gq"><span class="mut">${sinPagar.length} sin pagar · ${eur(sinPagar.reduce((s, g) => s + gTotal(g), 0))}</span><button class="btn sm sig" data-act="newexp">${ic('plus')} Gasto</button></div>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Fecha</th><th>Proveedor y concepto</th><th>Categoría</th><th>Imputado a</th><th class="r">Base</th><th class="r">Total</th><th>Justificante</th><th>Pago</th></tr></thead><tbody>
        ${list.slice(0, 120).map(g => `<tr class="click" data-act="exp" data-v="${g.id}"><td>${fd(g.fecha)}</td><td><b>${esc(FE.contact(g.proveedor).nombre)}</b><br><small class="mut">${esc(g.concepto)}</small></td><td>${esc(g.cat)}</td><td>${chip(g.area)}</td><td class="r num">${eur(g.base)}</td><td class="r num"><b>${eur(gTotal(g))}</b></td><td>${g.adj ? `<span class="st ok">Adjunto</span>` : `<span class="st warn">Falta</span>`}</td><td>${g.pagado ? '<span class="st ok">Pagado</span>' : '<span class="st warn">Pendiente</span>'}</td></tr>`).join('')}
        </tbody></table></div></div>`;
    },
    t_tesoreria() {
      const db = FE.db, now = Date.now(), caja = db.cuentas.reduce((s, c) => s + c.saldo, 0);
      const cobros = db.facturas.filter(f => f.estado === 'emitida' && FE.inArea(f.area)).map(f => ({ ts: Math.max(f.vence, now), t: `Cobro ${f.id} · ${FE.contact(f.cliente).nombre}`, v: FE.inv(f).total, area: f.area }));
      const fijos = []; for (let i = 0; i < 3; i++) { const d = new Date(); const m = new Date(d.getFullYear(), d.getMonth() + i + 1, 3).getTime(); fijos.push({ ts: m, t: 'Gastos fijos (administrador, cuota, gestoría y software)', v: -((120 + 29 + 34.2) * 1.21 + 19 + 1200 + 320), area: 'matriz' }); }
      const pagos = db.gastos.filter(g => !g.pagado && FE.inArea(g.area)).map(g => ({ ts: now + 5 * DAY, t: `Pago ${FE.contact(g.proveedor).nombre}`, v: -gTotal(g), area: g.area }));
      const tx = FE.mods.calendario.taxes().filter(t => t.fecha > now && t.fecha < now + 90 * DAY && t.importe).map(t => ({ ts: t.fecha, t: t.titulo, v: -t.importe, area: 'matriz' }));
      const flow = [...cobros, ...fijos, ...pagos, ...tx].filter(x => x.ts < now + 90 * DAY).sort((a, b) => a.ts - b.ts);
      let run = caja; const rows = flow.map(x => ({ ...x, s: run += x.v }));
      const min = Math.min(caja, ...rows.map(r => r.s));
      const mov = [...db.facturas.filter(f => f.cobro).map(f => ({ ts: f.cobro, t: `Cobro ${f.id}`, v: FE.inv(f).total, area: f.area })), ...db.gastos.filter(g => g.pagado).map(g => ({ ts: g.fecha, t: g.concepto, v: -gTotal(g), area: g.area }))].filter(x => FE.inArea(x.area)).sort((a, b) => b.ts - a.ts).slice(0, 12);
      return `<div class="kpis">${db.cuentas.map(c => `<div class="kpi"><span>${esc(c.nombre)}</span><b>${eur(c.saldo)}</b><small>${esc(c.banco)}</small></div>`).join('')}<div class="kpi hero"><span>Total disponible</span><b>${eur(caja)}</b><small>Mínimo previsto a 90 días: ${eur0(min)}</small></div></div>
        <div class="cols">
          <section class="card c7"><div class="ch"><span>Previsión a 90 días</span><small>Cobros pendientes, pagos, fijos e impuestos</small></div>
            <div class="list">${rows.map(r => `<div class="li ar-${r.area}"><span class="datebox"><b>${new Date(r.ts).getDate()}</b><small>${new Date(r.ts).toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</small></span><span class="grow"><b>${esc(r.t)}</b><small>Saldo previsto ${eur0(r.s)}</small></span><span class="num" style="color:${r.v < 0 ? 'var(--niebla)' : 'var(--ok)'};font-weight:600">${r.v > 0 ? '+' : ''}${eur(r.v)}</span></div>`).join('') || '<p class="empty">Sin movimientos previstos.</p>'}</div></section>
          <section class="card c5"><div class="ch"><span>Últimos movimientos</span><button class="btn sm ghost" data-act="conc">Conciliar</button></div>
            <div class="list">${mov.map(m => `<div class="li"><span class="grow"><b>${esc(m.t)}</b><small>${fd(m.ts)} · ${AN[m.area]}</small></span><span class="num" style="font-weight:600;color:${m.v < 0 ? 'var(--niebla)' : 'var(--ok)'}">${m.v > 0 ? '+' : ''}${eur(m.v)}</span></div>`).join('')}</div></section>
        </div>`;
    },
    taxQ(q) {
      const db = FE.db;
      const f = db.facturas.filter(x => x.estado !== 'borrador' && x.fecha >= q.s && x.fecha < q.e), g = db.gastos.filter(x => x.fecha >= q.s && x.fecha < q.e);
      const rep = f.reduce((s, x) => s + FE.inv(x).iva, 0), sop = g.reduce((s, x) => s + x.base * x.iva / 100, 0);
      const ret = f.reduce((s, x) => s + FE.inv(x).irpf, 0);
      const intra = g.filter(x => x.iva === 0 || ['c17', 'c13'].includes(x.proveedor)).reduce((s, x) => s + x.base, 0);
      return { rep, sop, res: rep - sop, ret, intra, base: f.reduce((s, x) => s + FE.inv(x).base, 0), n: f.length };
    },
    t_impuestos() {
      const q = FE.quarter(), t = this.taxQ(q), y = new Date().getFullYear(), yS = new Date(y, 0, 1).getTime();
      const ing = FE.db.facturas.filter(f => f.estado !== 'borrador' && f.fecha >= yS).reduce((s, f) => s + FE.inv(f).base, 0), gas = FE.db.gastos.filter(g => g.fecha >= yS).reduce((s, g) => s + g.base, 0);
      const bi = Math.max(0, ing - gas), ret = FE.db.facturas.filter(f => f.estado !== 'borrador' && f.fecha >= yS).reduce((s, f) => s + FE.inv(f).irpf, 0);
      const cal = FE.mods.calendario.taxes().filter(x => x.fecha > Date.now()).slice(0, 8);
      return `<div class="kpis">
        <div class="kpi ${t.res > 0 ? 'warn' : ''}"><span>Modelo 303 · ${q.q}T ${q.y}</span><b>${eur(t.res)}</b><small>Repercutido ${eur0(t.rep)} − soportado ${eur0(t.sop)}</small></div>
        <div class="kpi"><span>Retenciones que te han practicado</span><b>${eur(ret)}</b><small>A cuenta del Impuesto sobre Sociedades</small></div>
        <div class="kpi"><span>Impuesto sobre Sociedades ${y} (estimado)</span><b>${eur0(Math.max(0, bi * .15 - ret))}</b><small>Base ${eur0(bi)} al 15 % de nueva creación, menos retenciones</small></div>
      </div>
      <div class="cols">
        <section class="card c7"><div class="ch"><span>Próximas presentaciones</span><small>Fechas habituales de la AEAT</small></div>
          <div class="list">${cal.map(x => `<div class="li"><span class="datebox"><b>${new Date(x.fecha).getDate()}</b><small>${new Date(x.fecha).toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</small></span><span class="grow"><b>${esc(x.titulo)}</b><small>${esc(x.desc)}</small></span><span class="when ${x.fecha - Date.now() < 15 * DAY ? 'hot' : ''}">${rel(x.fecha)}</span></div>`).join('')}</div></section>
        <section class="card c5"><div class="ch"><span>Detalle del ${q.q}T</span></div>
          <dl class="dl"><dt>Facturas emitidas</dt><dd>${t.n} · base ${eur(t.base)}</dd><dt>IVA repercutido</dt><dd>${eur(t.rep)}</dd><dt>IVA soportado</dt><dd>${eur(t.sop)}</dd><dt>Resultado 303</dt><dd><b>${eur(t.res)}</b></dd><dt>Servicios de la UE</dt><dd>${eur(t.intra)} · revisar 349 e inversión del sujeto pasivo</dd></dl>
          <p class="note" style="margin-top:16px">Son estimaciones del panel para planificar la tesorería. La gestoría presenta los modelos con los datos de Holded.</p>
          <button class="btn sm" style="margin-top:12px" data-act="copy303">${ic('copy')} Copiar resumen para la gestoría</button></section>
      </div>`;
    },
    mount() {
      const u = FE.ui.contabilidad, db = FE.db;
      if (u.tab === 'resumen') { const ar = AREAS.filter(a => a !== 'matriz' && FE.inArea(a)); FE.bars($('#ch-acc'), FE.months(12).map(m => ({ l: m.l, v: ar.map(a => db.facturas.filter(f => f.area === a && f.estado !== 'borrador' && f.fecha >= m.s && f.fecha < m.e).reduce((s, f) => s + FE.inv(f).base, 0)) })), ar.map(a => ({ n: AN[a], c: { lab: '#4C6BFF', proyectos: '#C6F432', producciones: '#FF3D8B', editorial: '#E7E7E4' }[a] }))); }
      const inp = $('[data-inp]'); if (inp && u.focus) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); u.focus = false; }
    },
    act: {
      tab: b => { FE.ui.contabilidad.tab = b.dataset.v; FE.refresh(); },
      filt: b => { FE.ui.contabilidad.f = b.dataset.v; FE.refresh(); },
      newinv: () => C.newInvoice(), newpres: () => C.newInvoice('presupuesto'), newexp: () => C.newExpense(),
      inv: b => C.openInvoice(b.dataset.v), exp: b => C.newExpense(b.dataset.v),
      holded: () => FE.mods.ajustes.integ('holded'),
      'pres-ok': b => FE.mut(db => { db.presupuestos.find(p => p.id === b.dataset.v).estado = 'aceptado'; }, 'Presupuesto aceptado'),
      'pres-inv': b => { const p = FE.db.presupuestos.find(x => x.id === b.dataset.v); C.newInvoice('factura', { area: p.area, cliente: p.cliente, lineas: JSON.parse(JSON.stringify(p.lineas)), irpf: p.area === 'lab' ? 15 : 0, fromPres: p.id }); },
      conc: () => FE.modal({ title: 'Conciliación bancaria', body: `<p>Cuando Holded esté conectado, sus movimientos bancarios aparecerán aquí para casarlos con facturas y gastos con un clic.</p><p class="note">Holded ya concilia con los principales bancos españoles. El panel solo leerá el resultado.</p>`, foot: '<button class="btn sig" data-close>Entendido</button>' }),
      copy303: () => { const q = FE.quarter(), t = C.taxQ(q); FE.copy(`Factoría Estudio · ${q.q}T ${q.y}\nFacturas emitidas: ${t.n} (base ${eur(t.base)})\nIVA repercutido: ${eur(t.rep)}\nIVA soportado: ${eur(t.sop)}\nResultado 303 estimado: ${eur(t.res)}\nServicios UE recibidos: ${eur(t.intra)}`, 'Resumen copiado'); }
    },
    inp: { q: b => { FE.ui.contabilidad.q = b.value; FE.ui.contabilidad.focus = true; FE.refresh(); }, gq: b => { FE.ui.contabilidad.gq = b.value; FE.ui.contabilidad.focus = true; FE.refresh(); } },

    // ----- Ficha de factura -----
    openInvoice(id) {
      const f = FE.db.facturas.find(x => x.id === id); if (!f) return;
      const t = FE.inv(f), st = FE.invState(f), c = FE.contact(f.cliente);
      FE.drawer({ title: f.estado === 'borrador' ? 'Factura en borrador' : `Factura ${f.id}`, sub: `<p style="margin-bottom:8px">${chip(f.area)} <span class="st ${ESTC[st]}" style="margin-left:8px">${EST[st]}</span></p>`,
        body: `<div class="kpis"><div class="kpi"><span>Total</span><b>${eur(t.total)}</b></div><div class="kpi"><span>Vence</span><b style="font-size:20px">${fd(f.vence)}</b><small>${rel(f.vence)}</small></div></div>
          <dl class="dl"><dt>Cliente</dt><dd><b>${esc(c.nombre)}</b><br><span class="mut">${esc(c.nif || '')} · ${esc(c.ciudad || '')}</span></dd><dt>Fecha</dt><dd>${fd(f.fecha)}</dd><dt>Serie</dt><dd class="mono">${SERIE[f.area]} · ${AN[f.area]}</dd>${f.cobro ? `<dt>Cobrada</dt><dd>${fd(f.cobro)}</dd>` : ''}<dt>Holded</dt><dd class="mut">Sin sincronizar (prototipo)</dd></dl>
          <div class="tbl-wrap"><table><thead><tr><th>Concepto</th><th class="r">Cant.</th><th class="r">Precio</th><th class="r">Importe</th></tr></thead><tbody>${f.lineas.map(l => `<tr><td>${esc(l.c)}</td><td class="r">${nf(l.q, 0)}</td><td class="r num">${eur(l.p)}</td><td class="r num">${eur(l.q * l.p)}</td></tr>`).join('')}</tbody></table></div>
          <div class="totals"><div><span>Base imponible</span><span class="num">${eur(t.base)}</span></div><div><span>IVA</span><span class="num">${eur(t.iva)}</span></div>${f.irpf ? `<div><span>Retención IRPF ${f.irpf} %</span><span class="num">−${eur(t.irpf)}</span></div>` : ''}<div class="big"><span>Total</span><span class="num">${eur(t.total)}</span></div></div>
          <div class="bar">
            ${f.estado === 'borrador' ? `<button class="btn sig" data-x="emit">Emitir factura</button><button class="btn" data-x="edit">${ic('edit')} Editar</button><button class="btn ghost danger" data-x="del">${ic('trash')} Eliminar</button>` : ''}
            ${f.estado === 'emitida' ? `<button class="btn sig" data-x="paid">${ic('check')} Marcar como cobrada</button><button class="btn" data-x="remind">${ic('mail')} Recordatorio de pago</button>` : ''}
            ${f.estado !== 'borrador' ? `<button class="btn" data-x="print">${ic('eye')} Ver factura</button><button class="btn ghost" data-x="rect">Rectificativa</button>` : ''}
            <button class="btn ghost" data-x="dup">${ic('copy')} Duplicar</button></div>`,
        onMount: (box, close) => box.addEventListener('click', e => {
          const x = e.target.closest('[data-x]'); if (!x) return; const a = x.dataset.x;
          if (a === 'emit') { close(); FE.mut(db => { const g = db.facturas.find(z => z.id === id); g.id = nextNum(g.area, g.fecha, false); g.estado = 'emitida'; FE.log(g.area, 'euro', `Factura ${g.id} emitida a ${FE.contact(g.cliente).nombre}`); FE.audit(`Emitida factura ${g.id}`); }, 'Factura emitida'); }
          if (a === 'edit') { close(); C.newInvoice('factura', f); }
          if (a === 'del') { close(); FE.mut(db => { db.facturas = db.facturas.filter(z => z.id !== id); }, 'Borrador eliminado'); }
          if (a === 'paid') { close(); FE.mut(db => { const g = db.facturas.find(z => z.id === id); g.estado = 'cobrada'; g.cobro = Date.now(); db.cuentas[0].saldo += FE.inv(g).total; FE.log(g.area, 'euro', `Cobrada la factura ${g.id}`); }, 'Factura cobrada'); }
          if (a === 'dup') { close(); const { id: _, cobro, ...rest } = f; C.newInvoice('factura', { ...JSON.parse(JSON.stringify(rest)), fecha: Date.now(), vence: Date.now() + 30 * DAY }); }
          if (a === 'remind') FE.copy(`Hola, te escribimos de Factoría Estudio. La factura ${f.id} por ${eur(t.total)} venció el ${fd(f.vence)}. ¿Nos confirmas cuándo podrás pagarla? Gracias.`, 'Texto del recordatorio copiado');
          if (a === 'rect') { close(); C.newInvoice('factura', { area: f.area, cliente: f.cliente, irpf: f.irpf, lineas: f.lineas.map(l => ({ ...l, c: `Rectificación de ${f.id}: ${l.c}`, p: -l.p })) }); }
          if (a === 'print') C.printView(f);
        }) });
    },
    printView(f) {
      const t = FE.inv(f), c = FE.contact(f.cliente);
      FE.modal({ title: `Vista de la factura ${f.id}`, wide: true, body: `<div style="background:#fff;color:#0B0B0C;border-radius:6px;padding:clamp(20px,4vw,48px);display:grid;gap:24px;font-size:14px">
        <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap"><div style="display:flex;gap:12px;align-items:center"><span style="width:34px;height:34px;color:#0B0B0C">${FE.SYM}</span><div><b style="letter-spacing:.08em">FACTORÍA ESTUDIO</b><br><span style="font:11px var(--mono);color:#555">Factoría Estudio y Estrategia, S.L.U.</span></div></div><div style="text-align:right"><b style="font-size:22px">Factura</b><br><span class="mono">${esc(f.id)}</span><br>${fd(f.fecha)}</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px"><div><span style="color:#777;font-size:12px">Emisor</span><br>Factoría Estudio y Estrategia, S.L.U.<br>NIF pendiente · ${AN[f.area]} (${f.area === 'matriz' ? 'F/00' : FE.db.areas[f.area].code})</div><div><span style="color:#777;font-size:12px">Cliente</span><br><b>${esc(c.nombre)}</b><br>${esc(c.nif || '')} · ${esc(c.ciudad || '')}</div></div>
        <table style="color:#0B0B0C"><thead><tr><th style="color:#777;border-color:#ddd">Concepto</th><th class="r" style="color:#777;border-color:#ddd">Cant.</th><th class="r" style="color:#777;border-color:#ddd">Precio</th><th class="r" style="color:#777;border-color:#ddd">IVA</th><th class="r" style="color:#777;border-color:#ddd">Importe</th></tr></thead><tbody>${f.lineas.map(l => `<tr><td style="border-color:#eee">${esc(l.c)}</td><td class="r" style="border-color:#eee">${l.q}</td><td class="r" style="border-color:#eee">${eur(l.p)}</td><td class="r" style="border-color:#eee">${l.iva} %</td><td class="r" style="border-color:#eee">${eur(l.q * l.p)}</td></tr>`).join('')}</tbody></table>
        <div class="totals"><div><span>Base imponible</span><span>${eur(t.base)}</span></div><div><span>IVA</span><span>${eur(t.iva)}</span></div>${f.irpf ? `<div><span>Retención IRPF ${f.irpf} %</span><span>−${eur(t.irpf)}</span></div>` : ''}<div class="big" style="border-color:#ddd"><span>Total</span><span>${eur(t.total)}</span></div></div>
        <p style="color:#777;font-size:12px">Vencimiento: ${fd(f.vence)} · Pago por transferencia. Hecho en Factoría Estudio.</p></div>`,
        foot: '<span class="l mut" style="font-size:13px">Con Holded conectado, el PDF oficial y el envío por correo salen de allí.</span><button class="btn sig" data-close>Cerrar</button>' });
    },

    // ----- Editor de factura o presupuesto -----
    newInvoice(kind = 'factura', pre) {
      const pres = kind === 'presupuesto', now = Date.now();
      const f = { area: FE.state.area !== 'todas' ? FE.state.area : 'lab', cliente: FE.db.contactos.find(c => c.tipo === 'cliente').id, fecha: now, vence: now + 30 * DAY, irpf: 15, lineas: [{ c: '', q: 1, p: 0, iva: 21 }], ...Object.fromEntries(Object.entries(pre || {}).filter(([, v]) => v !== undefined && v !== '')) };
      const editing = pre && pre.id && pre.estado === 'borrador';
      const clients = FE.db.contactos.filter(c => c.tipo === 'cliente');
      const lineHTML = l => `<div class="line"><input name="lc" placeholder="Concepto" value="${esc(l.c)}" aria-label="Concepto"><input name="lq" type="number" step="any" value="${l.q}" aria-label="Cantidad"><input name="lp" type="number" step="0.01" value="${l.p}" aria-label="Precio"><select name="li" aria-label="IVA">${[21, 10, 4, 0].map(v => `<option value="${v}" ${+l.iva === v ? 'selected' : ''}>${v} %</option>`).join('')}</select><button type="button" class="btn icon ghost" data-rm aria-label="Quitar línea">${ic('x')}</button></div>`;
      FE.modal({ title: pres ? 'Nuevo presupuesto' : editing ? 'Editar borrador' : 'Nueva factura', wide: true,
        body: `<div class="grid3">
            <label class="field"><span>Área (serie)</span><select name="area">${FE.areaOpts(f.area)}</select></label>
            <label class="field"><span>Cliente</span><select name="cliente">${clients.map(c => `<option value="${c.id}" ${c.id === f.cliente ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></label>
            <label class="field"><span>Fecha</span><input type="date" name="fecha" value="${FE.toInput(f.fecha)}"></label>
            <label class="field"><span>${pres ? 'Válido hasta' : 'Vencimiento'}</span><input type="date" name="vence" value="${FE.toInput(f.vence)}"></label>
            <label class="field"><span>Retención IRPF</span><select name="irpf">${[0, 7, 15, 19].map(v => `<option value="${v}" ${+f.irpf === v ? 'selected' : ''}>${v ? v + ' %' : 'Sin retención'}</option>`).join('')}</select></label>
            <div class="field"><span>Número</span><div class="mono" style="padding-top:10px" id="numprev"></div></div>
          </div>
          <div class="lines" id="lines"><div class="line lbl"><span>Concepto</span><span>Cant.</span><span>Precio</span><span>IVA</span><span></span></div>${f.lineas.map(lineHTML).join('')}</div>
          <button type="button" class="btn sm ghost" id="addl" style="justify-self:start">${ic('plus')} Añadir línea</button>
          <div class="totals" id="tots"></div>`,
        foot: `<span class="l mut" style="font-size:13px">Clientes profesionales: la retención del 15 % aplica a servicios profesionales. Confírmalo con la gestoría.</span><button class="btn ghost" data-close>Cancelar</button>${pres ? '<button class="btn sig" data-s="enviado">Guardar presupuesto</button>' : '<button class="btn" data-s="borrador">Guardar borrador</button><button class="btn sig" data-s="emitida">Emitir factura</button>'}`,
        onMount: (box, close) => {
          const lines = $('#lines', box);
          const read = () => { const d = FE.form(box); const ls = $$('.line:not(.lbl)', lines).map(r => ({ c: $('[name=lc]', r).value.trim(), q: +$('[name=lq]', r).value || 0, p: +$('[name=lp]', r).value || 0, iva: +$('[name=li]', r).value })); return { area: d.area, cliente: d.cliente, fecha: FE.fromInput(d.fecha) || now, vence: FE.fromInput(d.vence) || now + 30 * DAY, irpf: pres ? 0 : +d.irpf, lineas: ls }; };
          const upd = () => { const v = read(), t = FE.inv(v); $('#tots', box).innerHTML = `<div><span>Base</span><span class="num">${eur(t.base)}</span></div><div><span>IVA</span><span class="num">${eur(t.iva)}</span></div>${v.irpf ? `<div><span>IRPF ${v.irpf} %</span><span class="num">−${eur(t.irpf)}</span></div>` : ''}<div class="big"><span>Total</span><span class="num">${eur(t.total)}</span></div>`; $('#numprev', box).textContent = pres ? nextNum(v.area, v.fecha, true) : nextNum(v.area, v.fecha, false) + ' (al emitir)'; };
          box.addEventListener('input', upd); box.addEventListener('change', upd);
          $('#addl', box).onclick = () => { lines.insertAdjacentHTML('beforeend', lineHTML({ c: '', q: 1, p: 0, iva: 21 })); $$('.line:last-child [name=lc]', lines)[0].focus(); upd(); };
          lines.addEventListener('click', e => { if (e.target.closest('[data-rm]') && $$('.line:not(.lbl)', lines).length > 1) { e.target.closest('.line').remove(); upd(); } });
          if (pres) $('[name=irpf]', box).closest('.field').hidden = true;
          upd();
          $$('[data-s]', box.closest('.modal')).forEach(b => b.onclick = () => {
            const v = read(); v.lineas = v.lineas.filter(l => l.c || l.p);
            if (!v.lineas.length) return FE.toast('Añade al menos una línea con concepto o precio');
            close();
            FE.mut(db => {
              if (pres) { const id = nextNum(v.area, v.fecha, true); db.presupuestos.unshift({ id, ...v, validez: v.vence, estado: 'enviado' }); FE.log(v.area, 'file', `Presupuesto ${id} para ${FE.contact(v.cliente).nombre}`); return; }
              const st = b.dataset.s, id = st === 'emitida' ? nextNum(v.area, v.fecha, false) : (editing ? pre.id : FE.uid('borrador-'));
              if (editing) db.facturas = db.facturas.filter(z => z.id !== pre.id);
              db.facturas.unshift({ id, ...v, estado: st, holded: null });
              if (pre && pre.fromPres) { const p = db.presupuestos.find(z => z.id === pre.fromPres); if (p) p.estado = 'facturado'; }
              if (st === 'emitida') { FE.log(v.area, 'euro', `Factura ${id} emitida a ${FE.contact(v.cliente).nombre}`); FE.audit(`Emitida factura ${id}`); }
            }, pres ? 'Presupuesto guardado' : b.dataset.s === 'emitida' ? 'Factura emitida' : 'Borrador guardado');
          });
        } });
    },

    // ----- Gasto -----
    newExpense(id) {
      const g0 = id ? FE.db.gastos.find(g => g.id === id) : { fecha: Date.now(), proveedor: FE.db.contactos.find(c => c.tipo === 'proveedor').id, concepto: '', cat: 'Software', area: FE.state.area !== 'todas' ? FE.state.area : 'matriz', base: '', iva: 21, pagado: false, adj: '' };
      FE.modal({ title: id ? 'Gasto' : 'Nuevo gasto',
        body: `<label class="field" style="border:1px dashed var(--grafito);border-radius:8px;padding:18px;text-align:center;cursor:pointer"><span>${ic('upload')} Arrastra o elige el justificante (PDF o foto)</span><input type="file" name="file" accept="image/*,application/pdf" style="display:none"><b id="fname" class="mut" style="font-weight:500">${esc(g0.adj || 'Ningún archivo')}</b></label>
          <div class="grid2">
            <label class="field"><span>Proveedor</span><select name="proveedor">${FE.db.contactos.filter(c => c.tipo === 'proveedor').map(c => `<option value="${c.id}" ${c.id === g0.proveedor ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></label>
            <label class="field"><span>Fecha</span><input type="date" name="fecha" value="${FE.toInput(g0.fecha)}"></label>
            <label class="field full"><span>Concepto</span><input name="concepto" value="${esc(g0.concepto)}"></label>
            <label class="field"><span>Categoría</span><select name="cat">${CATS.map(c => `<option ${c === g0.cat ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
            <label class="field"><span>Imputar a</span><select name="area">${FE.areaOpts(g0.area)}</select></label>
            <label class="field"><span>Base imponible (€)</span><input type="number" step="0.01" name="base" value="${g0.base}"></label>
            <label class="field"><span>IVA</span><select name="iva">${[21, 10, 4, 0].map(v => `<option value="${v}" ${+g0.iva === v ? 'selected' : ''}>${v} %</option>`).join('')}</select></label>
            <label class="check full"><input type="checkbox" name="pagado" ${g0.pagado ? 'checked' : ''}> Ya está pagado</label>
          </div>`,
        foot: `${id ? '<button class="btn ghost danger l" data-del>Eliminar</button>' : ''}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar gasto</button>`,
        onMount: (box, close) => {
          const m = box.closest('.modal'); let fname = g0.adj;
          $('[name=file]', box).onchange = e => { const fl = e.target.files[0]; if (fl) { fname = fl.name; $('#fname', box).textContent = fl.name; } };
          $('[data-ok]', m).onclick = () => { const d = FE.form(box); if (!d.concepto || !(+d.base)) return FE.toast('Pon el concepto y la base'); close(); FE.mut(db => { const g = { id: id || FE.uid('G'), fecha: FE.fromInput(d.fecha) || Date.now(), proveedor: d.proveedor, concepto: d.concepto, cat: d.cat, area: d.area, base: +d.base, iva: +d.iva, pagado: d.pagado, adj: fname }; if (id) Object.assign(db.gastos.find(x => x.id === id), g); else { db.gastos.unshift(g); FE.log(g.area, 'receipt', `Gasto registrado: ${g.concepto}`); } }, 'Gasto guardado'); };
          const del = $('[data-del]', m); if (del) del.onclick = () => { close(); FE.mut(db => { db.gastos = db.gastos.filter(x => x.id !== id); }, 'Gasto eliminado'); };
        } });
    }
  };
})();
