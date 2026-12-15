// Factoría Lab · Administración (prototipo)
// IMPORTANTE: la contraseña se comprueba en el navegador y los datos se guardan en este
// navegador (localStorage + IndexedDB). Sirve como base de trabajo y para estandarizar el
// proceso; antes de guardar datos reales de clientes hay que moverlo a un servidor con
// autenticación de verdad (ver README).
{
  // ---------------- Acceso ----------------
  const HASH = '043066daf2109523a7490d4bfad4766da5719950a2b5f96d192fc0537e84f32a'; // SHA-256 de la contraseña provisional
  const gate = document.getElementById('gate');
  const app = document.getElementById('app');
  // SHA-256 en JavaScript puro: funciona aunque el navegador no ofrezca crypto.subtle
  const sha = t => {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const b = [...new TextEncoder().encode(t)], l = b.length * 8;
    b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) {
      const w = [];
      for (let i = 0; i < 64; i++) {
        if (i < 16) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
        else { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H = H.map((x, i) => (x + [a, bb, c, d, e, f, g, h][i]) | 0);
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  };
  const entrar = () => { gate.hidden = true; app.hidden = false; iniciar(); };
  document.getElementById('login').addEventListener('submit', e => {
    e.preventDefault();
    const m = document.getElementById('pwmsg');
    // Bloqueo tras 5 intentos fallidos (1 minuto, luego 5): frena intentos repetidos en este navegador
    let bl = { n: 0, hasta: 0 }; try { bl = JSON.parse(localStorage.getItem('fl-admin-bloqueo')) || bl; } catch (err) {}
    if (Date.now() < bl.hasta) { m.className = 'small err'; m.textContent = `Demasiados intentos. Espera ${Math.ceil((bl.hasta - Date.now()) / 1000)} segundos.`; return; }
    const v = document.getElementById('pw').value;
    const h = sha(v.trim());
    const ok = h === HASH;
    if (ok) { try { localStorage.removeItem('fl-admin-bloqueo'); sessionStorage.setItem('fl-admin', '1'); } catch (err) {} entrar(); }
    else {
      bl.n++; if (bl.n % 5 === 0) bl.hasta = Date.now() + (bl.n >= 10 ? 300000 : 60000);
      try { localStorage.setItem('fl-admin-bloqueo', JSON.stringify(bl)); } catch (err) {}
      m.className = 'small err'; m.textContent = 'Contraseña incorrecta.';
    }
  });

  // ---------------- Utilidades ----------------
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => (Number(n) || 0).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fecha = s => s ? new Date(s + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const uid = () => Math.random().toString(36).slice(2, 10);
  // Limpia HTML de documentos (editor, copias importadas, plantillas): quita scripts, marcos,
  // formularios, atributos on* y enlaces javascript:. Se analiza con DOMParser, que no ejecuta nada.
  const PROHIBIDAS = 'script,iframe,frame,frameset,object,embed,applet,link,meta,base,form,input,button,textarea,select,svg,math,template,noscript,style';
  const limpiarHTML = html => {
    if (!html) return '';
    const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    doc.body.querySelectorAll(PROHIBIDAS).forEach(n => n.remove());
    doc.body.querySelectorAll('*').forEach(el => [...el.attributes].forEach(a => {
      const n = a.name.toLowerCase(), v = a.value.replace(/[\s\u0000-\u001f]/g, '').toLowerCase();
      if (n.startsWith('on') || n === 'srcdoc' || n === 'formaction' || (/^(href|src|xlink:href|action|background|poster)$/.test(n) && /^(javascript|vbscript|data:text)/.test(v))) el.removeAttribute(a.name);
      if (n === 'style' && /expression|url\s*\(|javascript/i.test(a.value)) el.removeAttribute(a.name);
    }));
    return doc.body.innerHTML;
  };
  const $ = (s, r = document) => r.querySelector(s);

  // ---------------- Catálogo (precios del plan v0.2/v0.3, sin IVA) ----------------
  const CATALOGO = [
    ['D', 'Diagnóstico y acompañamiento', [['Diagnóstico 360°', 199, 5], ['Diagnóstico 360° · lanzamiento', 149, 5], ['Diagnóstico ampliado', 299, 7], ['Diagnóstico social', 75, 5], ['Acompañamiento básico (5 h/mes)', 250, 5, 'mes'], ['Acompañamiento estándar (8 h/mes)', 400, 8, 'mes'], ['Acompañamiento avanzado (12 h/mes)', 600, 12, 'mes', ['Diagnóstico 360° · piloto', 99, 5]]]],
    ['C', 'Comunicación estratégica', [['Campaña básica', 490, 10], ['Campaña plus', 890, 18], ['Campaña integral', 1490, 30], ['Plan de comunicación interna', 390, 8], ['Plan de comunicación externa', 490, 10], ['Plan interna y externa', 790, 16], ['Nota de prensa', 120, 2.5], ['Kit de prensa y estrategia de medios', 390, 8], ['Relaciones con medios mensual', 450, 9, 'mes'], ['Gabinete de crisis: protocolo', 590, 12], ['Gabinete de crisis: preparación mensual', 150, 3, 'mes'], ['Departamento externo esencial', 450, 9, 'mes'], ['Departamento externo avanzado', 750, 15, 'mes'], ['Departamento externo integral', 1200, 24, 'mes'], ['Storytelling: relato de marca', 590, 12], ['Storytelling: lanzamiento de producto o proyecto', 390, 8], ['Storytelling: presentación con guion', 490, 10], ['Storytelling: historias de clientes (3)', 450, 9], ['Storytelling: taller para equipos', 350, 7, ['Nota de prensa', 120, 2.5], ['Gabinete de crisis: activación urgente (+75 €/h)', 250, 3], ['Organización de eventos (15 %, mínimo)', 300, 6]]]],
    ['G', 'Gestión y organización', [['Mapa de procesos (1 área)', 590, 12], ['Mapa de procesos (2-3 áreas)', 990, 20], ['Orden documental inicial', 390, 8], ['Orden documental mensual', 250, 5, 'mes'], ['Gestión de proyectos: puesta en marcha', 390, 8], ['Coordinación de 1 proyecto', 350, 7, 'mes', ['Coordinación de 2-3 proyectos', 600, 12, 'mes']]]],
    ['B', 'Branding y marketing digital', [['Identidad visual mínima', 390, 8], ['Identidad visual estándar', 790, 16], ['Identidad visual completa', 1490, 30], ['Landing page', 490, 10], ['Web corporativa (5 páginas)', 1200, 24], ['Mantenimiento web', 40, 1, 'mes'], ['Redes: puesta en marcha', 250, 5], ['Redes: gestión básica', 300, 6, 'mes'], ['Redes: gestión estándar', 500, 10, 'mes'], ['Redes: gestión plus', 750, 15, 'mes', ['Web ampliada (desde)', 1900, 38]]]],
    ['P', 'Marketing y comunicación política', [['Plan de campaña electoral', 1290, 25], ['Acompañamiento de campaña', 1200, 24, 'mes'], ['Argumentario y relato', 590, 12], ['Entrenamiento de portavoz', 490, 9], ['Preparación de debate o entrevista', 390, 7], ['Informe de escucha y mapa de actores', 490, 10], ['Monitorización mensual', 350, 7, 'mes', ['Grupos de discusión (desde)', 1400, 28]]]],
    ['A', 'Audiovisual e IA', [['Spot digital 15-30 s', 690, 14], ['Pack 4 vídeos cortos', 320, 6], ['Pack 8 vídeos cortos', 590, 12], ['Auditoría de automatización', 380, 4], ['Automatización: un flujo', 780, 8], ['Automatización: tres flujos', 1980, 20], ['Asistente de IA a medida', 1580, 16], ['Automatización: mantenimiento mensual (desde)', 120, 1, 'mes', ['Spot con rodaje (desde)', 1500, 14]]]],
  ];
  const SERV = CATALOGO.flatMap(([code, cat, items]) => items.map(([n, p, h, per]) => ({ id: code + ':' + n, code, cat, n, p, h, per })));

  const ESTADOS = ['Contacto', 'Cualificado', 'Propuesta enviada', 'Activo', 'Cerrado', 'Perdido', 'Derivado'];
  const SEGMENTOS = ['Autónomo o profesional', 'Microempresa', 'Pequeña empresa', 'Negocio digital', 'Entidad social', 'Institución pública', 'Candidatura o cargo político'];
  const ORIGENES = ['LinkedIn', 'Red de contactos', 'Web: formulario', 'Web: pre-diagnóstico', 'Recomendación', 'Comunidad online', 'Otro'];
  const CRITERIOS = ['Actividad real', 'Problema reconocido', 'Poder de decisión', 'Presupuesto', 'Disposición a compartir información', 'Encaje con un servicio que sabemos entregar'];
  const DOCCAT = ['Contrato y pagos', 'Propuesta', 'Formularios recibidos', 'Trabajo interno', 'Entregables finales', 'Revisiones', 'Facturas', 'Otros'];
  const FASES = [
    ['Captación', ['Ficha creada en el seguimiento comercial', 'Contacto personalizado realizado']],
    ['Cualificación', ['Test de pre-diagnóstico recibido', 'Llamada de 15 minutos hecha', 'Encaje puntuado (≥10 alto · <7 derivar)']],
    ['Propuesta', ['Propuesta de una página enviada en 48 h', 'Problema, alcance, entregables, exclusiones, precio y plazo', 'Validez de 15 días comunicada']],
    ['Alta', ['Aceptación por escrito', 'Pago según condiciones', 'Formulario de alta', 'Condiciones y tratamiento de datos aceptados']],
    ['Briefing', ['Formulario del servicio enviado', 'Revisión de integridad en 24 h', 'Información mínima completa (si no, pausa a los 7 días)']],
    ['Producción', ['Horas registradas por tarea', 'Aprobación del cliente antes de publicar']],
    ['Entrega', ['Documentos entregados', 'Devolución en videollamada', 'Hasta 2 rondas de revisión', 'Control de calidad (segunda revisión si supera 800 €)']],
    ['Cierre', ['Feedback recogido', 'Ficha de revisión del proyecto', 'Propuesta de siguiente fase', 'Testimonio pedido con permiso']],
  ];
  const condicionPago = total => total <= 0 ? '—' : total < 500 ? '100 % antes de empezar' : total <= 1500 ? '50 % al aceptar y 50 % a la entrega' : '40 % al aceptar, 30 % en hito intermedio y 30 % a la entrega';

  // ---------------- Almacenamiento ----------------
  const KEY = 'fl-crm';
  const cargar = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  let db = cargar();
  const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { alerta('No se ha podido guardar: el almacenamiento del navegador está lleno o bloqueado.'); } };

  // Documentos en IndexedDB (archivos grandes)
  let idb = null;
  const abrirIDB = () => new Promise(res => {
    try {
      if (!window.indexedDB) return res(null);
      const r = indexedDB.open('fl-docs', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('docs');
      r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
      setTimeout(() => res(null), 3000);
    } catch (e) { res(null); }
  });
  const idbPut = (k, v) => new Promise((res, rej) => { const t = idb.transaction('docs', 'readwrite'); t.objectStore('docs').put(v, k); t.oncomplete = res; t.onerror = rej; });
  const idbGet = k => new Promise(res => { const r = idb.transaction('docs').objectStore('docs').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(null); });
  const idbDel = k => new Promise(res => { const t = idb.transaction('docs', 'readwrite'); t.objectStore('docs').delete(k); t.oncomplete = res; t.onerror = res; });

  const nuevoCliente = (o = {}) => ({
    id: uid(), num: ++db.seq, alta: hoy(), nombre: '', nif: '', contacto: '', email: '', tel: '', dir: '', sector: '',
    segmento: SEGMENTOS[0], origen: ORIGENES[0], estado: 'Contacto', social: false, consentimiento: false, etiquetas: '',
    cualif: CRITERIOS.map(() => 0), fases: FASES.map(([, t]) => t.map(() => false)), servicios: [], docs: [], horas: [], facturas: [], notas: [], recordatorios: [], ...o,
  });
  const codigo = c => {
    const s = c.servicios[0] ? SERV.find(x => x.id === c.servicios[0].sid) : null;
    return `${c.alta.slice(0, 4)}-${String(c.num).padStart(3, '0')}-${s ? s.code : 'X'}${c.servicios.length || ''}`;
  };
  const faseActual = c => { const i = c.fases.findIndex(f => f.some(x => !x)); return i < 0 ? 'Completado' : FASES[i][0]; };
  const progreso = c => { const all = c.fases.flat(); return Math.round(all.filter(Boolean).length / all.length * 100); };
  const puntos = c => c.cualif.reduce((a, b) => a + b, 0);
  const encaje = p => p >= 10 ? ['Alto', 'ok'] : p >= 7 ? ['Medio', 'mid'] : ['Bajo · derivar', 'bad'];
  const totalServ = c => c.servicios.reduce((a, s) => a + (Number(s.precio) || 0), 0);
  const totFactura = f => { const base = f.lineas.reduce((a, l) => a + (Number(l.cant) || 0) * (Number(l.precio) || 0), 0); const iva = base * (Number(f.iva) || 0) / 100; return { base, iva, total: base + iva }; };

  const semilla = () => {
    db = { seq: 0, factSeq: 0, ejemplo: true, clientes: [] };
    const a = nuevoCliente({ nombre: 'Estudio Brezo (ejemplo)', contacto: 'Laura M.', email: 'laura@ejemplo.es', tel: '600 000 001', sector: 'Fisioterapia', segmento: 'Microempresa', origen: 'Web: pre-diagnóstico', estado: 'Activo', ejemplo: true,
      cualif: [2, 2, 2, 2, 1, 2], servicios: [{ id: uid(), sid: 'D:Diagnóstico 360°', precio: 199, horasPrev: 5, estado: 'En curso' }] });
    a.fases = a.fases.map((f, i) => f.map(() => i < 5));
    a.horas = [{ id: uid(), f: hoy(), tarea: 'Análisis del cuestionario', h: 2 }, { id: uid(), f: hoy(), tarea: 'Redacción del informe', h: 1.5 }];
    a.notas = [{ id: uid(), f: hoy(), t: 'Prioridad probable: retención de pacientes. Devolución el viernes.' }];
    const b = nuevoCliente({ nombre: 'Asociación Huerto Común (ejemplo)', contacto: 'Pablo R.', email: 'pablo@ejemplo.org', segmento: 'Entidad social', origen: 'Recomendación', estado: 'Propuesta enviada', social: true, ejemplo: true,
      cualif: [2, 2, 1, 1, 2, 2], servicios: [{ id: uid(), sid: 'C:Campaña básica', precio: 367.5, horasPrev: 10, estado: 'Propuesto' }] });
    b.fases = b.fases.map((f, i) => f.map((_, j) => i < 2 || (i === 2 && j < 2)));
    const c = nuevoCliente({ nombre: 'Talleres Ordóñez (ejemplo)', contacto: 'Andrés O.', segmento: 'Pequeña empresa', origen: 'LinkedIn', estado: 'Contacto', ejemplo: true });
    c.fases[0] = [true, true];
    db.clientes = [a, b, c];
    db.clientes.forEach(x => { x.recordatorios = recEjemplo(x); });
    a.facturas = [{ id: uid(), num: `F-${a.alta.slice(0, 4)}-${String(++db.factSeq).padStart(4, '0')}`, fecha: hoy(), vence: hoy(), estado: 'Cobrada', iva: 21, lineas: [{ c: 'Diagnóstico 360°', cant: 1, precio: 199 }] }];
    guardar();
  };

  // ---------------- Estado de la interfaz ----------------
  const ui = { vista: 'clientes', alta: false, sel: null, tab: 'ficha', q: '', fEstado: '', fSeg: '', fCat: '', rango: 30, fuente: 'ejemplo', bTipo: '', bArea: '', bQ: '', bCli: '', trabajo: null, calMes: '', calDia: '', calVer: 'pendientes' };

  const alerta = t => { const m = $('#adm-toast'); if (!m) return; m.textContent = t; m.hidden = false; clearTimeout(alerta.t); alerta.t = setTimeout(() => { m.hidden = true; }, 2600); };

  function iniciar() {
    try { iniciarUI(); }
    catch (e) { app.innerHTML = `<p class="adm-warn">No se ha podido cargar el panel: ${esc(e && e.message)}</p>`; console.error(e); }
  }
  function iniciarUI() {
    if (!db) semilla();
    abrirIDB().then(d => { idb = d; });
    app.innerHTML = `
      <div class="adm-top">
        <div><p class="tag"><span class="sq"></span>Administración</p><h1 class="adm-h">Panel de Factoría Lab</h1></div>
        <div class="adm-tabs" role="tablist">
          <button role="tab" data-v="clientes">Clientes</button>
          <button role="tab" data-v="calendario">Calendario<span class="tab-badge" id="cal-badge" hidden></span></button>
          <button role="tab" data-v="incidencias">Incidencias<span class="tab-badge" id="inc-badge" hidden></span></button>
          <button role="tab" data-v="quality">Quality</button>
          <button role="tab" data-v="biblioteca">Biblioteca</button>
          <button role="tab" data-v="analiticas">Analíticas</button>
          <button class="btn ghost sm" id="salir">Salir</button>
        </div>
      </div>
      <p class="adm-warn">Prototipo: los datos se guardan solo en este navegador y la contraseña no es una protección real. No introduzcas datos reales de clientes hasta conectarlo a un servidor seguro.</p>
      <div id="adm-view"></div>
      <div class="toast" id="adm-toast" role="status" hidden></div>
      <div class="modal" id="modal" hidden><div class="modal-box" role="dialog" aria-modal="true" aria-label="Detalle"><button class="x" data-close aria-label="Cerrar">×</button><div id="modal-body"></div></div></div>`;
    app.addEventListener('click', onClick);
    app.addEventListener('change', onChange);
    app.addEventListener('input', onInput);
    // Pegar en el editor: solo HTML limpio
    app.addEventListener('paste', e => {
      if (!e.target.closest('#editor')) return;
      const html = e.clipboardData && e.clipboardData.getData('text/html');
      if (!html) return;
      e.preventDefault();
      document.execCommand('insertHTML', false, limpiarHTML(html));
    });
    app.addEventListener('submit', onSubmit);
    $('#salir').addEventListener('click', () => { try { sessionStorage.removeItem('fl-admin'); } catch (e) {} location.reload(); });
    pintar();
  }

  function pintar() {
    app.querySelectorAll('.adm-tabs [data-v]').forEach(b => b.setAttribute('aria-selected', b.dataset.v === ui.vista));
    const v = $('#adm-view');
    db.clientes.forEach(c => { if (!c.recordatorios) c.recordatorios = c.ejemplo ? recEjemplo(c) : []; });
    db.recordatorios = db.recordatorios || [];
    const urg = todosRec().filter(r => !r.hecho && !r.auto && r.f <= hoy()).length, bd = $('#cal-badge');
    if (bd) { bd.hidden = !urg; bd.textContent = urg; bd.title = urg + ' recordatorios para hoy o vencidos'; }
    semillaQuality();
    const incUrg = (db.tickets || []).filter(t => T_ABIERTOS.includes(t.estado) && (t.prio === 'P1' || tVencido(t))).length, ib = $('#inc-badge');
    if (ib) { ib.hidden = !incUrg; ib.textContent = incUrg; ib.title = incUrg + ' incidencias críticas o fuera de plazo'; }
    if (ui.vista === 'analiticas') v.innerHTML = vistaAnaliticas();
    else if (ui.vista === 'incidencias') v.innerHTML = vistaIncidencias();
    else if (ui.vista === 'quality') v.innerHTML = vistaQuality();
    else if (ui.vista === 'calendario') v.innerHTML = vistaCalendario();
    else if (ui.vista === 'biblioteca') { v.innerHTML = ui.trabajo ? vistaTrabajo() : vistaBiblioteca(); }
    else if (ui.alta) v.innerHTML = vistaAlta();
    else if (ui.sel) v.innerHTML = vistaFicha(db.clientes.find(c => c.id === ui.sel));
    else v.innerHTML = vistaLista();
    v.querySelectorAll('table.stack').forEach(t => {
      const h = [...t.querySelectorAll('thead th')].map(th => th.textContent);
      t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((td, i) => { td.dataset.l = h[i] || ''; }));
    });
  }

  // ---------------- Lista de clientes ----------------
  function vistaLista() {
    const year = String(new Date().getFullYear());
    const facts = db.clientes.flatMap(c => c.facturas).filter(f => f.fecha.startsWith(year));
    const emitido = facts.filter(f => f.estado !== 'Borrador').reduce((a, f) => a + totFactura(f).total, 0);
    const cobrado = facts.filter(f => f.estado === 'Cobrada').reduce((a, f) => a + totFactura(f).total, 0);
    const kpis = [['Clientes activos', db.clientes.filter(c => c.estado === 'Activo').length], ['En negociación', db.clientes.filter(c => ['Contacto', 'Cualificado', 'Propuesta enviada'].includes(c.estado)).length], [`Facturado ${year}`, eur(emitido)], ['Pendiente de cobro', eur(emitido - cobrado)]];
    const q = ui.q.toLowerCase();
    const lista = db.clientes.filter(c =>
      (!q || [c.nombre, c.contacto, c.email, c.etiquetas, codigo(c)].join(' ').toLowerCase().includes(q)) &&
      (!ui.fEstado || c.estado === ui.fEstado) && (!ui.fSeg || c.segmento === ui.fSeg) &&
      (!ui.fCat || c.servicios.some(s => s.sid.startsWith(ui.fCat + ':'))));
    const opt = (arr, v) => arr.map(a => `<option ${a === v ? 'selected' : ''}>${esc(a)}</option>`).join('');
    return `
      ${db.ejemplo && db.clientes.some(c => c.ejemplo) ? '<div class="adm-note">Hay clientes de ejemplo para que veas cómo funciona. <button class="linkbtn" data-a="borrar-ejemplos">Borrar ejemplos</button></div>' : ''}
      <div class="kpis">${kpis.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      <div class="adm-bar">
        <input type="search" id="f-q" placeholder="Buscar por nombre, código, correo o etiqueta" value="${esc(ui.q)}" aria-label="Buscar">
        <select id="f-estado" aria-label="Estado"><option value="">Todos los estados</option>${opt(ESTADOS, ui.fEstado)}</select>
        <select id="f-seg" aria-label="Segmento"><option value="">Todos los segmentos</option>${opt(SEGMENTOS, ui.fSeg)}</select>
        <select id="f-cat" aria-label="Área de servicio"><option value="">Todas las áreas</option>${CATALOGO.map(([c, n]) => `<option value="${c}" ${ui.fCat === c ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <button class="btn" data-a="nuevo">Nuevo cliente</button>
      </div>
      <div class="pipe">${ESTADOS.map(e => { const n = db.clientes.filter(c => c.estado === e).length; return `<button class="${ui.fEstado === e ? 'on' : ''}" data-a="filtro-estado" data-e="${esc(e)}"><b>${n}</b>${esc(e)}</button>`; }).join('')}</div>
      ${lista.length ? `<div class="scroll"><table class="tbl stack">
        <thead><tr><th>Código</th><th>Cliente</th><th>Segmento</th><th>Servicio</th><th>Estado</th><th>Fase</th><th>Encaje</th></tr></thead>
        <tbody>${lista.map(c => { const [en, cls] = encaje(puntos(c)); const s = c.servicios[0] && SERV.find(x => x.id === c.servicios[0].sid);
          return `<tr data-a="abrir" data-id="${c.id}" tabindex="0"><td class="mono">${esc(codigo(c))}</td><td><b>${esc(c.nombre || 'Sin nombre')}</b><small>${esc(c.contacto)}</small></td><td>${esc(c.segmento)}</td><td>${s ? esc(s.n) + (c.servicios.length > 1 ? ` +${c.servicios.length - 1}` : '') : '—'}</td><td><span class="pill">${esc(c.estado)}</span></td><td>${esc(faseActual(c))}<div class="bar"><i style="width:${progreso(c)}%"></i></div></td><td><span class="dot ${cls}"></span>${puntos(c)}/12</td></tr>`; }).join('')}</tbody></table></div>`
        : '<div class="empty"><p>No hay clientes con estos filtros.</p><button class="btn" data-a="nuevo">Crear el primero</button></div>'}
      <div class="adm-foot"><button class="linkbtn" data-a="exportar">Exportar copia de seguridad (JSON)</button><label class="linkbtn">Importar copia<input type="file" id="importar" accept="application/json" hidden></label></div>`;
  }

  // ---------------- Alta de cliente ----------------
  function vistaAlta() {
    const o = arr => arr.map(a => `<option>${esc(a)}</option>`).join('');
    const f = (k, l, t = 'text', req = '') => `<div class="fld"><label for="a-${k}">${l}</label><input id="a-${k}" name="${k}" type="${t}" ${req}></div>`;
    return `<button class="linkbtn back" data-a="volver">← Todos los clientes</button>
      <h2>Nuevo cliente</h2>
      <form id="alta" class="alta" novalidate>
        <div class="grid2">
          ${f('nombre', 'Nombre o razón social *', 'text', 'required')}${f('nif', 'NIF / CIF')}
          ${f('contacto', 'Persona de contacto')}${f('sector', 'Sector o actividad')}
          ${f('email', 'Correo electrónico', 'email')}${f('tel', 'Teléfono', 'tel')}
          ${f('dir', 'Dirección fiscal')}
          <div class="fld"><label for="a-segmento">Segmento</label><select id="a-segmento" name="segmento">${o(SEGMENTOS)}</select></div>
          <div class="fld"><label for="a-origen">Origen</label><select id="a-origen" name="origen">${o(ORIGENES)}</select></div>
          <div class="fld"><label for="a-sid">Servicio de interés (opcional)</label><select id="a-sid" name="sid"><option value="">Sin decidir</option>${CATALOGO.map(([code, cat, items]) => `<optgroup label="${esc(cat)}">${items.map(([n]) => `<option value="${esc(code + ':' + n)}">${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select></div>
          <div class="fld chk"><label><input type="checkbox" name="social"> Línea social (tarifa −25 %)</label><label><input type="checkbox" name="consentimiento"> Acepta comunicaciones comerciales</label></div>
          <div class="fld span2"><label for="a-nota">Primera nota (opcional)</label><textarea id="a-nota" name="nota" rows="2" placeholder="Cómo llegó, qué necesita, próximo paso…"></textarea></div>
        </div>
        <div class="alta-act"><button class="btn" type="submit">Alta nuevo cliente</button><button class="btn ghost" type="button" data-a="cancelar-alta">Cancelar</button><p id="alta-msg" class="small err" aria-live="polite"></p></div>
      </form>`;
  }

  // ---------------- Ficha ----------------
  const TABS = [['ficha', 'Ficha'], ['proceso', 'Proceso'], ['servicio', 'Servicio'], ['documentos', 'Documentos'], ['horas', 'Horas'], ['facturacion', 'Facturación'], ['recordatorios', 'Recordatorios'], ['notas', 'Notas']];
  function vistaFicha(c) {
    if (!c) { ui.sel = null; return vistaLista(); }
    const [en, cls] = encaje(puntos(c));
    return `
      <button class="linkbtn back" data-a="volver">← Todos los clientes</button>
      <div class="f-head">
        <div><p class="mono muted">${esc(codigo(c))} · alta ${fecha(c.alta)}</p><h2>${esc(c.nombre || 'Nuevo cliente')}</h2>
          <p class="f-meta"><span class="pill">${esc(c.segmento)}</span>${c.social ? '<span class="pill s">Línea social</span>' : ''}<span><span class="dot ${cls}"></span>Encaje ${en}</span><span>Fase: ${esc(faseActual(c))} · ${progreso(c)} %</span></p></div>
        <div class="f-actions"><label for="c-estado" class="sr">Estado</label><select id="c-estado" data-f="estado">${ESTADOS.map(e => `<option ${e === c.estado ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select>
          <button class="btn ghost sm" data-a="borrar-cliente">Eliminar</button></div>
      </div>
      <div class="f-tabs scroll" role="tablist">${TABS.map(([k, n]) => `<button role="tab" data-a="tab" data-t="${k}" aria-selected="${ui.tab === k}">${n}${k === 'documentos' && c.docs.length ? ` <small>${c.docs.length}</small>` : ''}${k === 'facturacion' && c.facturas.length ? ` <small>${c.facturas.length}</small>` : ''}${k === 'recordatorios' && pendCli(c) ? ` <small class="${pendCli(c, true) ? 'warn' : ''}">${pendCli(c)}</small>` : ''}</button>`).join('')}</div>
      <div class="f-body">${({ ficha: tFicha, proceso: tProceso, servicio: tServicio, documentos: tDocs, horas: tHoras, facturacion: tFact, recordatorios: tRecordatorios, notas: tNotas })[ui.tab](c)}</div>`;
  }
  const campo = (c, k, label, type = 'text', extra = '') => `<div class="fld"><label for="c-${k}">${label}</label><input id="c-${k}" type="${type}" data-f="${k}" value="${esc(c[k])}" ${extra}></div>`;
  const sel = (c, k, label, arr) => `<div class="fld"><label for="c-${k}">${label}</label><select id="c-${k}" data-f="${k}">${arr.map(a => `<option ${a === c[k] ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></div>`;
  function tFicha(c) {
    return `<div class="grid2">
      ${campo(c, 'nombre', 'Nombre o razón social')}${campo(c, 'nif', 'NIF / CIF')}
      ${campo(c, 'contacto', 'Persona de contacto')}${campo(c, 'sector', 'Sector o actividad')}
      ${campo(c, 'email', 'Correo electrónico', 'email')}${campo(c, 'tel', 'Teléfono', 'tel')}
      ${campo(c, 'dir', 'Dirección fiscal')}${campo(c, 'etiquetas', 'Etiquetas (separadas por comas)')}
      ${sel(c, 'segmento', 'Segmento', SEGMENTOS)}${sel(c, 'origen', 'Origen', ORIGENES)}
      ${campo(c, 'alta', 'Fecha de alta', 'date')}
      <div class="fld chk"><label><input type="checkbox" data-f="social" ${c.social ? 'checked' : ''}> Línea social (tarifa −25 %)</label><label><input type="checkbox" data-f="consentimiento" ${c.consentimiento ? 'checked' : ''}> Acepta comunicaciones comerciales</label></div>
    </div><p class="small muted">Los cambios se guardan automáticamente.</p>`;
  }
  function tProceso(c) {
    const p = puntos(c); const [en, cls] = encaje(p);
    return `<div class="proc">
      <div class="card-a"><h3>Cualificación del encaje</h3><p class="small muted">Puntúa de 0 a 2 cada criterio. 10 o más: encaje alto. Menos de 7: derivar o rechazar.</p>
        ${CRITERIOS.map((k, i) => `<div class="crit"><span>${esc(k)}</span><div class="seg3">${[0, 1, 2].map(n => `<button data-a="cualif" data-i="${i}" data-n="${n}" aria-pressed="${c.cualif[i] === n}">${n}</button>`).join('')}</div></div>`).join('')}
        <p class="score"><span class="dot ${cls}"></span><b>${p}/12</b> · Encaje ${en}</p></div>
      <div><h3>Ciclo estándar del servicio</h3><div class="bar big"><i style="width:${progreso(c)}%"></i></div>
        <ol class="fases">${FASES.map(([n, tareas], i) => { const done = c.fases[i].every(Boolean); return `<li class="${done ? 'done' : ''}"><b>${i + 1}. ${esc(n)}</b>${tareas.map((t, j) => `<label><input type="checkbox" data-a="fase" data-i="${i}" data-j="${j}" ${c.fases[i][j] ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</li>`; }).join('')}</ol></div>
    </div>`;
  }
  function tServicio(c) {
    const total = totalServ(c);
    return `<form id="add-serv" class="inline-form">
        <div class="fld grow"><label for="s-sid">Servicio</label><select id="s-sid" name="sid">${CATALOGO.map(([code, cat, items]) => `<optgroup label="${esc(cat)}">${items.map(([n, p, h, per]) => `<option value="${esc(code + ':' + n)}">${esc(n)} · ${eur(p)}${per ? '/mes' : ''}</option>`).join('')}</optgroup>`).join('')}</select></div>
        <div class="fld"><label for="s-precio">Precio (sin IVA)</label><input id="s-precio" name="precio" type="number" step="0.01" min="0" placeholder="Del catálogo"></div>
        <button class="btn" type="submit">Añadir</button></form>
      ${c.social ? '<p class="small muted">Línea social activa: al añadir se aplica un 25 % de descuento al precio de catálogo.</p>' : ''}
      ${c.servicios.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>Servicio</th><th>Área</th><th>Precio</th><th>Horas previstas</th><th>Estado</th><th></th></tr></thead><tbody>
        ${c.servicios.map(s => { const x = SERV.find(v => v.id === s.sid) || { n: s.sid, cat: '' }; return `<tr><td><b>${esc(x.n)}</b></td><td>${esc(x.cat)}</td><td>${eur(s.precio)}${x.per ? '/mes' : ''}</td><td>${s.horasPrev} h</td><td><select data-a="serv-estado" data-id="${s.id}" aria-label="Estado del servicio">${['Propuesto', 'Aceptado', 'En curso', 'Entregado', 'Cancelado'].map(e => `<option ${e === s.estado ? 'selected' : ''}>${e}</option>`).join('')}</select></td><td><button class="linkbtn" data-a="quitar-serv" data-id="${s.id}">Quitar</button></td></tr>`; }).join('')}
      </tbody></table></div>
      <div class="sumbox"><div><span>Total del encargo</span><b>${eur(total)}</b></div><div><span>Condición de pago</span><b>${condicionPago(total)}</b></div><div><span>Revisiones incluidas</span><b>2 rondas · extras a 55 €/h</b></div></div>
      <button class="btn ghost" data-a="factura-desde-servicios">Crear factura con estos servicios</button>` : '<p class="empty-s">Aún no hay servicios. Elige uno del catálogo.</p>'}
      ${tPresupuestos(c)}`;
  }
  // ---------------- Presupuestos ----------------
  const PRES_ESTADOS = ['Borrador', 'Enviado', 'Aceptado', 'Rechazado', 'Caducado'];
  const masDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const nuevoPresupuesto = (c, lineas) => {
    c.presupuestos = c.presupuestos || [];
    db.presSeq = (db.presSeq || 0) + 1;
    const pr = { id: uid(), num: `P-${new Date().getFullYear()}-${String(db.presSeq).padStart(4, '0')}`, fecha: hoy(), validez: masDias(15), estado: 'Borrador', iva: 21, lineas,
      alcance: '', entregables: '', exclusiones: '', plazo: '' };
    c.presupuestos.push(pr); return pr;
  };
  const presDeServicios = c => c.servicios.map(s => { const x = SERV.find(v => v.id === s.sid) || { n: s.sid }; return { c: x.n + (x.per ? ' (mensual)' : ''), cant: 1, precio: Number(s.precio) || 0 }; });
  function tPresupuestos(c) {
    const ps = c.presupuestos || [];
    return `<div class="pres-sec"><div class="pres-h"><h3>Presupuestos</h3><div>
        <button class="btn sm" data-a="pres-nuevo" data-src="serv" ${c.servicios.length ? '' : 'disabled title="Añade antes algún servicio"'}>Crear presupuesto con estos servicios</button>
        <button class="btn ghost sm" data-a="pres-nuevo" data-src="blanco">Presupuesto en blanco</button></div></div>
      ${ps.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>Número</th><th>Fecha</th><th>Válido hasta</th><th>Total (IVA incl.)</th><th>Estado</th><th></th></tr></thead><tbody>
        ${ps.slice().reverse().map(pr => { const t = totFactura(pr); const cad = pr.estado === 'Enviado' && pr.validez < hoy(); return `<tr><td class="mono">${esc(pr.num)}</td><td>${fecha(pr.fecha)}</td><td>${fecha(pr.validez)}${cad ? ' <span class="pill">Vencido</span>' : ''}</td><td>${eur(t.total)}</td>
          <td><select data-a="pres-estado" data-id="${pr.id}" aria-label="Estado del presupuesto">${PRES_ESTADOS.map(e => `<option ${e === pr.estado ? 'selected' : ''}>${e}</option>`).join('')}</select></td>
          <td class="acts"><button class="linkbtn" data-a="pres-ver" data-id="${pr.id}">Ver</button> <button class="linkbtn" data-a="pres-editar" data-id="${pr.id}">Editar</button> <button class="linkbtn" data-a="pres-doc" data-id="${pr.id}">A documentos</button> <button class="linkbtn" data-a="pres-facturar" data-id="${pr.id}">Facturar</button></td></tr>`; }).join('')}
      </tbody></table></div>` : '<p class="empty-s">Aún no hay presupuestos para este cliente.</p>'}
      <p class="small muted">Validez de 15 días. La condición de pago se calcula sola según el importe. Al marcarlo como «Aceptado» se registra la aceptación en el proceso.</p></div>`;
  }
  function formPresupuesto(c, pr) {
    const ta = (k, l) => `<div class="fld span2"><label for="pp-${k}">${l}</label><textarea id="pp-${k}" name="${k}" rows="2">${esc(pr[k])}</textarea></div>`;
    return `<h3>Presupuesto ${esc(pr.num)}</h3><form id="f-pres" data-id="${pr.id}">
      <div class="grid3"><div class="fld"><label for="pp-fecha">Fecha</label><input id="pp-fecha" name="fecha" type="date" value="${pr.fecha}"></div>
      <div class="fld"><label for="pp-validez">Válido hasta</label><input id="pp-validez" name="validez" type="date" value="${pr.validez}"></div>
      <div class="fld"><label for="pp-iva">IVA %</label><select id="pp-iva" name="iva">${[21, 10, 0].map(v => `<option ${Number(pr.iva) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
      <table class="tbl lines"><thead><tr><th>Concepto</th><th>Cant.</th><th>Precio</th><th></th></tr></thead><tbody>
      ${pr.lineas.map((l, i) => `<tr><td><input name="c${i}" value="${esc(l.c)}" aria-label="Concepto"></td><td><input name="q${i}" type="number" step="0.01" value="${l.cant}" aria-label="Cantidad"></td><td><input name="p${i}" type="number" step="0.01" value="${l.precio}" aria-label="Precio"></td><td><button type="button" class="linkbtn" data-a="pres-quitar-linea" data-i="${i}">×</button></td></tr>`).join('')}
      </tbody></table>
      <div class="pres-add"><button type="button" class="linkbtn" data-a="pres-add-linea">+ Línea libre</button>
        <select id="pp-cat" aria-label="Añadir servicio del catálogo"><option value="">+ Añadir del catálogo…</option>${CATALOGO.map(([code, cat, items]) => `<optgroup label="${esc(cat)}">${items.map(([n, p, h, per]) => `<option value="${esc(code + ':' + n)}">${esc(n)} · ${eur(p)}${per ? '/mes' : ''}</option>`).join('')}</optgroup>`).join('')}</select></div>
      ${c.social ? '<p class="small muted">Línea social: los servicios del catálogo se añaden con el 25 % de descuento.</p>' : ''}
      <div class="grid2">${ta('alcance', 'Problema y alcance')}${ta('entregables', 'Entregables')}${ta('exclusiones', 'Qué no incluye')}<div class="fld span2"><label for="pp-plazo">Plazo de entrega</label><input id="pp-plazo" name="plazo" value="${esc(pr.plazo)}" placeholder="Ej.: 10 días laborables desde el briefing completo"></div></div>
      <div class="modal-act"><button class="btn" type="submit">Guardar presupuesto</button><button type="button" class="btn ghost" data-a="pres-borrar" data-id="${pr.id}">Eliminar</button></div></form>`;
  }
  const leerPres = (form, pr) => {
    pr.fecha = form.fecha.value; pr.validez = form.validez.value; pr.iva = Number(form.iva.value);
    ['alcance', 'entregables', 'exclusiones', 'plazo'].forEach(k => { pr[k] = form[k].value; });
    pr.lineas = pr.lineas.map((l, i) => ({ c: form['c' + i]?.value ?? l.c, cant: Number(form['q' + i]?.value ?? l.cant), precio: Number(form['p' + i]?.value ?? l.precio) }));
  };
  function htmlPresupuesto(c, pr) {
    const t = totFactura(pr), e = empresa();
    const bloque = (tit, v) => v ? `<h4>${tit}</h4><p>${esc(v).replace(/\n/g, '<br>')}</p>` : '';
    return `<div class="invoice" id="invoice">
      <div class="inv-h"><img src="assets/logo-positivo.svg" alt="Factoría Lab" width="150"><div><b>PRESUPUESTO ${esc(pr.num)}</b><span>Fecha: ${fecha(pr.fecha)}</span><span>Válido hasta: ${fecha(pr.validez)}</span></div></div>
      <div class="inv-p"><div><small>Emisor</small><b>${esc(e.lab)}</b><span>NIF ${esc(e.lab_nif || '[pendiente]')} · ${esc(e.lab_dir || '[domicilio pendiente]')}</span><span>${esc(e.lab_email)}</span></div>
        <div><small>Cliente</small><b>${esc(c.nombre)}</b><span>NIF ${esc(c.nif || '—')}</span><span>${esc(c.contacto || '')}${c.email ? ' · ' + esc(c.email) : ''}</span></div></div>
      ${bloque('Problema y alcance', pr.alcance)}${bloque('Entregables', pr.entregables)}${bloque('Qué no incluye', pr.exclusiones)}
      <table class="tbl"><thead><tr><th>Concepto</th><th>Cant.</th><th>Precio</th><th>Importe</th></tr></thead><tbody>${pr.lineas.map(l => `<tr><td>${esc(l.c)}</td><td>${l.cant}</td><td>${eur(l.precio)}</td><td>${eur(l.cant * l.precio)}</td></tr>`).join('')}</tbody></table>
      <div class="inv-t"><span>Base imponible</span><b>${eur(t.base)}</b><span>IVA ${pr.iva} %</span><b>${eur(t.iva)}</b><span class="tt">Total</span><b class="tt">${eur(t.total)}</b></div>
      <p class="small">${pr.plazo ? `<b>Plazo:</b> ${esc(pr.plazo)}. ` : ''}<b>Forma de pago:</b> ${condicionPago(t.base)}, por transferencia. Incluye 2 rondas de revisión; los extras se facturan a 55 €/h. Para aceptarlo basta con responder por escrito antes de la fecha de validez.</p>
      <div class="pres-firma"><div><span>Aceptado por el cliente</span><i></i><small>Nombre, firma y fecha</small></div></div>
    </div>`;
  }
  const verPresupuesto = (c, pr) => htmlPresupuesto(c, pr) + `<div class="modal-act"><button class="btn" data-a="imprimir">Imprimir o guardar PDF</button><button class="btn ghost" data-a="pres-doc" data-id="${pr.id}">Guardar en documentos</button></div>`;
  function tDocs(c) {
    const by = DOCCAT.map(cat => [cat, c.docs.filter(d => d.cat === cat)]);
    return `<div class="adm-note">Crea contratos, formularios o actas con los datos de este cliente ya rellenos. <button class="btn sm" data-a="bib-desde-cliente">Crear desde la biblioteca</button></div>
      <form id="add-doc" class="inline-form">
        <div class="fld"><label for="d-cat">Carpeta</label><select id="d-cat" name="cat">${DOCCAT.map(d => `<option>${d}</option>`).join('')}</select></div>
        <div class="fld grow"><label for="d-file">Archivo</label><input id="d-file" name="file" type="file" multiple required></div>
        <button class="btn" type="submit">Subir</button></form>
      ${idb ? '' : '<p class="small err">Este navegador no permite guardar archivos.</p>'}
      <div class="folders">${by.map(([cat, ds]) => `<div class="folder"><p class="ft"><span class="ico"></span>${esc(cat)} <small>${ds.length}</small></p>${ds.map(d => `<div class="doc"><span>${esc(d.nombre)}<small>${(d.size / 1024).toFixed(0)} KB · ${fecha(d.f)}</small></span><span><button class="linkbtn" data-a="ver-doc" data-id="${d.id}">Abrir</button> ${d.html != null ? `<button class="linkbtn" data-a="editar-doc" data-id="${d.id}">Editar</button> ` : ''}<button class="linkbtn" data-a="borrar-doc" data-id="${d.id}">Borrar</button></span></div>`).join('')}</div>`).join('')}</div>`;
  }
  function tHoras(c) {
    const total = c.horas.reduce((a, h) => a + Number(h.h || 0), 0);
    const prev = c.servicios.reduce((a, s) => a + Number(s.horasPrev || 0), 0);
    const ingreso = totalServ(c);
    const ph = total ? ingreso / total : 0;
    const diag = !total ? ['Sin horas registradas', ''] : ph > 45 ? ['Por encima de 45 €/h: se mantiene', 'ok'] : ph >= 35 ? ['Entre 35 y 45 €/h: optimizar plantillas', 'mid'] : ['Por debajo de 35 €/h: revisar precio o alcance', 'bad'];
    return `<form id="add-hora" class="inline-form">
        <div class="fld"><label for="h-f">Fecha</label><input id="h-f" name="f" type="date" value="${hoy()}" required></div>
        <div class="fld grow"><label for="h-t">Tarea</label><input id="h-t" name="tarea" required placeholder="Ej.: redacción del informe"></div>
        <div class="fld"><label for="h-h">Horas</label><input id="h-h" name="h" type="number" step="0.25" min="0.25" required></div>
        <button class="btn" type="submit">Registrar</button></form>
      <div class="sumbox"><div><span>Horas reales</span><b>${total} h</b></div><div><span>Horas previstas</span><b>${prev} h${prev && total > prev * 1.2 ? ' · <em class="err">+20 %: analizar causa</em>' : ''}</b></div><div><span>Precio por hora real</span><b>${total ? eur(ph) : '—'}</b></div><div><span>Valoración</span><b><span class="dot ${diag[1]}"></span>${diag[0]}</b></div></div>
      ${c.horas.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>Fecha</th><th>Tarea</th><th>Horas</th><th></th></tr></thead><tbody>${c.horas.slice().sort((a, b) => b.f.localeCompare(a.f)).map(h => `<tr><td>${fecha(h.f)}</td><td>${esc(h.tarea)}</td><td>${h.h}</td><td><button class="linkbtn" data-a="borrar-hora" data-id="${h.id}">Borrar</button></td></tr>`).join('')}</tbody></table></div>` : ''}`;
  }
  function tFact(c) {
    return `<div class="adm-note">Herramienta de control interno. Para emitir facturas oficiales usa un programa de facturación adaptado a Veri*factu, cuya obligatoriedad se ha ido aplazando.</div>
      <button class="btn" data-a="nueva-factura">Nueva factura</button>
      ${c.facturas.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>Número</th><th>Fecha</th><th>Vence</th><th>Base</th><th>Total</th><th>Estado</th><th></th></tr></thead><tbody>
        ${c.facturas.map(f => { const t = totFactura(f); const venc = f.estado === 'Emitida' && f.vence < hoy(); const dias = venc ? Math.round((new Date(hoy()) - new Date(f.vence)) / 864e5) : 0;
          return `<tr><td class="mono">${esc(f.num)}</td><td>${fecha(f.fecha)}</td><td>${fecha(f.vence)}${venc ? `<small class="err">Vencida hace ${dias} días · ${dias >= 30 ? 'suspender entrega' : dias >= 15 ? 'segundo aviso y pausa' : dias >= 7 ? 'enviar recordatorio' : 'vigilar'}</small>` : ''}</td><td>${eur(t.base)}</td><td><b>${eur(t.total)}</b></td>
          <td><select data-a="fact-estado" data-id="${f.id}" aria-label="Estado de la factura">${['Borrador', 'Emitida', 'Cobrada', 'Anulada'].map(e => `<option ${e === f.estado ? 'selected' : ''}>${e}</option>`).join('')}</select></td>
          <td><button class="linkbtn" data-a="editar-factura" data-id="${f.id}">Editar</button> <button class="linkbtn" data-a="ver-factura" data-id="${f.id}">Ver</button></td></tr>`; }).join('')}
      </tbody></table></div>` : '<p class="empty-s">Sin facturas todavía.</p>'}`;
  }
  function tNotas(c) {
    return `<form id="add-nota" class="inline-form"><div class="fld grow"><label for="n-t">Nueva nota</label><textarea id="n-t" name="t" rows="2" required placeholder="Llamada, acuerdo, próximo paso…"></textarea></div><button class="btn" type="submit">Guardar</button></form>
      <ul class="timeline">${c.notas.slice().reverse().map(n => `<li><span class="mono muted">${fecha(n.f)}</span><p>${esc(n.t)}</p><button class="linkbtn" data-a="borrar-nota" data-id="${n.id}">Borrar</button></li>`).join('')}</ul>`;
  }


  // ---------------- Recordatorios y calendario ----------------
  // Recordatorios de muestra solo para los clientes de ejemplo
  function recEjemplo(c) {
    const r = (d, tipo, t, h = '', hecho = false) => ({ id: uid(), f: sumaDias(hoy(), d), h, tipo, t, hecho, creado: hoy() });
    if (/Brezo/.test(c.nombre)) return [r(0, 'Llamada', 'Confirmar hora de la devolución del diagnóstico', '10:00'), r(3, 'Entrega', 'Enviar el informe PDF y la hoja de ruta'), r(14, 'Seguimiento', 'Correo de seguimiento y petición de testimonio'), r(-2, 'Reunión', 'Entrevista de 20 minutos', '17:30', true)];
    if (/Huerto/.test(c.nombre)) return [r(-1, 'Seguimiento', 'Preguntar si han revisado la propuesta'), r(6, 'Llamada', 'Llamada con la junta para resolver dudas', '19:00')];
    if (/Ordóñez/.test(c.nombre)) return [r(2, 'Llamada', 'Llamada de cualificación de 15 minutos', '12:00')];
    return [];
  }
  const REC_TIPOS = ['Llamada', 'Reunión', 'Entrega', 'Seguimiento', 'Cobro', 'Trámite', 'Otro'];
  const pendCli = (c, soloUrg) => (c.recordatorios || []).filter(r => !r.hecho && (!soloUrg || r.f <= hoy())).length;
  const sumaDias = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  // Recordatorios de todos los clientes y generales, más los vencimientos de facturas emitidas (automáticos)
  const todosRec = () => [
    ...db.clientes.flatMap(c => (c.recordatorios || []).map(r => ({ ...r, cid: c.id, cn: c.nombre || 'Sin nombre' }))),
    ...(db.recordatorios || []).map(r => ({ ...r, cid: '', cn: '' })),
    ...db.clientes.flatMap(c => c.facturas.filter(f => f.estado === 'Emitida' && f.vence).map(f => ({ id: 'fx' + f.id, f: f.vence, h: '', tipo: 'Cobro', t: `Vence la factura ${f.num} (${eur(totFactura(f).total)})`, hecho: false, auto: true, cid: c.id, cn: c.nombre || 'Sin nombre' })))
  ].sort((a, b) => (a.f + (a.h || '99')).localeCompare(b.f + (b.h || '99')));
  const recLista = cid => cid ? (db.clientes.find(c => c.id === cid) || {}).recordatorios : db.recordatorios;
  const cuando = r => { const d = Math.round((new Date(r.f + 'T12:00:00') - new Date(hoy() + 'T12:00:00')) / 864e5);
    return r.hecho ? 'Hecho' : d < 0 ? `Vencido hace ${-d} ${d === -1 ? 'día' : 'días'}` : d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : `En ${d} días`; };
  const estadoRec = r => r.hecho ? 'done' : r.f < hoy() ? 'late' : r.f === hoy() ? 'today' : '';
  const formRec = (id, conCliente) => `<form id="${id}" class="rec-form">
      ${conCliente ? `<div class="fld"><label for="${id}-c">Cliente</label><select id="${id}-c" name="cid"><option value="">General (sin cliente)</option>${db.clientes.map(c => `<option value="${c.id}">${esc(c.nombre || 'Sin nombre')}</option>`).join('')}</select></div>` : ''}
      <div class="fld"><label for="${id}-f">Fecha</label><input id="${id}-f" name="f" type="date" value="${conCliente && ui.calDia ? ui.calDia : sumaDias(hoy(), 1)}" required></div>
      <div class="fld"><label for="${id}-h">Hora (opcional)</label><input id="${id}-h" name="h" type="time"></div>
      <div class="fld"><label for="${id}-tipo">Tipo</label><select id="${id}-tipo" name="tipo">${REC_TIPOS.map(t => `<option>${t}</option>`).join('')}</select></div>
      <div class="fld grow"><label for="${id}-t">Qué hay que hacer</label><input id="${id}-t" name="t" required placeholder="Ej.: llamar para confirmar la devolución"></div>
      <div class="fld rec-rapido"><span class="lbl">Atajos</span><span>${[['Mañana', 1], ['En 3 días', 3], ['En 1 semana', 7], ['En 1 mes', 30]].map(([n, d]) => `<button type="button" class="linkbtn" data-a="rec-atajo" data-d="${d}" data-form="${id}">${n}</button>`).join(' · ')}</span></div>
      <button class="btn" type="submit">Añadir recordatorio</button></form>`;
  const itemRec = (r, conCliente) => `<li class="rec ${estadoRec(r)}${r.auto ? ' auto' : ''}">
      ${r.auto ? '<span class="rec-ck" aria-hidden="true">€</span>' : `<button class="rec-ck" data-a="rec-hecho" data-id="${r.id}" data-cid="${r.cid}" aria-pressed="${!!r.hecho}" aria-label="${r.hecho ? 'Marcar como pendiente' : 'Marcar como hecho'}">${r.hecho ? '✓' : ''}</button>`}
      <div class="rec-body"><p class="rec-t">${esc(r.t)}</p>
        <p class="rec-m"><span class="pill">${esc(r.tipo)}</span><span>${fecha(r.f)}${r.h ? ' · ' + esc(r.h) : ''}</span><span class="rec-q">${cuando(r)}</span>${conCliente ? (r.cid ? `<button class="linkbtn" data-a="rec-cliente" data-id="${r.cid}">${esc(r.cn)}</button>` : '<span class="muted">General</span>') : ''}${r.auto ? '<span class="muted">Automático: factura emitida</span>' : ''}</p></div>
      ${r.auto ? '' : `<span class="rec-acc"><button class="linkbtn" data-a="rec-posponer" data-id="${r.id}" data-cid="${r.cid}" title="Pasar al día siguiente">+1 día</button> <button class="linkbtn" data-a="rec-borrar" data-id="${r.id}" data-cid="${r.cid}">Borrar</button></span>`}</li>`;
  function tRecordatorios(c) {
    const rs = todosRec().filter(r => r.cid === c.id), pend = rs.filter(r => !r.hecho), hechos = rs.filter(r => r.hecho);
    return `${formRec('add-rec', false)}
      <p class="small">Los recordatorios de este cliente aparecen también en <button class="linkbtn" data-v="calendario">Calendario</button>, junto con los de todos los demás.</p>
      ${pend.length ? `<ul class="rec-list">${pend.map(r => itemRec(r, false)).join('')}</ul>` : '<p class="empty-s">No hay recordatorios pendientes.</p>'}
      ${hechos.length ? `<details class="rec-hechos"><summary>Hechos (${hechos.length})</summary><ul class="rec-list">${hechos.slice().reverse().map(r => itemRec(r, false)).join('')}</ul></details>` : ''}`;
  }
  function vistaCalendario() {
    const mes = ui.calMes || hoy().slice(0, 7);
    const [Y, M] = mes.split('-').map(Number);
    const ini = new Date(Y, M - 1, 1), dias = new Date(Y, M, 0).getDate(), off = (ini.getDay() + 6) % 7;
    const todos = todosRec(), vis = todos.filter(r => ui.calVer === 'todos' || !r.hecho);
    const porDia = {}; vis.forEach(r => (porDia[r.f] = porDia[r.f] || []).push(r));
    const nombreMes = ini.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(/^./, m => m.toUpperCase());
    const ymd = d => `${mes}-${String(d).padStart(2, '0')}`;
    const celdas = [...Array(off).fill(''), ...Array.from({ length: dias }, (_, i) => i + 1)];
    while (celdas.length % 7) celdas.push('');
    const venc = todos.filter(r => !r.hecho && r.f < hoy()), hoyR = todos.filter(r => !r.hecho && r.f === hoy()), prox = todos.filter(r => !r.hecho && r.f > hoy() && r.f <= sumaDias(hoy(), 14));
    const dia = ui.calDia, delDia = dia ? todos.filter(r => r.f === dia && (ui.calVer === 'todos' || !r.hecho)) : [];
    const bloque = (t, xs, cls) => xs.length ? `<section class="ag-sec ${cls}"><h3>${t} <small>${xs.length}</small></h3><ul class="rec-list">${xs.map(r => itemRec(r, true)).join('')}</ul></section>` : '';
    return `
      <div class="bib-head"><div><h2>Calendario y recordatorios</h2><p class="small">Reúne los recordatorios creados en cada cliente, los generales y los vencimientos de las facturas emitidas.</p></div></div>
      <div class="kpis"><div><span>Vencidos</span><b class="${venc.length ? 'err' : ''}">${venc.length}</b></div><div><span>Hoy</span><b>${hoyR.length}</b></div><div><span>Próximos 14 días</span><b>${prox.length}</b></div><div><span>Hechos</span><b>${todos.filter(r => r.hecho).length}</b></div></div>
      <details class="bib-emp" ${dia ? 'open' : ''}><summary>Nuevo recordatorio${dia ? ' para el ' + fecha(dia) : ''}</summary>${formRec('add-rec-cal', true)}</details>
      <div class="cal-wrap">
        <div class="cal">
          <div class="cal-bar"><button class="btn ghost sm" data-a="cal-mes" data-d="-1" aria-label="Mes anterior">←</button><h3>${nombreMes}</h3><button class="btn ghost sm" data-a="cal-mes" data-d="1" aria-label="Mes siguiente">→</button>
            <button class="linkbtn" data-a="cal-hoy">Hoy</button>
            <label class="cal-ver"><input type="checkbox" id="cal-ver" ${ui.calVer === 'todos' ? 'checked' : ''}> Mostrar hechos</label></div>
          <div class="cal-grid" role="grid" aria-label="${esc(nombreMes)}">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => `<div class="cal-dow" role="columnheader">${d}</div>`).join('')}
            ${celdas.map(d => { if (!d) return '<div class="cal-d vacio"></div>'; const k = ymd(d), xs = porDia[k] || [];
              return `<button class="cal-d${k === hoy() ? ' hoy' : ''}${k === dia ? ' sel' : ''}${xs.some(r => !r.hecho && r.f < hoy()) ? ' late' : ''}" data-a="cal-dia" data-f="${k}" aria-label="${fecha(k)}: ${xs.length} recordatorios"><span class="n">${d}</span>
                ${xs.slice(0, 3).map(r => `<span class="ev ${estadoRec(r)}${r.auto ? ' auto' : ''}">${r.h ? esc(r.h) + ' ' : ''}${esc(r.cn ? r.cn.replace(/ \(ejemplo\)$/, '') + ': ' : '')}${esc(r.t)}</span>`).join('')}${xs.length > 3 ? `<span class="ev mas">+${xs.length - 3} más</span>` : ''}
                ${xs.length ? `<span class="dots">${xs.slice(0, 4).map(r => `<i class="${estadoRec(r)}"></i>`).join('')}</span>` : ''}</button>`; }).join('')}</div>
        </div>
        <div class="agenda">
          ${dia ? `<section class="ag-sec"><h3>${fecha(dia)} <button class="linkbtn" data-a="cal-dia" data-f="">Cerrar</button></h3>${delDia.length ? `<ul class="rec-list">${delDia.map(r => itemRec(r, true)).join('')}</ul>` : '<p class="empty-s">Nada este día. Puedes añadir uno arriba.</p>'}</section>` : ''}
          ${bloque('Vencidos', venc, 'late')}${dia === hoy() ? '' : bloque('Hoy', hoyR, 'today')}${bloque('Próximos 14 días', prox, '')}
          ${!venc.length && !hoyR.length && !prox.length && !dia ? '<p class="empty-s">No hay recordatorios pendientes en las próximas dos semanas.</p>' : ''}
        </div>
      </div>`;
  }

  // ---------------- Facturas (modal) ----------------
  const modal = html => { $('#modal-body').innerHTML = html; $('#modal').hidden = false; };
  const cerrarModal = () => { $('#modal').hidden = true; };
  function formFactura(c, f) {
    return `<h3>${f.num}</h3><form id="f-fact" data-id="${f.id}">
      <div class="grid3"><div class="fld"><label for="ff-fecha">Fecha</label><input id="ff-fecha" name="fecha" type="date" value="${f.fecha}"></div>
      <div class="fld"><label for="ff-vence">Vencimiento</label><input id="ff-vence" name="vence" type="date" value="${f.vence}"></div>
      <div class="fld"><label for="ff-iva">IVA %</label><select id="ff-iva" name="iva">${[21, 10, 0].map(v => `<option ${Number(f.iva) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
      <table class="tbl lines"><thead><tr><th>Concepto</th><th>Cant.</th><th>Precio</th><th></th></tr></thead><tbody>
      ${f.lineas.map((l, i) => `<tr><td><input name="c${i}" value="${esc(l.c)}" aria-label="Concepto"></td><td><input name="q${i}" type="number" step="0.01" value="${l.cant}" aria-label="Cantidad"></td><td><input name="p${i}" type="number" step="0.01" value="${l.precio}" aria-label="Precio"></td><td><button type="button" class="linkbtn" data-a="quitar-linea" data-i="${i}">×</button></td></tr>`).join('')}
      </tbody></table><button type="button" class="linkbtn" data-a="add-linea">+ Añadir línea</button>
      <div class="modal-act"><button class="btn" type="submit">Guardar factura</button><button type="button" class="btn ghost" data-a="borrar-factura" data-id="${f.id}">Eliminar</button></div></form>`;
  }
  function verFactura(c, f) {
    const t = totFactura(f);
    return `<div class="invoice" id="invoice">
      <div class="inv-h"><img src="assets/logo-positivo.svg" alt="Factoría Lab" width="150"><div><b>FACTURA ${esc(f.num)}</b><span>Fecha: ${fecha(f.fecha)}</span><span>Vencimiento: ${fecha(f.vence)}</span></div></div>
      <div class="inv-p"><div><small>Emisor</small><b>${esc(empresa().lab)}</b><span>NIF ${esc(empresa().lab_nif || '[pendiente]')} · ${esc(empresa().lab_dir || '[domicilio pendiente]')}</span><span>${esc(empresa().lab_email)}</span></div>
        <div><small>Cliente</small><b>${esc(c.nombre)}</b><span>NIF ${esc(c.nif || '—')}</span><span>${esc(c.dir || '')}</span></div></div>
      <table class="tbl"><thead><tr><th>Concepto</th><th>Cant.</th><th>Precio</th><th>Importe</th></tr></thead><tbody>${f.lineas.map(l => `<tr><td>${esc(l.c)}</td><td>${l.cant}</td><td>${eur(l.precio)}</td><td>${eur(l.cant * l.precio)}</td></tr>`).join('')}</tbody></table>
      <div class="inv-t"><span>Base imponible</span><b>${eur(t.base)}</b><span>IVA ${f.iva} %</span><b>${eur(t.iva)}</b><span class="tt">Total</span><b class="tt">${eur(t.total)}</b></div>
      <p class="small muted">Forma de pago: transferencia a ${esc(empresa().lab_iban || '[IBAN pendiente]')}. ${condicionPago(t.base)}.</p>
    </div><div class="modal-act"><button class="btn" data-a="imprimir">Imprimir o guardar PDF</button></div>`;
  }

  // ---------------- Analíticas ----------------
  function datosAnaliticas() {
    const dias = ui.rango;
    const hoyD = new Date(); hoyD.setHours(0, 0, 0, 0);
    const keyD = d => d.toISOString ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : '';
    const serie = [];
    for (let i = dias - 1; i >= 0; i--) { const d = new Date(hoyD); d.setDate(d.getDate() - i); serie.push({ d, k: keyD(d), v: 0 }); }
    let ev = [];
    if (ui.fuente === 'local') {
      try { ev = JSON.parse(localStorage.getItem('fl-stats') || '[]'); } catch (e) { ev = []; }
      ev = ev.filter(e => e.t >= serie[0].d.getTime());
    } else {
      // Datos de ejemplo generados de forma determinista
      let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const pags = ['index.html', 'servicios.html', 'contacto.html', 'metodo.html', 'nosotros.html'];
      const clics = ['Hablemos', 'Reservar 15 minutos', 'Simular', 'Quiero mi diagnóstico', 'Conoce el Diagnóstico 360°', 'Ver otro caso'];
      const sims = ['Storytelling', 'Diagnóstico 360°', 'Campañas de comunicación', 'Gabinete de crisis', 'Marca, web y redes', 'Comunicación política', 'Automatización e IA'];
      serie.forEach((x, i) => {
        const n = Math.round(18 + i * 0.6 + rnd() * 14 + (x.d.getDay() % 6 ? 6 : -8));
        for (let j = 0; j < n; j++) {
          const t = x.d.getTime() + j * 1000;
          ev.push({ t, e: 'visita', p: pags[Math.floor(rnd() ** 1.6 * pags.length)], l: ['', '', 'linkedin.com', 'google.com', ''][Math.floor(rnd() * 5)] });
          if (rnd() < 0.55) ev.push({ t, e: 'clic', l: clics[Math.floor(rnd() ** 1.4 * clics.length)] });
          if (rnd() < 0.25) ev.push({ t, e: 'simulacion', l: sims[Math.floor(rnd() * sims.length)] });
          if (rnd() < 0.03) ev.push({ t, e: 'prediagnostico', l: '' });
          if (rnd() < 0.02) ev.push({ t, e: 'contacto', l: '' });
          if (rnd() < 0.025) ev.push({ t, e: 'cita', l: '' });
        }
      });
    }
    const vis = ev.filter(e => e.e === 'visita');
    vis.forEach(e => { const d = new Date(e.t); const x = serie.find(s => s.k === keyD(d)); if (x) x.v++; });
    const cuenta = (arr, f) => Object.entries(arr.reduce((a, e) => { const k = f(e); if (k) a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
    const conv = ev.filter(e => ['prediagnostico', 'contacto', 'cita', 'whatsapp'].includes(e.e)).length;
    return {
      serie, visitas: vis.length, clics: ev.filter(e => e.e === 'clic').length, sims: ev.filter(e => e.e === 'simulacion').length,
      pre: ev.filter(e => e.e === 'prediagnostico').length, cont: ev.filter(e => e.e === 'contacto').length, citas: ev.filter(e => e.e === 'cita').length, tasa: vis.length ? conv / vis.length * 100 : 0,
      pags: cuenta(vis, e => e.p), topClics: cuenta(ev.filter(e => e.e === 'clic'), e => e.l), topSims: cuenta(ev.filter(e => e.e === 'simulacion'), e => e.l),
      fuentes: cuenta(vis, e => { if (!e.l) return 'Directo'; try { return new URL(e.l).hostname.replace('www.', ''); } catch (er) { return e.l; } }),
    };
  }
  const barras = (rows, max) => rows.length ? rows.slice(0, 6).map(([k, v]) => `<div class="hb"><span>${esc(k)}</span><div><i style="width:${(v / (max || rows[0][1])) * 100}%"></i></div><b>${v}</b></div>`).join('') : '<p class="small muted">Sin datos en este periodo.</p>';
  function vistaAnaliticas() {
    const d = datosAnaliticas();
    const max = Math.max(1, ...d.serie.map(s => s.v));
    const nombres = { 'index.html': 'Inicio', 'servicios.html': 'Servicios', 'contacto.html': 'Hablemos', 'metodo.html': 'Método', 'nosotros.html': 'Sobre nosotros', 'cliente.html': 'Área de cliente' };
    return `
      <div class="adm-bar">
        <div class="seg3 wide">${[['ejemplo', 'Datos de ejemplo'], ['local', 'Este navegador']].map(([k, n]) => `<button data-a="fuente" data-k="${k}" aria-pressed="${ui.fuente === k}">${n}</button>`).join('')}</div>
        <div class="seg3 wide">${[7, 30, 90].map(n => `<button data-a="rango" data-n="${n}" aria-pressed="${ui.rango === n}">${n} días</button>`).join('')}</div>
      </div>
      <p class="adm-note">${ui.fuente === 'ejemplo' ? 'Estás viendo datos de ejemplo para enseñar el panel. No son visitas reales.' : 'Eventos registrados en este navegador cuando se aceptan las cookies analíticas. Para ver todas las visitas reales hay que conectar una herramienta de analítica (Plausible, Matomo o GA4): la web ya está preparada.'}</p>
      <div class="kpis six">${[['Visitas', d.visitas], ['Simulaciones', d.sims], ['Pre-diagnósticos', d.pre], ['Contactos', d.cont], ['Citas reservadas', d.citas], ['Conversión', d.tasa.toFixed(1) + ' %']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      <div class="card-a"><h3>Visitas por día</h3><div class="vbars" style="--n:${d.serie.length}">${d.serie.map(s => `<div title="${s.d.toLocaleDateString('es-ES')}: ${s.v}"><i style="height:${s.v / max * 100}%"></i></div>`).join('')}</div>
        <div class="vlab"><span>${d.serie[0].d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span><span>Hoy</span></div></div>
      <div class="grid2 an">
        <div class="card-a"><h3>Páginas más vistas</h3>${barras(d.pags.map(([k, v]) => [nombres[k] || k, v]))}</div>
        <div class="card-a"><h3>Clics más frecuentes</h3>${barras(d.topClics)}</div>
        <div class="card-a"><h3>Simulaciones por servicio</h3>${barras(d.topSims)}</div>
        <div class="card-a"><h3>De dónde llegan</h3>${barras(d.fuentes)}</div>
      </div>
      ${ui.fuente === 'local' ? '<button class="linkbtn" data-a="borrar-stats">Borrar eventos de este navegador</button>' : ''}`;
  }


  // ---------------- Biblioteca: SOP, contratos y formularios ----------------
  const BIB = window.BIBLIOTECA || [];
  const TIPOS = [['SOPG', 'Procedimientos generales'], ['SOPS', 'SOP de los servicios'], ['Contrato', 'Modelos de contrato'], ['Formulario', 'Formularios']];
  const secDe = d => d.tipo === 'SOP' ? (d.grupo === 'servicio' ? 'SOPS' : 'SOPG') : d.tipo;
  const BIBX = id => BIB.find(d => d.id === id);
  // Formularios: los generales por área; los de cada SOP agrupados bajo su SOP
  const grupoDe = d => d.tipo === 'Formulario' && d.sop ? `${d.sop} · ${(BIBX(d.sop) || {}).titulo || ''}` : d.area;
  const relacionados = d => d.tipo === 'SOP' ? (d.forms || []).map(BIBX).filter(Boolean) : d.sop ? [BIBX(d.sop)].filter(Boolean) : [];
  const chips = d => { const r = relacionados(d); return r.length ? `<div class="bib-chips"><span>${d.tipo === 'SOP' ? 'Formularios' : 'Del procedimiento'}</span>${r.map(x => `<button class="bib-chip" data-a="b-abrir" data-id="${x.id}" title="${esc(x.id)}">${esc(x.titulo)}</button>`).join('')}</div>` : ''; };
  const AREAS = [...new Set(BIB.map(d => d.area))];
  const EMPRESA0 = { lab: 'Factoría Estudio y Estrategia, S.L.U.', lab_nif: '', lab_dir: '', lab_email: 'hola@factorialab.es', lab_tel: '', lab_resp: 'Alexandre Iglesias', lab_iban: '', ciudad: '' };
  const ETQ = { cliente: 'Cliente', nif: 'NIF del cliente', contacto: 'Persona de contacto', email: 'Correo del cliente', tel: 'Teléfono del cliente', dir: 'Domicilio del cliente', sector: 'Sector', codigo: 'Expediente', servicios: 'Servicio', importe: 'Importe', pago: 'Condición de pago', fecha: 'Fecha', lab: 'Nombre fiscal de Factoría Lab', lab_nif: 'NIF de Factoría Lab', lab_dir: 'Domicilio de Factoría Lab', lab_email: 'Correo de Factoría Lab', lab_tel: 'Teléfono de Factoría Lab', lab_resp: 'Responsable', lab_iban: 'IBAN', ciudad: 'Ciudad' };
  const plant = id => BIB.find(d => d.id === id) || { id: 'DOC', titulo: 'Documento', tipo: 'Formulario', carpeta: 'Otros', html: '' };
  const plantillaHTML = id => (db.plantillas && db.plantillas[id]) || plant(id).html;
  const empresa = () => ({ ...EMPRESA0, ...(db.empresa || {}) });
  const datos = c => {
    const e = empresa(), d = { fecha: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }), ...e };
    if (c) {
      const total = totalServ(c);
      Object.assign(d, { cliente: c.nombre, nif: c.nif, contacto: c.contacto, email: c.email, tel: c.tel, dir: c.dir, sector: c.sector, codigo: codigo(c),
        servicios: c.servicios.map(s => (SERV.find(v => v.id === s.sid) || {}).n || s.sid).join(', '), importe: total ? eur(total) : '', pago: total ? condicionPago(total) : '' });
    }
    return d;
  };
  const marca = (k, v) => v ? `<span class="dato" data-k="${k}">${esc(v)}</span>` : `<mark class="ph" data-k="${k}">[${esc(ETQ[k] || k)}]</mark>`;
  // Sustituye {{clave}} y actualiza los datos ya insertados, sin tocar el resto del texto editado
  const rellenar = (html, c) => {
    const d = datos(c);
    const box = document.createElement('div');
    box.innerHTML = String(html).replace(/\{\{(\w+)\}\}/g, (_, k) => marca(k, d[k]));
    box.querySelectorAll('[data-k]').forEach(el => { const k = el.dataset.k; if (k in ETQ) el.outerHTML = marca(k, d[k]); });
    return box.innerHTML;
  };
  const desrellenar = html => { const box = document.createElement('div'); box.innerHTML = html; box.querySelectorAll('[data-k]').forEach(el => { el.outerHTML = `{{${el.dataset.k}}}`; }); return box.innerHTML; };
  const clave = (pid, cid, docId) => docId ? 'doc:' + docId : pid + '|' + (cid || '');
  const leerEditor = () => { const ed = $('#editor'); if (ed && ui.trabajo) ui.trabajo.html = limpiarHTML(ed.innerHTML); };
  const guardarBorrador = (silencio) => {
    const w = ui.trabajo; if (!w) return;
    if (w.html === w.base) return;
    db.borradores = db.borradores || {};
    db.borradores[clave(w.pid, w.cid, w.docId)] = { html: w.html, t: new Date().toISOString() };
    guardar();
    const s = $('#w-estado'); if (s && !silencio) s.textContent = 'Borrador guardado ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };
  const borrarBorrador = () => { const w = ui.trabajo; if (db.borradores) { delete db.borradores[clave(w.pid, w.cid, w.docId)]; guardar(); } };
  function abrirTrabajo(pid, cid, docRec) {
    const c = db.clientes.find(x => x.id === cid);
    const p = plant(pid);
    const bor = (db.borradores || {})[clave(pid, cid, docRec && docRec.id)];
    const base = docRec ? rellenar(docRec.html, c) : rellenar(plantillaHTML(pid), c);
    ui.vista = 'biblioteca'; ui.sel = null; ui.alta = false;
    ui.trabajo = { pid, cid: cid || '', docId: docRec ? docRec.id : null, cat: docRec ? docRec.cat : p.carpeta, base, html: bor ? bor.html : base, recuperado: !!bor };
    pintar(); window.scrollTo({ top: 0 });
  }
  function vistaBiblioteca() {
    const q = ui.bQ.toLowerCase();
    const lista = BIB.filter(d => (!ui.bTipo || secDe(d) === ui.bTipo) && (!ui.bArea || d.area === ui.bArea) && (!q || [d.id, d.titulo, d.desc, d.area, d.sop || '', grupoDe(d)].join(' ').toLowerCase().includes(q)));
    const e = empresa();
    const ef = (k, l) => `<div class="fld"><label for="e-${k}">${l}</label><input id="e-${k}" name="${k}" value="${esc(e[k])}"></div>`;
    const borr = Object.keys(db.borradores || {}).length;
    return `
      <div class="bib-head"><div><h2>Biblioteca</h2><p class="small">${BIB.length} documentos: ${['procedimientos generales', 'SOP de servicio', 'modelos de contrato', 'formularios y plantillas'].map((n, i) => `${BIB.filter(d => secDe(d) === TIPOS[i][0]).length} ${n}`).join(', ')}. Cada SOP indica sus formularios, y cada formulario su SOP. Todo se abre en la zona de trabajo para leerlo, editarlo y enviarlo a los documentos del cliente; los SOP de servicio enlazan también a su documento original, que es donde se validan.</p></div></div>
      <details class="bib-emp"><summary>Datos de Factoría Lab para los contratos${e.lab_nif ? '' : ' <span class="pill s">Pendiente</span>'}</summary>
        <form id="b-empresa" class="grid2">${ef('lab', 'Nombre fiscal')}${ef('lab_nif', 'NIF')}${ef('lab_dir', 'Domicilio')}${ef('ciudad', 'Ciudad de firma')}${ef('lab_email', 'Correo')}${ef('lab_tel', 'Teléfono')}${ef('lab_resp', 'Responsable y firmante')}${ef('lab_iban', 'IBAN para cobros')}
        <div class="fld span2"><button class="btn sm" type="button" data-a="b-empresa-guardar">Guardar datos</button></div></form></details>
      <div class="bib-tipos" role="group" aria-label="Tipo">${[['', 'Todo'], ...TIPOS].map(([k, n]) => `<button class="${ui.bTipo === k ? 'on' : ''}" data-a="b-tipo" data-k="${k}">${n} <small>${k ? BIB.filter(d => secDe(d) === k).length : BIB.length}</small></button>`).join('')}</div>
      <div class="adm-bar">
        <input type="search" id="b-q" placeholder="Buscar por código, título o tema" value="${esc(ui.bQ)}" aria-label="Buscar en la biblioteca">
        <select id="b-area" aria-label="Área"><option value="">Todas las áreas</option>${AREAS.map(a => `<option ${ui.bArea === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
        <select id="b-cli" aria-label="Cliente para rellenar"><option value="">Sin cliente (plantilla en blanco)</option>${db.clientes.map(c => `<option value="${c.id}" ${ui.bCli === c.id ? 'selected' : ''}>${esc(c.nombre || 'Sin nombre')}</option>`).join('')}</select>
      </div>
      ${borr ? `<p class="small">Tienes ${borr} ${borr === 1 ? 'borrador guardado' : 'borradores guardados'}: se recuperan al abrir el mismo documento con el mismo cliente.</p>` : ''}
      ${lista.length ? TIPOS.filter(([k]) => lista.some(d => secDe(d) === k)).map(([k, n]) => { const en = lista.filter(d => secDe(d) === k); return `<section class="bib-sec"><h3>${n} <small>${en.length}</small></h3>${[...new Set(en.map(grupoDe))].map(g => `
        <p class="bib-area">${k === 'Formulario' && !/^SOP-/.test(g) ? 'Generales · ' : ''}${esc(g)}</p><div class="bib-grid">${en.filter(d => grupoDe(d) === g).map(d => `
          <article class="bib-card"><p class="mono">${d.id}${db.plantillas && db.plantillas[d.id] ? ' · editada' : ''}</p><h4>${esc(d.titulo)}</h4><p>${esc(d.desc)}</p>${chips(d)}
          <div class="bib-acc"><button class="btn ghost sm" data-a="b-abrir" data-id="${d.id}">${d.tipo === 'SOP' ? 'Leer y editar' : 'Abrir en zona de trabajo'}</button>${d.url ? `<a class="linkbtn" href="${esc(d.url)}" target="_blank" rel="noopener">Original ↗</a>` : ''}</div></article>`).join('')}</div>`).join('')}</section>`; }).join('')
        : '<div class="empty"><p>No hay documentos con estos filtros.</p></div>'}`;
  }
  function vistaTrabajo() {
    const w = ui.trabajo, p = plant(w.pid), c = db.clientes.find(x => x.id === w.cid);
    const faltan = (w.html.match(/class="ph"/g) || []).length;
    return `
      <button class="linkbtn back" data-a="b-volver">← Biblioteca</button>
      <div class="w-head"><div><p class="mono">${p.id} · ${esc(p.tipo === 'SOP' ? 'Procedimiento' : p.tipo)} · ${esc(p.area)}</p><h2>Zona de trabajo: ${esc(p.titulo)}</h2>${chips(p)}${p.url ? `<p class="small"><a href="${esc(p.url)}" target="_blank" rel="noopener">Abrir el documento original del SOP ↗</a></p>` : ''}
        <p class="small" id="w-estado" aria-live="polite">${w.docId ? 'Editando un documento ya guardado en la ficha del cliente.' : w.recuperado ? 'Borrador recuperado.' : 'Escribe directamente sobre el documento. Se guarda solo como borrador.'}</p></div></div>
      <div class="w-bar">
        <div class="fld"><label for="w-cli">Cliente</label><select id="w-cli" ${w.docId ? 'disabled' : ''}><option value="">Sin cliente</option>${db.clientes.map(x => `<option value="${x.id}" ${w.cid === x.id ? 'selected' : ''}>${esc(x.nombre || 'Sin nombre')}</option>`).join('')}</select></div>
        <div class="fld"><label for="w-cat">Carpeta del cliente</label><select id="w-cat">${DOCCAT.map(d => `<option ${w.cat === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
        <button class="btn" data-a="b-enviar" ${c ? '' : 'disabled title="Elige un cliente"'}>${w.docId ? 'Guardar cambios en el documento' : 'Enviar a documentos del cliente'}</button>
      </div>
      ${faltan ? `<p class="adm-note">Faltan ${faltan} ${faltan === 1 ? 'dato' : 'datos'} (marcados en amarillo). Complétalos en la ficha del cliente${c ? '' : ' (elige uno arriba)'} o en «Datos de Factoría Lab» y pulsa «Actualizar datos», o escríbelos a mano.</p>` : ''}
      <div class="w-tools">
        <button class="btn ghost sm" data-a="b-rellenar">Actualizar datos</button>
        <button class="btn ghost sm" data-a="b-imprimir">Imprimir o PDF</button>
        <button class="btn ghost sm" data-a="b-descargar">Descargar</button>
        <button class="btn ghost sm" data-a="b-restaurar">Descartar cambios</button>
        <span class="w-sep"></span>
        <button class="linkbtn" data-a="b-guardar-plantilla">Guardar como plantilla de la biblioteca</button>
        ${db.plantillas && db.plantillas[w.pid] ? '<button class="linkbtn" data-a="b-original">Volver a la plantilla original</button>' : ''}
      </div>
      <div class="hoja-wrap"><div class="hoja" id="editor" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" aria-label="Documento editable">${limpiarHTML(w.html)}</div></div>
      <p class="small">Consejo: pulsa sobre ☐ para marcar una casilla. Las casillas, tablas y campos se pueden editar como un documento normal.</p>`;
  }
  function enviarACliente() {
    leerEditor();
    const w = ui.trabajo, c = db.clientes.find(x => x.id === w.cid), p = plant(w.pid);
    if (!c) return alerta('Elige primero un cliente.');
    if (w.docId) {
      const d = c.docs.find(x => x.id === w.docId);
      if (d) { borrarBorrador(); d.html = w.html; d.size = w.html.length; d.f = hoy(); d.cat = w.cat; d.ver = (d.ver || 1) + 1; }
    } else {
      borrarBorrador();
      c.docs.push({ id: uid(), nombre: `${codigo(c)} · ${p.id} ${p.titulo} · ${hoy()}.html`, size: w.html.length, tipo: 'text/html', cat: w.cat, f: hoy(), html: w.html, plantilla: p.id });
    }
    guardar();
    ui.trabajo = null; ui.vista = 'clientes'; ui.sel = c.id; ui.tab = 'documentos'; pintar(); window.scrollTo({ top: 0 });
    alerta(`Guardado en Documentos → ${w.cat}.`);
  }
  const DOC_CSS = `body{font:15px/1.55 Inter,Arial,sans-serif;color:#0B0B0C;max-width:780px;margin:40px auto;padding:0 24px}h2{font-size:26px;margin:.2em 0 .6em}h3{font-size:16px;margin:1.6em 0 .4em}h4{font-size:15px;margin:1.2em 0 .3em}.doc-meta{font:12px "JetBrains Mono",monospace;color:#6B6B72}.nota{background:#F4F4F1;padding:8px 12px;font-size:13px}.campo{display:grid;grid-template-columns:200px 1fr;gap:12px;border-bottom:1px solid #E2E2DE;padding:8px 0}.lbl{font-weight:600}.resp.alta{min-height:4.5em}.chks{margin:0;display:flex;flex-wrap:wrap;gap:6px 16px}table{width:100%;border-collapse:collapse;margin:8px 0}th,td{border:1px solid #E2E2DE;padding:6px 8px;text-align:left;vertical-align:top}th{background:#F4F4F1}.firmas{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:40px}.linea{border-bottom:1px solid #0B0B0C;height:60px}mark.ph{background:#FFF3B0}.invoice{font-size:14px}.inv-h{display:flex;justify-content:space-between;gap:16px;margin-bottom:24px}.inv-h div{text-align:right;display:grid}.inv-h b{font-size:18px}.inv-p{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px}.inv-p div{display:grid;gap:2px}.inv-p small{color:#6B6B72}.inv-t{display:grid;grid-template-columns:1fr auto;gap:6px 24px;max-width:320px;margin:16px 0 16px auto}.inv-t .tt{font-size:18px;font-weight:600;border-top:2px solid #0B0B0C;padding-top:6px}.pres-firma{margin-top:36px;max-width:300px}.pres-firma div{display:grid;gap:4px}.pres-firma i{display:block;border-bottom:1px solid #0B0B0C;height:56px}.pres-firma small{color:#6B6B72}@media print{body{margin:0}mark.ph{background:none}}`;
  const docStandalone = (titulo, html, imprimirYa) => `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>${DOC_CSS}</style></head><body>${limpiarHTML(html)}${imprimirYa ? '<script>setTimeout(()=>print(),400)<\/script>' : ''}</body></html>`;
  function abrirHTML(html, nombre) {
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); return; }
    descargar(html, nombre);
  }
  function descargar(html, nombre) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = nombre.replace(/[\\/:*?"<>|]/g, '-'); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // ---------------- Incidencias (tickets) y Quality ----------------
  // Términos, plazos y umbrales del documento «Sistema Quality de Factoría Lab».
  const T_ESTADOS = ['Abierto', 'En análisis', 'En curso', 'Pendiente de cliente', 'Resuelto', 'Cerrado'];
  const T_ABIERTOS = ['Abierto', 'En análisis', 'En curso', 'Pendiente de cliente'];
  const T_TIPOS = ['Error en entregable', 'Retraso de plazo', 'Atención y comunicación', 'Alcance y cambios', 'Facturación y pagos', 'Protección de datos', 'Sugerencia'];
  const T_ORIGEN = ['Cliente', 'Interno', 'Evaluación Quality'];
  const T_CAUSAS = ['Proceso', 'Plantilla', 'Información del cliente', 'Proveedor', 'Persona', 'Herramienta'];
  // Primera respuesta y resolución: [cantidad, 'h' horas naturales | 'd' días laborables]
  const T_PRIO = {
    P1: { n: 'P1 Crítica', resp: [4, 'h'], res: [48, 'h'] },
    P2: { n: 'P2 Alta', resp: [1, 'd'], res: [3, 'd'] },
    P3: { n: 'P3 Media', resp: [2, 'd'], res: [7, 'd'] },
    P4: { n: 'P4 Baja', resp: [5, 'd'], res: [15, 'd'] }
  };
  const Q_CHECK = ['Cumple el alcance de la propuesta', 'Revisión de ortografía y datos', 'Cifras con fuente o marcadas como estimación', 'Sin testimonios ni datos inventados',
    'Formato e identidad de Factoría Lab', 'Segunda revisión (en frío a las 24 h; por otra persona si supera 800 €)', 'Entregado en el plazo acordado', 'Archivos en la carpeta del cliente con la versión final marcada'];
  const Q_ACC = ['Abierta', 'En curso', 'Cerrada', 'Verificada'];
  const Q_MOMENTOS = [['Q1', 'Arranque', 'Revisión del briefing antes de empezar'], ['Q2', 'Control pre-entrega', 'Checklist de 8 puntos y segunda revisión si supera 800 €'],
    ['Q3', 'Encuesta de cierre', 'Satisfacción (1-5) y NPS (0-10)'], ['Q4', 'Seguimiento a 90 días', 'Comprobar resultados y detectar nuevas necesidades']];

  const masLaborables = (ts, n) => { const d = new Date(ts); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++; } return d.getTime(); };
  const limite = (ts, [n, u]) => u === 'h' ? new Date(ts).getTime() + n * 36e5 : masLaborables(ts, n);
  const tLimites = t => { const ts = new Date(t.ts).getTime(), p = T_PRIO[t.prio] || T_PRIO.P3; return { resp: limite(ts, p.resp), res: limite(ts, p.res) }; };
  const tVencido = t => { const l = tLimites(t), ahora = Date.now(); if (!T_ABIERTOS.includes(t.estado)) return ''; if (!t.primeraResp && ahora > l.resp) return 'Sin respuesta en plazo'; if (ahora > l.res) return 'Fuera de plazo'; return ''; };
  const restante = ms => { const h = Math.round(ms / 36e5); if (Math.abs(h) < 48) return `${Math.abs(h)} h`; return `${Math.round(Math.abs(h) / 24)} días`; };
  const fechaHora = ts => ts ? new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
  const cliNombre = cid => (db.clientes.find(c => c.id === cid) || {}).nombre || 'Sin cliente';
  const cliCodigo = cid => { const c = db.clientes.find(x => x.id === cid); return c ? codigo(c) : ''; };
  const nuevoTicket = o => {
    const y = new Date().getFullYear(); db.incSeq = db.incSeq || {}; db.incSeq[y] = (db.incSeq[y] || 0) + 1;
    const ts = o.ts || new Date().toISOString();
    return { id: uid(), num: `INC-${y}-${String(db.incSeq[y]).padStart(3, '0')}`, ts, cid: '', titulo: '', desc: '', tipo: T_TIPOS[0], origen: T_ORIGEN[0], prio: 'P3', estado: 'Abierto', resp: 'Alexandre Iglesias',
      hist: [{ ts, tipo: 'alta', txt: 'Ticket abierto' }], primeraResp: '', resuelto: '', causa: '', accion: '', satRes: '', ...o };
  };
  function semillaQuality() {
    if (db.tickets && db.quality) return;
    db.tickets = db.tickets || []; db.quality = db.quality || { evals: [], acciones: [] };
    if (!db.ejemplo || !db.clientes.length) return;
    const [a, b] = db.clientes, h = n => new Date(Date.now() - n * 36e5).toISOString();
    const t1 = nuevoTicket({ ts: h(30), cid: a.id, titulo: 'Una cifra del informe no coincide con sus datos', desc: 'El cliente indica que la facturación de 2025 del informe no es la de su cierre contable.', tipo: 'Error en entregable', prio: 'P2', estado: 'En curso', primeraResp: h(26) });
    t1.hist.push({ ts: h(26), tipo: 'respuesta', txt: 'Respuesta al cliente: lo revisamos hoy y te enviamos la versión corregida.' }, { ts: h(25), tipo: 'estado', txt: 'Estado: En curso' });
    const t2 = nuevoTicket({ ts: h(80), cid: b ? b.id : a.id, titulo: 'Pide añadir una red social que no estaba en el alcance', desc: 'Solicita incluir TikTok en el plan de comunicación.', tipo: 'Alcance y cambios', prio: 'P3', estado: 'Pendiente de cliente', primeraResp: h(70) });
    t2.hist.push({ ts: h(70), tipo: 'respuesta', txt: 'Respuesta al cliente: enviamos presupuesto de ampliación (cambio de alcance).' }, { ts: h(69), tipo: 'estado', txt: 'Estado: Pendiente de cliente' });
    const t3 = nuevoTicket({ ts: h(400), cid: a.id, titulo: 'Factura con el NIF antiguo', desc: 'La factura salió con el NIF anterior del cliente.', tipo: 'Facturación y pagos', prio: 'P3', estado: 'Cerrado', primeraResp: h(396), resuelto: h(380), causa: 'Información del cliente', accion: 'Comprobar los datos fiscales en el alta y antes de cada factura.', satRes: 5 });
    t3.hist.push({ ts: h(396), tipo: 'respuesta', txt: 'Respuesta al cliente: emitimos factura rectificativa.' }, { ts: h(380), tipo: 'cierre', txt: 'Cerrado. Causa: Información del cliente.' });
    db.tickets = [t1, t2, t3];
    const ev = (o) => ({ id: uid(), f: hoy(), importe: 0, horasPrev: 0, horasReal: 0, rondas: 1, q1: true, check: Q_CHECK.map(() => true), plazo: 'En plazo', sat: '', nps: '', comentario: '', q4: false, ...o });
    db.quality.evals = [
      ev({ cid: a.id, serv: 'Diagnóstico 360°', f: sumaDias(hoy(), -60), importe: 199, horasPrev: 5, horasReal: 5.5, rondas: 1, sat: 5, nps: 10, comentario: 'Muy claro y útil para decidir.' }),
      ev({ cid: a.id, serv: 'Plan de comunicación externa', f: sumaDias(hoy(), -35), importe: 490, horasPrev: 10, horasReal: 12.5, rondas: 2, sat: 4, nps: 8, plazo: 'Con retraso', check: Q_CHECK.map((_, i) => i !== 6), comentario: 'Bien, aunque se retrasó dos días.' }),
      ev({ cid: b ? b.id : a.id, serv: 'Storytelling: relato de marca', f: sumaDias(hoy(), -12), importe: 590, horasPrev: 12, horasReal: 11, rondas: 1, sat: 5, nps: 9, comentario: 'Por fin sabemos contar lo que hacemos.' })
    ];
    db.quality.acciones = [{ id: uid(), origen: t3.num, desc: 'Añadir la comprobación de datos fiscales al checklist de alta y de facturación.', resp: 'Alexandre Iglesias', limite: sumaDias(hoy(), -5), estado: 'Cerrada', eficacia: '' },
      { id: uid(), origen: 'Evaluación Quality', desc: 'Reservar un día de margen en los planes de comunicación para la revisión del cliente.', resp: 'Alexandre Iglesias', limite: sumaDias(hoy(), 10), estado: 'En curso', eficacia: '' }];
  }

  // ---------- Incidencias ----------
  const tFiltrados = () => (db.tickets || []).filter(t => (!ui.tEst || (ui.tEst === 'abiertos' ? T_ABIERTOS.includes(t.estado) : t.estado === ui.tEst)) && (!ui.tPrio || t.prio === ui.tPrio)
    && (!ui.tQ || (t.num + ' ' + t.titulo + ' ' + cliNombre(t.cid)).toLowerCase().includes(ui.tQ.toLowerCase())))
    .sort((x, y) => (T_ABIERTOS.includes(y.estado) - T_ABIERTOS.includes(x.estado)) || x.prio.localeCompare(y.prio) || y.ts.localeCompare(x.ts));
  const tKpis = () => {
    const ts = db.tickets || [], ab = ts.filter(t => T_ABIERTOS.includes(t.estado)), conResp = ts.filter(t => t.primeraResp), res = ts.filter(t => t.resuelto);
    const respOk = conResp.filter(t => new Date(t.primeraResp).getTime() <= tLimites(t).resp).length, resOk = res.filter(t => new Date(t.resuelto).getTime() <= tLimites(t).res).length;
    const media = res.length ? res.reduce((a, t) => a + (new Date(t.resuelto) - new Date(t.ts)), 0) / res.length / 864e5 : 0;
    return { abiertos: ab.length, urgentes: ab.filter(t => t.prio === 'P1' || t.prio === 'P2').length, vencidos: ab.filter(tVencido).length,
      respPct: conResp.length ? respOk / conResp.length * 100 : null, resPct: res.length ? resOk / res.length * 100 : null, media };
  };
  const pct = v => v == null ? '—' : Math.round(v) + ' %';
  const prioPill = p => `<span class="pill prio ${p}">${esc((T_PRIO[p] || {}).n || p)}</span>`;
  const estPill = e => `<span class="pill est ${T_ABIERTOS.includes(e) ? 'ab' : 'ok'}">${esc(e)}</span>`;
  function vistaIncidencias() {
    if (ui.tSel) { const t = db.tickets.find(x => x.id === ui.tSel); if (t) return fichaTicket(t); ui.tSel = null; }
    if (ui.tAlta) return altaTicket();
    const k = tKpis(), lista = tFiltrados();
    return `
      <div class="adm-bar"><button class="btn" data-a="t-nuevo">Nuevo ticket</button>
        <input type="search" id="t-q" placeholder="Buscar por código, asunto o cliente" value="${esc(ui.tQ || '')}" aria-label="Buscar incidencias">
        <select id="t-est" aria-label="Estado"><option value="">Todos los estados</option><option value="abiertos"${ui.tEst === 'abiertos' ? ' selected' : ''}>Solo abiertos</option>${T_ESTADOS.map(e => `<option${ui.tEst === e ? ' selected' : ''}>${e}</option>`).join('')}</select>
        <select id="t-prio" aria-label="Prioridad"><option value="">Todas las prioridades</option>${Object.entries(T_PRIO).map(([k2, p]) => `<option value="${k2}"${ui.tPrio === k2 ? ' selected' : ''}>${p.n}</option>`).join('')}</select></div>
      <div class="kpis six"><div><span>Abiertos</span><b>${k.abiertos}</b></div><div><span>P1 y P2 abiertos</span><b>${k.urgentes}</b></div><div class="${k.vencidos ? 'bad' : ''}"><span>Fuera de plazo</span><b>${k.vencidos}</b></div>
        <div><span>1.ª respuesta en plazo</span><b>${pct(k.respPct)}</b><small>Objetivo ≥ 95 %</small></div><div><span>Resueltos en plazo</span><b>${pct(k.resPct)}</b></div><div><span>Días medios hasta resolver</span><b>${k.media ? k.media.toLocaleString('es-ES', { maximumFractionDigits: 1 }) : '—'}</b></div></div>
      ${lista.length ? `<table class="tbl stack"><thead><tr><th>Código</th><th>Asunto</th><th>Cliente</th><th>Prioridad</th><th>Estado</th><th>Plazo</th></tr></thead><tbody>${lista.map(t => {
        const v = tVencido(t), l = tLimites(t), ab = T_ABIERTOS.includes(t.estado);
        return `<tr data-a="t-abrir" data-id="${t.id}" tabindex="0"><td class="mono">${esc(t.num)}</td><td>${esc(t.titulo)}<small>${esc(t.tipo)} · ${esc(t.origen)}</small></td><td>${esc(cliNombre(t.cid))}<small>${esc(cliCodigo(t.cid))}</small></td><td>${prioPill(t.prio)}</td><td>${estPill(t.estado)}</td>
          <td>${ab ? (v ? `<span class="sla bad">${v}</span>` : `<span class="sla">Resolver en ${restante(l.res - Date.now())}</span>`) : `<small>Resuelto ${fechaHora(t.resuelto)}</small>`}</td></tr>`; }).join('')}</tbody></table>`
        : '<p class="muted">No hay incidencias con estos filtros.</p>'}
      <details class="card-a prio-ayuda"><summary>Prioridades y plazos</summary><table class="tbl"><thead><tr><th>Prioridad</th><th>Primera respuesta</th><th>Resolución objetivo</th></tr></thead><tbody>${Object.values(T_PRIO).map(p => `<tr><td>${p.n}</td><td>${p.resp[0]} ${p.resp[1] === 'h' ? 'h' : 'días laborables'}</td><td>${p.res[0]} ${p.res[1] === 'h' ? 'h' : 'días laborables'}</td></tr>`).join('')}</tbody></table></details>`;
  }
  const opts = (arr, sel) => arr.map(x => `<option${x === sel ? ' selected' : ''}>${esc(x)}</option>`).join('');
  const cliOpts = sel => `<option value="">Sin cliente</option>${db.clientes.map(c => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${esc(c.nombre || 'Sin nombre')} · ${esc(codigo(c))}</option>`).join('')}`;
  function altaTicket() {
    return `<button class="linkbtn" data-a="t-volver">← Volver a incidencias</button>
      <form id="t-alta" class="card-a"><h3>Nuevo ticket</h3><div class="grid2">
        <div class="fld"><label for="ta-cli">Cliente y proyecto</label><select id="ta-cli" name="cid">${cliOpts(ui.tCli || '')}</select></div>
        <div class="fld"><label for="ta-tit">Asunto</label><input id="ta-tit" name="titulo" required maxlength="140" placeholder="Ej.: el cliente no recibe el informe"></div>
        <div class="fld"><label for="ta-tipo">Tipo</label><select id="ta-tipo" name="tipo">${opts(T_TIPOS)}</select></div>
        <div class="fld"><label for="ta-ori">Origen</label><select id="ta-ori" name="origen">${opts(T_ORIGEN)}</select></div>
        <div class="fld"><label for="ta-prio">Prioridad</label><select id="ta-prio" name="prio">${Object.entries(T_PRIO).map(([k, p]) => `<option value="${k}"${k === 'P3' ? ' selected' : ''}>${p.n}</option>`).join('')}</select></div>
        <div class="fld"><label for="ta-resp">Responsable</label><input id="ta-resp" name="resp" value="Alexandre Iglesias" maxlength="80"></div>
        <div class="fld" style="grid-column:1/-1"><label for="ta-desc">Qué ha pasado</label><textarea id="ta-desc" name="desc" rows="4" maxlength="3000" placeholder="Hechos, quién lo comunica y qué pide"></textarea></div>
      </div><button class="btn" type="submit">Abrir ticket</button></form>`;
  }
  function fichaTicket(t) {
    const l = tLimites(t), ab = T_ABIERTOS.includes(t.estado), v = tVencido(t);
    return `<button class="linkbtn" data-a="t-volver">← Volver a incidencias</button>
      <div class="f-head t-head"><div><p class="mono muted">${esc(t.num)} · ${esc(cliCodigo(t.cid) || 'sin proyecto')}</p><h2>${esc(t.titulo)}</h2><p>${prioPill(t.prio)} ${estPill(t.estado)} ${v ? `<span class="sla bad">${v}</span>` : ''}</p></div></div>
      <div class="grid2 t-grid">
        <div>
          <div class="card-a"><h3>Detalle</h3><p class="t-desc">${esc(t.desc) || '<span class="muted">Sin descripción</span>'}</p>
            <div class="grid2">
              <div class="fld"><label for="t-e">Estado</label><select id="t-e" data-t="estado">${opts(T_ESTADOS, t.estado)}</select></div>
              <div class="fld"><label for="t-p">Prioridad</label><select id="t-p" data-t="prio">${Object.entries(T_PRIO).map(([k, p]) => `<option value="${k}"${k === t.prio ? ' selected' : ''}>${p.n}</option>`).join('')}</select></div>
              <div class="fld"><label for="t-ti">Tipo</label><select id="t-ti" data-t="tipo">${opts(T_TIPOS, t.tipo)}</select></div>
              <div class="fld"><label for="t-r">Responsable</label><input id="t-r" data-t="resp" value="${esc(t.resp)}" maxlength="80"></div>
              <div class="fld"><label for="t-c">Cliente</label><select id="t-c" data-t="cid">${cliOpts(t.cid)}</select></div>
              <div class="fld"><label>Origen</label><p>${esc(t.origen)}</p></div>
            </div></div>
          <div class="card-a"><h3>Plazos</h3><dl class="t-sla">
            <dt>Abierto</dt><dd>${fechaHora(t.ts)}</dd>
            <dt>Primera respuesta</dt><dd>${t.primeraResp ? `${fechaHora(t.primeraResp)} ${new Date(t.primeraResp).getTime() <= l.resp ? '<span class="pill est ok">En plazo</span>' : '<span class="pill est ab">Fuera de plazo</span>'}` : `Antes de ${fechaHora(l.resp)}`}</dd>
            <dt>Resolución</dt><dd>${t.resuelto ? `${fechaHora(t.resuelto)} ${new Date(t.resuelto).getTime() <= l.res ? '<span class="pill est ok">En plazo</span>' : '<span class="pill est ab">Fuera de plazo</span>'}` : `Antes de ${fechaHora(l.res)}${ab ? ` · ${Date.now() > l.res ? 'vencido hace' : 'quedan'} ${restante(l.res - Date.now())}` : ''}`}</dd></dl></div>
          ${ab ? `<form id="t-cerrar" class="card-a"><h3>Resolver y cerrar</h3><div class="grid2">
            <div class="fld"><label for="tc-causa">Causa raíz</label><select id="tc-causa" name="causa" required><option value="">Elige una</option>${opts(T_CAUSAS)}</select></div>
            <div class="fld"><label for="tc-sat">Satisfacción del cliente con la resolución</label><select id="tc-sat" name="satRes"><option value="">Sin dato</option>${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></div>
            <div class="fld" style="grid-column:1/-1"><label for="tc-acc">Acción correctora</label><textarea id="tc-acc" name="accion" rows="3" required maxlength="1500" placeholder="Qué cambiamos para que no vuelva a pasar"></textarea></div>
            <div class="fld chk"><label><input type="checkbox" name="mejora" checked> Crear acción de mejora en Quality</label></div></div>
            <button class="btn" type="submit">Marcar como resuelto</button></form>`
          : `<div class="card-a"><h3>Cierre</h3><dl class="t-sla"><dt>Causa raíz</dt><dd>${esc(t.causa || '—')}</dd><dt>Acción correctora</dt><dd>${esc(t.accion || '—')}</dd><dt>Satisfacción</dt><dd>${t.satRes ? esc(t.satRes) + ' / 5' : '—'}</dd></dl>
            ${t.estado === 'Resuelto' ? '<button class="btn ghost sm" data-a="t-archivar">Cerrar definitivamente</button>' : ''} <button class="linkbtn" data-a="t-reabrir">Reabrir</button></div>`}
        </div>
        <div>
          <div class="card-a"><h3>Historial</h3>
            <form id="t-nota" class="t-nota"><label class="sr" for="tn-txt">Añadir al historial</label><textarea id="tn-txt" name="txt" rows="3" maxlength="2000" required placeholder="Escribe una nota interna o la respuesta enviada al cliente"></textarea>
              <div class="t-nota-b"><select name="tipo" aria-label="Tipo de entrada"><option value="nota">Nota interna</option><option value="respuesta">Respuesta al cliente</option></select><button class="btn sm" type="submit">Añadir</button></div></form>
            <ol class="t-hist">${[...t.hist].reverse().map(h => `<li class="h-${h.tipo}"><span class="mono muted">${fechaHora(h.ts)} · ${({ alta: 'Alta', estado: 'Cambio', nota: 'Nota interna', respuesta: 'Respuesta al cliente', cierre: 'Cierre' })[h.tipo] || h.tipo}</span><p>${esc(h.txt)}</p></li>`).join('')}</ol>
          </div>
          <button class="linkbtn danger" data-a="t-borrar">Borrar ticket</button>
        </div>
      </div>`;
  }
  const tHist = (t, tipo, txt) => { t.hist.push({ ts: new Date().toISOString(), tipo, txt }); if (tipo === 'respuesta' && !t.primeraResp) t.primeraResp = new Date().toISOString(); };

  // ---------- Quality ----------
  const qKpis = () => {
    const ev = db.quality.evals, con = k => ev.filter(e => e[k] !== '' && e[k] != null);
    const sat = con('sat'), nps = con('nps');
    const npsV = nps.length ? (nps.filter(e => +e.nps >= 9).length - nps.filter(e => +e.nps <= 6).length) / nps.length * 100 : null;
    const horas = ev.filter(e => +e.horasPrev > 0 && +e.horasReal > 0);
    const desv = horas.length ? horas.reduce((a, e) => a + Math.abs(e.horasReal - e.horasPrev) / e.horasPrev, 0) / horas.length * 100 : null;
    const hReal = horas.reduce((a, e) => a + +e.horasReal, 0), imp = horas.reduce((a, e) => a + +e.importe, 0);
    const proyectos = Math.max(ev.length, db.clientes.reduce((a, c) => a + c.servicios.length, 0));
    const incid = (db.tickets || []).filter(t => t.tipo !== 'Sugerencia').length;
    const tk = tKpis();
    return [
      ['Satisfacción media (CSAT)', sat.length ? (sat.reduce((a, e) => a + +e.sat, 0) / sat.length) : null, v => v.toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' / 5', v => v >= 4.5, '≥ 4,5'],
      ['NPS', npsV, v => Math.round(v), v => v >= 50, '≥ 50'],
      ['Entregas en plazo', ev.length ? ev.filter(e => e.plazo === 'En plazo').length / ev.length * 100 : null, v => Math.round(v) + ' %', v => v >= 90, '≥ 90 %'],
      ['Aceptadas con 2 rondas o menos', ev.length ? ev.filter(e => +e.rondas <= 2).length / ev.length * 100 : null, v => Math.round(v) + ' %', v => v >= 85, '≥ 85 %'],
      ['Incidencias por cada 10 proyectos', proyectos ? incid / proyectos * 10 : null, v => v.toLocaleString('es-ES', { maximumFractionDigits: 1 }), v => v <= 1, '≤ 1'],
      ['Primera respuesta en plazo', tk.respPct, v => Math.round(v) + ' %', v => v >= 95, '≥ 95 %'],
      ['Desviación de horas', desv, v => Math.round(v) + ' %', v => v <= 20, '≤ 20 %'],
      ['Precio por hora real', hReal ? imp / hReal : null, v => eur(v), v => v >= 45, '≥ 45 €']
    ];
  };
  function vistaQuality() {
    const sub = ui.qTab || 'resumen';
    return `<div class="adm-bar"><div class="seg3 wide">${[['resumen', 'Resumen'], ['evals', 'Evaluaciones'], ['acciones', 'Acciones de mejora']].map(([k, n]) => `<button data-a="q-tab" data-k="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>
      <button class="btn" data-a="q-nueva">Nueva evaluación</button></div>
      ${ui.qAlta ? altaEval() : sub === 'evals' ? qEvals() : sub === 'acciones' ? qAcciones() : qResumen()}`;
  }
  function qResumen() {
    const k = qKpis(), ev = db.quality.evals;
    const q4 = ev.filter(e => !e.q4).map(e => ({ ...e, fq4: sumaDias(e.f, 90) })).sort((a, b) => a.fq4.localeCompare(b.fq4));
    const sinEnc = ev.filter(e => e.sat === '' || e.sat == null);
    const accAb = db.quality.acciones.filter(a => a.estado === 'Abierta' || a.estado === 'En curso');
    return `<p class="adm-note">Indicadores del sistema Quality con su objetivo. Verde: cumple. Rojo: hay que actuar. Se calculan con las evaluaciones y las incidencias registradas.</p>
      <div class="q-kpis">${k.map(([n, v, f, ok, obj]) => `<div class="q-kpi ${v == null ? '' : ok(v) ? 'ok' : 'bad'}"><span>${n}</span><b>${v == null ? '—' : f(v)}</b><small>Objetivo ${obj}</small></div>`).join('')}</div>
      <div class="grid2 an">
        <div class="card-a"><h3>Los cuatro momentos Quality</h3><ol class="q-mom">${Q_MOMENTOS.map(([c, n, d]) => `<li><b>${c}</b><div><strong>${n}</strong><small>${d}</small></div></li>`).join('')}</ol><p class="small muted">Además: revisión mensual de indicadores y revisión trimestral del sistema.</p></div>
        <div class="card-a"><h3>Pendiente</h3>
          <p class="q-pend"><b>${sinEnc.length}</b> encuestas de cierre (Q3) sin respuesta</p>
          <p class="q-pend"><b>${accAb.length}</b> acciones de mejora abiertas</p>
          <p class="q-pend"><b>${(db.tickets || []).filter(t => T_ABIERTOS.includes(t.estado)).length}</b> incidencias abiertas <button class="linkbtn" data-v="incidencias">Ver</button></p>
          <h3 style="margin-top:16px">Próximos seguimientos a 90 días (Q4)</h3>
          ${q4.length ? `<ul class="q-list">${q4.slice(0, 5).map(e => `<li><span>${esc(cliNombre(e.cid))} · ${esc(e.serv)}</span><span class="mono">${fecha(e.fq4)}</span><button class="linkbtn" data-a="q-q4" data-id="${e.id}">Hecho</button></li>`).join('')}</ul>` : '<p class="small muted">No hay seguimientos pendientes.</p>'}
        </div></div>`;
  }
  function qEvals() {
    const ev = [...db.quality.evals].sort((a, b) => b.f.localeCompare(a.f));
    if (!ev.length) return '<p class="muted">Todavía no hay evaluaciones. Crea una al entregar cada servicio.</p>';
    return `<table class="tbl stack"><thead><tr><th>Fecha</th><th>Cliente y servicio</th><th>Checklist Q2</th><th>Plazo</th><th>Rondas</th><th>Horas</th><th>CSAT</th><th>NPS</th><th></th></tr></thead><tbody>${ev.map(e => {
      const ok = e.check.filter(Boolean).length, c = db.clientes.find(x => x.id === e.cid) || {};
      return `<tr><td>${fecha(e.f)}</td><td>${esc(cliNombre(e.cid))}<small>${esc(e.serv)} · ${eur(+e.importe)}</small></td><td><span class="pill est ${ok === Q_CHECK.length ? 'ok' : 'ab'}">${ok} de ${Q_CHECK.length}</span></td>
        <td>${esc(e.plazo)}</td><td>${esc(e.rondas)}</td><td>${esc(e.horasReal)} / ${esc(e.horasPrev)} h</td><td>${e.sat === '' ? '—' : esc(e.sat)}</td><td>${e.nps === '' ? '—' : esc(e.nps)}</td>
        <td class="nowrap">${e.sat === '' ? `<a class="linkbtn" href="${encuestaMail(e, c)}">Enviar encuesta</a> · ` : ''}<button class="linkbtn" data-a="q-editar" data-id="${e.id}">Editar</button></td></tr>`; }).join('')}</tbody></table>`;
  }
  const encuestaMail = (e, c) => `mailto:${encodeURIComponent(c.email || '')}?subject=${encodeURIComponent('¿Qué tal ha ido? · ' + e.serv)}&body=${encodeURIComponent(`Hola${c.contacto ? ', ' + c.contacto : ''}:\n\nAcabamos de cerrar «${e.serv}» y nos ayuda mucho saber cómo lo has vivido. Son tres preguntas:\n\n1. Del 1 al 5, ¿cuánto te ha satisfecho el trabajo?\n2. Del 0 al 10, ¿con qué probabilidad nos recomendarías?\n3. ¿Qué mejorarías?\n\nGracias,\nFactoría Lab`)}`;
  function altaEval() {
    const e = ui.qEdit ? db.quality.evals.find(x => x.id === ui.qEdit) : null, v = (k, d) => e ? e[k] : d;
    return `<form id="q-eval" class="card-a" data-id="${e ? e.id : ''}"><h3>${e ? 'Editar evaluación' : 'Nueva evaluación de servicio'}</h3><div class="grid2">
      <div class="fld"><label for="qe-cli">Cliente</label><select id="qe-cli" name="cid" required>${cliOpts(v('cid', ''))}</select></div>
      <div class="fld"><label for="qe-serv">Servicio</label><input id="qe-serv" name="serv" list="qe-servs" required maxlength="120" value="${esc(v('serv', ''))}"><datalist id="qe-servs">${SERV.map(s => `<option value="${esc(s.n)}">`).join('')}</datalist></div>
      <div class="fld"><label for="qe-f">Fecha de entrega</label><input id="qe-f" name="f" type="date" required value="${esc(v('f', hoy()))}"></div>
      <div class="fld"><label for="qe-imp">Importe sin IVA (€)</label><input id="qe-imp" name="importe" type="number" min="0" step="1" value="${esc(v('importe', ''))}"></div>
      <div class="fld"><label for="qe-hp">Horas previstas</label><input id="qe-hp" name="horasPrev" type="number" min="0" step="0.5" value="${esc(v('horasPrev', ''))}"></div>
      <div class="fld"><label for="qe-hr">Horas reales</label><input id="qe-hr" name="horasReal" type="number" min="0" step="0.5" value="${esc(v('horasReal', ''))}"></div>
      <div class="fld"><label for="qe-r">Rondas de revisión</label><input id="qe-r" name="rondas" type="number" min="0" max="10" value="${esc(v('rondas', 1))}"></div>
      <div class="fld"><label for="qe-pl">Plazo</label><select id="qe-pl" name="plazo">${opts(['En plazo', 'Con retraso'], v('plazo', 'En plazo'))}</select></div>
      </div>
      <fieldset class="q-check"><legend>Q1 Arranque y Q2 Control pre-entrega</legend>
        <label><input type="checkbox" name="q1"${v('q1', false) ? ' checked' : ''}> Q1: briefing revisado antes de empezar</label>
        ${Q_CHECK.map((c, i) => `<label><input type="checkbox" name="c${i}"${e ? (e.check[i] ? ' checked' : '') : ''}> ${i + 1}. ${esc(c)}</label>`).join('')}</fieldset>
      <fieldset class="q-check"><legend>Q3 Encuesta de cierre (si ya la ha respondido)</legend><div class="grid2">
        <div class="fld"><label for="qe-sat">Satisfacción (1-5)</label><select id="qe-sat" name="sat"><option value="">Sin respuesta</option>${[5, 4, 3, 2, 1].map(n => `<option${String(v('sat', '')) === String(n) ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="fld"><label for="qe-nps">Recomendación, NPS (0-10)</label><select id="qe-nps" name="nps"><option value="">Sin respuesta</option>${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(n => `<option${String(v('nps', '')) === String(n) ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="fld" style="grid-column:1/-1"><label for="qe-com">Comentario del cliente</label><textarea id="qe-com" name="comentario" rows="2" maxlength="1500">${esc(v('comentario', ''))}</textarea></div></div></fieldset>
      <p class="small muted">Si un punto del checklist falla, la persona responsable corrige antes de entregar. Si se entrega con fallos o con retraso, se abre una acción de mejora.</p>
      <button class="btn" type="submit">Guardar evaluación</button> <button type="button" class="linkbtn" data-a="q-cancelar">Cancelar</button>${e ? ' <button type="button" class="linkbtn danger" data-a="q-borrar-eval" data-id="' + e.id + '">Borrar</button>' : ''}</form>`;
  }
  function qAcciones() {
    const ac = db.quality.acciones;
    return `<form id="q-acc" class="card-a q-acc-form"><h3>Nueva acción de mejora</h3><div class="grid2">
        <div class="fld"><label for="qa-o">Origen</label><input id="qa-o" name="origen" maxlength="60" placeholder="INC-2026-004, evaluación, revisión mensual…" required></div>
        <div class="fld"><label for="qa-l">Fecha límite</label><input id="qa-l" name="limite" type="date" value="${sumaDias(hoy(), 14)}" required></div>
        <div class="fld" style="grid-column:1/-1"><label for="qa-d">Qué se va a cambiar</label><input id="qa-d" name="desc" maxlength="300" required></div>
        <div class="fld"><label for="qa-r">Responsable</label><input id="qa-r" name="resp" value="Alexandre Iglesias" maxlength="80"></div></div>
        <button class="btn" type="submit">Añadir acción</button></form>
      ${ac.length ? `<table class="tbl stack"><thead><tr><th>Origen</th><th>Acción</th><th>Responsable</th><th>Límite</th><th>Estado</th></tr></thead><tbody>${ac.map(a => `<tr><td class="mono">${esc(a.origen)}</td><td>${esc(a.desc)}${a.eficacia ? `<small>Eficacia: ${esc(a.eficacia)}</small>` : ''}</td><td>${esc(a.resp)}</td>
        <td${a.limite < hoy() && (a.estado === 'Abierta' || a.estado === 'En curso') ? ' class="late"' : ''}>${fecha(a.limite)}</td><td><select data-a="q-acc-estado" data-id="${a.id}" aria-label="Estado">${opts(Q_ACC, a.estado)}</select></td></tr>`).join('')}</tbody></table>`
        : '<p class="muted">No hay acciones de mejora.</p>'}
      <p class="small muted">Una acción pasa a «Verificada» cuando, pasado un tiempo, se comprueba que el problema no ha vuelto a ocurrir.</p>`;
  }

  function qClick(t, a) {
    const tk = ui.tSel ? db.tickets.find(x => x.id === ui.tSel) : null;
    switch (a) {
      case 't-nuevo': ui.tAlta = true; ui.tSel = null; pintar(); setTimeout(() => $('#ta-tit')?.focus(), 0); return true;
      case 't-volver': ui.tAlta = false; ui.tSel = null; pintar(); return true;
      case 't-abrir': ui.tSel = t.dataset.id; pintar(); window.scrollTo({ top: 0 }); return true;
      case 't-archivar': if (tk) { tk.estado = 'Cerrado'; tHist(tk, 'estado', 'Estado: Cerrado'); refrescar(); } return true;
      case 't-reabrir': if (tk) { tk.estado = 'En curso'; tk.resuelto = ''; tHist(tk, 'estado', 'Reabierto: En curso'); refrescar(); } return true;
      case 't-borrar': if (tk && confirmar(t, 'Pulsa otra vez para borrar')) { db.tickets = db.tickets.filter(x => x !== tk); ui.tSel = null; refrescar(); alerta('Ticket borrado.'); } return true;
      case 'q-tab': ui.qTab = t.dataset.k; ui.qAlta = false; pintar(); return true;
      case 'q-nueva': ui.qAlta = true; ui.qEdit = null; pintar(); return true;
      case 'q-editar': ui.qAlta = true; ui.qEdit = t.dataset.id; pintar(); window.scrollTo({ top: 0 }); return true;
      case 'q-cancelar': ui.qAlta = false; ui.qEdit = null; pintar(); return true;
      case 'q-borrar-eval': if (confirmar(t, 'Pulsa otra vez para borrar')) { db.quality.evals = db.quality.evals.filter(x => x.id !== t.dataset.id); ui.qAlta = false; ui.qEdit = null; refrescar(); } return true;
      case 'q-q4': { const e = db.quality.evals.find(x => x.id === t.dataset.id); if (e) { e.q4 = true; refrescar(); alerta('Seguimiento a 90 días registrado.'); } return true; }
    }
    return false;
  }
  function qChange(t) {
    if (t.id === 't-est') { ui.tEst = t.value; pintar(); return true; }
    if (t.id === 't-prio') { ui.tPrio = t.value; pintar(); return true; }
    if (t.dataset.a === 'q-acc-estado') { const a = db.quality.acciones.find(x => x.id === t.dataset.id); if (a) { a.estado = t.value; if (t.value === 'Verificada' && !a.eficacia) a.eficacia = 'Comprobada el ' + fecha(hoy()); refrescar(); } return true; }
    const tk = ui.tSel && db.tickets.find(x => x.id === ui.tSel);
    if (tk && t.dataset.t) {
      const k = t.dataset.t, antes = tk[k]; tk[k] = t.value;
      if (k === 'estado') { tHist(tk, 'estado', 'Estado: ' + t.value); if (antes === 'Abierto' && !tk.primeraResp && t.value !== 'Abierto') tk.primeraResp = new Date().toISOString(); if (t.value === 'Resuelto' && !tk.resuelto) tk.resuelto = new Date().toISOString(); }
      if (k === 'prio') tHist(tk, 'estado', 'Prioridad: ' + T_PRIO[t.value].n);
      refrescar(); return true;
    }
    return false;
  }
  function qSubmit(f) {
    const d = Object.fromEntries(new FormData(f));
    if (f.id === 't-alta') {
      const tk = nuevoTicket({ cid: d.cid, titulo: d.titulo.trim(), desc: d.desc.trim(), tipo: d.tipo, origen: d.origen, prio: d.prio, resp: d.resp.trim() || 'Alexandre Iglesias' });
      db.tickets.push(tk); ui.tAlta = false; ui.tSel = tk.id; refrescar(); alerta(`Ticket ${tk.num} abierto.`); return true;
    }
    if (f.id === 't-nota') { const tk = db.tickets.find(x => x.id === ui.tSel); if (tk) { tHist(tk, d.tipo === 'respuesta' ? 'respuesta' : 'nota', (d.tipo === 'respuesta' ? 'Respuesta al cliente: ' : '') + d.txt.trim()); refrescar(); } return true; }
    if (f.id === 't-cerrar') {
      const tk = db.tickets.find(x => x.id === ui.tSel); if (!tk) return true;
      Object.assign(tk, { estado: 'Resuelto', resuelto: new Date().toISOString(), causa: d.causa, accion: d.accion.trim(), satRes: d.satRes });
      if (!tk.primeraResp) tk.primeraResp = tk.resuelto;
      tHist(tk, 'cierre', `Resuelto. Causa raíz: ${d.causa}. Acción correctora: ${d.accion.trim()}`);
      if (d.mejora) db.quality.acciones.push({ id: uid(), origen: tk.num, desc: d.accion.trim(), resp: tk.resp, limite: sumaDias(hoy(), 14), estado: 'Abierta', eficacia: '' });
      refrescar(); alerta(d.mejora ? 'Resuelto. Se ha creado una acción de mejora en Quality.' : 'Ticket resuelto.'); return true;
    }
    if (f.id === 'q-eval') {
      const datos = { cid: d.cid, serv: d.serv.trim(), f: d.f, importe: +d.importe || 0, horasPrev: +d.horasPrev || 0, horasReal: +d.horasReal || 0, rondas: +d.rondas || 0, plazo: d.plazo,
        q1: !!d.q1, check: Q_CHECK.map((_, i) => !!d['c' + i]), sat: d.sat, nps: d.nps, comentario: d.comentario.trim() };
      let e = db.quality.evals.find(x => x.id === f.dataset.id);
      if (e) Object.assign(e, datos); else { e = { id: uid(), q4: false, ...datos }; db.quality.evals.push(e); }
      const fallos = e.check.filter(x => !x).length;
      if ((fallos || e.plazo === 'Con retraso') && !f.dataset.id) db.quality.acciones.push({ id: uid(), origen: 'Evaluación Quality', desc: `Revisar ${e.serv} (${cliNombre(e.cid)}): ${fallos ? fallos + ' puntos del checklist sin cumplir' : ''}${fallos && e.plazo === 'Con retraso' ? ' y ' : ''}${e.plazo === 'Con retraso' ? 'entrega con retraso' : ''}.`, resp: 'Alexandre Iglesias', limite: sumaDias(hoy(), 14), estado: 'Abierta', eficacia: '' });
      ui.qAlta = false; ui.qEdit = null; ui.qTab = 'evals'; refrescar(); alerta('Evaluación guardada.'); return true;
    }
    if (f.id === 'q-acc') { db.quality.acciones.push({ id: uid(), origen: d.origen.trim(), desc: d.desc.trim(), resp: d.resp.trim(), limite: d.limite, estado: 'Abierta', eficacia: '' }); refrescar(); alerta('Acción añadida.'); return true; }
    return false;
  }

  // ---------------- Eventos ----------------
  const cli = () => db.clientes.find(c => c.id === ui.sel);
  const refrescar = () => { guardar(); pintar(); };
  async function onClick(e) {
    const ck = e.target.closest('#editor .chk');
    if (ck) { ck.textContent = ck.textContent.trim() === '☐' ? '☒' : '☐'; leerEditor(); guardarBorrador(); return; }
    const t = e.target.closest('[data-a], [data-v], [data-close]');
    if (!t) { if (e.target.id === 'modal') cerrarModal(); return; }
    if (t.dataset.close !== undefined) return cerrarModal();
    if (t.dataset.v) { ui.vista = t.dataset.v; ui.sel = null; ui.alta = false; ui.trabajo = null; ui.tSel = null; ui.tAlta = false; ui.qAlta = false; return pintar(); }
    const a = t.dataset.a, c = cli();
    if (a && /^[tq]-/.test(a) && qClick(t, a)) return;
    switch (a) {
      case 'nuevo': ui.alta = true; ui.sel = null; pintar(); window.scrollTo({ top: 0 }); setTimeout(() => $('#a-nombre')?.focus(), 0); break;
      case 'cancelar-alta': ui.alta = false; pintar(); break;
      case 'abrir': ui.sel = t.dataset.id; ui.tab = 'ficha'; pintar(); window.scrollTo({ top: 0 }); break;
      case 'volver': ui.sel = null; ui.alta = false; pintar(); break;
      case 'tab': ui.tab = t.dataset.t; pintar(); break;
      case 'rec-hecho': { const r = recLista(t.dataset.cid).find(x => x.id === t.dataset.id); if (r) { r.hecho = !r.hecho; r.fh = r.hecho ? hoy() : ''; } refrescar(); break; }
      case 'rec-borrar': if (confirmar(t, '¿Borrar?')) { const l = recLista(t.dataset.cid); l.splice(l.findIndex(x => x.id === t.dataset.id), 1); refrescar(); } break;
      case 'rec-posponer': { const r = recLista(t.dataset.cid).find(x => x.id === t.dataset.id); if (r) r.f = sumaDias(r.f < hoy() ? hoy() : r.f, 1); refrescar(); alerta('Recordatorio pasado al ' + fecha(r.f) + '.'); break; }
      case 'rec-cliente': ui.vista = 'clientes'; ui.sel = t.dataset.id; ui.tab = 'recordatorios'; pintar(); window.scrollTo({ top: 0 }); break;
      case 'rec-atajo': { const i = document.getElementById(t.dataset.form + '-f'); if (i) i.value = sumaDias(hoy(), +t.dataset.d); break; }
      case 'cal-mes': { const [y, m] = (ui.calMes || hoy().slice(0, 7)).split('-').map(Number); const d = new Date(y, m - 1 + Number(t.dataset.d), 1); ui.calMes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; pintar(); break; }
      case 'cal-hoy': ui.calMes = ''; ui.calDia = hoy(); pintar(); break;
      case 'cal-dia': ui.calDia = t.dataset.f === ui.calDia ? '' : t.dataset.f; pintar(); if (ui.calDia && innerWidth < 900) $('.agenda')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'filtro-estado': ui.fEstado = ui.fEstado === t.dataset.e ? '' : t.dataset.e; pintar(); break;
      case 'borrar-ejemplos': { const ej = db.clientes.filter(x => x.ejemplo); for (const x of ej) for (const d of x.docs) if (idb) await idbDel(d.id); db.clientes = db.clientes.filter(x => !x.ejemplo); db.ejemplo = false; refrescar(); alerta('Ejemplos borrados.'); break; }
      case 'borrar-cliente': if (confirmar(t, '¿Seguro? Pulsa otra vez para eliminar')) { for (const d of c.docs) if (idb) await idbDel(d.id); db.clientes = db.clientes.filter(x => x.id !== c.id); ui.sel = null; refrescar(); alerta('Cliente eliminado.'); } break;
      case 'cualif': c.cualif[+t.dataset.i] = +t.dataset.n; refrescar(); break;
      case 'quitar-serv': c.servicios = c.servicios.filter(s => s.id !== t.dataset.id); refrescar(); break;
      case 'pres-nuevo': { const pr = nuevoPresupuesto(c, t.dataset.src === 'serv' ? presDeServicios(c) : [{ c: '', cant: 1, precio: 0 }]); refrescar(); modal(formPresupuesto(c, pr)); break; }
      case 'pres-editar': modal(formPresupuesto(c, c.presupuestos.find(x => x.id === t.dataset.id))); break;
      case 'pres-ver': modal(verPresupuesto(c, c.presupuestos.find(x => x.id === t.dataset.id))); break;
      case 'pres-add-linea': case 'pres-quitar-linea': { const form = $('#f-pres'); const pr = c.presupuestos.find(x => x.id === form.dataset.id); leerPres(form, pr); if (a === 'pres-add-linea') pr.lineas.push({ c: '', cant: 1, precio: 0 }); else pr.lineas.splice(+t.dataset.i, 1); guardar(); modal(formPresupuesto(c, pr)); break; }
      case 'pres-borrar': if (confirmar(t, 'Pulsa otra vez para eliminar')) { c.presupuestos = c.presupuestos.filter(x => x.id !== t.dataset.id); cerrarModal(); refrescar(); } break;
      case 'pres-doc': { const pr = c.presupuestos.find(x => x.id === t.dataset.id); const html = htmlPresupuesto(c, pr).replace('src="assets/', 'src="' + new URL('assets/', location.href).href);
        const ex = c.docs.find(d => d.presupuesto === pr.id);
        if (ex) { ex.html = html; ex.size = html.length; ex.f = hoy(); } else c.docs.push({ id: uid(), nombre: `${codigo(c)} · Presupuesto ${pr.num}.html`, size: html.length, tipo: 'text/html', cat: 'Propuesta', f: hoy(), html, presupuesto: pr.id });
        if (pr.estado === 'Borrador') pr.estado = 'Enviado';
        cerrarModal(); refrescar(); alerta(ex ? 'Presupuesto actualizado en Documentos → Propuesta.' : 'Presupuesto guardado en Documentos → Propuesta.'); break; }
      case 'pres-facturar': { const pr = c.presupuestos.find(x => x.id === t.dataset.id); const f = nuevaFactura(c, pr.lineas.map(l => ({ ...l }))); f.iva = pr.iva; ui.tab = 'facturacion'; refrescar(); modal(formFactura(c, f)); alerta('Factura creada desde el presupuesto ' + pr.num + '.'); break; }
      case 'factura-desde-servicios': { const f = nuevaFactura(c, c.servicios.map(s => ({ c: (SERV.find(v => v.id === s.sid) || {}).n || s.sid, cant: 1, precio: Number(s.precio) }))); ui.tab = 'facturacion'; refrescar(); modal(formFactura(c, f)); break; }
      case 'nueva-factura': { const f = nuevaFactura(c, [{ c: '', cant: 1, precio: 0 }]); refrescar(); modal(formFactura(c, f)); break; }
      case 'editar-factura': modal(formFactura(c, c.facturas.find(f => f.id === t.dataset.id))); break;
      case 'ver-factura': modal(verFactura(c, c.facturas.find(f => f.id === t.dataset.id))); break;
      case 'add-linea': case 'quitar-linea': { const form = $('#f-fact'); const f = c.facturas.find(x => x.id === form.dataset.id); leerFactura(form, f); if (a === 'add-linea') f.lineas.push({ c: '', cant: 1, precio: 0 }); else f.lineas.splice(+t.dataset.i, 1); guardar(); modal(formFactura(c, f)); break; }
      case 'borrar-factura': if (confirmar(t, 'Pulsa otra vez para eliminar')) { c.facturas = c.facturas.filter(f => f.id !== t.dataset.id); cerrarModal(); refrescar(); } break;
      case 'imprimir': imprimir(); break;
      case 'bib-desde-cliente': ui.vista = 'biblioteca'; ui.bCli = c.id; ui.trabajo = null; ui.sel = null; pintar(); window.scrollTo({ top: 0 }); break;
      case 'editar-doc': { const d = c.docs.find(x => x.id === t.dataset.id); abrirTrabajo(d.plantilla, c.id, d); break; }
      case 'ver-doc': { const d = c.docs.find(x => x.id === t.dataset.id); if (d.html != null) { abrirHTML(docStandalone(d.nombre, d.html), d.nombre); break; } const blob = idb && await idbGet(d.id); if (!blob) return alerta('No se encuentra el archivo en este navegador.'); const url = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = url; l.download = d.nombre; l.target = '_blank'; l.rel = 'noopener'; l.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); break; }
      case 'borrar-doc': if (confirmar(t, '¿Borrar?')) { if (idb) await idbDel(t.dataset.id); c.docs = c.docs.filter(d => d.id !== t.dataset.id); refrescar(); } break;
      case 'borrar-hora': c.horas = c.horas.filter(h => h.id !== t.dataset.id); refrescar(); break;
      case 'borrar-nota': c.notas = c.notas.filter(n => n.id !== t.dataset.id); refrescar(); break;
      case 'exportar': exportar(); break;
      case 'b-tipo': ui.bTipo = t.dataset.k; pintar(); break;
      case 'b-abrir': if (ui.trabajo) { leerEditor(); guardarBorrador(true); } abrirTrabajo(t.dataset.id, (ui.trabajo && ui.trabajo.cid) || ui.bCli || '', null); break;
      case 'b-volver': guardarBorrador(true); ui.trabajo = null; pintar(); break;
      case 'b-rellenar': { leerEditor(); ui.trabajo.html = rellenar(ui.trabajo.html, db.clientes.find(x => x.id === ui.trabajo.cid)); guardarBorrador(); pintar(); alerta('Datos actualizados.'); break; }
      case 'b-restaurar': if (confirmar(t, 'Se perderán tus cambios. Pulsa otra vez')) { ui.trabajo.html = rellenar(plantillaHTML(ui.trabajo.pid), db.clientes.find(x => x.id === ui.trabajo.cid)); borrarBorrador(); pintar(); } break;
      case 'b-enviar': enviarACliente(); break;
      case 'b-imprimir': leerEditor(); abrirHTML(docStandalone(plant(ui.trabajo.pid).titulo, ui.trabajo.html, true), 'documento.html'); break;
      case 'b-descargar': { leerEditor(); const pl = plant(ui.trabajo.pid); descargar(docStandalone(pl.titulo, ui.trabajo.html), `${pl.id} ${pl.titulo}.html`); break; }
      case 'b-guardar-plantilla': if (confirmar(t, 'Cambia la plantilla para todos. Pulsa otra vez')) { leerEditor(); db.plantillas = db.plantillas || {}; db.plantillas[ui.trabajo.pid] = desrellenar(ui.trabajo.html); guardar(); alerta('Plantilla de la biblioteca actualizada.'); } break;
      case 'b-original': if (confirmar(t, 'Pulsa otra vez para volver al original')) { delete (db.plantillas || {})[ui.trabajo.pid]; guardar(); ui.trabajo.html = rellenar(plantillaHTML(ui.trabajo.pid), db.clientes.find(x => x.id === ui.trabajo.cid)); pintar(); alerta('Plantilla original restaurada.'); } break;
      case 'b-empresa-guardar': { const f = $('#b-empresa'); db.empresa = Object.fromEntries(new FormData(f)); guardar(); alerta('Datos de Factoría Lab guardados.'); break; }
      case 'fuente': ui.fuente = t.dataset.k; pintar(); break;
      case 'rango': ui.rango = +t.dataset.n; pintar(); break;
      case 'borrar-stats': if (confirmar(t, 'Pulsa otra vez para borrar')) { try { localStorage.removeItem('fl-stats'); } catch (er) {} pintar(); } break;
    }
  }
  const confirmar = (btn, txt) => { if (btn.dataset.armed) return true; btn.dataset.armed = '1'; const o = btn.textContent; btn.textContent = txt; setTimeout(() => { if (btn.isConnected) { btn.textContent = o; delete btn.dataset.armed; } }, 3000); return false; };
  const nuevaFactura = (c, lineas) => {
    const venc = new Date(); venc.setDate(venc.getDate() + 15);
    const f = { id: uid(), num: `F-${new Date().getFullYear()}-${String(++db.factSeq).padStart(4, '0')}`, fecha: hoy(), vence: `${venc.getFullYear()}-${String(venc.getMonth() + 1).padStart(2, '0')}-${String(venc.getDate()).padStart(2, '0')}`, estado: 'Borrador', iva: 21, lineas };
    c.facturas.push(f); return f;
  };
  const leerFactura = (form, f) => {
    f.fecha = form.fecha.value; f.vence = form.vence.value; f.iva = Number(form.iva.value);
    f.lineas = f.lineas.map((l, i) => ({ c: form['c' + i]?.value ?? l.c, cant: Number(form['q' + i]?.value ?? l.cant), precio: Number(form['p' + i]?.value ?? l.precio) }));
  };
  function onChange(e) {
    const t = e.target, c = cli();
    if ((ui.vista === 'incidencias' || ui.vista === 'quality') && qChange(t)) return;
    if (t.id === 'f-estado') { ui.fEstado = t.value; return pintar(); }
    if (t.id === 'cal-ver') { ui.calVer = t.checked ? 'todos' : 'pendientes'; return pintar(); }
    if (t.id === 'f-seg') { ui.fSeg = t.value; return pintar(); }
    if (t.id === 'f-cat') { ui.fCat = t.value; return pintar(); }
    if (t.id === 'importar') return importar(t.files[0]);
    if (t.id === 'b-area') { ui.bArea = t.value; return pintar(); }
    if (t.id === 'b-cli') { ui.bCli = t.value; return pintar(); }
    if (t.id === 'w-cli') { leerEditor(); guardarBorrador(true); const prev = ui.trabajo; ui.bCli = t.value; const bor = (db.borradores || {})[clave(prev.pid, t.value)]; ui.trabajo = { ...prev, cid: t.value, docId: null, html: bor ? bor.html : rellenar(prev.html, db.clientes.find(x => x.id === t.value)) }; return pintar(); }
    if (t.id === 'w-cat') { ui.trabajo.cat = t.value; return; }
    if (!c) return;
    if (t.dataset.f) { c[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; guardar(); if (['estado', 'segmento', 'social', 'alta'].includes(t.dataset.f)) pintar(); return; }
    if (t.dataset.a === 'fase') { c.fases[+t.dataset.i][+t.dataset.j] = t.checked; return refrescar(); }
    if (t.id === 'pp-cat' && t.value) { const form = $('#f-pres'); const pr = c.presupuestos.find(x => x.id === form.dataset.id); leerPres(form, pr); const sv = SERV.find(x => x.id === t.value); pr.lineas = pr.lineas.filter(l => l.c || l.precio); pr.lineas.push({ c: sv.n + (sv.per ? ' (mensual)' : ''), cant: 1, precio: c.social ? Math.round(sv.p * 75) / 100 : sv.p }); guardar(); return modal(formPresupuesto(c, pr)); }
    if (t.dataset.a === 'pres-estado') { const pr = c.presupuestos.find(x => x.id === t.dataset.id); pr.estado = t.value; if (t.value === 'Aceptado') { c.fases[3][0] = true; c.servicios.forEach(s => { if (s.estado === 'Propuesto') s.estado = 'Aceptado'; }); alerta('Aceptación registrada en el proceso.'); } return refrescar(); }
    if (t.dataset.a === 'serv-estado') { c.servicios.find(s => s.id === t.dataset.id).estado = t.value; return guardar(); }
    if (t.dataset.a === 'fact-estado') { c.facturas.find(f => f.id === t.dataset.id).estado = t.value; return refrescar(); }
  }
  function onInput(e) {
    const t = e.target;
    if (t.id === 'editor') { leerEditor(); clearTimeout(onInput.tm); onInput.tm = setTimeout(guardarBorrador, 700); const s = $('#w-estado'); if (s) s.textContent = 'Guardando borrador…'; return; }
    if (t.id === 'b-q') { ui.bQ = t.value; const pos = t.selectionStart; pintar(); const n = $('#b-q'); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.id === 't-q') { ui.tQ = t.value; const pos = t.selectionStart; pintar(); const n = $('#t-q'); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.id === 'f-q') { ui.q = t.value; const pos = t.selectionStart; pintar(); const n = $('#f-q'); n.focus(); n.setSelectionRange(pos, pos); return; }
    const c = cli();
    if (c && t.dataset.f && t.type !== 'checkbox' && t.tagName !== 'SELECT') { c[t.dataset.f] = t.value; guardar(); if (t.dataset.f === 'nombre') { const h = $('.f-head h2'); if (h) h.textContent = t.value || 'Nuevo cliente'; } }
  }
  async function onSubmit(e) {
    e.preventDefault();
    const f = e.target, c = cli();
    if (/^[tq]-/.test(f.id) && qSubmit(f)) return;
    if (f.id === 'alta') {
      const d = Object.fromEntries(new FormData(f));
      if (!d.nombre.trim()) { $('#alta-msg').textContent = 'El nombre es obligatorio.'; $('#a-nombre').focus(); return; }
      if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) { $('#alta-msg').textContent = 'Revisa el correo electrónico.'; return; }
      const n = nuevoCliente({ nombre: d.nombre.trim(), nif: d.nif.trim(), contacto: d.contacto.trim(), email: d.email.trim(), tel: d.tel.trim(), sector: d.sector.trim(), dir: d.dir.trim(),
        segmento: d.segmento, origen: d.origen, social: !!d.social, consentimiento: !!d.consentimiento });
      n.fases[0][0] = true; // ficha creada
      if (d.sid) { const sv = SERV.find(x => x.id === d.sid); if (sv) n.servicios.push({ id: uid(), sid: sv.id, precio: n.social ? Math.round(sv.p * 75) / 100 : sv.p, horasPrev: sv.h, estado: 'Propuesto' }); }
      if (d.nota.trim()) n.notas.push({ id: uid(), f: hoy(), t: d.nota.trim() });
      db.clientes.unshift(n); ui.alta = false; ui.sel = n.id; ui.tab = 'proceso'; refrescar(); window.scrollTo({ top: 0 }); alerta(`Cliente ${codigo(n)} dado de alta.`); return;
    }
    if (f.id === 'add-serv') { const s = SERV.find(x => x.id === f.sid.value); let p = f.precio.value !== '' ? Number(f.precio.value) : s.p; if (f.precio.value === '' && c.social) p = Math.round(p * 0.75 * 100) / 100; c.servicios.push({ id: uid(), sid: s.id, precio: p, horasPrev: s.h, estado: 'Propuesto' }); refrescar(); }
    if (f.id === 'add-hora') { c.horas.push({ id: uid(), f: f.f.value, tarea: f.tarea.value.trim(), h: Number(f.h.value) }); refrescar(); }
    if (f.id === 'add-rec' || f.id === 'add-rec-cal') {
      const d = Object.fromEntries(new FormData(f)); if (!d.t.trim() || !d.f) return;
      const cid = f.id === 'add-rec' ? c.id : d.cid;
      recLista(cid).push({ id: uid(), f: d.f, h: d.h || '', tipo: d.tipo, t: d.t.trim(), hecho: false, creado: hoy() });
      if (f.id === 'add-rec-cal') { ui.calDia = d.f; ui.calMes = d.f.slice(0, 7); }
      refrescar(); alerta('Recordatorio añadido para el ' + fecha(d.f) + '.'); return;
    }
    if (f.id === 'add-nota') { c.notas.push({ id: uid(), f: hoy(), t: f.t.value.trim() }); refrescar(); }
    if (f.id === 'add-doc') {
      if (!idb) return alerta('Este navegador no permite guardar archivos.');
      if (!idb) return alerta('Este navegador no permite guardar archivos aquí. Prueba abriendo la web en una pestaña normal.');
      for (const file of f.file.files) { const id = uid(); await idbPut(id, file); c.docs.push({ id, nombre: file.name, size: file.size, tipo: file.type, cat: f.cat.value, f: hoy() }); }
      refrescar(); alerta('Documento guardado.');
    }
    if (f.id === 'f-pres') { const pr = c.presupuestos.find(x => x.id === f.dataset.id); leerPres(f, pr); guardar(); modal(verPresupuesto(c, pr)); pintar(); alerta('Presupuesto guardado.'); return; }
    if (f.id === 'f-fact') { const fa = c.facturas.find(x => x.id === f.dataset.id); leerFactura(f, fa); cerrarModal(); refrescar(); alerta('Factura guardada.'); }
  }
  function imprimir() {
    const html = $('#invoice').outerHTML;
    const w = window.open('', '_blank');
    if (!w) return alerta('El navegador ha bloqueado la ventana de impresión.');
    w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Factura</title><link rel="stylesheet" href="css/styles.css"><link rel="stylesheet" href="css/admin.css"></head><body class="print">${html}<script>setTimeout(()=>print(),400)<\/script></body></html>`);
    w.document.close();
  }
  function exportar() {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `factoria-lab-clientes-${hoy()}.json`; a.click();
    alerta('Copia descargada. Los archivos adjuntos no se incluyen.');
  }
  function importar(file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => { try { const d = JSON.parse(r.result); if (!d || typeof d !== 'object' || !Array.isArray(d.clientes)) throw 0;
        // Limpia todo el HTML que trae la copia antes de usarla
        d.clientes.forEach(c => { if (!c || typeof c !== 'object') throw 0; (c.docs || []).forEach(x => { if (x && typeof x.html === 'string') x.html = limpiarHTML(x.html); }); ['facturas', 'presupuestos', 'servicios', 'docs', 'recordatorios'].forEach(k => { if (c[k] != null && !Array.isArray(c[k])) throw 0; }); });
        Object.keys(d.plantillas || {}).forEach(k => { d.plantillas[k] = limpiarHTML(String(d.plantillas[k])); });
        Object.values(d.borradores || {}).forEach(b => { if (b && typeof b.html === 'string') b.html = limpiarHTML(b.html); });
        db = d; refrescar(); alerta('Copia importada.'); } catch (er) { alerta('El archivo no es una copia válida.'); } };
    r.readAsText(file);
  }
  // Sesión ya abierta (al final, cuando todo está definido)
  try { if (sessionStorage.getItem('fl-admin') === '1') entrar(); } catch (e) {}
}
