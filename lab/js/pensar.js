// Factoría Lab · «Pensar como…» (v2, 14/12/2026)
// Al elegir un perfil, la web entera se transforma: otra portada, otro menú, solo los servicios
// que aplican, sus casos simulados, sus precios y sus llamadas a la acción.
// Se guarda en localStorage ('fl-persona'). «Volver a la web general» lo borra.
(() => {
  if (!(document.body.dataset.feat || '').split(' ').includes('pensar')) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const track = (e, l) => window.flTrack && window.flTrack(e, l || '');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'fl-persona';
  const store = { get: () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set: v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} } };
  const pagina = location.pathname.split('/').pop() || 'index.html';

  // ---------------- Perfiles ----------------
  // Precios: catálogo real, sin IVA. Los «90 días» son objetivos de ejemplo, no promesas.
  const P = {
    social: {
      op: 'Que mi causa no llega a la gente', quien: 'tu entidad social', corto: 'Entidad social', palabra: 'Causa',
      h1: 'Que tu causa llegue a quien la necesita.',
      lead: 'Para asociaciones, fundaciones y proyectos comunitarios que hacen mucho y lo cuentan poco. Te ayudamos a contarlo, a sumar personas y a organizaros con el presupuesto que tenéis.',
      cta: [['Empieza por el Diagnóstico social · 75 €', '#precios'], ['Hablemos 15 minutos', 'contacto.html#cita']],
      grid: ['Causa', 'Relato', 'Socios', 'Voluntariado', 'Redes', '', 'Recursos', '', 'Prioridad'],
      historia: [
        ['Hoy', 'Hacéis un trabajo enorme, pero fuera solo lo sabe quien ya os conoce. Las redes se llevan con el tiempo que sobra, la web está desactualizada y cada campaña empieza de cero.'],
        ['El giro', 'Encontramos la historia que explica por qué existís y la convertimos en mensajes, piezas y un calendario sencillo que el equipo puede mantener sin quemarse.'],
        ['Dentro de 90 días', 'Una causa que se entiende en una frase, una campaña con un objetivo medible y más personas que se acercan sin que tengáis que perseguirlas.'],
      ],
      servicios: [
        ['Diagnóstico social', '75 €', 'Revisamos comunicación, captación y organización de la entidad y os damos las prioridades por escrito.'],
        ['Storytelling: relato de marca', '590 €', 'La historia de vuestra causa, con mensajes clave para web, redes, dosieres y subvenciones.'],
        ['Campaña básica', '490 €', 'Una campaña de captación de socios, voluntariado o donaciones, con piezas y medición.'],
        ['Redes: gestión básica', '300 €/mes', 'Calendario, publicaciones y respuesta a la comunidad, con un informe mensual.'],
      ],
      nota: 'Plazas con condiciones adaptadas cada trimestre, con criterios transparentes.',
      casos: ['Asociación Huerto Común', 'Donantes del Valle', 'Asociación Juvenil Voz Joven'],
      pasos: [['Escuchamos', 'Una llamada para conocer la entidad, su gente y sus límites reales de tiempo y dinero.'], ['Encontramos la historia', 'Por qué existís, a quién cambiáis la vida y cómo contarlo.'], ['Lanzamos', 'Una campaña concreta, con piezas listas y un calendario asumible.'], ['Medimos', 'Socios, voluntariado o asistencia: lo que importe a la entidad.']],
      faqs: [['¿Tenéis precios para entidades pequeñas?', 'Sí. El Diagnóstico social cuesta 75 € y hay plazas con condiciones adaptadas cada trimestre.'], ['¿Nos ayudáis con memorias o subvenciones?', 'Os ayudamos con el relato y los textos de comunicación. La parte técnica o contable de una subvención no la hacemos.'], ['¿Y si no tenemos a nadie para las redes?', 'Diseñamos un sistema que se pueda mantener con poco tiempo o lo llevamos nosotros.']],
      band: '¿Hablamos de tu causa?', serv: ['Comunicación estratégica', 'Gestión y organización', 'Audiovisual e IA'], social: true, form: 'Soy una entidad social', calc: [['story', 'com', 'redes'], { tam: '1' }],
    },
    pyme: {
      op: 'Mi negocio no vende lo que podría', quien: 'tu negocio', corto: 'Pyme', palabra: 'Ventas',
      h1: 'Vende más con lo que ya tienes.',
      lead: 'Para pequeñas empresas que trabajan mucho y no ven el resultado en las ventas. Encontramos dónde se escapan los clientes y te damos un plan que tu equipo puede ejecutar.',
      cta: [['Diagnóstico 360° · 199 €', '#precios'], ['Calcula tu presupuesto', 'servicios.html#presupuesto']],
      grid: ['Negocio', 'Clientes', 'Ventas', 'Marca', 'Web', '', 'Margen', '', 'Prioridad'],
      historia: [
        ['Hoy', 'Tienes buen producto y clientes que repiten, pero las ventas no crecen. Se prueba una web nueva, unos anuncios, otra red social… y nada termina de mover la aguja.'],
        ['El giro', 'Dejamos de adivinar. Miramos seis áreas del negocio, encontramos el cuello de botella real y ordenamos las acciones por impacto, esfuerzo y coste.'],
        ['Dentro de 90 días', 'Cinco acciones en marcha, un mensaje que explica por qué elegirte y tres indicadores que te dicen cada mes si vas bien.'],
      ],
      servicios: [
        ['Diagnóstico 360°', '199 €', 'Seis áreas, matriz de prioridades y hoja de ruta de 5 acciones en 5 días laborables. Lanzamiento: 149 € para los 10 primeros.'],
        ['Campaña plus', '890 €', 'Una campaña completa para vender un producto o servicio concreto, con piezas y medición.'],
        ['Web corporativa (5 páginas)', '1.200 €', 'Una web clara, rápida y pensada para convertir visitas en contactos. Landing desde 490 €.'],
        ['Acompañamiento estándar', '400 €/mes', '8 horas al mes para ejecutar la hoja de ruta y revisar resultados contigo.'],
      ],
      nota: 'Empieza por el diagnóstico: evita gastar en lo que no es el problema.',
      casos: ['Panadería La Espiga', 'Talleres Ordóñez', 'Estudio Brezo'],
      pasos: [['Diagnóstico', 'Cuestionario de seis áreas y análisis en 5 días laborables.'], ['Prioridades', 'Las 5 acciones que más te conviene hacer primero, ordenadas por impacto.'], ['Ejecución', 'Las hacemos contigo o coordinamos a especialistas.'], ['Medición', 'Tres indicadores claros cada mes.']],
      faqs: [['¿Y si ya sé lo que necesito?', 'Perfecto: calcula tu presupuesto y te enviamos la propuesta en 48 horas.'], ['¿El diagnóstico incluye la ejecución?', 'No. Te da las prioridades; la ejecución se presupuesta aparte y solo si la quieres.'], ['¿Trabajáis con negocios fuera de mi ciudad?', 'Sí, en remoto con toda España.']],
      band: '¿Hablamos de tus ventas?', serv: ['Comunicación estratégica', 'Branding y marketing digital', 'Gestión y organización', 'Acompañamiento mensual'], form: 'Diagnóstico 360°', calc: [['diag', 'com', 'web'], { tam: '1' }],
    },
    autonomo: {
      op: 'Soy autónomo y no llego a todo', quien: 'ti y tu actividad', corto: 'Autónomo', palabra: 'Tiempo',
      h1: 'Deja de hacerlo todo tú.',
      lead: 'Para profesionales que son a la vez quien vende, quien produce y quien hace los papeles. Ordenamos tu día, automatizamos lo repetitivo y te ayudamos a explicar lo que haces.',
      cta: [['Pre-diagnóstico gratis', 'contacto.html#test'], ['Hablemos 15 minutos', 'contacto.html#cita']],
      grid: ['Agenda', 'Papeles', 'Clientes', 'Mensaje', 'Tareas', '', 'Precio', '', 'Prioridad'],
      historia: [
        ['Hoy', 'Terminas el trabajo de los clientes por la noche y los correos, las facturas y las redes el fin de semana. Sabes que deberías subir precios y captar mejor, pero no hay hueco.'],
        ['El giro', 'Ordenamos tus procesos, automatizamos lo que se repite y dejamos claro qué vendes, a quién y a qué precio.'],
        ['Dentro de 90 días', 'Horas recuperadas cada semana, un sistema que no depende de tu memoria y clientes que llegan sabiendo lo que ofreces.'],
      ],
      servicios: [
        ['Diagnóstico 360°', '199 €', 'Para saber qué te quita más tiempo y dinero, y por dónde empezar.'],
        ['Orden documental inicial', '390 €', 'Carpetas, plantillas y rutinas para no perder papeles ni tiempo.'],
        ['Automatización: un flujo', '780 €', 'Un proceso repetitivo que deja de hacerse a mano: citas, presupuestos o seguimiento.'],
        ['Acompañamiento básico', '250 €/mes', '5 horas al mes de apoyo para mantener el orden y avanzar.'],
      ],
      nota: 'Empieza gratis con el pre-diagnóstico y lo comentamos en una llamada.',
      casos: ['Marta R., arquitecta', 'Laura M., fisioterapeuta', 'Consultora Puente'],
      pasos: [['Pre-diagnóstico', 'Seis preguntas y una primera pista, gratis.'], ['Orden', 'Tus procesos y documentos, simplificados.'], ['Automatización', 'Lo repetitivo, sin tocarlo cada día.'], ['Seguimiento', 'Unas horas al mes para no volver al caos.']],
      faqs: [['¿Necesito saber de tecnología?', 'No. Montamos las herramientas y te enseñamos a usarlas.'], ['¿Las automatizaciones envían cosas solas?', 'Ninguna envía nada sin tu aprobación.'], ['¿Puedo empezar con poco presupuesto?', 'Sí: el pre-diagnóstico es gratis y el acompañamiento básico cuesta 250 € al mes.']],
      band: '¿Hablamos de tu tiempo?', serv: ['Gestión y organización', 'Audiovisual e IA', 'Acompañamiento mensual', 'Comunicación estratégica'], form: 'Acompañamiento mensual', calc: [['gest', 'ia'], { tam: '0.9' }],
    },
    politica: {
      op: 'Tengo una campaña política por delante', quien: 'tu campaña', corto: 'Campaña política', palabra: 'Relato',
      h1: 'Gana el relato antes que la campaña.',
      lead: 'Para candidaturas, cargos públicos e instituciones que necesitan un mensaje claro, coherente y a tiempo. Estrategia, discurso, portavocía y escucha, con total confidencialidad.',
      cta: [['Llamada confidencial', 'contacto.html#cita'], ['Calcula tu presupuesto', 'servicios.html#presupuesto']],
      grid: ['Escucha', 'Relato', 'Portavoz', 'Debate', 'Redes', '', 'Medios', '', 'Voto'],
      historia: [
        ['Hoy', 'Tienes propuestas y equipo, pero el mensaje cambia según quién hable. Los adversarios marcan la agenda y las redes van a remolque de la actualidad.'],
        ['El giro', 'Escuchamos lo que preocupa de verdad a tu electorado, construimos un relato propio y entrenamos a quien lo va a defender.'],
        ['Dentro de 90 días', 'Un argumentario que todo el equipo comparte, una portavocía segura en entrevistas y debates, y una campaña que propone en vez de responder.'],
      ],
      servicios: [
        ['Argumentario y relato', '590 €', 'El relato de la candidatura y los mensajes clave para cada tema y cada público.'],
        ['Entrenamiento de portavoz', '490 €', 'Sesiones prácticas de entrevista, declaración y respuesta a preguntas difíciles.'],
        ['Plan de campaña electoral', '1.290 €', 'Estrategia, calendario, mensajes y canales de toda la campaña.'],
        ['Acompañamiento de campaña', '1.200 €/mes', 'Coordinación diaria de comunicación durante la campaña.'],
      ],
      nota: 'Trabajamos con confidencialidad firmada desde la primera llamada.',
      casos: ['Candidatura vecinal de Montealto', 'Alcaldesa de Río Claro', 'Plataforma Salvemos el Tren'],
      pasos: [['Escucha', 'Informe de escucha y mapa de actores.'], ['Relato', 'Argumentario y mensajes por público.'], ['Portavocía', 'Entrenamiento y preparación de debates.'], ['Campaña', 'Plan, calendario y seguimiento diario.']],
      faqs: [['¿Es confidencial?', 'Sí. Firmamos confidencialidad y tratamiento de datos antes de recibir ninguna información.'], ['¿Usáis IA en las campañas?', 'Solo como apoyo y con revisión humana. Nunca creamos contenido que imite a personas reales.'], ['¿Con cuánta antelación debemos empezar?', 'Cuanto antes mejor: el relato se construye meses antes de la campaña.']],
      band: '¿Hablamos de tu campaña?', serv: ['Marketing y comunicación política', 'Comunicación estratégica', 'Audiovisual e IA'], form: 'Marketing y comunicación política', calc: [['pol', 'story', 'av'], { comp: '1.3' }],
    },
    evento: {
      op: 'Organizo un evento y necesito que se llene', quien: 'tu evento', corto: 'Evento', palabra: 'Aforo',
      h1: 'Que tu evento se llene y se recuerde.',
      lead: 'Para quien organiza ferias, festivales, jornadas o presentaciones. Organización, difusión, vídeo y prensa coordinados por un solo equipo y un solo presupuesto.',
      cta: [['Calcula tu presupuesto', 'servicios.html#presupuesto'], ['Hablemos 15 minutos', 'contacto.html#cita']],
      grid: ['Fecha', 'Público', 'Campaña', 'Prensa', 'Vídeo', '', 'Redes', '', 'Aforo'],
      historia: [
        ['Hoy', 'La fecha está puesta y el programa casi cerrado, pero las entradas no se mueven. La difusión depende de que alguien comparta el cartel.'],
        ['El giro', 'Convertimos el evento en una historia que la gente quiere contar: una campaña por fases, piezas de vídeo y relación con medios.'],
        ['Dentro de 90 días', 'Un aforo que se llena por fases, prensa que habla de ti y contenido grabado para la próxima edición.'],
      ],
      servicios: [
        ['Organización de eventos', '15 % del presupuesto', 'Coordinación de proveedores, programa y día del evento. Mínimo 300 €.'],
        ['Campaña básica', '490 €', 'La campaña de difusión por fases: anuncio, cuenta atrás y última llamada.'],
        ['Kit de prensa y estrategia de medios', '390 €', 'Nota, dosier y lista de medios para que se hable del evento.'],
        ['Pack 4 vídeos cortos', '320 €', 'Piezas para redes antes, durante y después del evento.'],
      ],
      nota: 'Un solo interlocutor para organización, difusión y contenido.',
      casos: ['Festival Ecos', 'Mercado de Abastos', 'Club Deportivo Arenal'],
      pasos: [['Objetivo', 'Aforo, público y fecha límite de venta.'], ['Relato', 'Por qué nadie debería perdérselo.'], ['Difusión', 'Campaña por fases, prensa y redes.'], ['Después', 'Contenido y datos para la próxima edición.']],
      faqs: [['¿Organizáis el evento entero?', 'Coordinamos organización, difusión y contenido. La logística especializada la coordinamos con proveedores.'], ['¿Con cuánta antelación?', 'Lo ideal son 8 a 12 semanas antes de la fecha.'], ['¿Grabáis el evento?', 'Sí, con nuestro equipo audiovisual o especialistas coordinados.']],
      band: '¿Hablamos de tu evento?', serv: ['Comunicación estratégica', 'Audiovisual e IA', 'Branding y marketing digital'], form: 'Comunicación estratégica', calc: [['com', 'av', 'redes'], {}],
    },
    crisis: { op: 'Tengo una crisis ahora mismo', quien: 'salir de tu crisis', corto: 'Crisis', directo: 'crisis.html' },
  };

  // ---------------- Botón y diálogo ----------------
  const nav = $('#nav');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'pz-btn'; btn.setAttribute('aria-haspopup', 'dialog');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="currentColor"/><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3"/></svg>Pensar como…';
  if (nav) nav.insertBefore(btn, nav.querySelector('.btn'));
  const dlg = document.createElement('dialog');
  dlg.className = 'pz'; dlg.setAttribute('aria-labelledby', 'pz-t');
  document.body.appendChild(dlg);
  let t0 = 0;
  const paso1 = () => {
    t0 = Date.now();
    dlg.innerHTML = `<button type="button" class="pz-x" aria-label="Cerrar">×</button>
      <p class="tag"><span class="sq"></span>Pensar como…</p>
      <h2 id="pz-t">¿Qué te quita el sueño?</h2>
      <p class="muted">Elige lo que más se parezca a tu situación. Rehacemos la web entera para ti.</p>
      <div class="pz-ops">${Object.entries(P).map(([k, p]) => `<button type="button" class="pz-op" data-k="${k}"><span>${esc(p.op)}</span><i aria-hidden="true">→</i></button>`).join('')}</div>`;
  };
  const paso2 = k => {
    const p = P[k];
    if (p.directo) { store.set(null); track('pensar', k); location.href = p.directo; return; }
    const fases = ['Escuchando lo que te preocupa', 'Quitando todo lo que no te sirve', 'Escribiendo tu historia', 'Preparando tu siguiente paso'];
    dlg.innerHTML = `<p class="tag"><span class="sq"></span>Pensando como ${esc(p.corto.toLowerCase())}…</p><ul class="pz-load">${fases.map(f => `<li>${f}</li>`).join('')}</ul>`;
    const lis = $$('.pz-load li', dlg);
    if (reduce) { lis.forEach(l => l.classList.add('ok')); setTimeout(() => paso3(k), 300); return; }
    lis.forEach((l, i) => setTimeout(() => l.classList.add('ok'), 420 * (i + 1)));
    setTimeout(() => paso3(k), 420 * lis.length + 420);
  };
  const paso3 = k => {
    const p = P[k];
    const s = Math.max(1, Math.round((Date.now() - t0) / 1000));
    track('pensar', k);
    dlg.innerHTML = `<button type="button" class="pz-x" aria-label="Cerrar">×</button>
      <p class="tag pz-time"><span class="sq"></span>Hecho en ${s} segundos</p>
      <h2 id="pz-t">Hemos hecho una web solo para ${esc(p.quien)}.</h2>
      <p>Es tu primer servicio gratuito de Factoría Lab: hemos escuchado lo que te quita el sueño, hemos quitado todo lo que no te sirve y hemos escrito tu historia. Así trabajamos con cada proyecto: <b>primero escuchar, después priorizar</b>.</p>
      <ul class="pz-ven"><li>Una portada con tu historia: hoy, el giro y dentro de 90 días</li><li>Solo los servicios que necesitas, con su precio</li><li>Casos simulados como el tuyo y un siguiente paso claro</li></ul>
      <div class="pz-acts"><button type="button" class="btn" data-go="${k}">Ver mi web</button><button type="button" class="btn ghost" data-reset>Prefiero la web general</button></div>`;
    $('[data-go]', dlg).focus();
  };
  const abrir = () => { paso1(); dlg.showModal(); track('pensar', 'abrir'); };
  btn.addEventListener('click', abrir);
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('.pz-x')) return dlg.close();
    const op = e.target.closest('.pz-op'); if (op) return paso2(op.dataset.k);
    const go = e.target.closest('[data-go]');
    if (go) { store.set(go.dataset.go); dlg.close(); location.href = 'index.html'; return; }
    if (e.target.closest('[data-reset]')) { general(); }
  });
  const general = () => { store.set(null); track('pensar', 'general'); location.href = pagina === 'index.html' ? 'index.html' : location.pathname.split('/').pop(); };

  // ---------------- Transformación ----------------
  const k = store.get();
  const p = P[k];
  if (!p || p.directo) return;
  document.documentElement.dataset.persona = k;

  // Menú propio del perfil
  if (nav) {
    $$('a:not(.btn)', nav).forEach(a => a.remove());
    const base = pagina === 'index.html' ? '' : 'index.html';
    [['Tu historia', '#historia'], ['Qué hacemos', '#servicios-p'], ['Casos', '#casos'], ['Precios', '#precios']].reverse()
      .forEach(([t, h]) => { const a = document.createElement('a'); a.href = base + h; a.textContent = t; nav.prepend(a); });
    btn.innerHTML = btn.innerHTML.replace('Pensar como…', 'Cambiar perfil');
  }
  // Franja fija: perfil activo y vuelta a la web general
  const bar = document.createElement('div');
  bar.className = 'pz-bar';
  bar.innerHTML = `<div class="wrap"><span><span class="sq" aria-hidden="true"></span>Estás viendo la web para: <b>${esc(p.corto)}</b></span><span class="pz-bar-b"><button type="button" class="linkbtn" data-cambiar>Cambiar perfil</button><button type="button" class="btn sm ghost" data-general>Volver a la web general</button></span></div>`;
  $('.top').after(bar);
  bar.querySelector('[data-cambiar]').onclick = abrir;
  bar.querySelector('[data-general]').onclick = general;
  $$('.cta h2').forEach(h => { h.textContent = p.band; });

  // PORTADA: se sustituye entera
  if (pagina === 'index.html') {
    const sims = window.SIMULACIONES || {};
    const casos = p.casos.map(n => { for (const c of Object.values(sims)) { const x = (c.casos || []).find(z => z.c === n); if (x) return [c.nombre, x]; } return null; }).filter(Boolean);
    const main = $('main');
    main.innerHTML = `
<section class="pz-hero">
  <div class="wrap pz-hero-in">
    <div>
      <p class="tag"><span class="sq"></span>Web pensada para: ${esc(p.corto)}</p>
      <h1>${esc(p.h1)}</h1>
      <p class="lead">${esc(p.lead)}</p>
      <div class="ctas">${p.cta.map(([t, h], i) => `<a href="${h}" class="btn${i ? ' ghost' : ''}" data-cta="pz-${k}-${i}">${esc(t)}</a>`).join('')}</div>
    </div>
    <div class="hero-art" aria-hidden="true"><div class="grid9">${p.grid.map((g, i) => g ? `<div class="m${i === 8 ? ' s' : ''}"><span>${esc(g)}</span></div>` : '<div class="e"></div>').join('')}</div></div>
  </div>
  <p class="pz-word" aria-hidden="true">${esc(p.palabra)}</p>
</section>

<section class="band" id="historia">
  <div class="wrap">
    <div class="head"><p class="tag"><span class="sq"></span>Tu historia</p><h2>Seguro que esto te suena.</h2></div>
    <ol class="acts">${p.historia.map(([t, d], i) => `<li class="act a${i}"><span class="mono">${String(i + 1).padStart(2, '0')} · ${esc(t)}</span><p>${esc(d)}</p></li>`).join('')}</ol>
    <p class="small muted">«Dentro de 90 días» describe un objetivo de trabajo, no un resultado garantizado.</p>
  </div>
</section>

<section class="band alt" id="servicios-p">
  <div class="wrap">
    <div class="head sim-head"><div><p class="tag"><span class="sq"></span>Qué hacemos por ${esc(p.quien)}</p><h2>Solo lo que necesitas.</h2></div>
      <p class="lead">${esc(p.nota)}</p></div>
    <div class="pz-serv" id="precios">${p.servicios.map(([n, pr, d], i) => `<article class="pz-s${i === 0 ? ' top' : ''}">${i === 0 ? '<span class="reco-tag mono">Empieza aquí</span>' : ''}<h3>${esc(n)}</h3><p class="pz-pr mono">${esc(pr)}</p><p>${esc(d)}</p></article>`).join('')}</div>
    <p class="small muted" style="margin-top:16px">Precios sin IVA. Antes de empezar recibes alcance, plazo y precio por escrito. <a href="servicios.html#presupuesto">Calcula tu presupuesto exacto</a>.</p>
  </div>
</section>

${casos.length ? `<section class="band" id="casos">
  <div class="wrap">
    <div class="head"><p class="tag"><span class="sq"></span>Casos simulados</p><h2>Así lo resolveríamos.</h2></div>
    <div class="pz-casos">${casos.map(([serv, x]) => `<article class="pz-caso">
      <p class="mono muted">${esc(serv)} · ${esc(x.s)}</p><h3>${esc(x.c)}</h3>
      <p><b>El problema.</b> ${esc(x.p)}</p><p class="pz-q">${esc(x.q)}</p>
      <p><b>Lo que descubriríamos.</b> ${esc(x.i)}</p>
      <ul>${(x.k || []).map(m => `<li>${esc(m)}</li>`).join('')}</ul></article>`).join('')}</div>
    <p class="small muted">Casos simulados con fines ilustrativos. No son clientes reales.</p>
  </div>
</section>` : ''}

<section class="band alt">
  <div class="wrap split">
    <div><p class="tag"><span class="sq"></span>Cómo trabajaríamos</p><h2>Cuatro pasos, sin sorpresas.</h2></div>
    <ol class="steps">${p.pasos.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
  </div>
</section>

<section class="band">
  <div class="wrap split">
    <div><p class="tag"><span class="sq"></span>Preguntas</p><h2>Lo que te estarás preguntando.</h2></div>
    <div class="faq">${p.faqs.map(([q, a]) => `<details><summary>${esc(q)}<span class="plus" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>

<section class="band cta pz-final">
  <div class="wrap cta-in">
    <h2>${esc(p.band)}</h2>
    <div class="ctas"><a href="contacto.html#cita" class="btn">Reservar 15 minutos</a><button type="button" class="btn ghost" data-general2>Ver la web general</button></div>
  </div>
</section>`;
    main.querySelector('[data-general2]').onclick = general;
    document.title = `${p.corto} · Factoría Lab`;
  }

  // SERVICIOS: solo lo que aplica
  if (pagina === 'servicios.html') {
    $$('.card').forEach(c => { if (!p.serv.includes(c.dataset.t)) c.remove(); });
    const cards = $('.cards'); if (cards) p.serv.slice().reverse().forEach(t => { const c = $(`.card[data-t="${t}"]`); if (c) cards.prepend(c); });
    if (!p.social) { const s = $('#social'); if (s) s.remove(); }
    const ph = $('.phead'); if (ph) { $('h1', ph).textContent = `Servicios para ${p.quien}.`; $('.lead', ph).textContent = p.nota; }
    const set = () => window.flCalcSet && window.flCalcSet(p.calc[0], p.calc[1]);
    set();
  }
  // CONTACTO: formulario ya orientado
  if (pagina === 'contacto.html') { const f = $('#f-type'); if (f) f.value = p.form; }
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 50); }
})();
