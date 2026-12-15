/* Kit del ecosistema · panel de administración de cada web (/admin/).
   Lo configura admin/config.js (nombre, color y módulos). Habla solo con la función /.netlify/functions/admin
   de esta misma web, que comprueba la contraseña (ADMIN_PASSWORD) y guarda los datos en Netlify Blobs.
   Módulos: formularios · newsletter · contenido · acceso · registro (+ enlaces a herramientas propias). */
(() => {
  const C = window.ADMIN_CONFIG || {};
  const API = '/.netlify/functions/admin';
  const app = document.getElementById('app');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fdt = ts => ts ? new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3500); };
  document.title = `Administración · ${C.nombre || 'Web'}`;
  if (C.color) document.documentElement.style.setProperty('--acento', C.color);

  const call = async (action, data = {}) => {
    const r = await fetch(API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...data }) });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && action) { pintarLogin('La sesión ha caducado.'); throw new Error('Sesión caducada'); }
    if (!r.ok) { const e = new Error(d.error || 'Error ' + r.status); e.status = r.status; throw e; }
    return d;
  };

  // ---------- Acceso ----------
  function pintarLogin(err = '') {
    app.innerHTML = `<div class="login"><form id="login" class="card"><h1>${esc(C.nombre || 'Administración')}</h1><p class="nota">Panel de administración</p>
      <label class="field"><span>Contraseña</span><input type="password" name="p" autocomplete="current-password" required autofocus></label>
      <button class="btn sig" type="submit">Entrar</button><p class="err" role="alert">${esc(err)}</p></form></div>`;
    $('#login').addEventListener('submit', async e => {
      e.preventDefault(); $('.err').textContent = 'Comprobando…';
      try { const r = await fetch(API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: e.target.p.value }) }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'No se pudo entrar'); arrancar(); }
      catch (x) { $('.err').textContent = x.message; }
    });
  }

  // ---------- Estructura ----------
  const MODS = {
    formularios: 'Formularios', newsletter: 'Newsletter', contenido: (C.contenido && C.contenido.titulo) || 'Contenido', acceso: 'Acceso', registro: 'Registro'
  };
  const lista = (C.modulos || ['formularios', 'newsletter', 'acceso', 'registro']).filter(m => MODS[m]);
  let actual = lista[0];
  const cache = {};
  const carga = (k, fn) => { if (cache[k]) return cache[k]; const n = cache[k] = { cargando: true }; fn().then(d => { n.datos = d; }).catch(e => { n.error = e.message; }).finally(() => { n.cargando = false; pintar(); }); return n; };
  const recarga = k => { delete cache[k]; pintar(); };
  const estado = c => c.cargando ? '<p class="vacio">Cargando…</p>' : c.error ? `<p class="vacio">No se pudo cargar: ${esc(c.error)}</p>` : '';

  function arrancar() {
    if (C.newsletter && C.newsletter.plantilla === 'fenl' && !window.FENL) { const s = document.createElement('script'); s.src = '../js/nl-render.js'; s.onload = pintar; document.body.append(s); }
    pintar();
  }
  function pintar() {
    const foco = document.activeElement && document.activeElement.id, pos = foco && document.activeElement.selectionStart;
    app.innerHTML = `<header class="top"><b>${esc(C.nombre || 'Web')}</b><nav>${lista.map(m => `<button type="button" data-ir="${m}" ${m === actual ? 'aria-current="page"' : ''}>${esc(MODS[m])}</button>`).join('')}${(C.enlaces || []).map(l => `<a class="btn sm" href="${esc(l.href)}">${esc(l.t)}</a>`).join('')}</nav>
      <a class="btn sm" href="/">Ver la web</a><button class="btn sm" type="button" id="salir">Salir</button></header><main>${V[actual]()}</main>`;
    if (foco && $('#' + foco)) { const n = $('#' + foco); n.focus(); try { n.setSelectionRange(pos, pos); } catch {} }
  }
  app.addEventListener('click', e => {
    const ir = e.target.closest('[data-ir]'); if (ir) { actual = ir.dataset.ir; ED.i = null; pintar(); return; }
    if (e.target.id === 'salir') { fetch(API, { method: 'DELETE', credentials: 'same-origin' }).finally(() => pintarLogin()); return; }
    const a = e.target.closest('[data-a]'); if (a && A[a.dataset.a]) { e.preventDefault(); A[a.dataset.a](a); }
  });
  app.addEventListener('input', e => { if (e.target.id === 'nl-q') { Q = e.target.value; clearTimeout(qt); qt = setTimeout(pintar, 250); } if (e.target.closest('#nlf')) { clearTimeout(qt); qt = setTimeout(vistaPrevia, 200); } });
  let Q = '', qt;

  // ---------- Vistas ----------
  const EST = { nueva: ['Nueva', 'aviso'], vista: ['Vista', ''], resuelta: ['Resuelta', 'ok'] };
  const V = {
    formularios() {
      const c = carga('form', () => call('formularios.lista').then(d => d.formularios));
      const l = c.datos || [];
      return `<h1>Formularios</h1><div class="kpis"><div class="kpi"><span>Sin leer</span><b>${l.filter(x => x.estado === 'nueva').length}</b></div><div class="kpi"><span>Total</span><b>${l.length}</b></div></div>
        <section class="card"><div class="bar" style="justify-content:space-between"><h2>Entradas recibidas</h2><button class="btn sm" data-a="rf" data-k="form">Actualizar</button></div>${estado(c)}
        ${l.map(f => `<div class="li"><span class="grow"><b>${esc(f.formulario)}</b> <span class="st ${EST[f.estado || 'nueva'][1]}">${EST[f.estado || 'nueva'][0]}</span><small>${fdt(f.ts)}</small><small>${Object.entries(f.datos || {}).filter(([k, v]) => v && k !== 'acepto_privacidad').map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join('<br>')}</small></span>
          <span class="bar">${f.estado === 'nueva' ? `<button class="btn sm" data-a="fe" data-k="${esc(f.key)}" data-e="vista">Vista</button>` : ''}${f.estado !== 'resuelta' ? `<button class="btn sm" data-a="fe" data-k="${esc(f.key)}" data-e="resuelta">Resuelta</button>` : ''}${f.datos && (f.datos.email || f.datos.correo) ? `<a class="btn sm" href="mailto:${esc(f.datos.email || f.datos.correo)}">Responder</a>` : ''}<button class="btn sm" data-a="fdel" data-k="${esc(f.key)}">Borrar</button></span></div>`).join('') || (c.cargando ? '' : '<p class="vacio">Todavía no ha llegado ningún formulario.</p>')}</section>`;
    },
    newsletter() {
      const m = carga('nl', () => call('newsletter.miembros')), e = carga('nle', () => call('newsletter.enviados'));
      const mi = (m.datos && m.datos.miembros) || [], act = mi.filter(x => x.estado === 'subscribed'), env = (e.datos && e.datos.enviados) || [];
      const fenl = C.newsletter && C.newsletter.plantilla === 'fenl' && window.FENL;
      return `<h1>Newsletter</h1><div class="kpis"><div class="kpi"><span>Suscritos</span><b>${act.length}</b></div><div class="kpi"><span>Pendientes de confirmar</span><b>${mi.filter(x => x.estado === 'pending').length}</b></div><div class="kpi"><span>Números enviados</span><b>${env.length}</b></div></div>
        <div class="grid2"><section class="card"><h2>Nuevo envío</h2>${fenl ? nlForm() : `<label class="field"><span>Asunto</span><input id="nl-asunto" maxlength="150" value="${esc(borrador().asunto || '')}"></label><label class="field"><span>Texto (una línea en blanco entre párrafos)</span><textarea id="nl-texto" rows="10">${esc(borrador().texto || '')}</textarea></label>`}
          <div class="bar"><button class="btn" data-a="nlsend" data-p="1">Enviarme una prueba</button><button class="btn sig" data-a="nlsend">Enviar a ${act.length} suscriptores</button></div><p class="nota" style="margin-top:8px">La prueba llega al correo de respuesta. Mailchimp añade el enlace de baja.</p></section>
        ${fenl ? `<section class="card"><h2>Vista previa</h2><div class="pv" id="pv"></div></section>` : ''}
        <section class="card"><div class="bar" style="justify-content:space-between"><h2>Suscriptores</h2><button class="btn sm" data-a="rf" data-k="nl">Actualizar</button></div>
          <label class="field"><span>Añadir correos (recibirán un correo para confirmar)</span><textarea id="nl-altas" rows="2" placeholder="nombre@empresa.com"></textarea></label>
          <div class="bar" style="margin-bottom:12px"><button class="btn sm sig" data-a="nlalta">Añadir</button><button class="btn sm" data-a="nlcopy">Copiar direcciones</button></div>
          <label class="field"><span>Buscar</span><input id="nl-q" type="search" value="${esc(Q)}"></label>${estado(m)}
          <div style="max-height:420px;overflow:auto">${mi.filter(x => !Q || x.email.includes(Q.toLowerCase())).map(x => `<div class="li"><span class="grow"><b>${esc(x.email)}</b><small>${x.estado === 'subscribed' ? 'Suscrito' : x.estado === 'pending' ? 'Pendiente de confirmar' : esc(x.estado)}${x.ts ? ' · ' + fdt(x.ts) : ''}</small></span>${x.estado !== 'unsubscribed' ? `<button class="btn sm" data-a="nlbaja" data-e="${esc(x.email)}">Quitar</button>` : ''}</div>`).join('') || (m.cargando ? '' : '<p class="vacio">Sin suscriptores todavía.</p>')}</div></section></div>
        <section class="card"><h2>Enviados</h2>${estado(e)}${env.map(x => `<div class="li"><span class="grow"><b>${esc(x.asunto)}</b><small>${fdt(x.ts)} · ${x.enviados ?? '—'} envíos${x.aperturas != null ? ` · ${Math.round(x.aperturas * 100)} % aperturas · ${Math.round((x.clics || 0) * 100)} % clics` : ''}</small></span>${x.url ? `<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">Ver</a>` : ''}</div>`).join('') || (e.cargando ? '' : '<p class="vacio">Aún no se ha enviado ningún número.</p>')}</section>`;
    },
    contenido() {
      const K = C.contenido, c = carga('cont', async () => { const d = await call('contenido.leer', { coleccion: K.coleccion }); if (d.items) return d; let items = []; if (K.archivo) { try { const r = await fetch(K.archivo, { cache: 'no-cache' }); if (r.ok) items = await r.json(); } catch {} } return { items, version: d.version, inicial: true }; });
      if (!c.datos) return `<h1>${esc(K.titulo)}</h1><section class="card">${estado(c)}</section>`;
      if (ED.i != null) return editor(K, ED.i >= 0 ? c.datos.items[ED.i] : null);
      const it = c.datos.items.map((x, i) => [x, i]).sort((a, b) => String(b[0].date || '').localeCompare(String(a[0].date || '')) || (b[0].num || 0) - (a[0].num || 0));
      return `<h1>${esc(K.titulo)}</h1><section class="card"><div class="bar" style="justify-content:space-between;margin-bottom:8px"><button class="btn sig" data-a="cnew">${esc(K.nuevo || 'Nueva ' + K.uno)}</button><span class="nota">${c.datos.items.length} en total. Los cambios se ven en la web al momento.</span></div>
        ${it.map(([x, i]) => `<div class="li"><span class="grow"><b>${x.num ? '#' + esc(x.num) + ' · ' : ''}${esc(x.title || '(sin título)')}</b><small>${esc(x.date || '')}${x.oculta ? ' · <b>Oculta</b>' : ''}</small></span><span class="bar"><button class="btn sm" data-a="cedit" data-i="${i}">Editar</button><button class="btn sm" data-a="cdel" data-i="${i}">Borrar</button></span></div>`).join('') || '<p class="vacio">Todavía no hay nada.</p>'}</section>`;
    },
    acceso() {
      const c = carga('acc', () => call('acceso.estado')), e = c.datos && c.datos.estado, abierta = e === 'abierta';
      return `<h1>Acceso a la web</h1><section class="card">${estado(c)}${c.datos ? `<p style="margin-bottom:12px"><span class="st ${abierta ? 'ok' : 'aviso'}">${abierta ? 'Abierta al público' : 'Con contraseña («Acceso restringido»)'}</span></p>
        <p class="nota" style="margin-bottom:14px">${abierta ? 'Cualquiera puede ver la web.' : 'Quien entra ve «Acceso restringido» y necesita la contraseña (CLAVE_ACCESO en Netlify).'} El cambio tarda menos de un minuto.</p>
        <button class="btn ${abierta ? '' : 'sig'}" data-a="acc" data-v="${abierta ? 'cerrar' : 'abrir'}">${abierta ? 'Poner contraseña' : 'Quitar contraseña y abrir la web'}</button>` : ''}</section>`;
    },
    registro() {
      const c = carga('reg', () => call('registro').then(d => d.registro));
      return `<h1>Registro</h1><section class="card">${estado(c)}${(c.datos || []).map(x => `<div class="li"><span class="grow">${esc(x.txt)}<small>${fdt(x.ts)}</small></span></div>`).join('') || (c.cargando ? '' : '<p class="vacio">Sin actividad.</p>')}</section>`;
    }
  };

  // ---------- Newsletter ----------
  const BKEY = 'adm-nl-borrador:' + (C.nombre || '');
  const borrador = () => { try { return JSON.parse(localStorage.getItem(BKEY) || '{}'); } catch { return {}; } };
  const NLF = [['num', 'Número'], ['date', 'Mes'], ['title', 'Título del número'], ['open', 'Apertura', 1], ['dato.fig', 'El dato · cifra'], ['dato.cap', 'El dato · frase'], ['dato.text', 'El dato · explicación', 1], ['dato.src', 'El dato · fuente'], ['fondo.title', 'A fondo · título'], ['fondo.mins', 'A fondo · minutos'], ['fondo.lead', 'A fondo · entradilla', 1], ['fondo.text', 'A fondo · texto', 1], ['fondo.quote', 'A fondo · cita'], ['fondo.link', 'A fondo · enlace (https://…)'], ['radar.0.t', 'Radar · noticia 1'], ['radar.0.w', 'Radar · lo que importa 1'], ['radar.1.t', 'Radar · noticia 2'], ['radar.1.w', 'Radar · lo que importa 2'], ['radar.2.t', 'Radar · noticia 3'], ['radar.2.w', 'Radar · lo que importa 3'], ['cur.title', 'Curiosidad · título'], ['cur.text', 'Curiosidad · texto', 1], ['tool.title', 'Herramienta · título'], ['tool.sub', 'Herramienta · autor o tipo'], ['tool.text', 'Herramienta · texto', 1], ['close.q', 'Cierre · pregunta'], ['close.text', 'Cierre · texto', 1]];
  const nlForm = () => { const d = borrador(); setTimeout(vistaPrevia, 0); return `<div id="nlf">${NLF.map(([k, l, big]) => `<label class="field"><span>${esc(l)}</span>${big ? `<textarea id="nl-${k.replace(/\./g, '-')}" data-k="${k}" rows="3">${esc(d[k] || '')}</textarea>` : `<input id="nl-${k.replace(/\./g, '-')}" data-k="${k}" value="${esc(d[k] || '')}">`}</label>`).join('')}</div>`; };
  const nlDatos = () => {
    const flat = Object.fromEntries($$('#nlf [data-k]').map(i => [i.dataset.k, i.value.trim()]));
    const o = { radar: [{}, {}, {}] };
    for (const [k, v] of Object.entries(flat)) { const p = k.split('.'); let t = o; for (let i = 0; i < p.length - 1; i++) t = t[p[i]] = t[p[i]] || {}; t[p[p.length - 1]] = v; }
    o.num = Number(o.num) || ''; o.radar = [0, 1, 2].map(i => o.radar[i] || {});
    return { flat, d: o };
  };
  function vistaPrevia() { const pv = $('#pv'); if (!pv || !window.FENL) return; const { flat, d } = nlDatos(); try { localStorage.setItem(BKEY, JSON.stringify(flat)); } catch {} if (!document.getElementById('fenl-css')) { const s = document.createElement('style'); s.id = 'fenl-css'; s.textContent = window.FENL.css; document.head.append(s); } pv.innerHTML = window.FENL.html(d); }
  const htmlSimple = t => `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 8px;background:#f4f4f1"><div style="max-width:600px;margin:0 auto;background:#fff;padding:32px;font:16px/1.6 system-ui,-apple-system,'Segoe UI',sans-serif;color:#111"><p style="font-weight:700;font-size:18px;margin:0 0 24px;color:${esc(C.color || '#111')}">${esc(C.nombre || '')}</p>${t.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}<p style="font-size:12px;color:#777;margin-top:32px">Recibes este correo porque te suscribiste a ${esc(C.nombre || 'esta web')}. <a href="*|UNSUB|*">Darte de baja</a></p></div></body></html>`;

  // ---------- Editor de contenido ----------
  const ED = { i: null };
  function editor(K, x) {
    x = x || {};
    const val = (k, t) => { const v = x[k]; if (/^(pares|trios)/.test(t || '')) { const ks = t.split(':').slice(1); return (Array.isArray(v) ? v : []).map(r => ks.map(q => r[q] ?? '').join(' | ')).join('\n'); } return v == null ? '' : String(v); };
    return `<h1>${x.title ? 'Editar' : esc(K.nuevo || 'Nueva ' + K.uno)}</h1><section class="card"><div id="cform">${K.esquema.map(([k, l, t, nombres]) => {
      if (Array.isArray(t)) return `<label class="field"><span>${esc(l)}</span><select data-k="${k}" data-t="sel">${t.map(o => `<option value="${esc(o)}" ${String(x[k] ?? '') === String(o) ? 'selected' : ''}>${esc(nombres ? nombres[o] : o)}</option>`).join('')}</select></label>`;
      const big = t === 'area' || t === 'big' || /^(pares|trios)/.test(t || '');
      return `<label class="field"><span>${esc(l)}</span>${big ? `<textarea data-k="${k}" data-t="${esc(t)}" rows="${t === 'big' ? 14 : 3}">${esc(val(k, t))}</textarea>` : `<input data-k="${k}" data-t="${esc(t || '')}" type="${t === 'date' ? 'date' : t === 'num' ? 'number' : 'text'}" value="${esc(val(k, t))}">`}</label>`;
    }).join('')}<label class="bar" style="margin:6px 0 14px"><input type="checkbox" data-k="oculta" data-t="bool" ${x.oculta ? 'checked' : ''}> Ocultar en la web (borrador)</label></div>
      <div class="bar"><button class="btn sig" data-a="csave">Guardar y publicar</button><button class="btn" data-a="cback">Cancelar</button></div></section>`;
  }
  const leerForm = prev => {
    const o = { ...(prev || {}) };
    for (const el of $$('#cform [data-k]')) {
      const k = el.dataset.k, t = el.dataset.t || '', v = el.type === 'checkbox' ? el.checked : el.value.trim();
      if (t === 'bool') { if (v) o[k] = true; else delete o[k]; }
      else if (t === 'num') o[k] = v === '' ? null : Number(v);
      else if (t === 'sel' && /^\d+$/.test(v) && k === 'verdict') o[k] = Number(v);
      else if (t === 'sel' && v === '' && k === 'verdict') o[k] = null;
      else if (/^(pares|trios)/.test(t)) { const ks = t.split(':').slice(1); o[k] = v.split('\n').map(l => l.split('|').map(z => z.trim())).filter(p => p[0]).map(p => Object.fromEntries(ks.map((q, i) => [q, p[i] || '']))); }
      else o[k] = v;
    }
    return o;
  };
  const slug = t => String(t || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  async function guardar(items, msg) { const K = C.contenido, c = cache.cont; const r = await call('contenido.guardar', { coleccion: K.coleccion, items, version: c.datos.version }); c.datos = { items, version: r.version }; toast(msg); pintar(); }

  // ---------- Acciones ----------
  const A = {
    rf: b => recarga(b.dataset.k),
    fe: async b => { try { await call('formularios.estado', { key: b.dataset.k, estado: b.dataset.e }); recarga('form'); } catch (e) { toast(e.message); } },
    fdel: async b => { if (!confirm('¿Borrar esta entrada?')) return; try { await call('formularios.borrar', { key: b.dataset.k }); recarga('form'); } catch (e) { toast(e.message); } },
    nlalta: async () => { const emails = $('#nl-altas').value.split(/[\s,;]+/).filter(Boolean); if (!emails.length) return toast('Escribe al menos un correo'); try { const r = await call('newsletter.alta', { emails }); toast(`${r.altas} añadidos. Recibirán un correo para confirmar.`); recarga('nl'); } catch (e) { toast(e.message); } },
    nlbaja: async b => { if (!confirm(`¿Quitar ${b.dataset.e} de la newsletter?`)) return; try { await call('newsletter.baja', { email: b.dataset.e }); recarga('nl'); } catch (e) { toast(e.message); } },
    nlcopy: async () => { const m = cache.nl && cache.nl.datos ? cache.nl.datos.miembros : []; try { await navigator.clipboard.writeText(m.filter(x => x.estado === 'subscribed').map(x => x.email).join(', ')); toast('Direcciones copiadas'); } catch { toast('No se pudo copiar'); } },
    nlsend: async b => {
      const prueba = !!b.dataset.p; let asunto, html;
      if ($('#nlf')) { const { flat, d } = nlDatos(); try { localStorage.setItem(BKEY, JSON.stringify(flat)); } catch {} if (!d.title) return toast('Falta el título del número'); asunto = `N.º ${String(d.num).padStart(2, '0')} · ${d.title}`; html = window.FENL.email(d, { mailchimp: true }); }
      else { asunto = $('#nl-asunto').value.trim(); const t = $('#nl-texto').value.trim(); try { localStorage.setItem(BKEY, JSON.stringify({ asunto, texto: t })); } catch {} if (!asunto || !t) return toast('Falta asunto o texto'); html = htmlSimple(t); }
      if (!prueba && !confirm(`¿Enviar «${asunto}» a todos los suscriptores? No se puede deshacer.`)) return;
      b.disabled = true;
      try { await call('newsletter.enviar', { asunto, html, prueba, remitente: C.nombre }); toast(prueba ? 'Prueba enviada' : 'Newsletter enviada'); if (!prueba) recarga('nle'); } catch (e) { toast(e.message); } finally { b.disabled = false; }
    },
    cnew: () => { ED.i = -1; pintar(); },
    cedit: b => { ED.i = +b.dataset.i; pintar(); },
    cback: () => { ED.i = null; pintar(); },
    csave: async () => {
      const K = C.contenido, items = cache.cont.datos.items.slice(), i = ED.i, prev = i >= 0 ? items[i] : null, o = leerForm(prev), now = Date.now();
      if (!o.title) return toast('Falta el título');
      if (K.coleccion === 'publicaciones') { o.updated = now; o.publishedAt = o.publishedAt || now; o.id = o.id || `${slug(o.title)}-${now.toString(36).slice(-4)}`; o.sources = o.sources || []; o.rows = o.rows || []; }
      else { o.updated = new Date(now).toISOString(); o.created = o.created || o.updated; o.id = o.id || 'ep-' + now.toString(36); o.kind = 'link'; o.facts = o.facts || []; }
      if (i >= 0) items[i] = o; else items.push(o);
      try { await guardar(items, 'Guardado. Ya se ve en la web.'); ED.i = null; pintar(); } catch (e) { toast('No se pudo guardar: ' + e.message); }
    },
    cdel: async b => { const items = cache.cont.datos.items, x = items[+b.dataset.i]; if (!confirm(`¿Borrar «${x.title}»? Desaparece de la web al momento.`)) return; try { await guardar(items.filter((_, j) => j !== +b.dataset.i), 'Borrado'); } catch (e) { toast(e.message); } },
    acc: async b => { const abrir = b.dataset.v === 'abrir'; if (!confirm(abrir ? '¿Abrir la web a todo el mundo?' : '¿Volver a pedir contraseña para ver la web?')) return; try { await call('acceso.cambiar', { abierta: abrir }); toast(abrir ? 'Web abierta' : 'Contraseña puesta'); recarga('acc'); } catch (e) { toast(e.message); } }
  };

  // ---------- Arranque ----------
  fetch(API, { credentials: 'same-origin' }).then(r => r.json()).then(d => { if (!d.configurado) app.innerHTML = '<div class="login"><div class="card"><h1>Panel sin configurar</h1><p class="nota">Falta ADMIN_PASSWORD en las variables de esta web en Netlify.</p></div></div>'; else d.sesion ? arrancar() : pintarLogin(); }).catch(() => pintarLogin('Sin conexión con el servidor.'));
})();
