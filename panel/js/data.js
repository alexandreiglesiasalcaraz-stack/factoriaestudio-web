/* Factoría Estudio · Panel · datos de muestra
   Todo lo que hay aquí es inventado para el prototipo (clientes, importes, facturas…).
   Cuando se conecte Holded, Netlify y la base de datos propia, store.js cogerá los datos
   reales y este archivo dejará de usarse. */
window.FE_SEED = (NOW = Date.now()) => {
  const DAY = 864e5;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const d0 = new Date(NOW); d0.setHours(10, 0, 0, 0);
  const T = d0.getTime();
  const at = days => T + days * DAY;
  const Y = d0.getFullYear();

  const areas = {
    matriz: { n: 'Matriz', code: 'F/00', serie: 'FE' },
    lab: { n: 'LAB', code: 'F/01', serie: 'LAB' },
    proyectos: { n: 'Proyectos', code: 'F/02', serie: 'PRY' },
    producciones: { n: 'Producciones', code: 'F/03', serie: 'PRO' },
    editorial: { n: 'Editorial', code: 'F/E', serie: 'EDI' }
  };

  const contactos = [
    ['c1', 'Panadería Lumbre, S.L.', 'cliente', 'lab', 'B12345678', 'Valencia'],
    ['c2', 'Asociación Vecinal El Arrabal', 'cliente', 'lab', 'G23456789', 'Zaragoza'],
    ['c3', 'Clínica Dental Ribera', 'cliente', 'lab', 'B34567890', 'Murcia'],
    ['c4', 'Cooperativa Huerta Viva', 'cliente', 'lab', 'F45678901', 'Castellón'],
    ['c5', 'Fundación Abrigo', 'cliente', 'lab', 'G56789012', 'Madrid'],
    ['c6', 'Talleres Ortega e Hijos', 'cliente', 'lab', 'B67890123', 'Alicante'],
    ['c7', 'Estudio Nómada Arquitectura', 'cliente', 'producciones', 'B78901234', 'Barcelona'],
    ['c8', 'Editorial Cuarto Creciente', 'cliente', 'producciones', 'B89012345', 'Sevilla'],
    ['c9', 'Mercado Central Gourmet', 'cliente', 'editorial', 'B90123456', 'Valencia'],
    ['c10', 'Bodegas Llano Alto', 'cliente', 'editorial', 'B01234567', 'Requena'],
    ['c11', 'Hostal La Trébede', 'cliente', 'proyectos', 'B11223344', 'Teruel'],
    ['c12', 'Gestoría Martí & Asociados', 'proveedor', 'matriz', 'B22334455', 'Valencia'],
    ['c13', 'Netlify, Inc.', 'proveedor', 'matriz', 'US-EIN', 'San Francisco'],
    ['c14', 'Holded Technologies, S.L.', 'proveedor', 'matriz', 'B66425356', 'Barcelona'],
    ['c15', 'Estudio de sonido Onda Corta', 'proveedor', 'producciones', 'B33445566', 'Valencia'],
    ['c16', 'Imprenta Grafia', 'proveedor', 'editorial', 'B44556677', 'Valencia'],
    ['c17', 'Google Cloud EMEA', 'proveedor', 'matriz', 'IE6388047V', 'Dublín'],
    ['c18', 'Mutua de seguros Atalaya', 'proveedor', 'matriz', 'V55667788', 'Madrid'],
    ['c19', 'Administrador (nómina)', 'proveedor', 'matriz', '—', 'Valencia'],
    ['c20', 'Tesorería General de la Seguridad Social', 'proveedor', 'matriz', 'Q2827003A', 'Madrid']
  ].map(([id, nombre, tipo, area, nif, ciudad]) => ({ id, nombre, tipo, area, nif, ciudad, email: nombre.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').slice(0, 12) + '@ejemplo.es', tel: '' }));

  // Facturas emitidas de los últimos 12 meses
  const conceptos = {
    lab: [['Diagnóstico 360°', 1450], ['Plan de comunicación trimestral', 980], ['Sesión de estrategia', 320], ['Implantación de IA en atención al cliente', 1800], ['Mentoría mensual', 450]],
    producciones: [['Producción de vídeo corporativo', 2200], ['Edición de episodio de pódcast', 380], ['Fotografía de producto (jornada)', 650]],
    editorial: [['Patrocinio newsletter (mes)', 300], ['Patrocinio Revista Nº 001', 1500], ['Suscripción anual revista', 45]],
    proyectos: [['Licencia de uso de marca', 600], ['Desarrollo de producto digital', 1900]]
  };
  const clientesDe = a => contactos.filter(c => c.tipo === 'cliente' && (c.area === a || (a === 'lab' && c.area === 'lab'))).map(c => c.id);
  const facturas = [], cnt = {};
  for (let m = 11; m >= 0; m--) {
    const n = 2 + Math.round(rnd() * 2) + (m < 4 ? 2 : 0);
    for (let k = 0; k < n; k++) {
      const area = rnd() < .55 ? 'lab' : pick(['producciones', 'editorial', 'proyectos', 'lab', 'producciones']);
      const day = new Date(Y, d0.getMonth() - m, 2 + Math.floor(rnd() * 25), 10).getTime();
      if (day > T) continue;
      const [c, p] = pick(conceptos[area]);
      const q = c.includes('Suscripción') ? 3 + Math.floor(rnd() * 12) : 1;
      const yr = new Date(day).getFullYear();
      const key = areas[area].serie + yr; cnt[key] = (cnt[key] || 0) + 1;
      const vence = day + 30 * DAY;
      const cobrada = vence < T - 5 * DAY ? rnd() > .06 : rnd() > .55;
      facturas.push({
        id: `${areas[area].serie}-${yr}-${String(cnt[key]).padStart(4, '0')}`, area, cliente: pick(clientesDe(area).length ? clientesDe(area) : ['c1']),
        fecha: day, vence, lineas: [{ c, q, p, iva: 21 }], irpf: area === 'lab' ? 15 : 0,
        estado: cobrada ? 'cobrada' : 'emitida', cobro: cobrada ? Math.min(T, vence - Math.floor(rnd() * 20) * DAY) : null, holded: null
      });
    }
  }
  facturas.push({ id: 'borrador-1', area: 'lab', cliente: 'c5', fecha: T, vence: T + 30 * DAY, lineas: [{ c: 'Diagnóstico 360° · entidad social (tarifa reducida)', q: 1, p: 1100, iva: 21 }, { c: 'Taller para el equipo (4 h)', q: 1, p: 360, iva: 21 }], irpf: 15, estado: 'borrador', holded: null });

  // Gastos
  const gastos = []; let gi = 0;
  const fijo = [['Gestoría Martí & Asociados', 'Asesoría fiscal y contable', 'Gestoría', 'matriz', 120, 'c12'], ['Holded Technologies, S.L.', 'Suscripción Holded', 'Software', 'matriz', 29, 'c14'], ['Netlify, Inc.', 'Alojamiento web Pro', 'Software', 'matriz', 19, 'c13'], ['Google Cloud EMEA', 'Google Workspace (3 cuentas)', 'Software', 'matriz', 34.2, 'c17'], ['Factoría Estudio y Estrategia, S.L.U.', 'Retribución del administrador', 'Personal', 'matriz', 1200, 'c19'], ['Tesorería General de la Seguridad Social', 'Cuota de autónomo societario', 'Seguridad Social', 'matriz', 320, 'c20']];
  for (let m = 11; m >= 0; m--) {
    for (const [prov, con, cat, area, base, pid] of fijo) {
      const f = new Date(Y, d0.getMonth() - m, 3, 9).getTime(); if (f > T) continue;
      gastos.push({ id: 'G' + (++gi), fecha: f, proveedor: pid, concepto: con, cat, area, base, iva: ['c13', 'c19', 'c20'].includes(pid) ? 0 : 21, pagado: true, adj: 'factura.pdf' });
    }
    const varios = [['c15', 'Alquiler de estudio de grabación', 'Producción', 'producciones', 180], ['c16', 'Impresión de pruebas de la revista', 'Imprenta', 'editorial', 240], ['c18', 'Seguro de responsabilidad civil (trimestral)', 'Seguros', 'matriz', 96]];
    if (rnd() > .35) { const v = pick(varios); const f = new Date(Y, d0.getMonth() - m, 12 + Math.floor(rnd() * 12), 9).getTime(); if (f <= T) gastos.push({ id: 'G' + (++gi), fecha: f, proveedor: v[0], concepto: v[1], cat: v[2], area: v[3], base: Math.round(v[4] * (0.8 + rnd() * .6)), iva: 21, pagado: f < T - 10 * DAY, adj: 'ticket.jpg' }); }
  }
  gastos.push({ id: 'G' + (++gi), fecha: at(-2), proveedor: 'c15', concepto: 'Micrófonos y tarjeta de sonido', cat: 'Equipos', area: 'producciones', base: 642, iva: 21, pagado: false, adj: '' });

  const cuentas = [
    { id: 'b1', nombre: 'Cuenta operativa', banco: 'Banco · ES12 ···· 4410', saldo: 18420.55 },
    { id: 'b2', nombre: 'Reserva de impuestos', banco: 'Banco · ES12 ···· 8832', saldo: 6200 },
    { id: 'b3', nombre: 'Tarjeta de empresa', banco: 'Banco · ···· 2291', saldo: -312.4 }
  ];

  const presupuestos = [
    { id: 'P-2026-018', area: 'lab', cliente: 'c11', fecha: at(-6), validez: at(24), lineas: [{ c: 'Diagnóstico 360°', q: 1, p: 1450, iva: 21 }, { c: 'Plan de acción a 90 días', q: 1, p: 690, iva: 21 }], estado: 'enviado' },
    { id: 'P-2026-017', area: 'producciones', cliente: 'c7', fecha: at(-12), validez: at(18), lineas: [{ c: 'Serie de 4 vídeos de obra', q: 4, p: 850, iva: 21 }], estado: 'aceptado' },
    { id: 'P-2026-016', area: 'editorial', cliente: 'c10', fecha: at(-20), validez: at(10), lineas: [{ c: 'Patrocinio principal Revista Nº 001', q: 1, p: 2500, iva: 21 }], estado: 'enviado' },
    { id: 'P-2026-015', area: 'lab', cliente: 'c6', fecha: at(-40), validez: at(-10), lineas: [{ c: 'Mentoría mensual (6 meses)', q: 6, p: 450, iva: 21 }], estado: 'rechazado' }
  ];

  const proyectos = [
    { id: 'p1', nombre: 'Contraste', area: 'proyectos', cliente: '', estado: 'en_curso', inicio: at(-120), fin: at(60), presupuesto: 8000, resp: 'Alexandre', desc: 'Plataforma independiente de verificación de afirmaciones públicas (VerifiK) y explicación de datos (Puls0).', web: 's3', hitos: [['Web pública', true], ['Metodología publicada', true], ['Primeras 20 verificaciones', false], ['Acuerdo con medio asociado', false]] },
    { id: 'p2', nombre: 'Sobremesa', area: 'producciones', cliente: '', estado: 'en_curso', inicio: at(-90), fin: at(180), presupuesto: 5200, resp: 'Alexandre', desc: 'Pódcast de actualidad, cada viernes a las 14:00. Episodios, fichas de datos para redes y buzón de temas.', web: 's4', hitos: [['Identidad y web', true], ['Episodio piloto', true], ['10 episodios', false], ['Primer patrocinador', false]] },
    { id: 'p3', nombre: 'Diagnóstico 360° · Factoría LAB', area: 'lab', cliente: '', estado: 'en_curso', inicio: at(-150), fin: at(30), presupuesto: 3000, resp: 'Alexandre', desc: 'Producto estrella de LAB: seis áreas, precio cerrado, test de pre-diagnóstico y simulaciones en la web.', web: 's2', hitos: [['Método cerrado', true], ['Web y simulador', true], ['5 clientes', false]] },
    { id: 'p4', nombre: 'Revista anual Nº 001', area: 'editorial', cliente: '', estado: 'en_curso', inicio: at(-60), fin: at(110), presupuesto: 6500, resp: 'Alexandre', desc: 'Primer número de la revista anual. Patrocinios y suscripción (gratuita para grupos asociados).', web: '', hitos: [['Escaleta', true], ['Patrocinador principal', false], ['Maquetación', false], ['Imprenta', false]] },
    { id: 'p5', nombre: 'Orbita', area: 'proyectos', cliente: '', estado: 'idea', inicio: at(30), fin: at(240), presupuesto: 4000, resp: 'Alexandre', desc: 'Nuevo producto propio en fase de exploración.', web: '', hitos: [['Validar idea', false], ['Prototipo', false]] },
    { id: 'p6', nombre: 'Clínica Dental Ribera · plan de comunicación', area: 'lab', cliente: 'c3', estado: 'en_curso', inicio: at(-35), fin: at(55), presupuesto: 2940, resp: 'Alexandre', desc: 'Plan trimestral de comunicación y captación de pacientes.', web: '', hitos: [['Diagnóstico', true], ['Plan', true], ['Ejecución mes 1', false]] },
    { id: 'p7', nombre: 'Estudio Nómada · vídeos de obra', area: 'producciones', cliente: 'c7', estado: 'en_curso', inicio: at(-8), fin: at(45), presupuesto: 3400, resp: 'Alexandre', desc: 'Serie de cuatro vídeos de obra para redes y web.', web: '', hitos: [['Guion', true], ['Rodaje 1', false], ['Rodaje 2', false], ['Entrega', false]] },
    { id: 'p8', nombre: 'Constitución de la SLU', area: 'matriz', cliente: '', estado: 'entregado', inicio: at(-200), fin: at(-140), presupuesto: 900, resp: 'Alexandre', desc: 'Factoría Estudio y Estrategia, S.L.U.: escritura, CIF, alta censal y cuentas.', web: '', hitos: [['Certificado de denominación', true], ['Escritura', true], ['CIF definitivo', true]] },
    { id: 'p9', nombre: 'Web Factoría Estudio', area: 'matriz', cliente: '', estado: 'en_curso', inicio: at(-45), fin: at(15), presupuesto: 0, resp: 'Alexandre', desc: 'Web corporativa bilingüe, newsletter con Mailchimp, incidencias y panel.', web: 's1', hitos: [['Diseño', true], ['Versión inglesa', true], ['Publicar en Netlify', false], ['Dominio propio', false]] }
  ];

  const T_ = (id, proyecto, titulo, estado, prio, dv) => ({ id, proyecto, titulo, estado, prio, vence: dv == null ? null : at(dv), resp: 'Alexandre', checks: [] });
  const tareas = [
    T_('t1', 'p9', 'Subir la web a GitHub y conectarla con Netlify', 'doing', 'alta', 2),
    T_('t2', 'p9', 'Configurar dominio factoriaestudio.com y HTTPS', 'todo', 'alta', 6),
    T_('t3', 'p9', 'Variables de Mailchimp en Netlify', 'todo', 'media', 7),
    T_('t4', 'p1', 'Publicar verificación sobre datos de paro juvenil', 'review', 'media', 1),
    T_('t5', 'p1', 'Revisar registro público de correcciones', 'todo', 'baja', 12),
    T_('t6', 'p2', 'Grabar episodio del viernes', 'doing', 'alta', 4),
    T_('t7', 'p2', 'Ficha de datos del episodio para redes', 'todo', 'media', 4),
    T_('t8', 'p2', 'Contactar posibles patrocinadores', 'todo', 'media', 20),
    T_('t9', 'p3', 'Enviar propuesta a Hostal La Trébede', 'done', 'alta', -6),
    T_('t10', 'p3', 'Actualizar casos del simulador', 'todo', 'baja', 25),
    T_('t11', 'p4', 'Cerrar patrocinio con Bodegas Llano Alto', 'doing', 'alta', 9),
    T_('t12', 'p4', 'Escaleta definitiva del Nº 001', 'review', 'media', 3),
    T_('t13', 'p6', 'Calendario de publicaciones de enero', 'doing', 'media', 5),
    T_('t14', 'p7', 'Guion del vídeo 2', 'todo', 'media', 8),
    T_('t15', 'p7', 'Pedir permisos de rodaje en obra', 'todo', 'alta', -1),
    T_('t16', 'p8', 'Archivar escritura en documentación', 'done', 'baja', -30),
    T_('t17', 'p9', 'Revisar textos legales con la gestoría', 'review', 'media', 10)
  ];
  tareas[0].checks = [['Crear repositorio privado', true], ['Subir archivos', false], ['Conectar con Netlify', false]];

  const oportunidades = [
    { id: 'o1', nombre: 'Diagnóstico 360° + plan de acción', cliente: 'c11', area: 'lab', valor: 2140, fase: 'propuesta', cierre: at(14) },
    { id: 'o2', nombre: 'Patrocinio principal revista', cliente: 'c10', area: 'editorial', valor: 2500, fase: 'negociacion', cierre: at(9) },
    { id: 'o3', nombre: 'Serie de vídeos de obra', cliente: 'c7', area: 'producciones', valor: 3400, fase: 'ganado', cierre: at(-12) },
    { id: 'o4', nombre: 'Mentoría para la cooperativa', cliente: 'c4', area: 'lab', valor: 2700, fase: 'contacto', cierre: at(30) },
    { id: 'o5', nombre: 'Patrocinio newsletter (trimestre)', cliente: 'c9', area: 'editorial', valor: 900, fase: 'propuesta', cierre: at(20) },
    { id: 'o6', nombre: 'Taller de IA para el equipo', cliente: 'c5', area: 'lab', valor: 1460, fase: 'negociacion', cierre: at(5) },
    { id: 'o7', nombre: 'Mentoría mensual', cliente: 'c6', area: 'lab', valor: 2700, fase: 'perdido', cierre: at(-10) }
  ];

  // Incidencias: mismo modelo que web/js/incidencias.js y netlify/functions/_incidencias.mjs
  const inc = (n, area, asunto, prioridad, estado, dIn, extra = {}) => ({ id: `INC-${Y}-${String(n).padStart(4, '0')}`, area, asunto, prioridad, estado, canal: extra.canal || 'email', proyecto: extra.proyecto || '', responsable: 'Alexandre', nombre: extra.nombre || '', email: '', referencia: extra.ref || '', descripcion: extra.desc || '', adjuntos: '', causa: '', resolucion: extra.res || '', fecha_entrada: at(dIn), historial: [{ ts: at(dIn), autor: 'Alexandre', texto: 'Alta de la incidencia.' }] });
  const incidencias = [
    inc(1, 'lab', 'El cliente no recibe el informe del diagnóstico', 'alta', 'en_curso', -2, { proyecto: 'Diagnóstico 360°', nombre: 'Clínica Dental Ribera', desc: 'El correo con el PDF del informe no llega. Posible filtro de spam.' }),
    inc(2, 'proyectos', 'Error en una cifra de Puls0 (paro juvenil)', 'critica', 'en_analisis', -0.2, { proyecto: 'Contraste', canal: 'web', nombre: 'Lector', desc: 'Un lector indica que la serie usa datos del trimestre anterior.' }),
    inc(3, 'producciones', 'Audio desincronizado en el episodio 6', 'media', 'nuevo', -1, { proyecto: 'Sobremesa', canal: 'redes' }),
    inc(4, 'lab', 'Factura con IRPF mal aplicado', 'media', 'resuelto', -15, { ref: 'LAB-2026-0009', res: 'Factura rectificativa emitida.' }),
    inc(5, 'producciones', 'Retraso en entrega de fotos de producto', 'baja', 'pendiente_cliente', -9, { proyecto: 'Estudio Nómada' }),
    inc(6, 'proyectos', 'Formulario de bulos no envía en Safari', 'alta', 'nuevo', -4, { proyecto: 'Contraste', canal: 'web' })
  ];
  const DAYB = (ts, n) => { let d = new Date(ts), l = n; while (l > 0) { d = new Date(d.getTime() + DAY); const w = d.getDay(); if (w && w !== 6) l--; } return d.getTime(); };
  for (const t of incidencias) {
    t.fecha_acuse = { critica: t.fecha_entrada + 4 * 36e5, alta: DAYB(t.fecha_entrada, 1), media: DAYB(t.fecha_entrada, 2), baja: DAYB(t.fecha_entrada, 5) }[t.prioridad];
    t.fecha_limite = DAYB(t.fecha_entrada, { critica: 1, alta: 3, media: 10, baja: 20 }[t.prioridad]);
    if (t.estado === 'resuelto') t.fecha_resuelto = t.fecha_entrada + 4 * DAY;
  }

  // Webs
  const B = (t, v) => ({ t, v });
  const sites = [
    { id: 's1', nombre: 'Factoría Estudio', dominio: 'factoriaestudio.com', eco: { enlace: true }, url: 'https://factoriaestudio.com', preview: '', area: 'matriz', hosting: 'Netlify (pendiente)', repo: 'github.com/…/factoria-estudio-web', estado: 'pendiente', tema: { bg: '#0B0B0C', ink: '#FFFFFF', acc: '#FF5A1F' }, idiomas: ['es', 'en'], visitas: 0, uptime: null,
      paginas: [
        { id: 'pg1', titulo: 'Inicio', slug: '/', estado: 'publicada', meta: 'Factoría Estudio da cobertura legal, administrativa y económica a tres áreas de negocio: LAB, Proyectos y Producciones.', upd: at(-3), blocks: [B('h1', 'Ideas en marcha.'), B('p', 'Estructura matriz para LAB, Proyectos y Producciones.'), B('btn', 'Conoce las áreas'), B('img', 'Horizonte')] },
        { id: 'pg2', titulo: 'LAB', slug: '/lab', estado: 'publicada', meta: 'Consultoría de estrategia, comunicación, marketing e IA.', upd: at(-5), blocks: [B('h1', 'Factoría LAB'), B('p', 'Consultoría de estrategia, comunicación, marketing e IA para pymes, autónomos y entidades sociales.')] },
        { id: 'pg3', titulo: 'Proyectos', slug: '/proyectos', estado: 'publicada', meta: 'Creación y gestión de proyectos, marcas y productos.', upd: at(-5), blocks: [B('h1', 'Factoría Proyectos'), B('p', 'Creación y gestión de proyectos, marcas y productos propios y externos.')] },
        { id: 'pg4', titulo: 'Producciones', slug: '/producciones', estado: 'publicada', meta: 'Contenidos audiovisuales, digitales y editoriales.', upd: at(-5), blocks: [B('h1', 'Factoría Producciones'), B('p', 'Contenidos audiovisuales, digitales y editoriales, incluido el pódcast.')] },
        { id: 'pg5', titulo: 'Newsletter', slug: '/newsletter', estado: 'publicada', meta: '', upd: at(-8), blocks: [B('h1', 'Newsletter mensual'), B('p', 'Un correo al mes con ideas, datos y herramientas.'), B('btn', 'Suscribirme')] },
        { id: 'pg6', titulo: 'Aviso legal', slug: '/aviso-legal', estado: 'publicada', meta: '', upd: at(-20), blocks: [B('h1', 'Aviso legal'), B('p', 'Factoría Estudio y Estrategia, S.L.U.')] }
      ],
      deploys: [{ ts: at(-3), msg: 'Versión inglesa de la web', estado: 'listo', autor: 'Alexandre' }, { ts: at(-8), msg: 'Newsletter con Mailchimp', estado: 'listo', autor: 'Alexandre' }],
      forms: [{ ts: at(-1), tipo: 'Newsletter', nombre: 'nueva suscripción', texto: 'Alta desde la portada.' }] },
    { id: 's2', nombre: 'Factoría LAB', dominio: '', eco: {}, url: 'https://factoria-lab.netlify.app', preview: 'https://factoria-lab.netlify.app', area: 'lab', hosting: 'Netlify', repo: 'github.com/alexandreiglesiasalcaraz-stack/factoriaestudio-web › lab/', estado: 'online', tema: { bg: '#F6F6F3', ink: '#0B0B0C', acc: '#4C6BFF' }, idiomas: ['es'], visitas: 1840, uptime: 99.9,
      paginas: [
        { id: 'pg1', titulo: 'Inicio', slug: '/', estado: 'publicada', meta: 'Consultoría de estrategia, comunicación, gestión e IA para autónomos y pequeñas empresas.', upd: at(-2), blocks: [B('h1', 'Primero, lo que importa.'), B('p', 'Revisamos seis áreas de tu negocio, te decimos qué mejorar primero y lo convertimos en un plan que puedes ejecutar con tus recursos.'), B('btn', 'Conoce el Diagnóstico 360°')] },
        { id: 'pg2', titulo: 'Servicios', slug: '/servicios', estado: 'publicada', meta: 'Del diagnóstico a la ejecución.', upd: at(-6), blocks: [B('h1', 'Del diagnóstico a la ejecución'), B('p', 'Diagnóstico 360°, plan de acción, mentoría e implantación de IA.')] },
        { id: 'pg3', titulo: 'Método', slug: '/metodo', estado: 'publicada', meta: 'Detectar, priorizar, implementar y medir.', upd: at(-6), blocks: [B('h1', 'Detectar, priorizar, implementar y medir')] },
        { id: 'pg4', titulo: 'Sobre nosotros', slug: '/nosotros', estado: 'publicada', meta: '', upd: at(-9), blocks: [B('h1', 'Criterio de quien ha dirigido un negocio')] },
        { id: 'pg5', titulo: 'Contacto', slug: '/contacto', estado: 'publicada', meta: 'Reserva una llamada de 15 minutos o haz el pre-diagnóstico gratis.', upd: at(-4), blocks: [B('h1', 'Hablemos'), B('p', 'Reserva una llamada de 15 minutos.'), B('btn', 'Reservar llamada')] },
        { id: 'pg6', titulo: 'Observatorio', slug: '/observatorio', estado: 'publicada', meta: '', upd: at(-11), blocks: [B('h1', 'Observatorio')] },
        { id: 'pg7', titulo: 'Radiografía', slug: '/radiografia', estado: 'publicada', meta: '', upd: at(-11), blocks: [B('h1', 'Radiografía')] },
        { id: 'pg8', titulo: 'Plan de crisis', slug: '/crisis', estado: 'publicada', meta: '', upd: at(-11), blocks: [B('h1', 'Comunicación de crisis')] },
        { id: 'pg9', titulo: 'Preguntas frecuentes', slug: '/faqs', estado: 'publicada', meta: '', upd: at(-14), blocks: [B('h1', 'Preguntas frecuentes')] },
        { id: 'pg10', titulo: 'Área de cliente', slug: '/cliente', estado: 'borrador', meta: '', upd: at(-1), blocks: [B('h1', 'Área de cliente'), B('p', 'Acceso privado para seguir tu diagnóstico.')] }
      ],
      deploys: [{ ts: at(-2), msg: 'Simulaciones: 68 casos', estado: 'listo', autor: 'Alexandre' }, { ts: at(-4), msg: 'Contacto con reserva de llamada', estado: 'listo', autor: 'Alexandre' }],
      forms: [{ ts: at(-0.3), tipo: 'Pre-diagnóstico', nombre: 'Talleres Ortega e Hijos', texto: 'Resultado: prioridad en Ventas y Finanzas.' }, { ts: at(-1.5), tipo: 'Reserva de llamada', nombre: 'Cooperativa Huerta Viva', texto: 'Jueves a las 10:00.' }, { ts: at(-3), tipo: 'Contacto', nombre: 'Fundación Abrigo', texto: 'Queremos un taller de IA para el equipo.' }] },
    { id: 's3', nombre: 'Contraste', dominio: '', eco: {}, url: 'https://contraste-web.netlify.app', preview: 'https://contraste-web.netlify.app', area: 'proyectos', hosting: 'Netlify', repo: 'github.com/alexandreiglesiasalcaraz-stack/factoriaestudio-web › contraste/', estado: 'online', tema: { bg: '#FFFFFF', ink: '#0C0C0D', acc: '#2433E0' }, idiomas: ['es'], visitas: 3260, uptime: 99.8,
      paginas: [
        { id: 'pg1', titulo: 'Inicio', slug: '/', estado: 'publicada', meta: 'CONTRASTE verifica afirmaciones públicas y explica los datos que hay detrás.', upd: at(-1), blocks: [B('h1', 'Qué se dijo, qué dicen las fuentes y cómo llegamos a la conclusión.'), B('p', 'VerifiK para bulos y declaraciones, Puls0 para estadísticas oficiales.'), B('btn', 'Envíanos un bulo')] },
        { id: 'pg2', titulo: 'VerifiK', slug: '/verifik', estado: 'publicada', meta: 'Verificación de bulos y declaraciones.', upd: at(-1), blocks: [B('h1', 'VerifiK'), B('p', 'Fact checking de afirmaciones públicas.')] },
        { id: 'pg3', titulo: 'Puls0', slug: '/puls0', estado: 'publicada', meta: 'Estadísticas oficiales explicadas.', upd: at(-2), blocks: [B('h1', 'Puls0'), B('p', 'Los datos detrás de la actualidad.')] },
        { id: 'pg4', titulo: 'Metodología', slug: '/metodologia', estado: 'publicada', meta: '', upd: at(-15), blocks: [B('h1', 'Metodología'), B('quote', 'Cada veredicto enlaza sus fuentes.')] },
        { id: 'pg5', titulo: 'Correcciones', slug: '/correcciones', estado: 'publicada', meta: 'Registro público de correcciones.', upd: at(-7), blocks: [B('h1', 'Registro de correcciones')] }
      ],
      deploys: [{ ts: at(-1), msg: 'Nueva verificación publicada', estado: 'listo', autor: 'Alexandre' }],
      forms: [{ ts: at(-0.2), tipo: 'Bulo recibido', nombre: 'Anónimo', texto: 'Cadena de WhatsApp sobre cortes de agua.' }, { ts: at(-0.8), tipo: 'Error informado', nombre: 'Lector', texto: 'Cifra de paro juvenil desactualizada.' }, { ts: at(-2), tipo: 'Bulo recibido', nombre: 'Anónimo', texto: 'Vídeo sacado de contexto.' }] },
    { id: 's4', nombre: 'Sobremesa', dominio: '', eco: {}, url: 'https://sobremesa-web.netlify.app', preview: 'https://sobremesa-web.netlify.app', area: 'producciones', hosting: 'Netlify', repo: 'github.com/alexandreiglesiasalcaraz-stack/factoriaestudio-web › sobremesa/', estado: 'online', tema: { bg: '#F3EFE6', ink: '#1F2A44', acc: '#C8452C' }, idiomas: ['es'], visitas: 2110, uptime: 100,
      paginas: [
        { id: 'pg1', titulo: 'Portada', slug: '/', estado: 'publicada', meta: 'Sobremesa, pódcast de actualidad cada viernes a las 14:00.', upd: at(-3), blocks: [B('h1', 'Sobremesa'), B('quote', 'La actualidad, con calma.'), B('p', 'Cada viernes a las 14:00.'), B('btn', 'Escuchar el último episodio')] },
        { id: 'pg2', titulo: 'Episodios', slug: '/episodios', estado: 'publicada', meta: '', upd: at(-3), blocks: [B('h1', 'Episodios')] },
        { id: 'pg3', titulo: 'Propón un tema', slug: '/buzon', estado: 'publicada', meta: '', upd: at(-10), blocks: [B('h1', 'Buzón de temas'), B('p', '¿De qué quieres que hablemos?')] }
      ],
      deploys: [{ ts: at(-3), msg: 'Episodio 6 publicado', estado: 'listo', autor: 'Alexandre' }],
      forms: [{ ts: at(-0.5), tipo: 'Tema propuesto', nombre: 'Oyente', texto: 'Vivienda y alquileres de temporada.' }, { ts: at(-2.4), tipo: 'Suscripción', nombre: 'nueva', texto: 'Alta por correo.' }] }
  ];

  // Documentación: los archivos reales del proyecto, más plantillas y documentos de empresa
  const docs = [
    ['d1', 'Plan de negocio.pdf', 'empresa', 'pdf', '256 KB', -30, 'matriz', 'Plan de negocio.pdf'],
    ['d2', 'Escritura de constitución.pdf', 'empresa', 'pdf', '1,2 MB', -150, 'matriz', ''],
    ['d3', 'Tarjeta CIF definitiva.pdf', 'empresa', 'pdf', '180 KB', -140, 'matriz', ''],
    ['d4', 'Manual de identidad.pdf', 'identidad', 'pdf', '7,4 MB', -25, 'matriz', 'identidad-visual/Factoria-Estudio-Manual-de-identidad.pdf'],
    ['d5', 'Logotipo · archivo maestro.svg', 'identidad', 'svg', '325 KB', -25, 'matriz', 'identidad-visual/logotipo/factoria-estudio_logotipo_archivo-maestro.svg'],
    ['d6', 'Logotipo · archivo maestro.pdf', 'identidad', 'pdf', '85 KB', -25, 'matriz', 'identidad-visual/logotipo/factoria-estudio_logotipo_archivo-maestro.pdf'],
    ['d7', 'Kit de logotipo editable.zip', 'identidad', 'zip', '1,1 MB', -25, 'matriz', 'identidad-visual/logotipo/Factoria-Estudio_kit-logotipo-editable.zip'],
    ['d8', 'Aviso legal', 'legal', 'lnk', 'web', -20, 'matriz', 'web/aviso-legal.html'],
    ['d9', 'Política de privacidad', 'legal', 'lnk', 'web', -20, 'matriz', 'web/privacidad.html'],
    ['d10', 'Política de cookies', 'legal', 'lnk', 'web', -20, 'matriz', 'web/cookies.html'],
    ['d11', 'Código ético', 'legal', 'lnk', 'web', -20, 'matriz', 'web/codigo-etico.html'],
    ['d12', 'Plantilla · contrato de servicios LAB.docx', 'contratos', 'doc', '48 KB', -60, 'lab', ''],
    ['d13', 'Plantilla · cesión de derechos de imagen.docx', 'contratos', 'doc', '36 KB', -60, 'producciones', ''],
    ['d14', 'Contrato de patrocinio revista (borrador).docx', 'contratos', 'doc', '41 KB', -6, 'editorial', ''],
    ['d15', 'Póliza de responsabilidad civil.pdf', 'seguros', 'pdf', '620 KB', -170, 'matriz', ''],
    ['d16', 'Modelo 303 · 3T.pdf', 'fiscal', 'pdf', '95 KB', -60, 'matriz', ''],
    ['d17', 'Modelo 111 · 3T.pdf', 'fiscal', 'pdf', '88 KB', -60, 'matriz', ''],
    ['d18', 'Maqueta newsletter Nº 01.html', 'editorial', 'lnk', '10 KB', -12, 'editorial', 'newsletter/maqueta-newsletter-01.html'],
    ['d19', 'Guía de Mailchimp para la web', 'tecnica', 'lnk', '4 KB', -8, 'matriz', 'web/LEEME-mailchimp.md']
  ].map(([id, nombre, carpeta, tipo, tam, d, area, ruta]) => ({ id, nombre, carpeta, tipo, tam, fecha: at(d), area, ruta }));
  docs.find(d => d.id === 'd15').vence = at(18);
  docs.find(d => d.id === 'd3').vence = null;

  const editorial = {
    numeros: [
      { n: 1, titulo: 'Crecer sin romperse.', fecha: at(-12), estado: 'enviado', envios: 412, apertura: 58.2, clics: 11.4 },
      { n: 2, titulo: 'Lo que la IA no hará por tu negocio.', fecha: at(18), estado: 'borrador', envios: 0, apertura: null, clics: null }
    ],
    subs: [120, 168, 205, 251, 298, 344, 388, 412, 431, 447, 463, 478],
    revista: { titulo: 'Revista Factoría Nº 001', paginas: 96, tirada: 500, precio: 45, fecha: at(110), suscriptores: 37, secciones: [['Editorial de apertura', 'listo'], ['Entrevista: hacer empresa desde lo pequeño', 'en_curso'], ['Datos: el mapa de la pyme', 'en_curso'], ['Casos LAB', 'pendiente'], ['Fotografía: oficios', 'pendiente'], ['Herramientas del año', 'pendiente']] },
    patrocinios: [{ marca: 'Bodegas Llano Alto', soporte: 'Revista · principal', valor: 2500, estado: 'negociando' }, { marca: 'Mercado Central Gourmet', soporte: 'Newsletter · trimestre', valor: 900, estado: 'propuesta' }]
  };

  const eventos = [
    { id: 'e1', titulo: 'Llamada con Cooperativa Huerta Viva', fecha: at(3) - 0, area: 'lab', tipo: 'reunion' },
    { id: 'e2', titulo: 'Rodaje vídeo 1 · Estudio Nómada', fecha: at(9), area: 'producciones', tipo: 'entrega' },
    { id: 'e3', titulo: 'Reunión con la gestoría (cierre anual)', fecha: at(11), area: 'matriz', tipo: 'reunion' },
    { id: 'e4', titulo: 'Envío newsletter Nº 2', fecha: at(18), area: 'editorial', tipo: 'entrega' }
  ];

  const actividad = [
    { ts: at(-0.05), area: 'proyectos', ic: 'alert', txt: 'Nueva incidencia crítica en Contraste: error en una cifra de Puls0.' },
    { ts: at(-0.2), area: 'proyectos', ic: 'globe', txt: 'Contraste recibió un bulo por el formulario.' },
    { ts: at(-0.3), area: 'lab', ic: 'globe', txt: 'Talleres Ortega completó el pre-diagnóstico en la web de LAB.' },
    { ts: at(-1), area: 'lab', ic: 'euro', txt: 'Cobrada una factura de LAB.' },
    { ts: at(-2), area: 'producciones', ic: 'receipt', txt: 'Gasto registrado: micrófonos y tarjeta de sonido.' },
    { ts: at(-3), area: 'matriz', ic: 'rocket', txt: 'Desplegada la versión inglesa de Factoría Estudio.' }
  ];

  const usuarios = [
    { id: 'u1', nombre: 'Alexandre Iglesias', rol: 'superadmin', areas: ['todas'], dosfa: true, ultimo: T },
    { id: 'u2', nombre: 'Gestoría Martí', rol: 'gestoria', areas: ['matriz'], dosfa: true, ultimo: at(-6) },
    { id: 'u3', nombre: 'Colaborador Producciones', rol: 'colaborador', areas: ['producciones'], dosfa: false, ultimo: null }
  ];

  // Reclamaciones (REC-AAAA-NNNN): mismo modelo que panel/js/mods/matriz.js y netlify/functions/_reclamaciones.mjs
  const mes = ts => { const d = new Date(ts); d.setMonth(d.getMonth() + 1); return d.getTime(); };
  const reclamaciones = [
    { id: `REC-${Y}-0001`, web: 'factoria-lab', canal: 'web', motivo: 'factura', estado: 'en_tramite', asunto: 'Cobro duplicado de la cuota de diagnóstico', nombre: 'Cliente de muestra', email: 'cliente@ejemplo.com', telefono: '', nif: '', referencia: 'LAB-2026-014', descripcion: 'Se ha cargado dos veces la misma factura en la cuenta.', pretension: 'Devolución del cargo duplicado.', respuesta: '', fecha_entrada: at(-6), fecha_limite: mes(at(-6)), historial: [{ ts: at(-6), autor: 'Factoría LAB', texto: 'Recibida desde la web Factoría LAB.' }] },
    { id: `REC-${Y}-0002`, web: 'otro', canal: 'hoja', motivo: 'servicio', estado: 'respondida', asunto: 'Retraso en la entrega de un vídeo', nombre: 'Cliente de muestra 2', email: '', telefono: '', nif: '', referencia: 'Hoja oficial 000123', descripcion: 'La entrega se retrasó una semana.', pretension: 'Descuento.', respuesta: 'Se aplica un 10 % de descuento en la factura final.', fecha_entrada: at(-40), fecha_limite: mes(at(-40)), fecha_respuesta: at(-30), historial: [{ ts: at(-40), autor: 'Administración', texto: 'Alta (hoja oficial de reclamaciones).' }, { ts: at(-30), autor: 'Administración', texto: 'Respuesta registrada.' }] }
  ];
  // Datos de proveedores comunes (servicio, renovación y RGPD)
  const PROV = { c12: ['gestoria', 'Asesoría fiscal, contable y laboral', 300, true, true], c13: ['software', 'Alojamiento de las webs y del panel', 200, true, false], c14: ['software', 'Contabilidad y facturación', 120, true, true], c17: ['software', 'Correo y documentos (Workspace)', 90, true, true], c18: ['seguros', 'Seguro de responsabilidad civil', 25, false, false], c20: ['administracion', 'Seguridad Social', 0, false, false] };
  for (const c of contactos) { const x = PROV[c.id]; if (x) Object.assign(c, { cat: x[0], servicio: x[1], renovacion: x[2] ? at(x[2]) : null, datos_personales: x[3], encargado: x[4], areas: c.area === 'matriz' ? ['matriz', 'lab', 'proyectos', 'producciones'] : [c.area] }); }

  return { v: 1, seededAt: T, reclamaciones, areas, contactos, facturas, gastos, cuentas, presupuestos, proyectos, tareas, oportunidades, incidencias, sites, docs, editorial, eventos, actividad, usuarios, auditoria: [] };
};
