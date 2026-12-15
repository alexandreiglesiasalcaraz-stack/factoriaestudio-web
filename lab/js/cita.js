/* Factoría Lab · Asistente para reservar la llamada inicial de 15 minutos.
   Asistente guiado: no usa un modelo de IA ni envía datos a ningún servidor.
   Disponibilidad: lunes a viernes, franjas de AGENDA, sin festivos ni huecos ya ocupados.
   Los huecos ocupados salen de las citas guardadas en este navegador (fl-citas) y de los
   recordatorios con hora de tipo Llamada o Reunión del panel de administración (fl-crm). */
(() => {
  const box = document.getElementById('cita-chat');
  if (!box) return;

  const AGENDA = {
    franjas: ['09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '16:00', '16:30', '17:00', '17:30', '18:00'],
    diasVista: 10,          // días laborables que se ofrecen
    antelacionHoras: 20,    // no se reserva con menos antelación
    // Festivos nacionales y días cerrados. Añade aquí los autonómicos y locales.
    cerrado: ['2026-12-08', '2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-06', '2027-03-25', '2027-03-26',
      '2027-05-01', '2027-08-16', '2027-10-12', '2027-11-01', '2027-12-06', '2027-12-08', '2027-12-24', '2027-12-25', '2027-12-31']
  };
  const CORREO = 'hola@factorialab.es';
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  const log = box.querySelector('.chat-log'), opts = box.querySelector('.chat-opts'), form = box.querySelector('.chat-in'), inp = form.querySelector('input');
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const largo = f => { const d = new Date(f + 'T12:00:00'); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const corto = f => { const d = new Date(f + 'T12:00:00'); return `${DIAS[d.getDay()].slice(0, 3)} ${d.getDate()}`; };
  const track = (a, b) => window.flTrack && window.flTrack(a, b);

  // ---------- Disponibilidad ----------
  function ocupados() {
    const set = new Set(leer('fl-citas', []).map(c => c.f + ' ' + c.h));
    const crm = leer('fl-crm', null);
    if (crm && Array.isArray(crm.clientes)) {
      const recs = [...crm.clientes.flatMap(c => c.recordatorios || []), ...(crm.recordatorios || [])];
      recs.filter(r => r && !r.hecho && r.h && /Llamada|Reunión/.test(r.tipo || '')).forEach(r => {
        // Un recordatorio con hora bloquea su franja y la anterior si se solapan
        const [h, m] = String(r.h).split(':').map(Number), min = h * 60 + m;
        AGENDA.franjas.forEach(fr => { const [a, b] = fr.split(':').map(Number), x = a * 60 + b; if (min > x - 30 && min < x + 30) set.add(r.f + ' ' + fr); });
      });
    }
    return set;
  }
  function libres(f) {
    const occ = ocupados(), limite = Date.now() + AGENDA.antelacionHoras * 36e5;
    return AGENDA.franjas.filter(h => !occ.has(f + ' ' + h) && new Date(`${f}T${h}:00`).getTime() > limite);
  }
  function dias() {
    const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
    for (let i = 0; out.length < AGENDA.diasVista && i < 60; i++) {
      d.setDate(d.getDate() + (i ? 1 : 0));
      const f = iso(d), wd = d.getDay();
      if (wd === 0 || wd === 6 || AGENDA.cerrado.includes(f)) continue;
      if (libres(f).length) out.push(f);
    }
    return out;
  }

  // ---------- Conversación ----------
  const st = { paso: 'inicio', f: '', h: '', datos: {} };
  function burbuja(txt, quien) {
    const p = document.createElement('p');
    p.className = 'chat-b ' + (quien || 'bot');
    p.textContent = txt;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  function bot(lineas, luego) {
    const arr = [].concat(lineas);
    opts.replaceChildren(); form.hidden = true;
    const escr = document.createElement('p'); escr.className = 'chat-b bot escribiendo'; escr.setAttribute('aria-label', 'Escribiendo'); escr.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(escr); log.scrollTop = log.scrollHeight;
    const rapido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      escr.remove();
      arr.forEach(t => burbuja(t, 'bot'));
      luego && luego();
      requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
    }, rapido ? 0 : Math.min(900, 300 + arr.join(' ').length * 6));
  }
  function botones(lista) {
    opts.replaceChildren();
    lista.forEach(([txt, fn, cls]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chat-op' + (cls ? ' ' + cls : ''); b.textContent = txt;
      b.addEventListener('click', () => { burbuja(txt, 'yo'); fn(); });
      opts.appendChild(b);
    });
  }
  function pedir(placeholder, tipo, auto) {
    form.hidden = false;
    inp.value = ''; inp.type = tipo || 'text'; inp.placeholder = placeholder; inp.autocomplete = auto || 'off';
    inp.maxLength = 300;
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
  }

  // Respuestas a preguntas frecuentes en cualquier paso
  function faq(t) {
    const x = t.toLowerCase();
    if (/precio|cu[aá]nto|cuesta|gratis|pagar|coste/.test(x)) return 'La llamada de 15 minutos es gratuita y sin compromiso. Si después quieres el Diagnóstico 360°, cuesta 199 € y lo entregamos en 5 días laborables.';
    if (/whats|wasap|guasap/.test(x)) return window.FL_WA ? 'También puedes escribirnos por WhatsApp con el botón de esta sección. Si quieres, seguimos aquí y te reservo la llamada.' : `De momento no atendemos por WhatsApp. Puedes escribirnos a ${CORREO} o reservar aquí la llamada.`;
    if (/qu[eé] hac[eé]is|servicio|ayuda|ofrec/.test(x)) return 'Ayudamos a negocios con comunicación, storytelling, gestión, marketing digital, comunicación política y automatización con IA. En la llamada vemos por dónde empezaríamos en tu caso.';
    if (/d[oó]nde|presencial|oficina|remoto/.test(x)) return 'La llamada es por teléfono o videollamada, como prefieras. Trabajamos en remoto con clientes de toda España.';
    if (/humano|persona|alexandre|alguien/.test(x)) return 'Soy un asistente para reservar. La llamada la hace una persona del equipo de Factoría Lab.';
    return '';
  }

  function inicio() {
    st.paso = 'inicio';
    bot(['Hola. Soy el asistente de Factoría Lab.', 'Te ayudo a reservar la llamada inicial: 15 minutos, gratis y sin compromiso. ¿Empezamos?'], () =>
      botones([['Sí, reservar llamada', elegirDia, 'pri'], ['¿De qué va la llamada?', () => bot('Nos cuentas tu negocio y qué te preocupa. Te decimos por dónde empezaríamos y si encajamos. No vendemos nada en esos 15 minutos.', () => botones([['Reservar llamada', elegirDia, 'pri']]))]]));
  }
  function elegirDia() {
    st.paso = 'dia';
    const ds = dias();
    if (!ds.length) return bot(`Ahora mismo no quedan huecos en los próximos días. Escríbenos a ${CORREO} y te buscamos uno.`);
    bot('Estos son los días con huecos libres. ¿Cuál te viene bien?', () => {
      botones(ds.map(f => [corto(f), () => elegirHora(f)]));
      pedir('O escribe un día, por ejemplo «jueves» o «17/12»');
    });
  }
  function elegirHora(f) {
    st.f = f; st.paso = 'hora';
    const hs = libres(f);
    bot(`El ${largo(f)} tengo libre a estas horas (hora peninsular):`, () => {
      botones([...hs.map(h => [h, () => datos(h)]), ['← Otro día', elegirDia, 'sec']]);
      pedir('O escribe una hora, por ejemplo «10:30»');
    });
  }
  const PREG = [
    ['nombre', '¿Cómo te llamas?', 'Nombre y apellido', 'text', 'name', v => v.trim().length >= 2 || 'Escribe tu nombre, por favor.'],
    ['email', 'Gracias, {nombre}. ¿A qué correo te enviamos la confirmación?', 'tu@correo.com', 'email', 'email', v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Ese correo no parece válido. Revísalo, por favor.'],
    ['tel', '¿Y un teléfono por si hay que llamarte?', '600 123 456', 'tel', 'tel', v => /^\+?[\d\s().-]{9,20}$/.test(v.trim()) || 'Escribe un teléfono de al menos 9 cifras.'],
    ['negocio', '¿Cómo se llama tu negocio o proyecto y a qué se dedica?', 'Ej.: Panadería La Espiga, obrador en Ourense', 'text', 'organization', v => v.trim().length >= 2 || 'Cuéntanos al menos el nombre del negocio.'],
    ['motivo', 'Por último: en una frase, ¿qué te gustaría resolver?', 'Ej.: no sé cómo contar lo que nos hace diferentes', 'text', 'off', v => v.trim().length >= 3 || 'Una frase corta basta.']
  ];
  function datos(h) {
    st.h = h; st.i = 0; st.paso = 'datos';
    bot(`Perfecto: ${largo(st.f)} a las ${h}. Te lo guardo mientras me das unos datos básicos.`, siguiente);
  }
  function siguiente() {
    const q = PREG[st.i];
    if (!q) return consentimiento();
    bot(q[1].replace('{nombre}', (st.datos.nombre || '').split(' ')[0]), () => { opts.replaceChildren(); pedir(q[2], q[3], q[4]); });
  }
  function consentimiento() {
    st.paso = 'rgpd';
    bot(['Usaremos estos datos solo para gestionar tu cita y responderte. Responsable: Factoría Estudio y Estrategia, S.L.U. Puedes ejercer tus derechos en ' + CORREO + '.', '¿Aceptas la política de privacidad?'], () => {
      botones([['Acepto', resumen, 'pri'], ['Leer la política', () => { window.open('privacidad.html', '_blank', 'noopener'); consentimiento(); }, 'sec']]);
    });
  }
  function resumen() {
    st.paso = 'resumen';
    const d = st.datos;
    bot(['Revisa la cita:', `Llamada inicial de 15 minutos · ${largo(st.f)} a las ${st.h}`, `${d.nombre} · ${d.email} · ${d.tel}`, `${d.negocio}. ${d.motivo}`], () =>
      botones([['Confirmar cita', confirmar, 'pri'], ['Cambiar día u hora', elegirDia, 'sec'], ['Corregir datos', () => { st.datos = {}; datos(st.h); }, 'sec']]));
  }
  function confirmar() {
    if (!libres(st.f).includes(st.h)) return bot('Vaya, ese hueco se acaba de ocupar. Elige otro, por favor.', () => elegirHora(st.f));
    const cita = { id: 'w' + Date.now().toString(36), f: st.f, h: st.h, ...st.datos, creada: new Date().toISOString() };
    const todas = leer('fl-citas', []); todas.push(cita);
    try { localStorage.setItem('fl-citas', JSON.stringify(todas.slice(-200))); } catch (e) {}
    track('cita', st.f + ' ' + st.h);
    st.paso = 'hecho';
    const txt = `Hola, soy ${cita.nombre} (${cita.negocio}). He reservado la llamada inicial de 15 minutos el ${largo(cita.f)} a las ${cita.h}. Correo: ${cita.email}. Teléfono: ${cita.tel}. Motivo: ${cita.motivo}`;
    const mail = `mailto:${CORREO}?subject=${encodeURIComponent('Llamada inicial · ' + largo(cita.f) + ' ' + cita.h)}&body=${encodeURIComponent(txt)}`;
    bot(['Hecho. Tu hueco queda apartado.', window.FL_WA ? 'Para cerrarla, envíanos la confirmación por WhatsApp o por correo con un toque: el mensaje ya va escrito. Te responderemos para confirmarla.' : 'Para cerrarla, envíanos la confirmación por correo con un toque: el mensaje ya va escrito. Te responderemos para confirmarla.'], () => {
      opts.replaceChildren();
      const a = (t, href, cls, extra) => { const el = document.createElement('a'); el.className = 'chat-op ' + cls; el.textContent = t; el.href = href; if (extra) Object.assign(el, extra); opts.appendChild(el); return el; };
      if (window.FL_WA) a('Enviar por WhatsApp', `https://wa.me/${window.FL_WA}?text=${encodeURIComponent(txt)}`, 'pri wa', { target: '_blank', rel: 'noopener' });
      a('Enviar por correo', mail, window.FL_WA ? 'sec' : 'pri');
      const ics = a('Añadir a mi calendario', '#', 'sec');
      ics.addEventListener('click', e => { e.preventDefault(); descargarIcs(cita); });
      const otra = document.createElement('button'); otra.type = 'button'; otra.className = 'chat-op sec'; otra.textContent = 'Empezar de nuevo';
      otra.addEventListener('click', () => { st.datos = {}; log.replaceChildren(); inicio(); });
      opts.appendChild(otra);
    });
  }
  function descargarIcs(c) {
    const p = s => s.replace(/[-:]/g, ''), ini = new Date(`${c.f}T${c.h}:00`), fin = new Date(ini.getTime() + 15 * 6e4);
    const utc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const limpio = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\r?\n/g, ' ');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Factoria Lab//Cita//ES', 'BEGIN:VEVENT', `UID:${c.id}@factorialab.es`, `DTSTAMP:${utc(new Date())}`,
      `DTSTART:${utc(ini)}`, `DTEND:${utc(fin)}`, 'SUMMARY:Llamada inicial con Factoría Lab (15 min)', `DESCRIPTION:${limpio(c.motivo)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a'); a.href = url; a.download = `factoria-lab-${p(c.f)}.ics`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // ---------- Texto libre ----------
  function diaDesdeTexto(t) {
    const x = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), ds = dias();
    if (/pasado manana/.test(x)) { const d = new Date(); d.setDate(d.getDate() + 2); return ds.find(f => f === iso(d)); }
    if (/manana/.test(x)) { const d = new Date(); d.setDate(d.getDate() + 1); return ds.find(f => f === iso(d)); }
    const m = x.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})/) || x.match(/(?:^|\D)(\d{1,2})(?:\D|$)/);
    if (m) return ds.find(f => { const d = new Date(f + 'T12:00:00'); return d.getDate() === +m[1] && (!m[2] || d.getMonth() + 1 === +m[2]); });
    const nd = DIAS.map(s => s.normalize('NFD').replace(/[̀-ͯ]/g, '')).findIndex(s => x.includes(s));
    if (nd >= 0) return ds.find(f => new Date(f + 'T12:00:00').getDay() === nd);
    return null;
  }
  function horaDesdeTexto(t) {
    const m = t.match(/(\d{1,2})(?:[:.h ]+(\d{2}))?/);
    if (!m) return null;
    let h = +m[1]; if (h < 8 && /tarde/.test(t)) h += 12; if (h >= 1 && h <= 7) h += 12;
    const v = `${String(h).padStart(2, '0')}:${m[2] || '00'}`;
    return libres(st.f).includes(v) ? v : null;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = inp.value.trim().slice(0, 300);
    if (!v) return;
    burbuja(v, 'yo'); inp.value = '';
    if (st.paso === 'datos') {
      const q = PREG[st.i], ok = q[5](v);
      if (ok !== true) return bot(ok, () => pedir(q[2], q[3], q[4]));
      st.datos[q[0]] = v; st.i++;
      return siguiente();
    }
    const r = faq(v);
    if (st.paso === 'dia') {
      const f = diaDesdeTexto(v);
      if (f) return elegirHora(f);
      return bot(r || 'Ese día no tengo huecos o no lo he entendido. Elige uno de la lista.', elegirDia);
    }
    if (st.paso === 'hora') {
      const h = horaDesdeTexto(v);
      if (h) return datos(h);
      return bot(r || 'Esa hora no está libre ese día. Elige una de las disponibles.', () => elegirHora(st.f));
    }
    bot(r || 'Solo puedo ayudarte a reservar la llamada inicial. Para otras consultas, escríbenos a ' + CORREO + '.', () => { if (st.paso === 'inicio') inicio(); });
  });

  // Arranca cuando el chat entra en pantalla
  let empezado = false;
  const go = () => { if (!empezado) { empezado = true; inicio(); } };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); go(); } }, { threshold: 0.25 });
    io.observe(box);
  } else go();
  if (location.hash === '#cita') go();
})();
