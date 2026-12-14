/* Panel · Documentación y Ajustes (integraciones, seguridad, usuarios, áreas, datos) */
(() => {
  const { esc, eur, nf, fd, fdt, rel, ago, ic, chip, AN, AREAS, DAY, $, $$ } = FE;

  // =====================================================================
  // DOCUMENTACIÓN
  // =====================================================================
  const FOLD = { todas: 'Todo', empresa: 'Empresa y sociedad', identidad: 'Identidad visual', legal: 'Textos legales', contratos: 'Contratos y plantillas', seguros: 'Seguros', fiscal: 'Fiscal', editorial: 'Editorial', tecnica: 'Técnica y webs' };
  // Obligaciones documentales habituales de una S.L. unipersonal (orientativo; revisar con la gestoría)
  const CUMPL = [
    ['libro_actas', 'Libro de actas (decisiones del socio único)', 'Legalización telemática en el Registro Mercantil'],
    ['libro_socio', 'Libro registro de socio único', 'Obligatorio en la S.L.U.'],
    ['libro_contratos', 'Libro registro de contratos del socio único con la sociedad', 'Art. 16 de la Ley de Sociedades de Capital'],
    ['unipersonalidad', 'Unipersonalidad inscrita en el Registro Mercantil', 'Debe constar en toda la documentación'],
    ['libros_contables', 'Libro diario y de inventarios y cuentas anuales', 'Legalización anual, dentro de los 4 meses tras el cierre'],
    ['rat', 'Registro de actividades de tratamiento (RGPD)', 'Newsletter, clientes, formularios de las webs'],
    ['encargados', 'Contratos de encargado del tratamiento', 'Mailchimp, Netlify, Holded, Google'],
    ['lssi', 'Aviso legal, privacidad y cookies en cada web', 'LSSI y RGPD'],
    ['seguro_rc', 'Seguro de responsabilidad civil profesional', 'Especialmente para LAB']
  ];
  const DO = FE.mods.documentacion = {
    title: 'Documentación',
    render() {
      const u = FE.sub('documentacion', 'docs'); u.folder = u.folder || 'todas';
      const db = FE.db; db.cumplimiento = db.cumplimiento || { libro_socio: true, unipersonalidad: true, lssi: true, seguro_rc: true };
      const list = db.docs.filter(d => FE.inArea(d.area)).filter(d => u.folder === 'todas' || d.carpeta === u.folder).filter(d => !u.q || d.nombre.toLowerCase().includes(u.q.toLowerCase())).sort((a, b) => b.fecha - a.fecha);
      const soon = db.docs.filter(d => d.vence && d.vence - Date.now() < 45 * DAY);
      const ok = CUMPL.filter(c => db.cumplimiento[c[0]]).length;
      return `<div class="vhead"><div><h1>Documentación</h1><p>Plan de negocio, identidad visual, textos legales, contratos, seguros y fiscal, con caducidades y obligaciones de la sociedad.</p></div><div class="acts"><button class="btn" data-act="link">${ic('link')} Enlace</button><button class="btn sig" data-act="up">${ic('upload')} Subir documento</button></div></div>
        ${soon.length ? `<div class="banner" style="border-color:var(--senal)"><span class="lg" style="background:var(--senal)">!</span><div class="grow">${soon.map(d => `<b>${esc(d.nombre)} vence ${rel(d.vence)}</b>`).join('')}<small>Renuévalo o sube la nueva versión.</small></div></div>` : ''}
        ${FE.tabs('documentacion', [['docs', 'Archivo', db.docs.length], ['cumplimiento', 'Obligaciones de la sociedad', `${ok}/${CUMPL.length}`]], u.tab)}
        ${u.tab === 'docs' ? `<div class="docs"><nav class="folders" aria-label="Carpetas">${Object.entries(FOLD).map(([k, t]) => `<button data-act="folder" data-v="${k}" aria-pressed="${u.folder === k}">${ic(k === 'todas' ? 'book' : 'folder')} ${t}<span>${k === 'todas' ? db.docs.length : db.docs.filter(d => d.carpeta === k).length}</span></button>`).join('')}</nav>
          <div style="display:grid;gap:12px;align-content:start"><div class="bar"><input class="grow" type="search" placeholder="Buscar documento" value="${esc(u.q || '')}" data-inp="q"></div>
          <div class="card" style="padding:4px 16px"><div class="list">${list.map(d => `<div class="li"><span class="ficon ${d.tipo}">${d.tipo === 'lnk' ? 'WEB' : d.tipo.toUpperCase()}</span><span class="grow"><b>${esc(d.nombre)}</b><small>${esc(FOLD[d.carpeta])} · ${esc(AN[d.area])} · ${fd(d.fecha)} · ${esc(d.tam)}${d.vence ? ` · <span style="color:var(--senal)">vence ${rel(d.vence)}</span>` : ''}</small></span><span class="bar"><button class="btn sm ghost" data-act="open" data-v="${d.id}">${ic('eye')} Abrir</button><button class="btn icon sm ghost" data-act="edit" data-v="${d.id}" aria-label="Editar">${ic('edit')}</button></span></div>`).join('') || '<p class="empty">No hay documentos aquí.</p>'}</div></div></div></div>`
        : `<div class="card"><div class="ch"><span>Obligaciones documentales de Factoría Estudio y Estrategia, S.L.U.</span><small>Orientativo: confírmalo con la gestoría</small></div><div class="hbar" style="margin-bottom:14px"><div class="t"><span>Al día</span><b>${ok} de ${CUMPL.length}</b></div><div class="track"><i style="width:${ok / CUMPL.length * 100}%"></i></div></div>
          ${CUMPL.map(([k, t, d]) => `<label class="task-row ${db.cumplimiento[k] ? 'done' : ''}"><input type="checkbox" style="width:18px;height:18px;accent-color:var(--senal)" data-chg="cumpl" data-v="${k}" ${db.cumplimiento[k] ? 'checked' : ''}><span class="grow" style="text-decoration:none;color:var(--blanco)"><b style="font-weight:500">${esc(t)}</b><br><small class="mut">${esc(d)}</small></span></label>`).join('')}</div>`}`;
    },
    mount(v) { const i = $('[data-inp]', v); if (i && FE.ui.documentacion.focus) { i.focus(); FE.ui.documentacion.focus = false; } },
    inp: { q: b => { FE.ui.documentacion.q = b.value; FE.ui.documentacion.focus = true; FE.refresh(); } },
    chg: { cumpl: b => FE.mut(db => { db.cumplimiento[b.dataset.v] = b.checked; }) },
    act: {
      tab: b => { FE.ui.documentacion.tab = b.dataset.v; FE.refresh(); }, folder: b => { FE.ui.documentacion.folder = b.dataset.v; FE.refresh(); },
      up: () => DO.upload(), link: () => DO.upload(null, true), edit: b => DO.upload(b.dataset.v),
      open: b => { const d = FE.db.docs.find(x => x.id === b.dataset.v); if (d.url) return window.open(d.url, '_blank', 'noopener');
        FE.modal({ title: d.nombre, body: d.ruta ? `<p>Este documento está en los archivos del proyecto:</p><p class="mono" style="background:var(--negro);padding:10px 12px;border-radius:6px;overflow-wrap:anywhere">${esc(d.ruta)}</p><p class="note">En producción, los documentos se guardan en un almacén privado (Netlify Blobs o Google Drive) y se abren aquí con un enlace temporal firmado.</p>` : `<p class="mut">Documento de muestra: aún no hay archivo. Sube la versión real con «Editar».</p>`, foot: '<button class="btn sig" data-close>Cerrar</button>' }); }
    },
    upload(id, isLink) {
      const d = id ? FE.db.docs.find(x => x.id === id) : { nombre: '', carpeta: FE.ui.documentacion?.folder && FE.ui.documentacion.folder !== 'todas' ? FE.ui.documentacion.folder : 'empresa', area: FE.state.area !== 'todas' ? FE.state.area : 'matriz', tipo: isLink ? 'lnk' : 'pdf', url: '', vence: null };
      FE.modal({ title: id ? 'Documento' : isLink ? 'Añadir enlace' : 'Subir documento',
        body: `${!id && !isLink ? `<label class="field" style="border:1px dashed var(--grafito);border-radius:8px;padding:22px;text-align:center;cursor:pointer"><span>${ic('upload')} Elige o arrastra el archivo</span><input type="file" id="df" style="display:none"><b class="mut" id="dfn" style="font-weight:500">Ningún archivo</b></label>` : ''}
          <div class="grid2"><label class="field full"><span>Nombre</span><input name="nombre" value="${esc(d.nombre)}"></label>${d.tipo === 'lnk' || isLink ? `<label class="field full"><span>Enlace</span><input name="url" type="url" value="${esc(d.url || '')}" placeholder="https://"></label>` : ''}
          <label class="field"><span>Carpeta</span><select name="carpeta">${FE.opts(Object.fromEntries(Object.entries(FOLD).filter(([k]) => k !== 'todas')), d.carpeta)}</select></label><label class="field"><span>Área</span><select name="area">${FE.areaOpts(d.area)}</select></label>
          <label class="field"><span>Caduca o se renueva el</span><input type="date" name="vence" value="${FE.toInput(d.vence)}"></label></div>
          <p class="note">Prototipo: se guarda la ficha del documento, no el archivo.</p>`,
        foot: `${id ? '<button class="btn ghost danger l" data-del>Eliminar</button>' : ''}<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Guardar</button>`,
        onMount: (box, close) => { const m = box.closest('.modal'); let meta = {};
          const f = $('#df', box); if (f) f.onchange = () => { const x = f.files[0]; if (!x) return; $('#dfn', box).textContent = x.name; const n = $('[name=nombre]', box); if (!n.value) n.value = x.name; const ext = (x.name.split('.').pop() || '').toLowerCase(); meta = { tipo: ['pdf', 'svg', 'zip'].includes(ext) ? ext : 'doc', tam: x.size > 1e6 ? nf(x.size / 1e6, 1) + ' MB' : nf(x.size / 1e3) + ' KB' }; };
          $('[data-ok]', m).onclick = () => { const v = FE.form(box); if (!v.nombre) return FE.toast('Pon un nombre'); close(); FE.mut(db => { const x = { ...v, vence: FE.fromInput(v.vence), ...meta }; if (id) Object.assign(db.docs.find(z => z.id === id), x); else db.docs.unshift({ id: FE.uid('d'), tipo: isLink ? 'lnk' : 'pdf', tam: isLink ? 'enlace' : '—', fecha: Date.now(), ruta: '', ...x }); }, 'Documento guardado'); };
          const del = $('[data-del]', m); if (del) del.onclick = () => { close(); FE.mut(db => { db.docs = db.docs.filter(z => z.id !== id); }, 'Documento eliminado'); }; } });
    }
  };

  // =====================================================================
  // AJUSTES Y SEGURIDAD
  // =====================================================================
  const INTEG = {
    holded: { n: 'Holded', c: '#FFFFFF', l: 'H', d: 'Contabilidad, facturación, tesorería e impuestos.', env: ['HOLDED_API_KEY'], steps: ['En Holded: Configuración › Desarrolladores › Nueva clave API.', 'En Netlify: Site configuration › Environment variables › añade HOLDED_API_KEY (nunca en el código ni en el navegador).', 'Crea series de facturación por área: FE, LAB, PRY, PRO y EDI, y etiquetas con el nombre de cada área para los gastos.', 'El panel pedirá los datos a una función del servidor (netlify/functions/holded.mjs), que es la única que habla con Holded.'] },
    netlify: { n: 'Netlify', c: '#32E6E2', l: 'N', d: 'Alojamiento, publicaciones, formularios y el acceso seguro al panel.', env: ['NETLIFY_API_TOKEN'], steps: ['Usa una sola cuenta de Netlify con un sitio por web y otro para el panel.', 'Crea un token personal en User settings › Applications › Personal access tokens y guárdalo en el panel como NETLIFY_API_TOKEN.', 'Copia el Site ID de cada web (Site configuration › General) en netlify/functions/_ecosistema.mjs.'] },
    github: { n: 'GitHub', c: '#E7E7E4', l: 'G', d: 'Código de las webs. Editar una página guarda un cambio en el repositorio.', env: ['GITHUB_TOKEN'], steps: ['Crea un repositorio privado para cada web.', 'Crea un token de acceso «fine-grained» limitado a esos repositorios, con permiso Contents: lectura y escritura.', 'Guárdalo en el panel como GITHUB_TOKEN y pon el nombre de cada repositorio en netlify/functions/_ecosistema.mjs.'] },
    ecosistema: { n: 'Ecosistema de webs', c: '#FF5A1F', l: 'E', d: 'Formularios, altas e incidencias de las cuatro webs entran aquí, firmados.', env: ['FE_SECRET_FACTORIA_ESTUDIO', 'FE_SECRET_FACTORIA_LAB', 'FE_SECRET_CONTRASTE', 'FE_SECRET_SOBREMESA'], steps: ['Genera un secreto distinto de 64 caracteres para cada web (la guía explica cómo).', 'Ponlo en el panel como FE_SECRET_<WEB> y en la propia web como FE_HUB_SECRET.', 'Copia en cada web el kit: netlify/functions/enlace.mjs y js/enlace.js.'] },
    mailchimp: { n: 'Mailchimp', c: '#FFE01B', l: 'M', d: 'Una sola audiencia para todo el ecosistema; cada web es una etiqueta.', env: ['MAILCHIMP_API_KEY', 'MAILCHIMP_LIST_ID'], steps: ['Sigue web/LEEME-mailchimp.md para crear la cuenta, la audiencia y la clave.', 'Pon las mismas dos variables en el panel. Las altas de cada web llegan con su etiqueta: factoria-estudio, factoria-lab, contraste o sobremesa.', 'Para enviar solo a los de una web, elige su etiqueta como segmento al crear la campaña.'] },
    google: { n: 'Google Workspace', c: '#4C8BF5', l: 'G', d: 'Calendario y documentos en Drive.', env: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'], steps: ['Crea un proyecto en Google Cloud con las API de Calendar y Drive.', 'Autoriza la cuenta de Factoría una vez; el servidor guarda el permiso cifrado.'] },
    analytics: { n: 'Cloudflare Web Analytics', c: '#F38020', l: 'C', d: 'Visitas de cada web, sin cookies ni banner.', env: ['CLOUDFLARE_API_TOKEN'], steps: ['Activa Web Analytics para cada dominio.', 'Crea un token de solo lectura y guárdalo como CLOUDFLARE_API_TOKEN.'] }
  };
  const ROLES = { superadmin: 'Superadmin', gestoria: 'Gestoría (solo lectura de contabilidad)', colaborador: 'Colaborador de área', lector: 'Solo lectura' };
  const PERMS = [['Contabilidad', 'todo', 'leer', '—', 'leer'], ['Clientes y ventas', 'todo', 'leer', 'su área', 'leer'], ['Proyectos y tareas', 'todo', '—', 'su área', 'leer'], ['Incidencias', 'todo', '—', 'su área', 'leer'], ['Webs', 'todo', '—', 'editar sus webs', '—'], ['Documentación', 'todo', 'fiscal', 'su área', 'leer'], ['Ajustes y usuarios', 'todo', '—', '—', '—']];
  const AJ = FE.mods.ajustes = {
    title: 'Ajustes y seguridad',
    render() {
      const u = FE.sub('ajustes', 'integraciones'), db = FE.db;
      return `<div class="vhead"><div><h1>Ajustes y seguridad</h1><p>Conexiones con otros servicios, acceso, usuarios y permisos, áreas y copia de los datos.</p></div></div>
        ${FE.tabs('ajustes', [['integraciones', 'Integraciones'], ['seguridad', 'Seguridad'], ['usuarios', 'Usuarios y roles'], ['areas', 'Áreas'], ['datos', 'Datos']], u.tab)}
        ${this['t_' + u.tab]()}`;
    },
    t_integraciones() {
      return `<p class="mut">Las claves de cada servicio se guardan como variables de entorno del servidor. El navegador nunca las ve.</p>
        <div class="integ">${Object.entries(INTEG).map(([k, x]) => `<div class="ig"><div class="h"><span class="lg" style="background:${x.c}">${x.l}</span><div class="grow"><b>${x.n}</b><br>${k === 'mailchimp' ? '<span class="st warn">Preparado, sin claves</span>' : '<span class="st off">Sin conectar</span>'}</div></div><p>${esc(x.d)}</p><p>${x.env.map(e => `<code>${e}</code>`).join(' ')}</p><button class="btn sm" data-act="integ" data-v="${k}">Cómo conectarlo</button></div>`).join('')}</div>`;
    },
    t_seguridad() {
      const db = FE.db, s = FE.sess.get() || {};
      return `<div class="cols"><section class="card c6"><div class="ch"><span>Acceso</span></div>
          <div class="list">
            <div class="li"><span class="grow"><b>Verificación en dos pasos (TOTP)</b><small>Código de una app de autenticación en cada inicio de sesión</small></span><span class="st ok">Activa</span></div>
            <div class="li"><span class="grow"><b>Llave de acceso (passkey)</b><small>Entrar con huella o Face ID, sin contraseña</small></span><button class="btn sm" data-act="passkey">Añadir</button></div>
            <div class="li"><span class="grow"><b>Códigos de recuperación</b><small>10 códigos de un solo uso por si pierdes el móvil</small></span><button class="btn sm ghost" data-act="codes">Generar</button></div>
            <div class="li"><span class="grow"><b>Cierre por inactividad</b><small>La sesión se cierra tras 15 minutos sin uso</small></span><span class="st ok">15 min</span></div>
          </div></section>
        <section class="card c6"><div class="ch"><span>Sesiones abiertas</span></div><div class="list"><div class="li"><span class="grow"><b>Este navegador</b><small>Inicio ${s.at ? fdt(s.at) : '—'} · con doble factor</small></span><span class="st ok">Actual</span></div></div><button class="btn sm ghost" style="margin-top:10px" data-act="killall">Cerrar todas las demás sesiones</button></section>
        <section class="card c12"><div class="ch"><span>Cómo se protegerá el panel al publicarlo</span></div>
          <div class="grid3">${[['Dirección propia', 'admin.factoriaestudio.com, separada de la web pública, sin enlaces desde ella y fuera de buscadores.'], ['Puerta antes del panel', 'Netlify Identity o Cloudflare Access piden tu identidad antes de cargar una sola línea del panel.'], ['Contraseña + doble factor', 'Comprobados en el servidor, con espera tras cada fallo y bloqueo tras 5 intentos.'], ['Claves solo en el servidor', 'Holded, Netlify, GitHub y Mailchimp se llaman desde funciones; el navegador nunca ve una clave.'], ['Cabeceras estrictas', 'La misma política de seguridad de contenido de la web: sin scripts externos ni marcos.'], ['Registro de auditoría', 'Cada inicio de sesión, factura emitida o publicación queda anotada con fecha y origen.']].map(([t, d]) => `<div style="border-top:1px solid var(--grafito);padding-top:12px"><b style="font-size:14px">${t}</b><p class="mut" style="font-size:13px;margin-top:4px">${d}</p></div>`).join('')}</div></section>
        <section class="card c12"><div class="ch"><span>Registro de auditoría</span></div><div class="list">${db.auditoria.slice(0, 15).map(a => `<div class="li"><span class="grow">${esc(a.txt)}</span><span class="when">${fdt(a.ts)}</span></div>`).join('') || '<p class="empty">Sin registros todavía.</p>'}</div></section></div>`;
    },
    t_usuarios() {
      const db = FE.db;
      return `<div class="bar"><span class="grow mut">${db.usuarios.length} personas con acceso</span><button class="btn sm sig" data-act="invite">${ic('plus')} Invitar</button></div>
        <div class="card" style="padding:0 8px"><div class="tbl-wrap"><table class="stack"><thead><tr><th>Persona</th><th>Rol</th><th>Áreas</th><th>Doble factor</th><th>Último acceso</th></tr></thead><tbody>${db.usuarios.map(x => `<tr><td><b>${esc(x.nombre)}</b></td><td>${esc(ROLES[x.rol])}</td><td>${x.areas.map(a => a === 'todas' ? 'Todas' : chip(a)).join(' ')}</td><td>${x.dosfa ? '<span class="st ok">Activo</span>' : '<span class="st warn">Pendiente</span>'}</td><td>${x.ultimo ? ago(x.ultimo) : 'Nunca'}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card"><div class="ch"><span>Qué puede hacer cada rol</span></div><div class="tbl-wrap"><table><thead><tr><th>Módulo</th><th>Superadmin</th><th>Gestoría</th><th>Colaborador</th><th>Lector</th></tr></thead><tbody>${PERMS.map(r => `<tr>${r.map((c, i) => i ? `<td class="${c === '—' ? 'mut' : ''}">${c}</td>` : `<td><b>${c}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    },
    t_areas() {
      const db = FE.db, cols = { matriz: '#FF5A1F', lab: '#4C6BFF', proyectos: '#C6F432', producciones: '#FF3D8B', editorial: '#E7E7E4' }, names = { matriz: 'Señal', lab: 'Eléctrico', proyectos: 'Ácido', producciones: 'Pulso', editorial: 'Niebla' };
      return `<div class="cards">${AREAS.map(a => `<div class="pc ar-${a}"><div class="top"><span class="mono mut">${esc(db.areas[a].code)}</span><span style="width:28px;height:28px;border-radius:4px;background:${cols[a]}"></span></div><h3>${AN[a]}</h3><div class="row"><span>Serie de facturas</span><b class="mono">${esc(db.areas[a].serie)}</b></div><div class="row"><span>Color de señal</span><b>${names[a]} · ${cols[a]}</b></div><div class="row"><span>Proyectos</span><b>${db.proyectos.filter(p => p.area === a).length}</b></div></div>`).join('')}</div>
        <p class="mut" style="font-size:13px">Colores del manual de identidad v1.0. La señal nunca supera el 5 % de la superficie.</p>`;
    },
    t_datos() {
      return `<div class="cols"><section class="card c6"><div class="ch"><span>Copia de los datos</span></div><p class="mut">Copia todo lo que hay en el panel (proyectos, tareas, incidencias, webs, contactos…) en formato JSON.</p><button class="btn" style="margin-top:12px" data-act="export">${ic('copy')} Copiar copia de datos</button></section>
        <section class="card c6"><div class="ch"><span>Datos de muestra</span></div><p class="mut">Este prototipo guarda los cambios solo en este navegador. Puedes volver a los datos de muestra cuando quieras.</p><button class="btn ghost danger" style="margin-top:12px" data-act="reset">Restablecer datos de muestra</button></section></div>`;
    },
    integ(k) { const x = INTEG[k]; FE.modal({ title: `Conectar ${x.n}`, body: `<p>${esc(x.d)}</p><ol style="list-style:decimal;padding-left:20px;display:grid;gap:8px">${x.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="note">Variables de entorno: ${x.env.map(e => `<code class="mono">${e}</code>`).join(', ')}. No pegues nunca una clave en este panel ni en un chat.</p>`, foot: '<button class="btn sig" data-close>Entendido</button>' }); },
    exportData() { FE.copy(JSON.stringify(FE.db, null, 2), 'Copia de datos copiada al portapapeles'); FE.audit('Exportación de datos'); FE.store.save(); },
    act: {
      tab: b => { FE.ui.ajustes.tab = b.dataset.v; FE.refresh(); }, integ: b => AJ.integ(b.dataset.v), export: () => AJ.exportData(),
      reset: () => FE.confirm('Se borrarán los cambios hechos en este navegador y volverán los datos de muestra.', 'Restablecer', () => { FE.store.reset(); FE.refresh(); FE.toast('Datos de muestra restablecidos'); }),
      passkey: () => FE.modal({ title: 'Llave de acceso', body: '<p>Las llaves de acceso se registran contra el servidor del panel publicado (WebAuthn). En el prototipo no hay servidor, así que no se puede registrar ninguna.</p>', foot: '<button class="btn sig" data-close>Entendido</button>' }),
      codes: () => FE.modal({ title: 'Códigos de recuperación', body: '<p>Los genera y guarda el servidor al activar el doble factor, y se muestran una sola vez. En el prototipo no se generan códigos reales.</p>', foot: '<button class="btn sig" data-close>Entendido</button>' }),
      killall: () => { FE.audit('Cerradas las demás sesiones'); FE.store.save(); FE.toast('No había otras sesiones abiertas'); },
      invite: () => FE.modal({ title: 'Invitar a una persona', body: `<div class="grid2"><label class="field"><span>Nombre</span><input name="nombre"></label><label class="field"><span>Rol</span><select name="rol">${FE.opts(ROLES, 'colaborador')}</select></label><label class="field"><span>Área</span><select name="area"><option value="todas">Todas</option>${FE.areaOpts('')}</select></label></div><p class="note">La invitación obliga a activar el doble factor en el primer acceso.</p>`, foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn sig" data-ok>Invitar</button>', onMount: (box, close) => $('[data-ok]', box.closest('.modal')).onclick = () => { const d = FE.form(box); if (!d.nombre) return FE.toast('Pon el nombre'); close(); FE.mut(db => { db.usuarios.push({ id: FE.uid('u'), nombre: d.nombre, rol: d.rol, areas: [d.area], dosfa: false, ultimo: null }); FE.audit(`Invitado ${d.nombre} como ${ROLES[d.rol]}`); }, 'Invitación preparada'); } })
    }
  };
})();
