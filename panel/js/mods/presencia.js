/* Panel · Webs (multisitio, editor de páginas, SEO, formularios, despliegues) y Editorial */
(() => {
  const { esc, eur, eur0, nf, fd, fds, fdt, rel, ago, ic, chip, AN, AREAS, DAY, $, $$ } = FE;
  const BT = { h1: 'Título', h2: 'Subtítulo', p: 'Párrafo', btn: 'Botón', img: 'Imagen', quote: 'Cita' };

  // =====================================================================
  // WEBS
  // =====================================================================
  const W = FE.mods.webs = {
    title: 'Webs',
    status(s) { return s.estado === 'online' ? '<span class="st ok">En línea</span>' : s.estado === 'pendiente' ? '<span class="st warn">Sin publicar</span>' : s.estado === 'desplegando' ? '<span class="st info">Publicando…</span>' : '<span class="st bad">Caída</span>'; },
    pending: s => s.paginas.filter(p => p.dirty).length,
    seo(p) {
      const h1 = p.blocks.filter(b => b.t === 'h1').length, m = (p.meta || '').length;
      return [[!!p.titulo, 'Tiene título'], [m >= 50 && m <= 160, `Descripción de 50 a 160 caracteres (ahora ${m})`], [h1 === 1, `Un único título principal H1 (ahora ${h1})`], [/^\/[a-z0-9\-\/]*$/.test(p.slug), 'Dirección limpia, en minúsculas y sin espacios'], [p.blocks.some(b => b.t === 'p'), 'Tiene texto además del título']];
    },
    render() {
      const u = FE.sub('webs', 'paginas');
      const s = u.site && FE.db.sites.find(x => x.id === u.site);
      return s ? this.site(s, u) : this.overview();
    },
    // Conexión interna de cada web con el panel (por fuera, cada web es independiente)
    ECO: [['dominio', 'Dominio propio'], ['repo', 'Código en GitHub'], ['netlify', 'Publicada en Netlify'], ['enlace', 'Formularios al panel'], ['etiqueta', 'Newsletter con etiqueta'], ['incid', 'Incidencias al panel']],
    eco(s) { return { dominio: false, repo: false, netlify: false, enlace: false, etiqueta: false, incid: false, ...(s.eco || {}) }; },
    slug(s) { return s.slugEco || ({ s1: 'factoria-estudio', s2: 'factoria-lab', s3: 'contraste', s4: 'sobremesa' }[s.id]) || s.nombre.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); },
    // Tapón «Próximamente» de cada web. Con el panel conectado (FE_CONFIG.api), el estado es real:
    // se lee y se cambia en Netlify al momento. En modo demostración solo se simula.
    real: () => !!(window.FE_CONFIG && window.FE_CONFIG.api),
    taponEstado(s) {
      if (!this.real()) return s.tapon === 'abierta' ? 'abierta' : 'cerrada';
      const u = FE.ui;
      if (!u.taponSt && !u.taponCargando) { u.taponCargando = 1; FE.api('tapon.estado').then(d => { u.taponSt = d.tapon || {}; }).catch(e => { u.taponSt = { _err: e.message }; }).finally(() => { u.taponCargando = 0; FE.refresh(); }); }
      if (!u.taponSt) return 'cargando';
      const x = u.taponSt[this.slug(s)];
      return !x ? 'error' : x.error ? 'error' : x.estado === 'abierta' ? 'abierta' : x.estado === 'cerrada' ? 'cerrada' : 'variable';
    },
    taponChip(s) { const e = this.taponEstado(s); return e === 'abierta' ? '<span class="st ok">Abierta al público</span>' : e === 'cerrada' ? '<span class="st warn">Con contraseña</span>' : e === 'variable' ? '<span class="st warn">Con contraseña (por defecto)</span>' : e === 'cargando' ? '<span class="st info">Comprobando…</span>' : '<span class="st bad">Acceso sin conexión</span>'; },
    taponCard(s) {
      const e = this.taponEstado(s), abierta = e === 'abierta', err = e === 'error';
      const msg = (FE.ui.taponSt && FE.ui.taponSt[this.slug(s)] && FE.ui.taponSt[this.slug(s)].error) || (FE.ui.taponSt && FE.ui.taponSt._err) || '';
      return `<div class="card" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:16px"><div class="grow" style="flex:1;min-width:220px"><b>Acceso restringido</b> <span style="margin-left:8px">${this.taponChip(s)}</span>
        <p class="mut" style="font-size:13px;margin-top:4px">${abierta ? 'Todo el mundo ve la web real.' : err ? 'No se puede leer el estado: ' + esc(msg || 'revisa NETLIFY_API_TOKEN en el panel.') : 'Quien entra ve «Acceso restringido» y necesita la contraseña para ver la web.'}${this.real() ? '' : ' (Demostración: conecta el panel para que el botón actúe de verdad.)'}</p></div>
        <button class="btn ${abierta ? '' : 'sig'}" data-act="tapon" data-v="${abierta ? 'poner' : 'quitar'}" ${e === 'cargando' || err ? 'disabled' : ''}>${abierta ? 'Poner contraseña' : 'Quitar contraseña y abrir web'}</button></div>`;
    },
    overview() {
      const u = FE.ui.webs; u.otab = u.otab || 'webs';
      if (u.otab === 'ecosistema') return this.ecosystem();
      const list = FE.db.sites.filter(s => FE.inArea(s.area));
      const forms = list.reduce((n, s) => n + s.forms.filter(f => f.ts > Date.now() - 7 * DAY).length, 0);
      return `<div class="vhead"><div><h1>Webs</h1><p>Todas las webs de Factoría y sus áreas: estado, páginas, textos, SEO, formularios y publicación.</p></div><div class="acts"><button class="btn sig" data-act="add">${ic('plus')} Añadir web</button></div></div>
        ${this.otabs()}
        <div class="kpis"><div class="kpi"><span>Webs</span><b>${list.length}</b><small>${list.filter(s => s.estado === 'online').length} en línea</small></div><div class="kpi"><span>Visitas (30 días)</span><b>${nf(list.reduce((n, s) => n + (s.visitas || 0), 0))}</b><small>Datos de muestra hasta conectar analíticas</small></div><div class="kpi"><span>Formularios (7 días)</span><b>${forms}</b></div><div class="kpi ${list.some(s => this.pending(s)) ? 'warn' : ''}"><span>Cambios sin publicar</span><b>${list.reduce((n, s) => n + this.pending(s), 0)}</b></div></div>
        <div class="cards">${list.map(s => `<button class="pc ar-${s.area}" data-act="open" data-v="${s.id}" style="padding-top:18px">
          <div class="site-prev" style="background:${esc(s.tema.bg)};color:${esc(s.tema.ink)}"><span class="bw"><i></i><i></i><i></i></span><span class="nm">${esc(s.nombre)}<span style="color:${esc(s.tema.acc)}">.</span></span><span class="tg">${esc(s.url.replace(/^https?:\/\//, '').slice(0, 34))}</span></div>
          <div class="top">${chip(s.area)}${this.status(s)}</div>
          <div class="top">${this.taponChip(s)}</div>
          <div class="row"><span><b>${s.paginas.length}</b> páginas</span><span><b>${s.visitas ? nf(s.visitas) : '—'}</b> visitas</span><span><b>${s.forms.length}</b> formularios</span></div>
          <div class="row"><span>${esc(s.hosting)}</span><span>${s.deploys[0] ? 'Cambio ' + ago(s.deploys[0].ts) : 'Sin publicar'}</span></div>
          ${this.pending(s) ? `<span class="st warn">${this.pending(s)} cambios sin publicar</span>` : ''}</button>`).join('')}
          <button class="pc add-card" data-act="add"><span class="plus">+</span><b>Añadir otra web</b><small>Cualquier web de un área o proyecto</small></button></div>`;
    },
    otabs() { return `<div class="tabs" role="tablist">${[['webs', 'Webs'], ['ecosistema', 'Ecosistema interno']].map(([id, t]) => `<button role="tab" type="button" aria-selected="${FE.ui.webs.otab === id}" data-act="otab" data-v="${id}">${t}</button>`).join('')}</div>`; },
    ecosystem() {
      const list = FE.db.sites, E = this.ECO;
      const done = list.reduce((n, s) => n + Object.values(this.eco(s)).filter(Boolean).length, 0), tot = list.length * E.length;
      const node = s => `<div class="eco-node ar-${s.area}"><span class="chip">${esc(AN[s.area])}</span><b>${esc(s.nombre)}</b><small class="mono">${esc(s.dominio || 'dominio pendiente')}</small></div>`;
      return `<div class="vhead"><div><h1>Webs</h1><p>Por fuera, cada web es independiente. Por dentro, todas comparten código, publicación, formularios, newsletter e incidencias con este panel.</p></div><div class="acts"><button class="btn" data-act="ecoguide">${ic('book')} Cómo conectarlas</button></div></div>
        ${this.otabs()}
        <div class="kpis"><div class="kpi ${done < tot ? 'warn' : ''}"><span>Conexiones listas</span><b>${done}/${tot}</b><small>${list.filter(s => Object.values(this.eco(s)).every(Boolean)).length} webs conectadas del todo</small></div><div class="kpi"><span>Visible para el público</span><b>Nada</b><small>Sin enlaces, barra ni página comunes</small></div><div class="kpi"><span>Audiencia de newsletter</span><b>1</b><small>Una etiqueta por web</small></div></div>
        <section class="card"><div class="eco">
          <div class="eco-col">${list.map(node).join('')}</div>
          <div class="eco-wires" aria-hidden="true">${list.map(() => '<i></i>').join('')}</div>
          <div class="eco-hub"><span class="mark">${FE.SYM}</span><b>Panel</b><small class="mono">admin.factoriaestudio.com</small><ul><li>Formularios firmados</li><li>Incidencias INC</li><li>Estado y publicación</li><li>Edición en GitHub</li></ul></div>
          <div class="eco-wires r" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="eco-col">${[['GitHub', 'Código de las 4 webs'], ['Netlify', 'Una cuenta, 5 sitios'], ['Mailchimp', '1 audiencia, 4 etiquetas'], ['Holded', 'Contabilidad por área']].map(([n, d]) => `<div class="eco-node svc"><b>${n}</b><small>${d}</small></div>`).join('')}</div>
        </div></section>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Web</th>${E.map(([, t]) => `<th>${t}</th>`).join('')}</tr></thead><tbody>
          ${list.map(s => { const e = this.eco(s); return `<tr><td><button class="link" data-act="open" data-v="${s.id}" style="font-weight:600">${esc(s.nombre)}</button><br><small class="mut mono">${esc(this.slug(s))}</small></td>${E.map(([k]) => `<td><label class="check"><input type="checkbox" data-chg="eco" data-s="${s.id}" data-k="${k}" ${e[k] ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--senal)"><span class="st ${e[k] ? 'ok' : 'off'}">${e[k] ? 'Listo' : 'Pendiente'}</span></label></td>`).join('')}</tr>`; }).join('')}
        </tbody></table></div></div>
        <p class="mut" style="font-size:13px">Marca cada paso cuando esté hecho. Con el panel publicado, este estado se leerá solo de Netlify, GitHub y Mailchimp.</p>`;
    },
    site(s, u) {
      const pend = this.pending(s);
      const tabs = this.tabsDe ? this.tabsDe(s) : [['paginas', 'Páginas', s.paginas.length], ['formularios', 'Formularios', s.forms.length], ['despliegues', 'Publicaciones'], ['seo', 'SEO'], ['conexion', 'Conexión interna'], ['ajustes', 'Ajustes']];
      if (!tabs.some(t => t[0] === u.tab)) u.tab = tabs[0][0];
      return `<div><button class="btn sm ghost" data-act="back">${ic('left')} Todas las webs</button></div>
        <div class="vhead"><div><p style="margin:0 0 8px">${chip(s.area)} <span style="margin-left:8px">${this.status(s)}</span></p><h1>${esc(s.nombre)}</h1><p><a class="link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a> · ${esc(s.hosting)}</p></div>
          <div class="acts"><a class="btn" href="${esc(s.preview || s.url)}" target="_blank" rel="noopener">${ic('ext')} Abrir web</a>${this.tabsDe ? '' : `<button class="btn" data-act="newpage">${ic('plus')} Página</button><button class="btn sig" data-act="publish" ${pend ? '' : 'disabled'}>${ic('rocket')} Publicar${pend ? ` ${pend} cambios` : ''}</button>`}</div></div>
        ${this.taponCard(s)}
        ${FE.tabs('webs', tabs, u.tab)}
        ${this['t_' + u.tab](s)}`;
    },
    t_paginas(s) {
      return `<div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Página</th><th>Dirección</th><th>Estado</th><th>SEO</th><th>Actualizada</th><th></th></tr></thead><tbody>
        ${s.paginas.map(p => { const sc = this.seo(p), ok = sc.filter(x => x[0]).length; return `<tr class="click" data-act="page" data-v="${p.id}"><td><b>${esc(p.titulo)}</b>${p.dirty ? ' <span class="st warn" style="margin-left:6px">Cambios sin publicar</span>' : ''}</td><td class="mono">${esc(p.slug)}</td><td>${p.estado === 'publicada' ? '<span class="st ok">Publicada</span>' : '<span class="st off">Borrador</span>'}</td><td><span class="st ${ok === sc.length ? 'ok' : ok >= 3 ? 'warn' : 'bad'}">${ok}/${sc.length}</span></td><td>${ago(p.upd)}</td><td class="r"><button class="btn sm ghost" data-act="page" data-v="${p.id}">${ic('edit')} Editar</button></td></tr>`; }).join('')}
        </tbody></table></div></div>`;
    },
    t_formularios(s) {
      return `<div class="card"><div class="ch"><span>Entradas recibidas</span><small>Contacto, bulos, temas propuestos, reservas…</small></div><div class="list">${s.forms.slice().sort((a, b) => b.ts - a.ts).map((f, i) => `<div class="li"><span class="grow"><b>${esc(f.tipo)} · ${esc(f.nombre)}</b><small>${esc(f.texto)} · ${ago(f.ts)}</small></span><span class="bar"><button class="btn sm ghost" data-act="f2" data-to="inc" data-v="${i}">Incidencia</button><button class="btn sm ghost" data-act="f2" data-to="opp" data-v="${i}">Oportunidad</button><button class="btn sm ghost" data-act="f2" data-to="task" data-v="${i}">Tarea</button></span></div>`).join('') || '<p class="empty">Sin entradas.</p>'}</div></div>`;
    },
    t_despliegues(s) {
      return `<div class="card"><div class="ch"><span>Historial de publicaciones</span><small>${s.hosting.includes('Netlify') ? 'Desde Netlify, cuando esté conectado' : 'Registro del panel'}</small></div><div class="list">${s.deploys.map((d, i) => `<div class="li"><span class="grow"><b>${esc(d.msg)}</b><small>${fdt(d.ts)} · ${esc(d.autor)}</small></span>${d.estado === 'listo' ? '<span class="st ok">Publicado</span>' : '<span class="st info">En cola</span>'}${i ? `<button class="btn sm ghost" data-act="rollback" data-v="${i}">Volver a esta versión</button>` : '<span class="mut" style="font-size:12px;width:150px;text-align:right">Versión actual</span>'}</div>`).join('') || '<p class="empty">Todavía no se ha publicado nada.</p>'}</div></div>`;
    },
    t_seo(s) {
      const all = s.paginas.map(p => [p, this.seo(p)]), tot = all.reduce((n, [, sc]) => n + sc.filter(x => x[0]).length, 0), max = all.reduce((n, [, sc]) => n + sc.length, 0) || 1;
      return `<div class="kpis"><div class="kpi ${tot / max < .8 ? 'warn' : ''}"><span>Puntuación SEO básica</span><b>${Math.round(tot / max * 100)} %</b></div><div class="kpi"><span>Idiomas</span><b>${s.idiomas.map(x => x.toUpperCase()).join(' · ')}</b></div><div class="kpi"><span>Mapa del sitio</span><b style="font-size:20px">${s.id === 's1' ? 'sitemap.xml' : 'Pendiente'}</b></div></div>
        <div class="cards">${all.map(([p, sc]) => `<div class="card" style="display:grid;gap:12px"><div class="ch" style="margin:0"><span>${esc(p.titulo)}</span><button class="btn sm ghost" data-act="page" data-v="${p.id}">Corregir</button></div><ul class="seo">${sc.map(([ok, t]) => `<li class="${ok ? '' : 'no'}">${esc(t)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    },
    t_conexion(s) {
      const e = this.eco(s), id = this.slug(s), V = 'FE_SECRET_' + id.toUpperCase().replace(/-/g, '_');
      return `<div class="cols"><section class="card c6"><div class="ch"><span>Estado de la conexión</span></div><div class="list">${this.ECO.map(([k, t]) => `<label class="li"><input type="checkbox" data-chg="eco" data-s="${s.id}" data-k="${k}" ${e[k] ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--senal)"><span class="grow"><b>${t}</b></span><span class="st ${e[k] ? 'ok' : 'off'}">${e[k] ? 'Listo' : 'Pendiente'}</span></label>`).join('')}</div></section>
        <section class="card c6"><div class="ch"><span>Variables de entorno</span><small>Se ponen en Netlify, nunca en el código</small></div>
          <p class="lbl" style="margin-bottom:6px">En esta web</p><dl class="dl" style="grid-template-columns:auto minmax(0,1fr)"><dt class="mono">FE_SITE_ID</dt><dd class="mono">${esc(id)}</dd><dt class="mono">FE_HUB_URL</dt><dd class="mono">https://admin.factoriaestudio.com</dd><dt class="mono">FE_HUB_SECRET</dt><dd>Secreto de 64 caracteres de esta web</dd></dl>
          <p class="lbl" style="margin:14px 0 6px">En el panel</p><dl class="dl" style="grid-template-columns:auto minmax(0,1fr)"><dt class="mono">${esc(V)}</dt><dd>El mismo secreto</dd></dl>
          <p class="note" style="margin-top:14px">Cada web tiene su propio secreto: si uno se filtra, se cambia solo ese y las demás webs siguen funcionando.</p></section>
        <section class="card c12"><div class="ch"><span>Qué viaja por dentro</span></div><div class="grid3">${[['Formularios', 'Contacto, bulos, temas propuestos o reservas llegan a «Formularios» de esta web en el panel.'], ['Newsletter', `Las altas van a la audiencia común con la etiqueta «${esc(id)}» y doble confirmación.`], ['Incidencias', s.area === 'matriz' || s.area === 'editorial' ? 'Las incidencias que se abran desde esta web entran en la bandeja general.' : `Entran como tickets INC del área ${esc(AN[s.area])}, con sus plazos.`], ['Publicación', 'El panel ve cada publicación de Netlify y puede lanzar una nueva.'], ['Contenido', 'Editar una página guarda un cambio en su repositorio de GitHub; Netlify la publica sola.'], ['Nada público', 'El visitante solo habla con esta web. No ve el panel, ni su dirección, ni las otras webs.']].map(([t, d]) => `<div style="border-top:1px solid var(--grafito);padding-top:12px"><b style="font-size:14px">${t}</b><p class="mut" style="font-size:13px;margin-top:4px">${d}</p></div>`).join('')}</div></section></div>`;
    },
    t_ajustes(s) {
      return `<form class="card grid2" id="sitef">${this.siteFields(s)}<div class="full bar"><button class="btn sig" type="button" data-act="savesite">Guardar ajustes</button><button class="btn ghost danger" type="button" data-act="delsite">Quitar esta web del panel</button></div></form>`;
    },
    siteFields(s) {
      return `<label class="field"><span>Nombre</span><input name="nombre" value="${esc(s.nombre)}"></label><label class="field"><span>Área</span><select name="area">${FE.areaOpts(s.area)}</select></label>
        <label class="field full"><span>Dirección (URL)</span><input name="url" type="url" value="${esc(s.url)}" placeholder="https://"></label>
        <label class="field"><span>Alojamiento</span><select name="hosting">${['Netlify', 'Netlify (pendiente)', 'Vista previa (Claude)', 'Vercel', 'WordPress', 'Otro'].map(h => `<option ${h === s.hosting ? 'selected' : ''}>${h}</option>`).join('')}</select></label><label class="field"><span>Repositorio (GitHub)</span><input name="repo" value="${esc(s.repo || '')}" placeholder="github.com/usuario/repo"></label>
        <label class="field"><span>Color de fondo</span><input type="color" name="bg" value="${esc(s.tema.bg)}"></label><label class="field"><span>Color de acento</span><input type="color" name="acc" value="${esc(s.tema.acc)}"></label>
        <label class="field"><span>Color de texto</span><input type="color" name="ink" value="${esc(s.tema.ink)}"></label><label class="field"><span>Estado</span><select name="estado">${FE.opts({ online: 'En línea', pendiente: 'Sin publicar', caida: 'Caída' }, s.estado)}</select></label>`;
    },
    readSite(box) { const d = FE.form(box); return { nombre: d.nombre, area: d.area, url: d.url, hosting: d.hosting, repo: d.repo, estado: d.estado, tema: { bg: d.bg, ink: d.ink, acc: d.acc } }; },
    act: {
      otab: b => { FE.ui.webs.otab = b.dataset.v; FE.refresh(); },
      tapon: b => {
        const s = FE.db.sites.find(x => x.id === FE.ui.webs.site), abrir = b.dataset.v === 'quitar';
        FE.confirm(abrir ? `¿Quitar la contraseña de «${s.nombre}»? La web quedará abierta a todo el mundo en menos de un minuto.` : `¿Poner la contraseña en «${s.nombre}»? Quien entre verá «Acceso restringido».`, abrir ? 'Abrir web' : 'Poner contraseña', async () => {
          if (!W.real()) return FE.mut(db => { db.sites.find(x => x.id === s.id).tapon = abrir ? 'abierta' : 'cerrada'; FE.audit(`${s.nombre}: ${abrir ? 'contraseña quitada' : 'contraseña puesta'} (demostración)`); }, abrir ? 'Web abierta (demostración)' : 'Contraseña puesta (demostración)');
          try { await FE.api('tapon.cambiar', { site: W.slug(s), abierta: abrir }); FE.ui.taponSt = null; FE.toast(abrir ? `${s.nombre} abierta al público` : `${s.nombre}: contraseña puesta`); FE.refresh(); }
          catch (e) { FE.toast('No se pudo cambiar: ' + e.message); }
        });
      },
      ecoguide: () => FE.modal({ title: 'Cómo conectar las webs por dentro', wide: true, body: `<ol style="list-style:decimal;padding-left:20px;display:grid;gap:10px">${['Sube cada web a su propio repositorio privado en GitHub.', 'Crea en una sola cuenta de Netlify un sitio por web, más uno para el panel, y conecta cada uno con su repositorio.', 'Pon a cada web su propio dominio. El panel va en admin.factoriaestudio.com.', 'Copia en cada web el kit del ecosistema: la función «enlace» y el archivo js/enlace.js, y marca sus formularios con data-enlace.', 'Genera un secreto por web y ponlo en la web (FE_HUB_SECRET) y en el panel (FE_SECRET_…).', 'En Mailchimp usa una sola audiencia. El panel etiqueta cada alta con el nombre de su web.', 'Añade en el panel las claves de Netlify, GitHub, Mailchimp y Holded, y activa el acceso con doble factor.'].map(t => `<li>${t}</li>`).join('')}</ol><p class="note">La guía completa, con cada clic, está en ecosistema/GUIA.md, en los archivos del proyecto.</p>`, foot: '<button class="btn sig" data-close>Entendido</button>' }),
      open: b => FE.go('webs', { site: b.dataset.v, tab: 'paginas' }), back: () => { FE.ui.webs.site = null; FE.refresh(); }, tab: b => { FE.ui.webs.tab = b.dataset.v; FE.refresh(); },
      add: () => W.editSite(), page: (b, e) => { e.stopPropagation(); W.editPage(FE.ui.webs.site, b.dataset.v); }, newpage: () => W.editPage(FE.ui.webs.site),
      publish: () => W.publish(FE.ui.webs.site),
      rollback: b => { const s = FE.db.sites.find(x => x.id === FE.ui.webs.site), d = s.deploys[+b.dataset.v]; FE.confirm(`¿Volver a la versión «${d.msg}»?`, 'Volver', () => FE.mut(db => { db.sites.find(x => x.id === s.id).deploys.unshift({ ts: Date.now(), msg: `Vuelta a «${d.msg}»`, estado: 'listo', autor: 'Alexandre' }); }, 'Versión restaurada')); },
      savesite: () => { const v = W.readSite($('#sitef')); FE.mut(db => Object.assign(db.sites.find(x => x.id === FE.ui.webs.site), v), 'Ajustes guardados'); },
      delsite: () => { const s = FE.db.sites.find(x => x.id === FE.ui.webs.site); FE.confirm(`¿Quitar «${s.nombre}» del panel? La web no se borra.`, 'Quitar', () => { FE.ui.webs.site = null; FE.mut(db => { db.sites = db.sites.filter(x => x.id !== s.id); }, 'Web quitada del panel'); }); },
      f2: b => { const s = FE.db.sites.find(x => x.id === FE.ui.webs.site), f = s.forms.slice().sort((a, c) => c.ts - a.ts)[+b.dataset.v], to = b.dataset.to;
        if (to === 'inc') FE.mods.incidencias.edit(null, { area: ['lab', 'proyectos', 'producciones'].includes(s.area) ? s.area : 'proyectos', proyecto: s.nombre, canal: 'web', asunto: `${f.tipo}: ${f.texto}`.slice(0, 150), nombre: f.nombre });
        if (to === 'opp') FE.mods.clientes.editOpp(); if (to === 'task') FE.mods.tareas.edit(null, { titulo: `${f.tipo}: ${f.texto}`.slice(0, 120), ...(FE.db.proyectos.find(p => p.web === s.id) ? { proyecto: FE.db.proyectos.find(p => p.web === s.id).id } : {}) }); }
    },
    chg: { eco: b => FE.mut(db => { const x = db.sites.find(z => z.id === b.dataset.s); x.eco = { ...W.eco(x), [b.dataset.k]: b.checked }; }) },
    publish(id) {
      const s = FE.db.sites.find(x => x.id === id), n = this.pending(s);
      FE.modal({ title: `Publicar ${s.nombre}`, body: `<p>Se publicarán ${n} páginas con cambios:</p><ul class="seo">${s.paginas.filter(p => p.dirty).map(p => `<li>${esc(p.titulo)} <span class="mono mut">${esc(p.slug)}</span></li>`).join('')}</ul><label class="field"><span>Descripción del cambio</span><input name="msg" value="Actualización de textos"></label><p class="note">En el prototipo se simula. Con GitHub y Netlify conectados, el panel guarda los cambios en el repositorio y Netlify publica la web en un minuto.</p>`,
        foot: `<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>${ic('rocket')} Publicar</button>`,
        onMount: (box, close) => $('[data-ok]', box.closest('.modal')).onclick = () => { const msg = FE.form(box).msg || 'Actualización'; close();
          FE.mut(db => { const x = db.sites.find(z => z.id === id); x.paginas.forEach(p => p.dirty = false); x.estado = 'desplegando'; x.deploys.unshift({ ts: Date.now(), msg, estado: 'cola', autor: 'Alexandre' }); FE.log(x.area, 'rocket', `Publicando ${x.nombre}: ${msg}`); FE.audit(`Publicación de ${x.nombre}`); }, 'Publicando…', { noUndo: true });
          setTimeout(() => FE.mut(db => { const x = db.sites.find(z => z.id === id); if (!x) return; x.estado = 'online'; x.deploys[0].estado = 'listo'; }, `${s.nombre} publicada`, { noUndo: true }), 2200); } });
    },
    editSite() {
      FE.modal({ title: 'Añadir web', body: `<form class="grid2" id="nsite">${this.siteFields({ nombre: '', area: FE.state.area !== 'todas' ? FE.state.area : 'proyectos', url: '', hosting: 'Netlify', repo: '', estado: 'online', tema: { bg: '#FFFFFF', ink: '#0B0B0C', acc: '#FF5A1F' } })}</form><p class="note">Con el repositorio y Netlify conectados, el panel lee las páginas de la web y publica los cambios. Sin ellos, la web queda en el panel con su estado, sus enlaces y sus tareas.</p>`,
        foot: `<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Añadir web</button>`,
        onMount: (box, close) => $('[data-ok]', box.closest('.modal')).onclick = () => { const v = W.readSite($('#nsite', box)); if (!v.nombre || !/^https?:\/\//.test(v.url)) return FE.toast('Pon nombre y una dirección que empiece por https://'); close(); const id = FE.uid('s'); FE.mut(db => { db.sites.push({ id, ...v, preview: v.url, idiomas: ['es'], visitas: 0, uptime: null, paginas: [{ id: 'pg1', titulo: 'Inicio', slug: '/', estado: 'publicada', meta: '', upd: Date.now(), blocks: [{ t: 'h1', v: v.nombre }] }], deploys: [], forms: [] }); FE.log(v.area, 'globe', `Web añadida: ${v.nombre}`); }, 'Web añadida'); FE.go('webs', { site: id, tab: 'paginas' }); } });
    },
    editPage(siteId, pageId) {
      const s = FE.db.sites.find(x => x.id === siteId); if (!s) return;
      const p0 = pageId ? s.paginas.find(x => x.id === pageId) : { titulo: '', slug: '/nueva', estado: 'borrador', meta: '', blocks: [{ t: 'h1', v: 'Título de la página' }, { t: 'p', v: '' }] };
      const p = JSON.parse(JSON.stringify(p0));
      const blkHTML = () => p.blocks.map((b, i) => `<div class="blk"><div class="blk-h"><span class="chip plain">${BT[b.t]}</span><span class="acts"><button type="button" data-b="up" data-i="${i}" aria-label="Subir">${ic('up')}</button><button type="button" data-b="down" data-i="${i}" aria-label="Bajar">${ic('down')}</button><button type="button" data-b="rm" data-i="${i}" aria-label="Quitar">${ic('trash')}</button></span></div>${b.t === 'p' || b.t === 'quote' ? `<textarea data-i="${i}" rows="3">${esc(b.v)}</textarea>` : `<input data-i="${i}" value="${esc(b.v)}">`}</div>`).join('');
      const pv = () => p.blocks.map(b => b.t === 'h1' ? `<h1>${esc(b.v)}</h1>` : b.t === 'h2' ? `<h2>${esc(b.v)}</h2>` : b.t === 'p' ? `<p>${esc(b.v)}</p>` : b.t === 'btn' ? `<span class="pbtn">${esc(b.v)}</span>` : b.t === 'img' ? `<div class="pimg">${esc(b.v || 'Imagen')}</div>` : `<blockquote>${esc(b.v)}</blockquote>`).join('');
      const host = s.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
      FE.modal({ title: pageId ? `Editar · ${s.nombre} · ${p.titulo}` : `Nueva página · ${s.nombre}`, wide: true,
        body: `<div class="editor"><div style="display:grid;gap:14px">
            <div class="grid2"><label class="field"><span>Título de la página</span><input name="titulo" value="${esc(p.titulo)}"></label><label class="field"><span>Dirección</span><input name="slug" value="${esc(p.slug)}" class="mono"></label>
            <label class="field full"><span>Descripción para buscadores <span id="mlen" class="mono"></span></span><textarea name="meta" rows="2">${esc(p.meta)}</textarea></label>
            <label class="field"><span>Estado</span><select name="estado">${FE.opts({ publicada: 'Publicada', borrador: 'Borrador' }, p.estado)}</select></label></div>
            <div><p class="lbl" style="margin-bottom:8px">Contenido</p><div class="blocks" id="blks">${blkHTML()}</div>
            <div class="bar" style="margin-top:10px">${Object.entries(BT).map(([k, t]) => `<button type="button" class="btn sm ghost" data-add="${k}">${ic('plus')} ${t}</button>`).join('')}</div></div>
            <div><p class="lbl" style="margin-bottom:8px">Así aparecerá en Google</p><div class="serp" id="serp"></div></div>
            <div><p class="lbl" style="margin-bottom:8px">Revisión SEO</p><ul class="seo" id="seo"></ul></div></div>
          <div><div class="preview-frame" style="--pbg:${esc(s.tema.bg)};--pink:${esc(s.tema.ink)};--pacc:${esc(s.tema.acc)}"><div class="bw"><i></i><i></i><i></i><span id="pvurl"></span></div><div class="pv" id="pv"></div></div></div></div>`,
        foot: `${pageId ? '<button class="btn ghost danger l" data-del>Eliminar página</button>' : '<span class="l"></span>'}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar cambios</button>`,
        onMount: (box, close) => {
          const m = box.closest('.modal'), blks = $('#blks', box);
          const upd = () => { const d = FE.form(box); Object.assign(p, { titulo: d.titulo, slug: d.slug, meta: d.meta, estado: d.estado });
            $('#pv', box).innerHTML = pv(); $('#pvurl', box).textContent = host + (p.slug === '/' ? '' : p.slug);
            $('#mlen', box).textContent = `· ${p.meta.length}/160`;
            $('#serp', box).innerHTML = `<div class="u">${esc(host)}${esc(p.slug === '/' ? '' : ' › ' + p.slug.replace(/^\//, ''))}</div><div class="t">${esc((p.titulo || 'Sin título') + ' · ' + s.nombre)}</div><div class="d">${esc(p.meta ? (p.meta.length > 160 ? p.meta.slice(0, 157) + '…' : p.meta) : 'Google elegirá un fragmento del texto. Mejor escribir una descripción.')}</div>`;
            $('#seo', box).innerHTML = W.seo(p).map(([ok, t]) => `<li class="${ok ? '' : 'no'}">${esc(t)}</li>`).join(''); };
          box.addEventListener('input', e => { const i = e.target.dataset.i; if (i != null) p.blocks[+i].v = e.target.value; upd(); });
          box.addEventListener('change', upd);
          box.addEventListener('click', e => {
            const a = e.target.closest('[data-add]'); if (a) { p.blocks.push({ t: a.dataset.add, v: '' }); blks.innerHTML = blkHTML(); upd(); const l = $$('.blk', blks).pop(); $('input,textarea', l).focus(); return; }
            const b = e.target.closest('[data-b]'); if (!b) return; const i = +b.dataset.i, k = b.dataset.b;
            if (k === 'rm') p.blocks.splice(i, 1); if (k === 'up' && i > 0) [p.blocks[i - 1], p.blocks[i]] = [p.blocks[i], p.blocks[i - 1]]; if (k === 'down' && i < p.blocks.length - 1) [p.blocks[i + 1], p.blocks[i]] = [p.blocks[i], p.blocks[i + 1]];
            blks.innerHTML = blkHTML(); upd();
          });
          upd();
          $('[data-ok]', m).onclick = () => { if (!p.titulo) return FE.toast('Ponle título a la página'); if (!/^\//.test(p.slug)) p.slug = '/' + p.slug; close();
            FE.mut(db => { const x = db.sites.find(z => z.id === siteId); const v = { ...p, upd: Date.now(), dirty: true }; if (pageId) Object.assign(x.paginas.find(z => z.id === pageId), v); else x.paginas.push({ ...v, id: FE.uid('pg') }); FE.audit(`Editada la página ${p.slug} de ${x.nombre}`); }, 'Cambios guardados. Publica la web para que se vean.'); };
          const del = $('[data-del]', m); if (del) del.onclick = () => FE.confirm(`¿Eliminar la página «${p0.titulo}»?`, 'Eliminar', () => { close(); FE.mut(db => { const x = db.sites.find(z => z.id === siteId); x.paginas = x.paginas.filter(z => z.id !== pageId); }, 'Página eliminada'); });
        } });
    }
  };

  // =====================================================================
  // EDITORIAL · newsletter mensual (F/E1) y revista anual (F/E2)
  // =====================================================================
  const SEC = { pendiente: 'Pendiente', en_curso: 'En curso', listo: 'Lista' };
  const ED = FE.mods.editorial = {
    title: 'Editorial',
    render() {
      const u = FE.sub('editorial', 'newsletter'), e = FE.db.editorial, subs = e.subs[e.subs.length - 1], sent = e.numeros.filter(n => n.estado === 'enviado');
      const pat = e.patrocinios.reduce((s, p) => s + p.valor, 0);
      return `<div class="vhead"><div><h1>Editorial</h1><p>Newsletter mensual y revista anual: números, suscriptores, plan de contenidos y patrocinios.</p></div><div class="acts"><button class="btn" data-act="sponsor">${ic('plus')} Patrocinio</button><button class="btn sig" data-act="newnl">${ic('mail')} Nuevo número</button></div></div>
        <div class="kpis"><div class="kpi hero"><span>Suscriptores de la newsletter</span><b>${nf(subs)}</b><small>+${nf(subs - e.subs[e.subs.length - 2])} este mes</small></div><div class="kpi"><span>Apertura media</span><b>${sent.length ? nf(sent.reduce((s, n) => s + n.apertura, 0) / sent.length, 1) + ' %' : '—'}</b><small>Clics ${sent.length ? nf(sent.reduce((s, n) => s + n.clics, 0) / sent.length, 1) + ' %' : '—'}</small></div><div class="kpi"><span>Revista Nº 001</span><b>${rel(e.revista.fecha)}</b><small>${e.revista.secciones.filter(s => s[1] === 'listo').length}/${e.revista.secciones.length} secciones listas</small></div><div class="kpi"><span>Patrocinios en juego</span><b>${eur0(pat)}</b></div></div>
        ${FE.tabs('editorial', [['newsletter', 'Newsletter'], ['revista', 'Revista'], ['patrocinios', 'Patrocinios']], u.tab)}
        ${u.tab === 'newsletter' ? `<div class="cols"><section class="card c7"><div class="ch"><span>Números</span><small>El redactor completo está en el panel de la web (admin.html)</small></div>
            <div class="list">${e.numeros.slice().sort((a, b) => b.n - a.n).map(n => `<div class="li"><span class="datebox"><b>${n.n}</b><small>Nº</small></span><span class="grow"><b>${esc(n.titulo)}</b><small>${n.estado === 'enviado' ? `Enviado ${fd(n.fecha)} · ${nf(n.envios)} envíos · ${nf(n.apertura, 1)} % aperturas` : `Borrador · previsto ${fd(n.fecha)}`}</small></span>${n.estado === 'enviado' ? '<span class="st ok">Enviado</span>' : `<button class="btn sm" data-act="send" data-v="${n.n}">Preparar envío</button>`}</div>`).join('')}</div></section>
          <section class="card c5"><div class="ch"><span>Crecimiento de suscriptores</span></div><svg class="chart" id="ch-subs" style="height:200px"></svg><p class="mut" style="font-size:13px;margin-top:8px">Mailchimp ya está preparado en la web. Al conectarlo, estas cifras serán reales.</p>
            <p class="lbl" style="margin:18px 0 10px">Por web (etiqueta en la audiencia común)</p><div class="hbars">${(() => { const t = [['factoria-estudio', 'matriz', .46], ['factoria-lab', 'lab', .27], ['contraste', 'proyectos', .17], ['sobremesa', 'producciones', .10]]; return t.map(([n, a, f]) => `<div class="hbar ar-${a}"><div class="t"><span class="mono" style="font-size:13px">${n}</span><b>${nf(Math.round(subs * f))}</b></div><div class="track"><i style="width:${f * 100 / .46}%"></i></div></div>`).join(''); })()}</div></section></div>`
        : u.tab === 'revista' ? `<div class="cols"><section class="card c7"><div class="ch"><span>Plan de contenidos · ${esc(e.revista.titulo)}</span></div>
            <div class="list">${e.revista.secciones.map(([t, st], i) => `<div class="li"><span class="mono mut" style="width:28px">${String(i + 1).padStart(2, '0')}</span><span class="grow"><b>${esc(t)}</b></span><select data-chg="sec" data-i="${i}" style="width:auto;min-height:34px;font-size:13px" aria-label="Estado de ${esc(t)}">${FE.opts(SEC, st)}</select></div>`).join('')}</div>
            <div class="bar" style="margin-top:12px"><input class="grow" id="nsec" placeholder="Nueva sección"><button class="btn sm" data-act="addsec">Añadir</button></div></section>
          <section class="card c5"><div class="ch"><span>Ficha</span></div><dl class="dl"><dt>Salida</dt><dd>${fd(e.revista.fecha)}</dd><dt>Páginas</dt><dd>${e.revista.paginas}</dd><dt>Tirada</dt><dd>${nf(e.revista.tirada)} ejemplares</dd><dt>Suscripción anual</dt><dd>${eur(e.revista.precio)} · gratuita para grupos asociados</dd><dt>Suscriptores</dt><dd>${e.revista.suscriptores} (${eur0(e.revista.suscriptores * e.revista.precio)})</dd></dl>
            <div style="margin-top:16px"><div class="hbar"><div class="t"><span>Avance</span><b>${Math.round(e.revista.secciones.reduce((s, x) => s + ({ listo: 1, en_curso: .5, pendiente: 0 })[x[1]], 0) / e.revista.secciones.length * 100)} %</b></div><div class="track ar-editorial"><i style="width:${e.revista.secciones.reduce((s, x) => s + ({ listo: 1, en_curso: .5, pendiente: 0 })[x[1]], 0) / e.revista.secciones.length * 100}%"></i></div></div></div></section></div>`
        : `<div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Marca</th><th>Soporte</th><th class="r">Valor</th><th>Estado</th><th></th></tr></thead><tbody>${e.patrocinios.map((p, i) => `<tr><td><b>${esc(p.marca)}</b></td><td>${esc(p.soporte)}</td><td class="r num">${eur0(p.valor)}</td><td><span class="st ${p.estado === 'firmado' ? 'ok' : 'info'}">${esc(p.estado)}</span></td><td class="r">${p.estado !== 'firmado' ? `<button class="btn sm" data-act="sign" data-v="${i}">Firmado</button>` : `<button class="btn sm ghost" data-act="bill" data-v="${i}">Facturar</button>`}</td></tr>`).join('')}</tbody></table></div></div>`}`;
    },
    mount() { if (FE.ui.editorial.tab === 'newsletter') { const ms = FE.months(12), s = FE.db.editorial.subs; FE.bars($('#ch-subs'), ms.map((m, i) => ({ l: m.l, v: [s[i] || 0] })), [{ n: 'Suscriptores', c: '#E7E7E4' }]); } },
    chg: { sec: b => FE.mut(db => { db.editorial.revista.secciones[+b.dataset.i][1] = b.value; }) },
    act: {
      tab: b => { FE.ui.editorial.tab = b.dataset.v; FE.refresh(); },
      addsec: () => { const v = $('#nsec').value.trim(); if (v) FE.mut(db => db.editorial.revista.secciones.push([v, 'pendiente']), 'Sección añadida'); },
      newnl: () => FE.modal({ title: 'Nuevo número de la newsletter', body: `<div class="grid2"><label class="field full"><span>Título del número</span><input name="t" placeholder="Una idea, en una frase."></label><label class="field"><span>Fecha de envío</span><input type="date" name="f" value="${FE.toInput(Date.now() + 14 * DAY)}"></label></div><p class="note">La estructura del número (apertura, el dato, a fondo, radar, curiosidad, herramienta y cierre) se redacta en el compositor de la web, que ya envía con Mailchimp.</p>`, foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Crear borrador</button>', onMount: (box, close) => $('[data-ok]', box.closest('.modal')).onclick = () => { const d = FE.form(box); if (!d.t) return FE.toast('Ponle título'); close(); FE.mut(db => { const n = Math.max(0, ...db.editorial.numeros.map(x => x.n)) + 1; db.editorial.numeros.push({ n, titulo: d.t, fecha: FE.fromInput(d.f), estado: 'borrador', envios: 0 }); db.eventos.push({ id: FE.uid('e'), titulo: `Envío newsletter Nº ${n}`, fecha: FE.fromInput(d.f), area: 'editorial', tipo: 'entrega' }); }, 'Número creado'); } }),
      send: b => FE.confirm(`¿Marcar el Nº ${b.dataset.v} como enviado? En el prototipo no se envía nada.`, 'Marcar como enviado', () => FE.mut(db => { const n = db.editorial.numeros.find(x => x.n === +b.dataset.v); n.estado = 'enviado'; n.fecha = Date.now(); n.envios = db.editorial.subs[db.editorial.subs.length - 1]; n.apertura = 0; n.clics = 0; FE.log('editorial', 'mail', `Newsletter Nº ${n.n} enviada`); }, 'Número enviado')),
      sponsor: () => FE.modal({ title: 'Nuevo patrocinio', body: `<div class="grid2"><label class="field"><span>Marca</span><input name="marca"></label><label class="field"><span>Soporte</span><select name="soporte"><option>Newsletter · mes</option><option>Newsletter · trimestre</option><option>Revista · principal</option><option>Revista · página</option><option>Pódcast Sobremesa</option></select></label><label class="field"><span>Valor (€)</span><input type="number" name="valor"></label></div>`, foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>', onMount: (box, close) => $('[data-ok]', box.closest('.modal')).onclick = () => { const d = FE.form(box); if (!d.marca) return FE.toast('Pon la marca'); close(); FE.mut(db => db.editorial.patrocinios.push({ marca: d.marca, soporte: d.soporte, valor: +d.valor || 0, estado: 'propuesta' }), 'Patrocinio añadido'); } }),
      sign: b => FE.mut(db => { const p = db.editorial.patrocinios[+b.dataset.v]; p.estado = 'firmado'; FE.log('editorial', 'chart', `Patrocinio firmado: ${p.marca}`); }, 'Patrocinio firmado'),
      bill: b => { const p = FE.db.editorial.patrocinios[+b.dataset.v], c = FE.db.contactos.find(x => x.nombre.includes(p.marca.split(' ')[0])); FE.mods.contabilidad.newInvoice('factura', { area: 'editorial', irpf: 0, cliente: c ? c.id : undefined, lineas: [{ c: `Patrocinio · ${p.soporte}`, q: 1, p: p.valor, iva: 21 }] }); }
    }
  };
})();
