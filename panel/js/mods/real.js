/* Panel · conexión real con las cuatro webs
   Solo actúa con el panel conectado (FE_CONFIG.api). Sustituye los datos de muestra de «Webs» por los reales:
   formularios recibidos, newsletter de cada web (Mailchimp, por etiqueta), contenido de Contraste y Sobremesa
   (archivos JSON del repositorio, cada guardado es un cambio en GitHub), archivos de cada web, publicaciones
   de Netlify y la gestión interna de Factoría Lab. También trae al panel las incidencias que llegan desde las webs. */
(() => {
  const { esc, ic, ago, fdt, $, $$ } = FE;
  const W = FE.mods.webs;
  const REAL = () => !!(window.FE_CONFIG && window.FE_CONFIG.api);
  const toast = m => FE.toast(m);

  // ---------- Carga de datos del servidor con caché por pantalla ----------
  FE.cache = {};
  FE.carga = (key, fn) => {
    const c = FE.cache[key];
    if (c) return c;
    const n = FE.cache[key] = { cargando: true };
    fn().then(d => { n.datos = d; }).catch(e => { n.error = e.message || 'Error'; }).finally(() => { n.cargando = false; FE.refresh(); });
    return n;
  };
  FE.recarga = key => { for (const k of Object.keys(FE.cache)) if (k === key || k.startsWith(key + ':')) delete FE.cache[k]; FE.refresh(); };
  const estado = c => c.cargando ? '<p class="empty">Cargando…</p>' : c.error ? `<p class="empty">No se pudo cargar: ${esc(c.error)}</p>` : '';
  const sitio = s => W.slug(s);

  // ---------- Incidencias que llegan desde las webs ----------
  // Las webs las dejan en el servidor; al abrir el panel se incorporan a la bandeja (sin duplicar).
  // A partir de ahí se gestionan aquí y se guardan con el resto de datos del panel.
  (FE.alCargar = FE.alCargar || []).push(async () => {
    const { incidencias = [] } = await FE.api('incidencias.list');
    const db = FE.db; db.incidencias = db.incidencias || [];
    let n = 0;
    for (const t of incidencias) {
      if (!t || !t.id) continue;
      const i = db.incidencias.findIndex(x => x.id === t.id);
      if (i < 0) { db.incidencias.push(t); n++; }
    }
    if (n) { FE.store.save(); setTimeout(() => toast(`${n} incidencia${n > 1 ? 's' : ''} nueva${n > 1 ? 's' : ''} desde las webs`), 600); }
  });

  if (!REAL()) return;

  // ---------- Pestañas de cada web ----------
  const CONTENIDO = {
    contraste: { archivo: 'contenido/publicaciones.json', titulo: 'Publicaciones', uno: 'publicación' },
    sobremesa: { archivo: 'episodios/lista.json', titulo: 'Episodios', uno: 'episodio' }
  };
  W.tabsDe = s => {
    const id = sitio(s), t = [['formularios', 'Formularios'], ['newsletter', 'Newsletter']];
    if (CONTENIDO[id]) t.push(['contenido', CONTENIDO[id].titulo]);
    if (id === 'factoria-lab') t.push(['gestion', 'Gestión de Lab']);
    t.push(['archivos', 'Archivos'], ['despliegues', 'Netlify'], ['conexion', 'Conexión interna'], ['ajustes', 'Ajustes']);
    return t;
  };

  // Formularios recibidos (de la función «enlace» de cada web)
  const ESTADOS = { nueva: ['Nueva', 'warn'], vista: ['Vista', 'info'], resuelta: ['Resuelta', 'ok'] };
  W.t_formularios = s => {
    const c = FE.carga('entradas:' + sitio(s), () => FE.api('entradas', { site: sitio(s) }).then(d => d.entradas || []));
    const list = c.datos || [];
    return `<div class="card"><div class="ch"><span>Entradas recibidas</span><small>${list.length ? list.filter(x => x.estado === 'nueva').length + ' sin leer · ' : ''}<button class="btn sm ghost" data-act="rf" data-k="entradas:${esc(sitio(s))}">Actualizar</button></small></div>
      ${estado(c)}<div class="list">${list.map((f, i) => `<div class="li"><span class="grow"><b>${esc(f.formulario || 'formulario')}</b> <span class="st ${ESTADOS[f.estado || 'nueva'][1]}">${ESTADOS[f.estado || 'nueva'][0]}</span>
        <small>${fdt(f.ts)} · ${Object.entries(f.datos || {}).filter(([k, v]) => v && k !== 'acepto_privacidad').map(([k, v]) => `<b>${esc(k)}:</b> ${esc(String(v).slice(0, 300))}`).join(' · ')}</small></span>
        <span class="bar">${f.estado !== 'vista' && f.estado !== 'resuelta' ? `<button class="btn sm ghost" data-act="fe" data-k="${esc(f.key)}" data-e="vista">Marcar vista</button>` : ''}${f.estado !== 'resuelta' ? `<button class="btn sm ghost" data-act="fe" data-k="${esc(f.key)}" data-e="resuelta">Resuelta</button>` : ''}<button class="btn sm ghost" data-act="finc" data-i="${i}">Incidencia</button><button class="btn sm ghost" data-act="ftask" data-i="${i}">Tarea</button></span></div>`).join('') || (c.cargando ? '' : '<p class="empty">Todavía no ha llegado ningún formulario.</p>')}</div></div>`;
  };

  // Newsletter de la web (etiqueta propia en la audiencia común de Mailchimp)
  W.t_newsletter = s => {
    const id = sitio(s), m = FE.carga('nl:' + id, () => FE.api('newsletter.miembros', { site: id })), e = FE.carga('nle:' + id, () => FE.api('newsletter.enviados', { site: id }));
    const mi = (m.datos && m.datos.miembros) || [], q = (FE.ui.nlq || '').toLowerCase();
    const act = mi.filter(x => x.estado === 'subscribed'), pend = mi.filter(x => x.estado === 'pending');
    const env = (e.datos && e.datos.enviados) || [];
    return `<div class="kpis"><div class="kpi"><span>Suscritos</span><b>${act.length}</b><small>Etiqueta «${esc(m.datos ? m.datos.etiqueta : id)}»</small></div><div class="kpi"><span>Pendientes de confirmar</span><b>${pend.length}</b></div><div class="kpi"><span>Números enviados</span><b>${env.length}</b></div></div>
      <div class="grid2" style="align-items:start">
      <section class="card"><div class="ch"><span>Nuevo envío</span><small>Solo a los suscriptores de ${esc(s.nombre)}</small></div>
        ${id === 'factoria-estudio' && window.FENL ? '<p class="note" style="margin-bottom:12px">Factoría Estudio usa la plantilla de 7 secciones de la newsletter.</p>' + W.nlForm() : `<label class="field"><span>Asunto</span><input id="nl-asunto" maxlength="150"></label><label class="field" style="margin-top:10px"><span>Texto (deja una línea en blanco entre párrafos)</span><textarea id="nl-texto" rows="10"></textarea></label>`}
        <div class="bar" style="margin-top:12px"><button class="btn" data-act="nlsend" data-p="1">Enviarme una prueba</button><button class="btn sig" data-act="nlsend">Enviar a ${act.length} suscriptores</button></div>
        <p class="note" style="margin-top:10px">La prueba llega al correo de respuesta (MAIL_REPLY_TO). Mailchimp añade el enlace de baja.</p></section>
      <section class="card"><div class="ch"><span>Suscriptores</span><small><button class="btn sm ghost" data-act="rf" data-k="nl:${esc(id)}">Actualizar</button></small></div>
        <label class="field"><span>Añadir correos (uno por línea o separados por comas). Recibirán un correo para confirmar.</span><textarea id="nl-altas" rows="2" placeholder="nombre@empresa.com"></textarea></label>
        <div class="bar" style="margin:8px 0 14px"><button class="btn sm sig" data-act="nlalta">Añadir</button><button class="btn sm ghost" data-act="nlcopy">Copiar direcciones</button></div>
        <label class="field"><span>Buscar</span><input id="nl-q" type="search" value="${esc(FE.ui.nlq || '')}"></label>
        ${estado(m)}<div class="list" style="max-height:420px;overflow:auto">${mi.filter(x => !q || x.email.includes(q)).map(x => `<div class="li"><span class="grow"><b>${esc(x.email)}</b><small>${x.estado === 'subscribed' ? 'Suscrito' : x.estado === 'pending' ? 'Pendiente de confirmar' : esc(x.estado)}${x.ts ? ' · ' + ago(x.ts) : ''}</small></span>${x.estado !== 'unsubscribed' ? `<button class="btn sm ghost" data-act="nlbaja" data-e="${esc(x.email)}">Quitar</button>` : ''}</div>`).join('') || (m.cargando ? '' : '<p class="empty">Sin suscriptores todavía.</p>')}</div></section>
      </div>
      <section class="card"><div class="ch"><span>Enviados</span></div>${estado(e)}<div class="list">${env.map(x => `<div class="li"><span class="grow"><b>${esc(x.asunto)}</b><small>${fdt(x.ts)} · ${x.enviados ?? '—'} envíos${x.aperturas != null ? ` · ${Math.round(x.aperturas * 100)} % aperturas · ${Math.round((x.clics || 0) * 100)} % clics` : ''}</small></span>${x.url ? `<a class="btn sm ghost" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('ext')} Ver</a>` : ''}</div>`).join('') || (e.cargando ? '' : '<p class="empty">Aún no se ha enviado ningún número.</p>')}</div></section>`;
  };
  const NLF = [['num', 'Número'], ['date', 'Mes'], ['title', 'Título del número'], ['open', 'Apertura', 1], ['dato.fig', 'El dato · cifra'], ['dato.cap', 'El dato · frase'], ['dato.text', 'El dato · explicación', 1], ['dato.src', 'El dato · fuente'], ['fondo.title', 'A fondo · título'], ['fondo.mins', 'A fondo · minutos'], ['fondo.lead', 'A fondo · entradilla', 1], ['fondo.text', 'A fondo · texto', 1], ['fondo.quote', 'A fondo · cita'], ['fondo.link', 'A fondo · enlace (https://…)'], ['radar.0.t', 'Radar · noticia 1'], ['radar.0.w', 'Radar · lo que importa 1'], ['radar.1.t', 'Radar · noticia 2'], ['radar.1.w', 'Radar · lo que importa 2'], ['radar.2.t', 'Radar · noticia 3'], ['radar.2.w', 'Radar · lo que importa 3'], ['cur.title', 'Curiosidad · título'], ['cur.text', 'Curiosidad · texto', 1], ['tool.title', 'Herramienta · título'], ['tool.sub', 'Herramienta · autor o tipo'], ['tool.text', 'Herramienta · texto', 1], ['close.q', 'Cierre · pregunta'], ['close.text', 'Cierre · texto', 1]];
  W.nlForm = () => { const d = FE.db.nlBorrador || {}; return `<div id="nlf" style="display:grid;gap:10px">${NLF.map(([k, l, big]) => `<label class="field"><span>${esc(l)}</span>${big ? `<textarea data-k="${k}" rows="3">${esc(d[k] || '')}</textarea>` : `<input data-k="${k}" value="${esc(d[k] || '')}">`}</label>`).join('')}</div>`; };
  const nlDatos = () => {
    const flat = Object.fromEntries($$('#nlf [data-k]').map(i => [i.dataset.k, i.value.trim()]));
    const o = { radar: [{}, {}, {}] };
    for (const [k, v] of Object.entries(flat)) { const p = k.split('.'); let t = o; for (let i = 0; i < p.length - 1; i++) t = t[p[i]] = t[p[i]] || {}; t[p[p.length - 1]] = v; }
    o.num = Number(o.num) || ''; o.radar = [0, 1, 2].map(i => o.radar[i] || {});
    return { flat, d: o };
  };
  const htmlSimple = (s, texto) => `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 8px;background:#f4f4f1"><div style="max-width:600px;margin:0 auto;background:#fff;padding:32px;font:16px/1.6 system-ui,-apple-system,'Segoe UI',sans-serif;color:#111"><p style="font-weight:700;font-size:18px;margin:0 0 24px">${esc(s.nombre)}</p>${texto.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}<p style="font-size:12px;color:#777;margin-top:32px">Recibes este correo porque te suscribiste a ${esc(s.nombre)}. <a href="*|UNSUB|*">Darte de baja</a></p></div></body></html>`;

  // Contenido de Contraste y Sobremesa: el archivo JSON del repositorio, editado con un formulario
  const ESQ = {
    contraste: [['sec', 'Sección', ['vk', 'pu'], { vk: 'VerifiK', pu: 'Puls0' }], ['kind', 'Tipo', ['verificacion', 'guia', 'ficha', 'explicador']], ['title', 'Título'], ['lead', 'Entradilla', 'area'], ['date', 'Fecha', 'date'], ['author', 'Autoría'], ['reviewer', 'Revisión'],
      ['claim', 'Afirmación verificada', 'area'], ['claimant', 'Quién lo dijo'], ['claimWhere', 'Dónde'], ['verdict', 'Veredicto', ['', '0', '1', '2', '3', '4'], { '': 'Sin veredicto', 0: 'Cierto', 1: 'Cierto, pero…', 2: 'Impreciso', 3: 'Falso', 4: 'Sin pruebas' }], ['verdictText', 'Explicación del veredicto', 'area'],
      ['body', 'Texto (## para subtítulos)', 'big'], ['figure', 'Cifra destacada'], ['figureLabel', 'Qué mide la cifra'], ['chartTitle', 'Gráfico · título'], ['chartUnit', 'Gráfico · unidad'], ['rows', 'Gráfico · filas (etiqueta | valor, una por línea)', 'pares:l:v'], ['chartNote', 'Gráfico · nota'],
      ['dataSource', 'Fuente de los datos'], ['dataDate', 'Fecha de los datos'], ['limits', 'Límites', 'area'], ['reply', 'Réplica', 'area'], ['sources', 'Fuentes (título | https://…, una por línea)', 'pares:t:u'], ['corrDate', 'Corrección · fecha', 'date'], ['corrText', 'Corrección · texto', 'area']],
    sobremesa: [['num', 'Número', 'num'], ['date', 'Fecha de publicación', 'date'], ['title', 'Título'], ['desc', 'Descripción', 'area'], ['dur', 'Duración (minutos)', 'num'], ['url', 'Enlace al vídeo o audio (https://…)'], ['facts', 'Cifras clave (cifra | texto | fuente, una por línea)', 'trios:v:l:s']]
  };
  W.t_contenido = s => {
    const id = sitio(s), cfg = CONTENIDO[id], u = FE.ui.cont = FE.ui.cont || {};
    const c = FE.carga('cont:' + id, () => FE.api('contenido.leer', { site: id, path: cfg.archivo }).then(r => ({ sha: r.sha, lista: JSON.parse(r.contenido || '[]') })));
    if (!c.datos) return `<div class="card">${estado(c)}</div>`;
    const lista = c.datos.lista;
    if (u.edit != null) return W.contEditor(s, id, lista[u.edit] || null);
    const ord = lista.map((x, i) => [x, i]).sort((a, b) => String(b[0].date || '').localeCompare(String(a[0].date || '')) || (b[0].num || 0) - (a[0].num || 0));
    return `<div class="card"><div class="ch"><span>${esc(cfg.titulo)} · ${lista.length}</span><small>Cada guardado es un cambio en GitHub (${esc(cfg.archivo)})</small></div>
      <div class="bar" style="margin-bottom:12px"><button class="btn sig" data-act="cnew">${ic('plus')} Nueva ${esc(cfg.uno)}</button><button class="btn ghost" data-act="rf" data-k="cont:${esc(id)}">Actualizar</button></div>
      <div class="list">${ord.map(([x, i]) => `<div class="li"><span class="grow"><b>${id === 'sobremesa' && x.num ? '#' + esc(x.num) + ' · ' : ''}${esc(x.title || '(sin título)')}</b><small>${esc(x.date || '')}${x.sec ? ' · ' + (x.sec === 'pu' ? 'Puls0' : 'VerifiK') : ''}${x.kind && id === 'contraste' ? ' · ' + esc(x.kind) : ''}${x.oculta ? ' · <b>Oculta</b>' : ''}</small></span><span class="bar"><button class="btn sm ghost" data-act="cedit" data-i="${i}">${ic('edit')} Editar</button><button class="btn sm ghost" data-act="cdel" data-i="${i}">Borrar</button></span></div>`).join('') || '<p class="empty">Todavía no hay nada.</p>'}</div></div>`;
  };
  W.contEditor = (s, id, x) => {
    x = x || {};
    const val = (k, t) => { const v = x[k]; if (typeof t === 'string' && t.startsWith('pares') || typeof t === 'string' && t.startsWith('trios')) { const ks = t.split(':').slice(1); return (Array.isArray(v) ? v : []).map(r => ks.map(q => r[q] ?? '').join(' | ')).join('\n'); } return v == null ? '' : String(v); };
    return `<div class="card"><div class="ch"><span>${x.title ? 'Editar: ' + esc(x.title) : 'Nueva'}</span><small><button class="btn sm ghost" data-act="cback">${ic('left')} Volver</button></small></div>
      <div id="cform" style="display:grid;gap:12px">${ESQ[id].map(([k, l, t, nombres]) => {
        if (Array.isArray(t)) return `<label class="field"><span>${esc(l)}</span><select data-k="${k}" data-t="sel">${t.map(o => `<option value="${esc(o)}" ${String(x[k] ?? '') === String(o) ? 'selected' : ''}>${esc(nombres ? nombres[o] : o)}</option>`).join('')}</select></label>`;
        const big = t === 'area' || t === 'big' || (typeof t === 'string' && (t.startsWith('pares') || t.startsWith('trios')));
        return `<label class="field"><span>${esc(l)}</span>${big ? `<textarea data-k="${k}" data-t="${esc(t)}" rows="${t === 'big' ? 14 : 3}">${esc(val(k, t))}</textarea>` : `<input data-k="${k}" data-t="${esc(t || '')}" type="${t === 'date' ? 'date' : t === 'num' ? 'number' : 'text'}" value="${esc(val(k, t))}">`}</label>`;
      }).join('')}
      <label class="check"><input type="checkbox" data-k="oculta" data-t="bool" ${x.oculta ? 'checked' : ''}> Ocultar en la web (borrador)</label></div>
      <div class="bar" style="margin-top:14px"><button class="btn sig" data-act="csave">Guardar en GitHub</button><button class="btn ghost" data-act="cback">Cancelar</button></div>
      <p class="note" style="margin-top:10px">Al guardar se hace un cambio en el repositorio. La web lo mostrará en cuanto se vuelva a publicar.</p></div>`;
  };
  const leerForm = (id, prev) => {
    const o = { ...(prev || {}) };
    for (const el of $$('#cform [data-k]')) {
      const k = el.dataset.k, t = el.dataset.t, v = el.type === 'checkbox' ? el.checked : el.value.trim();
      if (t === 'bool') { if (v) o[k] = true; else delete o[k]; }
      else if (t === 'num') o[k] = v === '' ? null : Number(v);
      else if (k === 'verdict') o[k] = v === '' ? null : Number(v);
      else if (t.startsWith('pares') || t.startsWith('trios')) { const ks = t.split(':').slice(1); o[k] = v.split('\n').map(l => l.split('|').map(z => z.trim())).filter(p => p[0]).map(p => Object.fromEntries(ks.map((q, i) => [q, p[i] || '']))); }
      else o[k] = v;
    }
    return o;
  };
  const slug = t => String(t || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  async function guardarContenido(s, lista, msg) {
    const id = sitio(s), cfg = CONTENIDO[id], c = FE.cache['cont:' + id];
    const r = await FE.api('contenido.guardar', { site: id, path: cfg.archivo, sha: c.datos.sha, contenido: JSON.stringify(lista, null, 2) + '\n', mensaje: msg });
    c.datos = { sha: r.sha, lista };
  }

  // Archivos de la web en GitHub (páginas y textos editables)
  W.t_archivos = s => {
    const id = sitio(s), u = FE.ui.arch = FE.ui.arch || {};
    if (u.site === id && u.path) {
      const c = FE.carga(`arch:${id}:${u.path}`, () => FE.api('contenido.leer', { site: id, path: u.path }));
      return `<div class="card"><div class="ch"><span class="mono">${esc(u.path)}</span><small><button class="btn sm ghost" data-act="aback">${ic('left')} Volver</button></small></div>${estado(c)}
        ${c.datos ? `<textarea id="afile" class="mono" rows="28" style="width:100%;font-size:13px" spellcheck="false">${esc(c.datos.contenido)}</textarea>
        <div class="bar" style="margin-top:12px"><label class="field" style="flex:1"><span>Qué has cambiado</span><input id="amsg" placeholder="Actualiza textos de ${esc(u.path)}"></label><button class="btn sig" data-act="asave">Guardar en GitHub</button></div>` : ''}</div>`;
    }
    const c = FE.carga('archivos:' + id, () => FE.api('contenido.lista', { site: id }).then(d => d.archivos || []));
    return `<div class="card"><div class="ch"><span>Páginas y textos</span><small>Cada guardado es un cambio en GitHub</small></div>${estado(c)}
      <div class="list">${(c.datos || []).map(p => `<div class="li"><span class="grow mono">${esc(p)}</span><button class="btn sm ghost" data-act="aopen" data-p="${esc(p)}">${ic('edit')} Editar</button></div>`).join('') || (c.cargando ? '' : '<p class="empty">No hay archivos editables.</p>')}</div></div>`;
  };

  // Publicaciones reales en Netlify
  W.t_despliegues = s => {
    const id = sitio(s), c = FE.carga('dep:' + id, () => FE.api('deploys', { site: id }).then(d => d.deploys || []));
    const E = { ready: ['Publicada', 'ok'], building: ['Compilando', 'info'], enqueued: ['En cola', 'info'], uploading: ['Subiendo', 'info'], processing: ['Procesando', 'info'], error: ['Error', 'bad'] };
    return `<div class="card"><div class="ch"><span>Publicaciones en Netlify</span><small><button class="btn sm ghost" data-act="rf" data-k="dep:${esc(id)}">Actualizar</button> <button class="btn sm sig" data-act="rpub">${ic('rocket')} Publicar ahora</button></small></div>${estado(c)}
      <div class="list">${(c.datos || []).map(d => `<div class="li"><span class="grow"><b>${esc(String(d.msg || '').split('\n')[0] || 'Publicación')}</b><small>${fdt(d.ts)}</small></span><span class="st ${(E[d.estado] || ['', 'info'])[1]}">${esc((E[d.estado] || [d.estado])[0])}</span>${d.url ? `<a class="btn sm ghost" href="${esc(d.url)}" target="_blank" rel="noopener">${ic('ext')}</a>` : ''}</div>`).join('') || (c.cargando ? '' : '<p class="empty">Sin publicaciones.</p>')}</div></div>`;
  };

  // Gestión interna de Factoría Lab (antes en la web de Lab): CRM, procesos, documentos, horas, facturas, incidencias y Quality
  W.t_gestion = () => `<div class="card"><div class="ch"><span>Gestión de Factoría Lab</span></div>
    <p>Clientes, procesos, documentos, horas, facturas, incidencias y Quality de Lab. Antes vivía en la propia web de Lab. Ahora está dentro del panel y sus datos se guardan en el servidor.</p>
    <div class="bar" style="margin-top:14px"><a class="btn sig" href="sub/lab/admin.html" target="_blank" rel="noopener">${ic('ext')} Abrir gestión de Lab</a></div>
    <p class="note" style="margin-top:12px">Los archivos que adjuntes a un cliente se quedan en el navegador donde los subes. Lo demás se guarda en el servidor y se ve igual en cualquier dispositivo.</p></div>`;

  // ---------- Acciones ----------
  const cur = () => FE.db.sites.find(x => x.id === FE.ui.webs.site);
  Object.assign(W.act, {
    rf: b => FE.recarga(b.dataset.k),
    fe: async b => { try { await FE.api('entrada.estado', { key: b.dataset.k, estado: b.dataset.e }); FE.recarga('entradas:' + sitio(cur())); } catch (e) { toast(e.message); } },
    finc: b => { const s = cur(), f = FE.cache['entradas:' + sitio(s)].datos[+b.dataset.i], d = f.datos || {}; FE.mods.incidencias.edit(null, { area: ['lab', 'proyectos', 'producciones'].includes(s.area) ? s.area : 'proyectos', proyecto: s.nombre, canal: 'web', asunto: `${f.formulario}: ${d.mensaje || d.asunto || d.que || ''}`.slice(0, 150), nombre: d.nombre || '', email: d.email || d.correo || '' }); },
    ftask: b => { const s = cur(), f = FE.cache['entradas:' + sitio(s)].datos[+b.dataset.i], d = f.datos || {}; FE.mods.tareas.edit(null, { titulo: `${s.nombre} · ${f.formulario}: ${d.mensaje || d.asunto || d.nombre || ''}`.slice(0, 120) }); },
    nlalta: async () => { const s = cur(), emails = $('#nl-altas').value.split(/[\s,;]+/).filter(Boolean); if (!emails.length) return toast('Escribe al menos un correo'); try { const r = await FE.api('newsletter.alta', { site: sitio(s), emails }); toast(`${r.altas} añadidos. Recibirán un correo para confirmar.`); FE.recarga('nl:' + sitio(s)); } catch (e) { toast(e.message); } },
    nlbaja: b => { const s = cur(); FE.confirm(`¿Quitar ${b.dataset.e} de la newsletter de ${s.nombre}?`, 'Quitar', async () => { try { await FE.api('newsletter.baja', { site: sitio(s), email: b.dataset.e }); FE.recarga('nl:' + sitio(s)); } catch (e) { toast(e.message); } }); },
    nlcopy: () => { const c = FE.cache['nl:' + sitio(cur())]; FE.copy(((c && c.datos && c.datos.miembros) || []).filter(x => x.estado === 'subscribed').map(x => x.email).join(', '), 'Direcciones copiadas'); },
    nlsend: b => {
      const s = cur(), id = sitio(s), prueba = !!b.dataset.p;
      let asunto, html;
      if ($('#nlf')) { const { flat, d } = nlDatos(); FE.db.nlBorrador = flat; FE.store.save(); if (!d.title) return toast('Falta el título del número'); asunto = `N.º ${String(d.num).padStart(2, '0')} · ${d.title}`; html = window.FENL.email(d, { mailchimp: true }); }
      else { asunto = $('#nl-asunto').value.trim(); const t = $('#nl-texto').value.trim(); if (!asunto || !t) return toast('Falta asunto o texto'); html = htmlSimple(s, t); }
      const go = async () => { try { await FE.api('newsletter.enviar', { site: id, asunto, html, prueba }); toast(prueba ? 'Prueba enviada' : 'Newsletter enviada'); if (!prueba) FE.recarga('nle:' + id); } catch (e) { toast(e.message); } };
      prueba ? go() : FE.confirm(`¿Enviar «${asunto}» a los suscriptores de ${s.nombre}? No se puede deshacer.`, 'Enviar', go);
    },
    cnew: () => { FE.ui.cont.edit = -1; FE.refresh(); },
    cedit: b => { FE.ui.cont.edit = +b.dataset.i; FE.refresh(); },
    cback: () => { FE.ui.cont.edit = null; FE.refresh(); },
    csave: async () => {
      const s = cur(), id = sitio(s), c = FE.cache['cont:' + id], lista = c.datos.lista.slice(), i = FE.ui.cont.edit, prev = i >= 0 ? lista[i] : null;
      const o = leerForm(id, prev); if (!o.title) return toast('Falta el título');
      const now = Date.now();
      if (id === 'contraste') { o.updated = now; o.publishedAt = o.publishedAt || now; o.id = o.id || `${slug(o.title)}-${now.toString(36).slice(-4)}`; for (const k of ['sources', 'rows']) o[k] = o[k] || []; }
      else { o.updated = new Date(now).toISOString(); o.created = o.created || o.updated; o.id = o.id || 'ep-' + now.toString(36); o.kind = o.url ? 'link' : (o.kind || 'link'); o.facts = o.facts || []; }
      if (i >= 0) lista[i] = o; else lista.push(o);
      try { await guardarContenido(s, lista, `Panel: ${i >= 0 ? 'edita' : 'añade'} «${o.title}»`); FE.ui.cont.edit = null; toast('Guardado en GitHub'); FE.refresh(); } catch (e) { toast('No se pudo guardar: ' + e.message); }
    },
    cdel: b => { const s = cur(), c = FE.cache['cont:' + sitio(s)], x = c.datos.lista[+b.dataset.i]; FE.confirm(`¿Borrar «${x.title}»? Desaparecerá de la web en la próxima publicación.`, 'Borrar', async () => { try { await guardarContenido(s, c.datos.lista.filter((_, j) => j !== +b.dataset.i), `Panel: borra «${x.title}»`); toast('Borrado'); FE.refresh(); } catch (e) { toast(e.message); } }); },
    aopen: b => { FE.ui.arch = { site: sitio(cur()), path: b.dataset.p }; FE.refresh(); },
    aback: () => { FE.ui.arch = {}; FE.refresh(); },
    asave: async () => { const s = cur(), id = sitio(s), u = FE.ui.arch, k = `arch:${id}:${u.path}`, c = FE.cache[k]; try { const r = await FE.api('contenido.guardar', { site: id, path: u.path, sha: c.datos.sha, contenido: $('#afile').value, mensaje: $('#amsg').value.trim() || `Panel: actualiza ${u.path}` }); c.datos.sha = r.sha; c.datos.contenido = $('#afile').value; toast('Guardado en GitHub'); } catch (e) { toast('No se pudo guardar: ' + e.message); } },
    rpub: () => { const s = cur(); FE.confirm(`¿Publicar ahora ${s.nombre} en Netlify?`, 'Publicar', async () => { try { await FE.api('publicar', { site: sitio(s) }); toast('Publicación lanzada'); setTimeout(() => FE.recarga('dep:' + sitio(s)), 4000); } catch (e) { toast(e.message); } }); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'nl-q') { FE.ui.nlq = e.target.value; clearTimeout(W._q); W._q = setTimeout(() => { const p = e.target.selectionStart; FE.refresh(); const n = $('#nl-q'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); } });
})();
