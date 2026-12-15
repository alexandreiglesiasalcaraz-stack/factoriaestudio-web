// Factoría Lab · web base
// Tema claro/oscuro, pre-diagnóstico y formulario. Sin dependencias.
{
  // ---------- Modo claro / oscuro ----------
  const root = document.documentElement;
  const btn = document.getElementById('tema');
  const label = () => btn && btn.setAttribute('aria-label', root.dataset.tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  label();
  if (btn) btn.addEventListener('click', () => {
    root.dataset.tema = root.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
    try { localStorage.setItem('fl-tema', root.dataset.tema); } catch (e) {}
    label();
  });

  // ---------- Menú móvil ----------
  const menu = document.getElementById('menu');
  if (menu) {
    const top = document.querySelector('.top');
    const set = open => { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); };
    menu.addEventListener('click', () => set(!top.classList.contains('open')));
    document.getElementById('nav').addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    matchMedia('(min-width: 1001px)').addEventListener('change', () => set(false));
  }

  // Etiquetas de columnas para tablas apiladas en móvil
  document.querySelectorAll('table.stack').forEach(t => {
    const h = [...t.querySelectorAll('thead th')].map(th => th.textContent);
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((td, i) => { td.dataset.l = h[i] || ''; }));
  });

  // ---------- Medición (solo con consentimiento de analíticas) ----------
  // Registra eventos en este navegador ('fl-stats') y deja el punto de conexión para
  // una herramienta de analítica real (Plausible, Matomo o GA4) en enviar().
  const ST = 'fl-stats';
  const enviar = ev => { /* Punto de conexión con la herramienta de analítica (Plausible, Matomo o GA4) */ };
  window.flTrack = (e, l) => {
    if (!(window.flConsent && window.flConsent.analiticas)) return;
    const ev = { t: Date.now(), e, p: location.pathname.split('/').pop() || 'index.html', l: l || '' };
    try { const a = JSON.parse(localStorage.getItem(ST) || '[]'); a.push(ev); localStorage.setItem(ST, JSON.stringify(a.slice(-3000))); } catch (err) {}
    enviar(ev);
  };
  const vista = () => window.flTrack('visita', document.referrer && !document.referrer.includes(location.host) ? document.referrer : '');
  document.addEventListener('click', e => {
    const a = e.target.closest('a, button');
    if (!a || a.closest('#app')) return;
    const l = (a.dataset.track || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (l) window.flTrack('clic', l);
  });

  // ---------- Aviso de cookies ----------
  // Guarda la elección en localStorage ('fl-consent') durante 12 meses.
  // Las cookies opcionales (analíticas, marketing) solo deben cargarse desde cargarOpcionales().
  const CK = 'fl-consent', DOCE_MESES = 365 * 24 * 3600 * 1000;
  const leer = () => { try { const c = JSON.parse(localStorage.getItem(CK)); return c && Date.now() - c.fecha < DOCE_MESES ? c : null; } catch (e) { return null; } };
  const cargarOpcionales = c => {
    // Si se añade analítica o píxeles, cargarlos aquí solo cuando c.analiticas / c.marketing sean true.
    window.flConsent = c;
    if (!window.__flVista) { window.__flVista = 1; vista(); }
  };
  const guardar = (analiticas, marketing) => {
    const c = { v: 1, analiticas, marketing, fecha: Date.now() };
    try { localStorage.setItem(CK, JSON.stringify(c)); } catch (e) {}
    cargarOpcionales(c); cerrar();
  };
  const box = document.createElement('div');
  box.className = 'cookies'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Aviso de cookies'); box.hidden = true;
  box.innerHTML = `
    <p class="ck-t">Tu privacidad, a tu manera</p>
    <p class="ck-p">Usamos almacenamiento técnico para que la web funcione y recuerde tus preferencias. Con tu permiso, podríamos usar cookies para medir el uso de la web y mejorarla. Puedes aceptarlas, rechazarlas o elegir. Más información en la <a href="cookies.html">política de cookies</a>.</p>
    <div class="ck-cfg" hidden>
      <label class="ck-row"><span><b>Necesarias</b><small>Imprescindibles para que la web funcione. Siempre activas.</small></span><input type="checkbox" checked disabled></label>
      <label class="ck-row"><span><b>Analíticas</b><small>Nos ayudan a saber qué páginas se visitan. Hoy no usamos ninguna.</small></span><input type="checkbox" id="ck-an"></label>
      <label class="ck-row"><span><b>Marketing</b><small>Permiten medir campañas publicitarias. Hoy no usamos ninguna.</small></span><input type="checkbox" id="ck-mk"></label>
    </div>
    <div class="ck-b">
      <button type="button" class="btn ghost" data-ck="no">Rechazar</button>
      <button type="button" class="btn ghost" data-ck="cfg">Configurar</button>
      <button type="button" class="btn ghost" data-ck="save" hidden>Guardar selección</button>
      <button type="button" class="btn" data-ck="si">Aceptar</button>
    </div>`;
  document.body.appendChild(box);
  const cfg = box.querySelector('.ck-cfg');
  const abrir = (config) => {
    const c = leer();
    box.querySelector('#ck-an').checked = !!(c && c.analiticas);
    box.querySelector('#ck-mk').checked = !!(c && c.marketing);
    cfg.hidden = !config;
    box.querySelector('[data-ck="cfg"]').hidden = !!config;
    box.querySelector('[data-ck="save"]').hidden = !config;
    box.hidden = false;
    box.querySelector('.btn').focus({ preventScroll: true });
  };
  const cerrar = () => { box.hidden = true; };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-ck]'); if (!b) return;
    const a = b.dataset.ck;
    if (a === 'si') guardar(true, true);
    else if (a === 'no') guardar(false, false);
    else if (a === 'cfg') abrir(true);
    else if (a === 'save') guardar(box.querySelector('#ck-an').checked, box.querySelector('#ck-mk').checked);
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-cookies]')) abrir(true); });
  const previo = leer();
  if (previo) cargarOpcionales(previo); else setTimeout(() => abrir(false), 400);

  // ---------- Simulador (solo en index.html) ----------
  const sim = document.getElementById('sim');
  if (sim && window.SIMULACIONES) {
    const data = window.SIMULACIONES;
    const keys = ['storytelling', 'diagnostico', 'campanas', 'crisis', 'marca', 'politica', 'ia'].filter(k => data[k]);
    const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const chips = document.getElementById('sim-chips');
    const out = document.getElementById('sim-out');
    const go = document.getElementById('sim-go');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bags = {};
    let cur = keys[0], vistos = 0;
    const total = keys.reduce((a, k) => a + data[k].casos.length, 0);
    const cont = document.getElementById('sim-total'); if (cont) cont.textContent = total;
    const nServ = document.getElementById('sim-serv'); if (nServ) nServ.textContent = keys.length;

    // Baraja sin repetir hasta agotar los casos de cada servicio
    const next = k => {
      if (!bags[k] || !bags[k].length) {
        bags[k] = data[k].casos.map((_, i) => i);
        for (let i = bags[k].length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bags[k][i], bags[k][j]] = [bags[k][j], bags[k][i]]; }
      }
      return bags[k].pop();
    };
    const num = n => Number(n).toLocaleString('es-ES');

    // Indicador: hoy frente al objetivo, con barras proporcionales
    const medidor = (label, m) => {
      const [a, b, u] = m, max = Math.max(a, b) || 1, baja = b < a;
      const pct = a ? Math.round(Math.abs(b - a) / a * 100) : null;
      return `<div class="meter">
        <p class="sec">${baja ? 'Reducir' : 'Aumentar'} · ${esc(label)}</p>
        <div class="meter-row"><span>Hoy</span><div class="meter-bar"><i class="hoy" style="--w:${Math.max(4, a / max * 100)}%"></i></div><b data-count="${a}">${reduce ? num(a) : 0}</b><small>${esc(u)}</small></div>
        <div class="meter-row"><span>Objetivo</span><div class="meter-bar"><i class="obj" style="--w:${Math.max(4, b / max * 100)}%"></i></div><b data-count="${b}">${reduce ? num(b) : 0}</b><small>${esc(u)}</small></div>
        ${pct !== null && pct > 0 ? `<p class="meter-big"><span>${baja ? '−' : '+'}${pct > 999 ? '×' + Math.round(b / a) : pct + ' %'}</span> objetivo de ejemplo</p>` : '<p class="meter-big"><span>De cero</span> a un objetivo medible</p>'}
      </div>`;
    };

    const render = (k, n) => {
      const x = data[k].casos[n], L = data[k].casos.length;
      vistos++;
      const story = x.a && x.d;
      out.innerHTML = `<article class="case${story ? ' is-story' : ''}">
        <div class="case-top"><span>Caso simulado ${String(n + 1).padStart(2, '0')}/${L} · ${esc(data[k].nombre)}</span><span>${esc(x.s)}</span></div>
        <div class="case-grid">
          <div>
            <p class="sec">El cliente</p>
            <h3>${esc(x.c)}</h3>
            <p class="case-p">${esc(x.p)}</p>
            <p class="quote">${esc(x.q)}</p>
            ${x.m ? medidor(x.k[0], x.m) : ''}
          </div>
          <div>
            <p class="sec">Lo que descubrimos</p>
            <p class="idea">${esc(x.i)}</p>
            ${story ? `<div class="story">
              <div class="story-antes"><p class="sec">Antes lo contaban así</p><p>${esc(x.a)}</p></div>
              <div class="story-despues"><p class="sec">Ahora lo cuentan así</p><p class="type" data-text="${esc(x.d)}">${reduce ? esc(x.d) : ''}</p></div>
            </div>` : ''}
            <ol class="phases steps-anim">${x.f.map(([a, b], i) => `<li style="--d:${i}"><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol>
          </div>
        </div>
        <div class="case-foot">
          <div><p class="sec">Entregamos</p><p>${esc(x.e)}</p></div>
          <div><p class="sec">Cómo lo medimos</p><ul>${x.k.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>
          <div><p class="sec">Plazo</p><p class="plazo">${esc(x.t)}</p></div>
        </div>
        <div class="case-cta">
          <div><p class="cta-t">${vistos >= 3 ? `Llevas ${vistos} casos. ¿Hacemos el tuyo?` : '¿Te suena este problema?'}</p><p class="small">Cuéntanoslo en una llamada de 15 minutos, sin compromiso. Te decimos por dónde empezaríamos.</p></div>
          <div class="cta-btns"><a href="contacto.html#cita" class="btn" data-cta="sim-cita">Reservar 15 minutos <span aria-hidden="true">→</span></a>
          <a href="servicios.html#diagnostico" class="btn ghost" data-cta="sim-diag">Diagnóstico 360° · 199 €</a>
          <button type="button" class="linkbtn" data-again>Ver otro caso</button></div>
        </div>
      </article>`;
      animar();
    };

    // Animaciones: contadores, máquina de escribir del relato
    const animar = () => {
      if (reduce) return;
      out.querySelectorAll('[data-count]').forEach(el => {
        const fin = Number(el.dataset.count), t0 = performance.now(), dur = 1100;
        const paso = t => { const p = Math.min(1, (t - t0) / dur), v = fin * (1 - Math.pow(1 - p, 3)); el.textContent = num(fin % 1 ? v.toFixed(1) : Math.round(v)); if (p < 1) requestAnimationFrame(paso); };
        requestAnimationFrame(paso);
      });
      const ty = out.querySelector('.type');
      if (ty) {
        const txt = ty.dataset.text; let i = 0;
        const t = setInterval(() => { i += 2; ty.textContent = txt.slice(0, i); if (i >= txt.length) { clearInterval(t); ty.classList.add('done'); } }, 18);
      }
    };

    const run = animate => {
      const n = next(cur);
      if (!animate || reduce) { render(cur, n); return; }
      go.disabled = true;
      out.innerHTML = `<div class="sim-load"><div class="dots">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i class="${[5, 7].includes(i) ? 'e' : i === 8 ? 's' : ''}" style="animation-delay:${i * 0.09}s"></i>`).join('')}</div><p class="mono muted">${cur === 'storytelling' ? 'Buscando la historia…' : 'Analizando el caso…'}</p></div>`;
      setTimeout(() => { render(cur, n); go.disabled = false; }, 900);
    };

    chips.innerHTML = keys.map(k => `<button type="button" class="chip" role="radio" id="sim-${k}" data-k="${k}" aria-checked="${k === cur}">${esc(data[k].nombre)}${k === 'storytelling' ? ' <em>Nuevo</em>' : ''}</button>`).join('');
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      cur = b.dataset.k;
      chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-checked', c === b));
      window.flTrack('simulacion', data[cur].nombre);
      run(true);
    });
    go.addEventListener('click', () => { window.flTrack('simulacion', data[cur].nombre); run(true); });
    out.addEventListener('click', e => {
      if (e.target.closest('[data-again]')) { run(true); sim.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
      const c = e.target.closest('[data-cta]'); if (c) window.flTrack('cta', c.dataset.cta);
    });
    // Arranca cuando el simulador entra en pantalla, para que se vea la animación
    if ('IntersectionObserver' in window && !reduce) {
      let hecho = false;
      new IntersectionObserver((en, ob) => { if (!hecho && en[0].isIntersecting) { hecho = true; ob.disconnect(); run(true); } }, { threshold: 0.25 }).observe(sim);
      out.innerHTML = '<div class="sim-load"><p class="mono muted">Preparando un caso…</p></div>';
    } else run(false);
  }

  // ---------- Pre-diagnóstico (solo en contacto.html) ----------
  // ---------- Envío de formularios ----------
  // Los formularios se envían a la función propia de esta web (/.netlify/functions/enlace), que los
  // reenvía firmados al panel interno. Si no responde (por ejemplo, en local o sin configurar),
  // se abre el correo del visitante con el mensaje ya escrito, para que nunca se pierda.
  const FORM_ENDPOINT = '/.netlify/functions/enlace';
  const CORREO = 'hola@factorialab.es';
  const tipoDe = asunto => (asunto.split(/[:·]/)[0] || 'contacto').trim().toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'contacto';
  async function enviarFormulario(asunto, cuerpo, datos, aviso, formEl) {
    aviso.className = 'small';
    if (FORM_ENDPOINT && location.protocol === 'https:') {
      aviso.textContent = 'Enviando…';
      try {
        const limpio = Object.fromEntries(Object.entries(datos || {}).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : typeof v === 'object' && v ? JSON.stringify(v) : String(v ?? '')]));
        const email = limpio.correo || limpio.email || '';
        const body = { tipo: 'formulario', formulario: tipoDe(asunto), datos: { asunto, ...limpio, ...(email ? { email } : {}) }, website: '' };
        const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error(r.status);
        aviso.textContent = 'Recibido. Te respondemos en menos de 48 horas laborables.'; if (formEl) formEl.reset(); return;
      } catch (err) { /* sin conexión con el panel: se ofrece el correo */ }
    }
    location.href = `mailto:${CORREO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    aviso.textContent = `Se ha abierto tu correo con el mensaje ya escrito. Pulsa «Enviar» para que nos llegue. Si no se abre, escríbenos a ${CORREO}.`;
  }
  window.flEnviar = enviarFormulario; // lo usan los formularios de js/extras.js

  const quiz = document.getElementById('quiz');
  if (quiz) {
    const areas = [
      ['negocio', 'Negocio', 'Sé qué vendo, a quién y con qué margen'],
      ['gestion', 'Gestión', 'Mis tareas y documentos están ordenados'],
      ['ventas', 'Ventas', 'Consigo clientes de forma previsible'],
      ['comunicacion', 'Comunicación', 'Explico bien lo que hago y se me encuentra'],
      ['digital', 'Digitalización', 'Uso herramientas que me ahorran tiempo'],
      ['finanzas', 'Finanzas básicas', 'Sé cuánto gano y cuánto puedo invertir'],
    ];
    const niveles = ['Poco', 'A medias', 'Bastante'];
    const pos = [0, 1, 2, 3, 4, 6]; // casilla de cada área en la retícula 3×3 del símbolo (las mismas seis áreas del Diagnóstico 360°)
    document.getElementById('qrows').innerHTML = areas.map(([id, name, q]) => `
      <div class="qrow"><fieldset>
        <legend>${name}<span class="muted small"> · ${q}</span></legend>
        <div class="opts">${niveles.map((n, i) => `
          <label><input type="radio" name="${id}" id="q-${id}-${i + 1}" value="${i + 1}"><span>${n}</span></label>`).join('')}
        </div>
      </fieldset></div>`).join('');

    const mini = document.getElementById('mini');
    mini.innerHTML = Array.from({ length: 9 }, (_, i) => `<div class="${i === 7 ? 'e' : ''}" data-i="${i}"></div>`).join('');
    const res = document.getElementById('qres');
    res.innerHTML = `<span class="muted">Responde las ${areas.length} áreas para ver tu prioridad probable.</span>`;

    quiz.addEventListener('change', () => {
      const vals = areas.map(([id]) => Number((quiz.querySelector(`input[name="${id}"]:checked`) || {}).value || 0));
      const answered = vals.filter(Boolean).length;
      mini.querySelectorAll('div').forEach(d => d.classList.remove('on'));
      if (answered < areas.length) {
        res.innerHTML = `<span class="muted">${answered} de ${areas.length} áreas respondidas.</span>`;
        return;
      }
      const min = Math.min(...vals);
      const weakest = areas.filter((_, i) => vals[i] === min);
      weakest.forEach(([id]) => mini.querySelector(`[data-i="${pos[areas.findIndex(a => a[0] === id)]}"]`).classList.add('on'));
      res.innerHTML = min === 3
        ? '<b>Todo parece bajo control.</b> <span class="muted">Un diagnóstico puede ayudarte a decidir el siguiente paso para crecer.</span>'
        : `<b>Tu prioridad probable: ${weakest.map(a => a[1]).join(', ')}.</b> <span class="muted">Es una primera pista. En una llamada de 15 minutos sin coste vemos si tiene sentido un Diagnóstico 360°.</span> Déjanos tus datos aquí abajo y te llamamos.`;
    });
    // Envío del resultado con solicitud de llamada
    const qmsg = document.getElementById('qmsg');
    quiz.addEventListener('submit', e => {
      e.preventDefault();
      const vals = areas.map(([id]) => Number((quiz.querySelector(`input[name="${id}"]:checked`) || {}).value || 0));
      const faltan = vals.filter(v => !v).length;
      const ok = quiz.qnombre.value.trim() && /^[+\d][\d\s-]{8,}$/.test(quiz.qmovil.value.trim()) && /^\S+@\S+\.\S+$/.test(quiz.qcorreo.value.trim()) && document.getElementById('q-ok').checked;
      if (faltan) { qmsg.className = 'small err'; qmsg.textContent = `Te faltan ${faltan} áreas por valorar.`; return; }
      if (!ok) { qmsg.className = 'small err'; qmsg.textContent = 'Revisa tu nombre, tu móvil, tu correo y la casilla de privacidad.'; return; }
      // Resultado listo para enviar: { nombre, movil, correo, mensaje, respuestas }
      const resultado = { nombre: quiz.qnombre.value.trim(), movil: quiz.qmovil.value.trim(), correo: quiz.qcorreo.value.trim(), mensaje: quiz.qmensaje.value.trim(),
        respuestas: Object.fromEntries(areas.map(([id], i) => [id, niveles[vals[i] - 1]])) };
      window.flTrack('prediagnostico', '');
      const cuerpo = `Nombre: ${resultado.nombre}\nMóvil: ${resultado.movil}\nCorreo: ${resultado.correo}\n\nResultado del pre-diagnóstico:\n${areas.map(([id, n]) => `- ${n}: ${resultado.respuestas[id]}`).join('\n')}\n\n${resultado.mensaje}`;
      enviarFormulario('Pre-diagnóstico: solicitud de llamada', cuerpo, resultado, qmsg, quiz);
    });
  }

  // ---------- Formulario de contacto ----------
  const form = document.getElementById('form');
  if (form) {
    const msg = document.getElementById('fmsg');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = form.nombre.value.trim() && /^\S+@\S+\.\S+$/.test(form.correo.value.trim()) && document.getElementById('f-ok').checked;
      if (!ok) { msg.className = 'small err'; msg.textContent = 'Revisa tu nombre, tu correo y la casilla de privacidad.'; return; }
      window.flTrack('contacto', form.interes.value);
      const datos = { nombre: form.nombre.value.trim(), correo: form.correo.value.trim(), interes: form.interes.value, mensaje: form.mensaje.value.trim().slice(0, 2000) };
      enviarFormulario(`Contacto web: ${datos.interes}`, `Nombre: ${datos.nombre}\nCorreo: ${datos.correo}\nInterés: ${datos.interes}\n\n${datos.mensaje}`, datos, msg, form);
    });
  }

  // ---------- Botón flotante de WhatsApp ----------
  // Escribe aquí el número con prefijo de país y sin espacios ni «+», por ejemplo '34600123456'.
  const WHATSAPP = window.FL_WA = '';
  // Sin número no se muestra ningún acceso a WhatsApp. Con número, se activan todos.
  if (WHATSAPP) document.querySelectorAll('[data-wa-box]').forEach(el => { el.hidden = false; });
  // Enlaces de WhatsApp dentro de la página (sección Hablemos)
  document.querySelectorAll('a[data-wa]').forEach(a => {
    a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(a.dataset.wa);
    a.addEventListener('click', () => window.flTrack && window.flTrack('whatsapp', 'hablemos'));
  });
  if (WHATSAPP && !document.getElementById('gate')) {
    const txt = encodeURIComponent('Hola, vengo de la web de Factoría Lab y me gustaría hablar con vosotros.');
    const wa = document.createElement('a');
    wa.className = 'wa-flot';
    wa.href = `https://wa.me/${WHATSAPP}?text=${txt}`;
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.setAttribute('aria-label', 'Escríbenos por WhatsApp');
    wa.innerHTML = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.08 3 3.42 8.65 3.42 15.6c0 2.22.58 4.39 1.69 6.3L3.3 28.7l6.98-1.78a12.6 12.6 0 0 0 5.76 1.4h.01c6.95 0 12.61-5.65 12.62-12.6 0-3.37-1.31-6.53-3.69-8.91A12.54 12.54 0 0 0 16.04 3Zm0 23.08h-.01a10.5 10.5 0 0 1-5.35-1.46l-.38-.23-4.14 1.06 1.1-4.03-.25-.41a10.44 10.44 0 0 1-1.6-5.57c0-5.78 4.71-10.48 10.5-10.48 2.8 0 5.43 1.09 7.41 3.07a10.4 10.4 0 0 1 3.07 7.42c0 5.78-4.71 10.48-10.35 10.63Zm5.75-7.84c-.31-.16-1.86-.92-2.15-1.02-.29-.11-.5-.16-.71.16-.21.31-.82 1.02-1 1.23-.18.21-.37.24-.68.08-.31-.16-1.33-.49-2.53-1.56-.94-.83-1.57-1.86-1.75-2.18-.18-.31-.02-.48.14-.64.14-.14.31-.37.47-.55.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.61-.52-.53-.71-.54h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.62 0 1.55 1.13 3.04 1.28 3.25.16.21 2.22 3.38 5.37 4.74.75.32 1.34.52 1.8.66.75.24 1.44.21 1.98.13.6-.09 1.86-.76 2.12-1.5.26-.73.26-1.36.18-1.5-.08-.13-.29-.21-.6-.37Z"/></svg><span>WhatsApp</span>';
    wa.addEventListener('click', () => window.flTrack && window.flTrack('whatsapp', location.pathname.split('/').pop() || 'index.html'));
    document.body.appendChild(wa);
    const ck = document.querySelector('.cookies');
    const sync = () => document.body.classList.toggle('ck-abierto', !!ck && !ck.hidden);
    if (ck) { new MutationObserver(sync).observe(ck, { attributes: true, attributeFilter: ['hidden'] }); sync(); }
  }
}
