/* Factoría Lab · Área de cliente (versión de demostración)
   Todo funciona en el navegador con datos de ejemplo. Antes de usarla con clientes reales
   necesita un servidor con acceso seguro (usuarios, contraseñas cifradas y datos protegidos). */
(() => {
  const root = document.getElementById('cli');
  if (!root) return;

  // ---------- Utilidades ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
  const rel = n => { const d = new Date(hoy); d.setDate(d.getDate() + n); return d; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fLarga = d => `${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}`;
  const fCorta = s => { const d = new Date(s + 'T12:00:00'); return `${d.getDate()} ${MES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const track = (a, b) => window.flTrack && window.flTrack(a, b);

  // ---------- Acceso de demostración ----------
  // Usuario de demostración. Se guarda el resumen SHA-256 de la contraseña, no la contraseña.
  const USUARIOS = { 'senait mi amor': '7a64ce427ce0ca963ce9c3ab0da2db27c1f3ac9620444e1b4312422af8e093b9' };
  async function sha256(t) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  async function comprobar(u, p) {
    const user = u.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!(user in USUARIOS)) return false;
    if (window.crypto && crypto.subtle) return (await sha256(p)) === USUARIOS[user];
    return false; // sin conexión segura (HTTPS) el navegador no permite comprobar la contraseña
  }

  // ---------- Datos de ejemplo de la clienta ----------
  const D = {
    nombre: 'Senait', empresa: 'Atelier Lumbre', sector: 'Moda sostenible · taller y tienda online', alta: iso(rel(-142)),
    gestor: { nombre: 'Alexandre Iglesias', rol: 'Tu consultor', ini: 'AI' },
    plan: { nombre: 'Acompañamiento estándar', horas: 8, usadas: 5.5, cuota: 400, renueva: iso(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1)) },
    proxima: { d: rel(4), h: '10:30', t: 'Sesión mensual de seguimiento', modo: 'Videollamada' },
    kpis: [
      { t: 'Ventas online', v: '+38 %', s: 'frente al trimestre anterior', serie: [12, 14, 13, 17, 19, 18, 23, 26, 25, 29, 31, 33] },
      { t: 'Seguidores en Instagram', v: '4.812', s: '+611 desde el alta', serie: [42, 43, 43, 44, 45, 45, 46, 46, 47, 47, 48, 48] },
      { t: 'Consultas por la web', v: '27', s: 'este mes · 9 el primer mes', serie: [9, 11, 10, 14, 15, 18, 17, 20, 22, 21, 25, 27] }
    ],
    servicios: [
      { id: 's1', area: 'Gestión y organización', t: 'Acompañamiento estándar · 8 h/mes', tipo: 'Mensual', estado: 'Activo', precio: '400 €/mes + IVA', prog: 69,
        desc: 'Sesión mensual, revisión de números y prioridades, y apoyo por mensaje entre sesiones.',
        fases: [['Diagnóstico inicial', 1], ['Plan de 90 días', 1], ['Seguimiento mensual', 0.6], ['Revisión trimestral', 0]],
        entregas: [['Informe de diagnóstico 360°', iso(rel(-135))], ['Plan de 90 días', iso(rel(-120))], ['Acta de la sesión de noviembre', iso(rel(-26))]] },
      { id: 's2', area: 'Branding y marketing digital', t: 'Monitorización mensual de redes y web', tipo: 'Mensual', estado: 'Activo', precio: '350 €/mes + IVA', prog: 45,
        desc: 'Seguimiento de redes, web y reseñas con un informe breve cada mes y tres recomendaciones.',
        fases: [['Configuración de métricas', 1], ['Informe mensual', 0.45], ['Recomendaciones', 0]],
        entregas: [['Informe de octubre', iso(rel(-42))], ['Informe de noviembre', iso(rel(-11))]] },
      { id: 's3', area: 'Comunicación estratégica', t: 'Storytelling: relato de marca', tipo: 'Proyecto', estado: 'Completado', precio: '590 € + IVA', prog: 100,
        desc: 'Encontramos la historia del taller y la convertimos en textos para web, redes y etiquetas.',
        fases: [['Escucha', 1], ['Personaje', 1], ['Relato', 1], ['Uso', 1]],
        entregas: [['Relato de marca (versión 30 s y 2 min)', iso(rel(-70))], ['Textos para web y etiquetas', iso(rel(-63))]] }
    ],
    actividad: [
      [-1, 'Informe', 'Hemos subido el informe de noviembre de redes y web.'],
      [-3, 'Mensaje', 'Alexandre te ha respondido sobre la campaña de Navidad.'],
      [-11, 'Factura', 'Emitida la factura FL-2026-118 (cuota de diciembre).'],
      [-26, 'Sesión', 'Sesión mensual: 1 h 30 min. Acta disponible.']
    ],
    facturas: [
      { n: 'FL-2026-118', c: 'Cuotas de diciembre: acompañamiento y monitorización', f: iso(rel(-11)), v: iso(rel(19)), base: 750, est: 'Pendiente' },
      { n: 'FL-2026-104', c: 'Cuotas de noviembre: acompañamiento y monitorización', f: iso(rel(-41)), v: iso(rel(-11)), base: 750, est: 'Pagada' },
      { n: 'FL-2026-091', c: 'Cuotas de octubre: acompañamiento y monitorización', f: iso(rel(-72)), v: iso(rel(-42)), base: 750, est: 'Pagada' },
      { n: 'FL-2026-078', c: 'Storytelling: relato de marca', f: iso(rel(-63)), v: iso(rel(-33)), base: 590, est: 'Pagada' },
      { n: 'FL-2026-065', c: 'Diagnóstico 360°', f: iso(rel(-140)), v: iso(rel(-140)), base: 199, est: 'Pagada' }
    ],
    presupuestos: [
      { n: 'P-2026-052', c: 'Storytelling: historias de clientes (3)', f: iso(rel(-5)), v: iso(rel(25)), base: 450, est: 'Pendiente de aceptar',
        lineas: [['Entrevistas a 3 clientas', 180], ['Redacción de 3 historias con fotos', 220], ['Adaptación a redes y web', 50]] },
      { n: 'P-2026-031', c: 'Monitorización mensual de redes y web', f: iso(rel(-60)), v: iso(rel(-30)), base: 350, est: 'Aceptado', lineas: [['Cuota mensual', 350]] }
    ],
    mensajes: [
      { de: 'fl', t: 'Hola, Senait. Ya tienes el informe de noviembre en Servicios. Lo más destacado: las fichas con la historia de cada prenda convierten el doble.', f: -3, h: '09:14' },
      { de: 'yo', t: '¡Qué bien! ¿Podemos preparar algo para la campaña de Navidad?', f: -3, h: '11:02' },
      { de: 'fl', t: 'Claro. Te propongo contar tres historias de clientas que regalan piezas del taller. Te he dejado el presupuesto en Facturas y presupuestos. Lo vemos en la sesión del ' + fLarga(rel(4)) + '.', f: -3, h: '12:40' }
    ]
  };
  const CAT_RECURSOS = ['Todos', 'Guías', 'Plantillas', 'Checklists', 'Storytelling', 'Herramientas'];
  const RECURSOS = [
    { c: 'Storytelling', t: 'Las 5 preguntas para encontrar tu historia', d: 'Responde estas preguntas antes de escribir una sola línea sobre tu marca.', min: 10,
      b: ['¿Qué problema viste que nadie resolvía bien cuando empezaste?', '¿Qué haces de una forma que a otros les parecería exagerada?', '¿Qué cliente recuerdas y por qué?', '¿Qué objeto, lugar o costumbre resume tu negocio?', '¿Qué cambia en la vida de tu cliente después de comprarte?'] },
    { c: 'Storytelling', t: 'Plantilla de relato de marca en 30 segundos', d: 'Personaje, conflicto, cambio y prueba en cuatro frases.', min: 15,
      b: ['Personaje: quién eres o quién es tu cliente, con un detalle concreto.', 'Conflicto: qué estaba mal o qué faltaba.', 'Cambio: qué hiciste distinto.', 'Prueba: un dato, una frase de cliente o una imagen que lo demuestre.', 'Léelo en voz alta: si no cabe en 30 segundos, quita adjetivos.'] },
    { c: 'Guías', t: 'Cómo leer tus números en 20 minutos al mes', d: 'Los cinco datos que miramos con todos nuestros clientes.', min: 20,
      b: ['Ventas del mes frente al mismo mes del año anterior.', 'Margen bruto: lo que queda después del coste directo.', 'Gastos fijos y su peso sobre las ventas.', 'Tesorería disponible para los próximos 90 días.', 'Cobros pendientes con más de 30 días.'] },
    { c: 'Guías', t: 'Guía rápida de reseñas en Google', d: 'Cómo pedirlas, cómo responderlas y qué no hacer nunca.', min: 12,
      b: ['Pide la reseña en el momento de mayor satisfacción, con un enlace directo.', 'Responde todas en menos de 48 horas, también las buenas.', 'Ante una crítica: agradece, reconoce, explica y ofrece un canal privado.', 'Nunca compres reseñas ni ofrezcas descuentos a cambio.', 'Revisa cada mes qué palabras se repiten: son tu posicionamiento real.'] },
    { c: 'Plantillas', t: 'Calendario editorial mensual', d: 'Una tabla sencilla para planificar redes sin agobio.', min: 5,
      b: ['Semana 1: historia (quién está detrás, cómo se hace).', 'Semana 2: producto o servicio, con un beneficio concreto.', 'Semana 3: prueba social (cliente, reseña, caso).', 'Semana 4: conversación (pregunta, encuesta, novedad).', 'Para cada publicación: fecha, canal, idea, texto, imagen, estado.'] },
    { c: 'Plantillas', t: 'Plantilla de propuesta comercial', d: 'La estructura de una página que usamos para cerrar más ventas.', min: 15,
      b: ['Lo que nos contaste (con tus palabras).', 'Lo que proponemos y por qué.', 'Qué recibes, cuándo y en qué formato.', 'Precio cerrado y forma de pago.', 'Siguiente paso con fecha.'] },
    { c: 'Checklists', t: 'Checklist de tu web en 15 puntos', d: 'Revisa lo básico antes de invertir en publicidad.', min: 15,
      b: ['Se entiende qué haces en 5 segundos.', 'Hay un único botón principal por página.', 'Carga en menos de 3 segundos en el móvil.', 'Tiene aviso legal, privacidad y cookies.', 'El formulario funciona y llega el correo.', 'Hay teléfono o WhatsApp visible.', 'Las fotos son propias y ligeras.', 'Cada página tiene título y descripción.', 'Hay reseñas o casos reales.', 'Los precios o rangos están claros.', 'Funciona con el modo oscuro del móvil.', 'Los enlaces externos abren bien.', 'Está conectada a Google Business.', 'Mide visitas sin cookies innecesarias.', 'Alguien la revisa una vez al mes.'] },
    { c: 'Checklists', t: 'Checklist de cierre de mes', d: 'Diez tareas para cerrar el mes ordenado.', min: 10,
      b: ['Emitir todas las facturas del mes.', 'Revisar cobros pendientes y reclamar.', 'Conciliar banco.', 'Guardar tickets y facturas de gasto.', 'Actualizar el panel de números.', 'Revisar stock o capacidad.', 'Responder reseñas pendientes.', 'Planificar el contenido del mes siguiente.', 'Apuntar 3 aprendizajes.', 'Elegir 1 prioridad para el mes que empieza.'] },
    { c: 'Herramientas', t: 'Calculadora de precio por hora', d: 'Calcula cuánto debes cobrar para cubrir costes y ganar lo que necesitas.', min: 8, calc: true,
      b: ['Suma lo que quieres ganar al año y tus gastos fijos anuales.', 'Divide entre las horas facturables reales (no las trabajadas).', 'Añade un margen del 15 al 25 % para imprevistos.'] },
    { c: 'Herramientas', t: 'Prompts de IA para pequeños negocios', d: 'Doce instrucciones probadas para ahorrar tiempo cada semana.', min: 10,
      b: ['«Resume estos correos y dime cuáles necesitan respuesta hoy.»', '«Convierte esta nota de voz en una propuesta de una página.»', '«Escribe 3 versiones de este post con tonos distintos.»', '«Detecta patrones en estas 50 reseñas.»', '«Prepara las preguntas para entrevistar a un cliente satisfecho.»', 'Regla de oro: revisa siempre datos, precios y nombres antes de publicar.'] },
    { c: 'Guías', t: 'Qué hacer en las primeras 24 h de una crisis', d: 'El protocolo básico de nuestro gabinete de crisis.', min: 8,
      b: ['Para y reúne los hechos antes de responder.', 'Nombra a una sola persona portavoz.', 'Reconoce lo que sea cierto, sin excusas.', 'Explica qué vas a hacer y cuándo.', 'Responde en el mismo canal donde empezó.', 'Documenta todo para aprender después.'] },
    { c: 'Storytelling', t: 'Cómo pedir una historia a un cliente', d: 'Guion de entrevista de 15 minutos y modelo de autorización.', min: 15,
      b: ['¿Cómo era tu situación antes de conocernos?', '¿Qué te hizo decidirte?', '¿Qué momento recuerdas del proceso?', '¿Qué ha cambiado desde entonces?', '¿Qué le dirías a alguien en tu situación?', 'Pide por escrito permiso para usar nombre, foto y texto.'] }
  ];

  // ---------- Estado ----------
  const ui = { vista: 'inicio', filtro: 'Todos', q: '', docTab: 'facturas' };
  const st = Object.assign({ msgs: D.mensajes, presu: {}, guardados: [] }, leer('fl-cli-demo', {}));
  const persist = () => guardar('fl-cli-demo', st);
  D.presupuestos.forEach(p => { if (st.presu[p.n]) p.est = st.presu[p.n]; });

  // ---------- Login ----------
  function login() {
    root.className = 'cli-login';
    root.innerHTML = `
      <div class="cl-hero" aria-hidden="true"><div class="cl-grid">${Array.from({ length: 48 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div></div>
      <div class="cl-login-in">
        <div class="cl-pitch">
          <p class="tag"><span class="sq"></span>Área de cliente</p>
          <h1>Todo tu proyecto,<br><em>en un solo sitio.</em></h1>
          <p class="lead">Tus servicios, tus avances, tus facturas y una línea directa con tu consultor. Sin buscar correos ni adjuntos.</p>
          <ul class="cl-feats"><li><b>01</b>Avance de cada servicio en tiempo real</li><li><b>02</b>Mensajes directos con el equipo</li><li><b>03</b>Facturas y presupuestos siempre a mano</li><li><b>04</b>Biblioteca de recursos gratuitos</li></ul>
        </div>
        <form class="cl-card" id="cl-form" autocomplete="off" novalidate>
          <h2>Entrar</h2>
          <p class="small muted">Para clientes con servicios mensuales.</p>
          <label for="cl-u">Usuario</label><input id="cl-u" name="u" autocomplete="username" required maxlength="60">
          <label for="cl-p">Contraseña</label>
          <div class="cl-pass"><input id="cl-p" name="p" type="password" autocomplete="current-password" required maxlength="60"><button type="button" class="linkbtn" id="cl-ver" aria-label="Mostrar contraseña">Ver</button></div>
          <button class="btn full" type="submit">Entrar en mi área</button>
          <p id="cl-err" class="cl-err" role="alert"></p>
          <p class="small muted cl-demo">Versión de demostración con datos ficticios. ¿Aún no eres cliente? <a href="contacto.html#cita">Reserva una llamada</a>.</p>
        </form>
      </div>`;
    let fallos = leer('fl-cli-fallos', { n: 0, hasta: 0 });
    $('#cl-ver').addEventListener('click', e => { const p = $('#cl-p'); p.type = p.type === 'password' ? 'text' : 'password'; e.target.textContent = p.type === 'password' ? 'Ver' : 'Ocultar'; });
    $('#cl-form').addEventListener('submit', async e => {
      e.preventDefault();
      const err = $('#cl-err');
      if (Date.now() < fallos.hasta) { err.textContent = `Demasiados intentos. Espera ${Math.ceil((fallos.hasta - Date.now()) / 1000)} segundos.`; return; }
      const ok = await comprobar($('#cl-u').value, $('#cl-p').value);
      if (!ok) {
        fallos.n++; if (fallos.n >= 5) { fallos = { n: 0, hasta: Date.now() + 60000 }; }
        guardar('fl-cli-fallos', fallos);
        err.textContent = 'Usuario o contraseña incorrectos.';
        $('#cl-form').classList.remove('shake'); void $('#cl-form').offsetWidth; $('#cl-form').classList.add('shake');
        return;
      }
      guardar('fl-cli-fallos', { n: 0, hasta: 0 });
      try { sessionStorage.setItem('fl-cli', '1'); } catch (x) {}
      track('cliente', 'login');
      app(true);
    });
  }

  // ---------- Aplicación ----------
  const NAV = [['inicio', 'Inicio', 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'], ['servicios', 'Mis servicios', 'M4 6h16M4 12h16M4 18h10'],
    ['mensajes', 'Mensajes', 'M4 5h16v11H8l-4 4z'], ['documentos', 'Facturas y presupuestos', 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'],
    ['recursos', 'Recursos gratuitos', 'M5 4h6v16H5zM13 4h6v16h-6z'], ['perfil', 'Mi cuenta', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0']];
  const ico = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const sinLeer = () => st.msgs.filter(m => m.de === 'fl' && m.nuevo).length;

  function app(entrada) {
    root.className = 'cli-app' + (entrada ? ' entra' : '');
    root.innerHTML = `
      <aside class="cl-side">
        <div class="cl-me"><span class="cl-av">S</span><div><strong>${esc(D.nombre)}</strong><span>${esc(D.empresa)}</span></div></div>
        <nav class="cl-nav" aria-label="Área de cliente">${NAV.map(([k, t, d]) => `<button type="button" data-v="${k}"${ui.vista === k ? ' aria-current="page"' : ''}>${ico(d)}<span>${t}</span>${k === 'mensajes' ? '<em class="cl-badge" hidden></em>' : ''}</button>`).join('')}</nav>
        <div class="cl-side-foot"><p class="small">¿Necesitas algo?</p><button type="button" class="btn sm full" data-v="mensajes">Escribir a Alexandre</button><button type="button" class="linkbtn" id="cl-salir">Cerrar sesión</button></div>
      </aside>
      <section class="cl-main" id="cl-main" tabindex="-1"></section>
      <div class="cl-modal" id="cl-modal" hidden><div class="cl-modal-in" role="dialog" aria-modal="true" aria-label="Documento"><button type="button" class="cl-x" data-x aria-label="Cerrar">×</button><div id="cl-modal-c"></div></div></div>`;
    root.addEventListener('click', clic);
    pintar();
  }
  function ir(v) {
    ui.vista = v;
    root.querySelectorAll('.cl-nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.v === v));
    const act = root.querySelector('.cl-nav [aria-current]'); act && act.scrollIntoView({ block: 'nearest', inline: 'center' });
    pintar();
    const m = $('#cl-main'); m.focus({ preventScroll: true });
    if (innerWidth < 900) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function pintar() {
    const m = $('#cl-main');
    m.innerHTML = ({ inicio: vInicio, servicios: vServicios, mensajes: vMensajes, documentos: vDocumentos, recursos: vRecursos, perfil: vPerfil })[ui.vista]();
    m.classList.remove('in'); void m.offsetWidth; m.classList.add('in');
    const b = root.querySelector('.cl-badge'), n = sinLeer(); if (b) { b.hidden = !n; b.textContent = n; }
    if (ui.vista === 'mensajes') { const l = $('.cl-chat-log'); l && (l.scrollTop = l.scrollHeight); st.msgs.forEach(x => delete x.nuevo); persist(); }
    m.querySelectorAll('[data-count]').forEach(contar);
    m.querySelectorAll('a[data-wa]').forEach(a => { a.href = 'https://wa.me/' + (window.FL_WA || '') + '?text=' + encodeURIComponent(a.dataset.wa); });
  }
  function contar(el) {
    const fin = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fin.toLocaleString('es-ES', { minimumFractionDigits: dec }); return; }
    const paso = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = (fin * e).toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }
  const anillo = (pct, txt, sub) => { const r = 52, c = 2 * Math.PI * r; return `<div class="cl-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="bg"/><circle cx="60" cy="60" r="${r}" class="fg" style="--c:${c};--o:${c * (1 - pct / 100)}"/></svg><div><b>${txt}</b><span>${sub}</span></div></div>`; };
  const spark = s => { const mx = Math.max(...s), mn = Math.min(...s), w = 160, h = 44, pts = s.map((v, i) => `${(i / (s.length - 1)) * w},${h - 4 - ((v - mn) / (mx - mn || 1)) * (h - 8)}`).join(' ');
    return `<svg class="cl-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,${h} ${pts} ${w},${h}" class="a"/><polyline points="${pts}" class="l"/></svg>`; };
  const saludo = () => { const h = new Date().getHours(); return h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; };
  const pendiente = () => D.facturas.filter(f => f.est === 'Pendiente');
  const total = b => b * 1.21;

  function vInicio() {
    const p = D.plan, pr = D.proxima, fp = pendiente()[0], ult = [...st.msgs].reverse().find(x => x.de === 'fl'), pp = D.presupuestos.find(x => x.est === 'Pendiente de aceptar');
    return `
      <header class="cl-hi"><p class="cl-kicker">${esc(fLarga(new Date()))}</p><h1>${saludo()}, ${esc(D.nombre)}.</h1><p class="lead">Tu negocio va en buena dirección. Esto es lo que ha pasado y lo que viene.</p></header>
      <div class="cl-bento">
        <article class="cl-tile dark span2">
          <div class="cl-tile-h"><span>Plan activo</span><span class="cl-pill ok">Activo</span></div>
          <div class="cl-plan">${anillo(p.usadas / p.horas * 100, `<span data-count="${p.usadas}">${p.usadas}</span> h`, `de ${p.horas} h este mes`)}
            <div><h2>${esc(p.nombre)}</h2><p>Te quedan <strong>${(p.horas - p.usadas).toLocaleString('es-ES')} horas</strong> hasta el ${esc(fCorta(p.renueva))}. Más la monitorización mensual de redes y web.</p><button type="button" class="btn sm inv" data-v="servicios">Ver mis servicios</button></div></div>
        </article>
        <article class="cl-tile accent">
          <div class="cl-tile-h"><span>Próxima sesión</span></div>
          <p class="cl-big">${pr.d.getDate()}<small>${MES[pr.d.getMonth()].slice(0, 3)}</small></p>
          <p><strong>${esc(pr.t)}</strong><br>${esc(DIA[pr.d.getDay()])} · ${pr.h} · ${esc(pr.modo)}</p>
          <button type="button" class="btn sm inv" data-a="ics">Añadir a mi calendario</button>
        </article>
        ${D.kpis.map(k => `<article class="cl-tile kpi"><div class="cl-tile-h"><span>${esc(k.t)}</span></div><p class="cl-kpi">${esc(k.v)}</p><p class="small muted">${esc(k.s)}</p>${spark(k.serie)}</article>`).join('')}
        <article class="cl-tile span2 msg">
          <div class="cl-tile-h"><span>Último mensaje</span><button type="button" class="linkbtn" data-v="mensajes">Responder</button></div>
          ${ult ? `<div class="cl-from"><span class="cl-av sm">${D.gestor.ini}</span><div><strong>${esc(D.gestor.nombre)}</strong><p>${esc(ult.t)}</p></div></div>` : ''}
        </article>
        <article class="cl-tile ${fp ? 'warn' : ''}">
          <div class="cl-tile-h"><span>Pagos</span></div>
          ${fp ? `<p class="cl-kpi sm">${eur(total(fp.base))}</p><p class="small">Factura ${esc(fp.n)} · vence el ${esc(fCorta(fp.v))}</p><button type="button" class="btn sm" data-a="doc" data-n="${fp.n}">Ver factura</button>` : '<p class="cl-kpi sm">Al día</p><p class="small muted">No tienes pagos pendientes.</p>'}
        </article>
        <article class="cl-tile atajos"><div class="cl-tile-h"><span>Atajos</span></div>
          <button type="button" class="cl-at" data-a="pedir" data-t="Me gustaría pedir una reunión extra este mes.">Pedir una reunión</button>
          <button type="button" class="cl-at" data-v="documentos">Descargar facturas</button>
          ${window.FL_WA ? `<a class="cl-at" data-wa="Hola, soy ${esc(D.nombre)} de ${esc(D.empresa)}." href="https://wa.me/" target="_blank" rel="noopener">Escribir por WhatsApp</a>` : '<button type="button" class="cl-at" data-v="recursos">Ver recursos gratuitos</button>'}
        </article>
        ${pp ? `<article class="cl-tile span2 propuesta"><div class="cl-tile-h"><span>Propuesta para ti</span><span class="cl-pill">Nuevo</span></div><h3>${esc(pp.c)}</h3><p>Tres historias reales de tus clientas para la campaña de Navidad, listas para redes y web.</p><div class="cl-row"><span class="cl-kpi sm">${eur(pp.base)} <small>+ IVA</small></span><button type="button" class="btn sm" data-a="doc" data-n="${pp.n}">Ver presupuesto</button></div></article>` : ''}
        <article class="cl-tile span2">
          <div class="cl-tile-h"><span>Actividad reciente</span></div>
          <ol class="cl-feed">${D.actividad.map(([d, t, x]) => `<li><span class="cl-pill">${esc(t)}</span><p>${esc(x)}</p><time>${d === -1 ? 'Ayer' : `Hace ${-d} días`}</time></li>`).join('')}</ol>
        </article>
        <article class="cl-tile span2 res">
          <div class="cl-tile-h"><span>Recurso recomendado</span><button type="button" class="linkbtn" data-v="recursos">Ver los ${RECURSOS.length}</button></div>
          <h3>${esc(RECURSOS[11].t)}</h3><p>${esc(RECURSOS[11].d)} Ideal para tu próxima campaña.</p><button type="button" class="btn sm ghost" data-a="rec" data-i="11">Abrir recurso</button>
        </article>
      </div>`;
  }

  function vServicios() {
    return `
      <header class="cl-hi"><p class="cl-kicker">Mis servicios</p><h1>Lo que estamos haciendo por ti.</h1><p class="lead">Cada servicio con su avance, sus fases y todo lo que te hemos entregado.</p></header>
      <div class="cl-servs">${D.servicios.map(s => `
        <article class="cl-serv">
          <div class="cl-serv-h"><div><p class="cl-kicker">${esc(s.area)}</p><h2>${esc(s.t)}</h2></div><span class="cl-pill ${s.estado === 'Activo' ? 'ok' : 'done'}">${esc(s.estado)} · ${esc(s.tipo)}</span></div>
          <p>${esc(s.desc)}</p>
          <div class="cl-bar" role="img" aria-label="Avance ${s.prog} %"><i style="--w:${s.prog}%"></i></div><p class="small muted">${s.tipo === 'Mensual' ? 'Avance del ciclo actual' : 'Proyecto'}: ${s.prog} % · ${esc(s.precio)}</p>
          <ol class="cl-fases">${s.fases.map(([f, v]) => `<li class="${v >= 1 ? 'ok' : v > 0 ? 'now' : ''}"><span></span>${esc(f)}</li>`).join('')}</ol>
          <h3 class="cl-sub">Entregas</h3>
          <ul class="cl-files">${s.entregas.map(([t, f]) => `<li><span class="cl-fi" aria-hidden="true">PDF</span><div><strong>${esc(t)}</strong><span>${esc(fCorta(f))}</span></div><button type="button" class="linkbtn" data-a="entrega" data-t="${esc(t)}">Descargar</button></li>`).join('')}</ul>
        </article>`).join('')}
      </div>
      <aside class="cl-upsell">
        <div><p class="cl-kicker">¿Siguiente paso?</p><h2>Haz crecer lo que ya funciona.</h2><p>Storytelling para tu campaña, automatización de pedidos con IA o un acompañamiento avanzado de 12 horas. Te lo preparamos a medida.</p></div>
        <div class="cl-up-btns"><button type="button" class="btn inv" data-a="pedir" data-t="Me interesa ampliar mis servicios. ¿Qué me recomendarías?">Pedir propuesta</button><a class="btn ghost inv-ghost" href="servicios.html">Ver todos los servicios</a></div>
      </aside>`;
  }

  function vMensajes() {
    return `
      <header class="cl-hi"><p class="cl-kicker">Mensajes</p><h1>Hablemos.</h1><p class="lead">Línea directa con ${esc(D.gestor.nombre)}. Respondemos en menos de 24 horas laborables.</p></header>
      <div class="cl-chat">
        <div class="cl-chat-h"><span class="cl-av sm">${D.gestor.ini}</span><div><strong>${esc(D.gestor.nombre)}</strong><span>${esc(D.gestor.rol)} · Factoría Lab</span></div></div>
        <div class="cl-chat-log" role="log" aria-live="polite">${st.msgs.map(burb).join('')}</div>
        <div class="cl-chips">${['Quiero mover la sesión', 'Tengo una duda con una factura', 'Tengo una idea nueva', 'Necesito ayuda urgente'].map(t => `<button type="button" class="chat-op sec" data-a="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <form class="cl-chat-in" id="cl-send"><label class="sr" for="cl-txt">Escribe un mensaje</label><textarea id="cl-txt" rows="1" maxlength="1500" placeholder="Escribe tu mensaje…"></textarea><button class="btn" type="submit">Enviar</button></form>
      </div>`;
  }
  const burb = m => `<div class="cl-b ${m.de === 'yo' ? 'yo' : 'fl'}"><p>${esc(m.t)}</p><time>${m.f === 0 ? 'Hoy' : m.f === -1 ? 'Ayer' : `Hace ${-m.f} días`} · ${esc(m.h)}</time></div>`;
  function enviar(t) {
    t = String(t).trim().slice(0, 1500);
    if (!t) return;
    const h = new Date().toTimeString().slice(0, 5);
    st.msgs.push({ de: 'yo', t, f: 0, h }); persist(); track('cliente', 'mensaje');
    if (ui.vista !== 'mensajes') ui.vista = 'mensajes';
    pintar();
    const log = $('.cl-chat-log'), esc2 = document.createElement('div'); esc2.className = 'cl-b fl typing'; esc2.innerHTML = '<p><i></i><i></i><i></i></p>';
    setTimeout(() => { log.appendChild(esc2); log.scrollTop = log.scrollHeight; }, 500);
    setTimeout(() => {
      st.msgs.push({ de: 'fl', t: 'Recibido, ' + D.nombre + '. Te respondemos antes de 24 horas laborables. Si es urgente, márcalo al principio del mensaje. (Respuesta automática)', f: 0, h: new Date().toTimeString().slice(0, 5) });
      persist(); if (ui.vista === 'mensajes') pintar();
    }, 1800);
  }

  function vDocumentos() {
    const tab = ui.docTab, lista = tab === 'facturas' ? D.facturas : D.presupuestos;
    const pagado = D.facturas.filter(f => f.est === 'Pagada').reduce((a, f) => a + total(f.base), 0), pend = pendiente().reduce((a, f) => a + total(f.base), 0);
    return `
      <header class="cl-hi"><p class="cl-kicker">Facturas y presupuestos</p><h1>Tus cuentas claras.</h1><p class="lead">Descarga cualquier documento o acepta un presupuesto con un clic.</p></header>
      <div class="cl-sums"><div><span>Pagado este año</span><b>${eur(pagado)}</b></div><div class="${pend ? 'warn' : ''}"><span>Pendiente</span><b>${eur(pend)}</b></div><div><span>Presupuestos abiertos</span><b>${D.presupuestos.filter(p => p.est === 'Pendiente de aceptar').length}</b></div></div>
      <div class="cl-tabs" role="tablist">${[['facturas', 'Facturas'], ['presupuestos', 'Presupuestos']].map(([k, t]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-a="tab" data-t="${k}">${t}</button>`).join('')}</div>
      <div class="cl-table" role="table">
        <div class="cl-tr th" role="row"><span role="columnheader">Número</span><span role="columnheader">Concepto</span><span role="columnheader">Fecha</span><span role="columnheader">Total</span><span role="columnheader">Estado</span><span role="columnheader"></span></div>
        ${lista.map(d => `<div class="cl-tr" role="row"><span role="cell" class="mono">${esc(d.n)}</span><span role="cell">${esc(d.c)}</span><span role="cell">${esc(fCorta(d.f))}</span><span role="cell"><b>${eur(total(d.base))}</b></span><span role="cell"><span class="cl-pill ${/Pagada|Aceptado/.test(d.est) ? 'ok' : 'warn'}">${esc(d.est)}</span></span><span role="cell" class="cl-acts"><button type="button" class="linkbtn" data-a="doc" data-n="${d.n}">Ver</button>${d.est === 'Pendiente de aceptar' ? `<button type="button" class="btn sm" data-a="aceptar" data-n="${d.n}">Aceptar</button>` : ''}</span></div>`).join('')}
      </div>
      <p class="small muted">Los pagos se hacen por transferencia o con tarjeta desde el enlace de cada factura. Importes con IVA (21 %).</p>`;
  }
  function documento(n) {
    const f = D.facturas.find(x => x.n === n), p = D.presupuestos.find(x => x.n === n), d = f || p;
    if (!d) return;
    const lineas = d.lineas || [[d.c, d.base]];
    $('#cl-modal-c').innerHTML = `
      <div class="cl-doc">
        <div class="cl-doc-h"><img class="logo-claro" src="assets/logo-positivo.svg" alt="Factoría Lab" width="130" height="38"><div><p class="cl-kicker">${f ? 'Factura' : 'Presupuesto'}</p><h2>${esc(d.n)}</h2></div></div>
        <div class="cl-doc-meta"><div><span>Cliente</span><strong>${esc(D.empresa)}</strong><span>${esc(D.nombre)}</span></div><div><span>Fecha</span><strong>${esc(fCorta(d.f))}</strong><span>${f ? 'Vence' : 'Válido hasta'}: ${esc(fCorta(d.v))}</span></div><div><span>Estado</span><strong>${esc(d.est)}</strong></div></div>
        <table class="cl-doc-t"><thead><tr><th>Concepto</th><th>Importe</th></tr></thead><tbody>${lineas.map(([c, i]) => `<tr><td>${esc(c)}</td><td>${eur(i)}</td></tr>`).join('')}</tbody>
          <tfoot><tr><td>Base imponible</td><td>${eur(d.base)}</td></tr><tr><td>IVA 21 %</td><td>${eur(d.base * 0.21)}</td></tr><tr class="tot"><td>Total</td><td>${eur(total(d.base))}</td></tr></tfoot></table>
        <p class="small muted">Factoría Estudio y Estrategia, S.L.U. · Documento de demostración con datos ficticios.</p>
        <div class="cl-doc-btns"><button type="button" class="btn" data-a="imprimir">Descargar PDF</button>${p && p.est === 'Pendiente de aceptar' ? `<button type="button" class="btn ghost" data-a="aceptar" data-n="${p.n}">Aceptar presupuesto</button>` : ''}${f && f.est === 'Pendiente' ? '<button type="button" class="btn ghost" data-a="pagar">Pagar con tarjeta</button>' : ''}</div>
      </div>`;
    abrir();
  }
  function abrir() { const m = $('#cl-modal'); m.hidden = false; document.body.classList.add('cl-noscroll'); $('.cl-x', m).focus(); }
  function cerrar() { const m = $('#cl-modal'); if (!m || m.hidden) return; m.hidden = true; document.body.classList.remove('cl-noscroll'); }

  function vRecursos() {
    const q = ui.q.toLowerCase(), lista = RECURSOS.map((r, i) => ({ ...r, i })).filter(r => (ui.filtro === 'Todos' || r.c === ui.filtro) && (!q || (r.t + ' ' + r.d).toLowerCase().includes(q)));
    return `
      <header class="cl-hi"><p class="cl-kicker">Recursos gratuitos</p><h1>Tu caja de herramientas.</h1><p class="lead">Guías, plantillas y checklists que usamos con nuestros clientes. Gratis y para siempre.</p></header>
      <div class="cl-filtros"><div class="cl-chips">${CAT_RECURSOS.map(c => `<button type="button" class="chip" aria-pressed="${ui.filtro === c}" data-a="filtro" data-t="${c}">${c}</button>`).join('')}</div><label class="sr" for="cl-q">Buscar recursos</label><input id="cl-q" type="search" placeholder="Buscar…" value="${esc(ui.q)}" maxlength="60"></div>
      <div class="cl-recs">${lista.map(r => `<article class="cl-rec"><span class="cl-rec-ic c${CAT_RECURSOS.indexOf(r.c)}" aria-hidden="true">${esc(r.c.slice(0, 2).toUpperCase())}</span><p class="cl-kicker">${esc(r.c)} · ${r.min} min</p><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><div class="cl-row"><button type="button" class="btn sm" data-a="rec" data-i="${r.i}">Abrir</button><button type="button" class="linkbtn" data-a="fav" data-i="${r.i}" aria-pressed="${st.guardados.includes(r.i)}">${st.guardados.includes(r.i) ? '★ Guardado' : '☆ Guardar'}</button></div></article>`).join('') || '<p class="muted">No hay recursos con ese filtro.</p>'}</div>`;
  }
  function recurso(i) {
    const r = RECURSOS[i]; if (!r) return;
    $('#cl-modal-c').innerHTML = `<div class="cl-doc"><p class="cl-kicker">${esc(r.c)} · ${r.min} min</p><h2>${esc(r.t)}</h2><p class="lead">${esc(r.d)}</p><ol class="cl-rec-list">${r.b.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${r.calc ? `<form class="cl-calc" id="cl-calc"><label>Lo que quieres ganar al año (€)<input type="number" name="g" value="24000" min="0"></label><label>Gastos fijos al año (€)<input type="number" name="c" value="9000" min="0"></label><label>Horas facturables a la semana<input type="number" name="h" value="22" min="1" max="60"></label><label>Semanas de trabajo al año<input type="number" name="s" value="44" min="1" max="52"></label><p class="cl-calc-r" aria-live="polite"></p></form>` : ''}
      <div class="cl-doc-btns"><button type="button" class="btn" data-a="imprimir">Descargar PDF</button><button type="button" class="btn ghost" data-a="pedir" data-t="${esc('Quiero ayuda con: ' + r.t)}">Pedir ayuda con esto</button></div></div>`;
    abrir(); track('cliente', 'recurso ' + r.t);
    const c = $('#cl-calc');
    if (c) { const calc = () => { const v = Object.fromEntries([...new FormData(c)].map(([k, x]) => [k, Math.max(0, +x || 0)])); const hrs = v.h * v.s; $('.cl-calc-r').innerHTML = hrs ? `Precio mínimo: <b>${eur((v.g + v.c) / hrs)}</b> por hora · con margen del 20 %: <b>${eur((v.g + v.c) / hrs * 1.2)}</b>` : ''; }; c.addEventListener('input', calc); calc(); }
  }

  function vPerfil() {
    return `
      <header class="cl-hi"><p class="cl-kicker">Mi cuenta</p><h1>${esc(D.empresa)}</h1><p class="lead">${esc(D.sector)}</p></header>
      <div class="cl-bento">
        <article class="cl-tile span2"><div class="cl-tile-h"><span>Tus datos</span></div><dl class="cl-dl"><dt>Persona de contacto</dt><dd>${esc(D.nombre)}</dd><dt>Cliente desde</dt><dd>${esc(fCorta(D.alta))}</dd><dt>Plan</dt><dd>${esc(D.plan.nombre)} · ${eur(D.plan.cuota)}/mes + IVA</dd><dt>Tu consultor</dt><dd>${esc(D.gestor.nombre)}</dd></dl><button type="button" class="btn sm ghost" data-a="pedir" data-t="Quiero actualizar mis datos de facturación.">Pedir cambio de datos</button></article>
        <article class="cl-tile"><div class="cl-tile-h"><span>Seguridad</span></div><p class="small">Esta es una versión de demostración. En la versión real podrás cambiar tu contraseña y activar la verificación en dos pasos.</p><button type="button" class="btn sm" id="cl-salir2">Cerrar sesión</button></article>
        <article class="cl-tile"><div class="cl-tile-h"><span>Privacidad</span></div><p class="small">Tus datos se tratan según nuestra <a href="privacidad.html">política de privacidad</a>. Puedes pedir una copia o su borrado cuando quieras.</p></article>
      </div>`;
  }

  // ---------- Eventos ----------
  function salir() { try { sessionStorage.removeItem('fl-cli'); } catch (e) {} cerrar(); ui.vista = 'inicio'; root.removeEventListener('click', clic); login(); root.scrollIntoView({ block: 'start' }); }
  function clic(e) {
    const t = e.target.closest('[data-v],[data-a],[data-x],#cl-salir,#cl-salir2');
    if (e.target.id === 'cl-modal') return cerrar();
    if (!t) return;
    if (t.id === 'cl-salir' || t.id === 'cl-salir2') return salir();
    if (t.dataset.x !== undefined) return cerrar();
    if (t.dataset.v) return ir(t.dataset.v);
    const a = t.dataset.a;
    if (a === 'doc') documento(t.dataset.n);
    else if (a === 'rec') recurso(+t.dataset.i);
    else if (a === 'tab') { ui.docTab = t.dataset.t; pintar(); }
    else if (a === 'filtro') { ui.filtro = t.dataset.t; pintar(); }
    else if (a === 'fav') { const i = +t.dataset.i; st.guardados = st.guardados.includes(i) ? st.guardados.filter(x => x !== i) : [...st.guardados, i]; persist(); pintar(); }
    else if (a === 'imprimir') window.print();
    else if (a === 'chip') { const x = $('#cl-txt'); x.value = t.dataset.t + ': '; x.focus(); }
    else if (a === 'pedir') { cerrar(); ui.vista = 'mensajes'; root.querySelectorAll('.cl-nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.v === 'mensajes')); enviar(t.dataset.t); }
    else if (a === 'aceptar') {
      const p = D.presupuestos.find(x => x.n === t.dataset.n); if (!p) return;
      p.est = 'Aceptado'; st.presu[p.n] = 'Aceptado'; persist(); cerrar(); track('cliente', 'aceptar ' + p.n);
      ui.vista = 'documentos'; ui.docTab = 'presupuestos'; pintar(); aviso(`Presupuesto ${p.n} aceptado. Te escribimos para empezar.`);
    }
    else if (a === 'pagar') aviso('El pago con tarjeta se activará cuando conectemos Stripe.');
    else if (a === 'entrega') aviso('En la versión real aquí se descarga «' + t.dataset.t + '».');
    else if (a === 'ics') ics();
  }
  function aviso(txt) { let el = $('.cl-toast'); if (!el) { el = document.createElement('p'); el.className = 'cl-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = txt; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3500); }
  function ics() {
    const pr = D.proxima, [h, m] = pr.h.split(':'), ini = new Date(pr.d); ini.setHours(+h, +m, 0, 0); const fin = new Date(ini.getTime() + 60 * 6e4);
    const u = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Factoria Lab//Cliente//ES', 'BEGIN:VEVENT', `UID:sesion-${iso(pr.d)}@factorialab.es`, `DTSTAMP:${u(new Date())}`, `DTSTART:${u(ini)}`, `DTEND:${u(fin)}`, 'SUMMARY:Sesión mensual con Factoría Lab', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = 'sesion-factoria-lab.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  document.addEventListener('submit', e => { if (e.target.id === 'cl-send') { e.preventDefault(); const x = $('#cl-txt'); enviar(x.value); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') cerrar();
    if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'cl-txt') { e.preventDefault(); enviar(e.target.value); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'cl-q') { ui.q = e.target.value; const pos = e.target.selectionStart; pintar(); const q = $('#cl-q'); q.focus(); q.setSelectionRange(pos, pos); } });

  // Arranque: sesión abierta en esta pestaña o pantalla de acceso
  let abierta = false; try { abierta = sessionStorage.getItem('fl-cli') === '1'; } catch (e) {}
  abierta ? app(false) : login();
})();
