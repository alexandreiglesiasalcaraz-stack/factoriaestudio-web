// Factoría Lab · mejoras aprobadas el 14/12/2026.
// Cada bloque solo se activa si su nombre aparece en <body data-feat="…">, que genera gen.py (FEAT).
{
  // Pago de la activación inmediata de crisis: pega aquí tu enlace de pago de Stripe (Payment Link). Vacío = se envía el enlace por correo.
  const STRIPE_CRISIS = '';
  const FEAT = new Set((document.body.dataset.feat || '').split(' '));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => Math.round(n).toLocaleString('es-ES') + ' €';
  const r10 = n => Math.round(n / 10) * 10;
  const track = (e, l) => window.flTrack && window.flTrack(e, l || '');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
  };
  const enviar = (asunto, cuerpo, datos, aviso, form) => {
    if (window.flEnviar) return window.flEnviar(asunto, cuerpo, datos, aviso, form);
    location.href = `mailto:hola@factorialab.es?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  };
  const okMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const pagina = location.pathname.split('/').pop() || 'index.html';
  // Grupo de opciones tipo «chip» (radio o casillas) accesible
  const chips = (name, opts, multi, sel) => `<div class="chips" role="${multi ? 'group' : 'radiogroup'}" data-name="${name}">${opts.map(([v, t]) =>
    `<button type="button" class="chip" role="${multi ? 'checkbox' : 'radio'}" data-v="${v}" aria-checked="${multi ? (sel || []).includes(v) : v === sel}">${esc(t)}</button>`).join('')}</div>`;
  const chipVal = (root, name) => { const b = $$(`[data-name="${name}"] .chip[aria-checked="true"]`, root).map(x => x.dataset.v); return b; };
  const chipsOn = (root, cb) => root.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b || !root.contains(b)) return;
    const g = b.closest('.chips');
    if (b.getAttribute('role') === 'checkbox') b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true');
    else $$('.chip', g).forEach(c => c.setAttribute('aria-checked', c === b));
    cb && cb(g.dataset.name);
  });
  const setChips = (root, name, vals) => $$(`[data-name="${name}"] .chip`, root).forEach(c => c.setAttribute('aria-checked', vals.includes(c.dataset.v)));

  // =====================================================================
  // 18. Pedir presupuesto: modelo de puntuación ponderado y orientativo
  // Precios base = catálogo real (sin IVA). [básico, estándar, completo]
  // =====================================================================
  const AREAS = [
    { id: 'diag', n: 'Diagnóstico 360°', unico: [199, 199, 299], nota: 'Diagnóstico 360° o ampliado' },
    { id: 'story', n: 'Storytelling y relato de marca', unico: [390, 590, 1040] },
    { id: 'com', n: 'Campaña o plan de comunicación', unico: [490, 890, 1490], mes: [450, 750, 1200], mesN: 'departamento externo' },
    { id: 'crisis', n: 'Gabinete de crisis', unico: [590, 590, 590], mes: [150, 150, 150], mesN: 'preparación mensual' },
    { id: 'gest', n: 'Gestión y organización', unico: [390, 590, 990], mes: [250, 350, 600], mesN: 'orden y coordinación' },
    { id: 'marca', n: 'Identidad visual', unico: [390, 790, 1490] },
    { id: 'web', n: 'Web', unico: [490, 1200, 1900], mes: [40, 40, 40], mesN: 'mantenimiento' },
    { id: 'redes', n: 'Redes sociales', unico: [250, 250, 250], mes: [300, 500, 750], mesN: 'gestión' },
    { id: 'pol', n: 'Comunicación política', unico: [590, 1290, 1290], mes: [350, 1200, 1550], mesN: 'monitorización y acompañamiento' },
    { id: 'av', n: 'Audiovisual', unico: [320, 690, 1500] },
    { id: 'ia', n: 'Automatización e IA', unico: [380, 780, 1980], mes: [120, 120, 120], mesN: 'mantenimiento' },
    { id: 'acomp', n: 'Acompañamiento mensual', unico: [0, 0, 0], mes: [250, 400, 600], mesN: 'horas de seguimiento' },
  ];
  // Variables y pesos del modelo
  const V = {
    alcance: [['0', 'Básico'], ['1', 'Estándar'], ['2', 'Completo']],
    tam: [['0.9', 'Solo yo'], ['1', '2 a 9 personas'], ['1.15', '10 a 49'], ['1.3', '50 o más']],
    inicio: [['1.15', 'Desde cero'], ['1', 'Hay una base'], ['0.85', 'Solo mejorar']],
    comp: [['1', 'Estándar'], ['1.15', 'Sector regulado o público'], ['1.3', 'Alta exposición']],
    plazo: [['0.95', 'Sin prisa'], ['1', 'Normal'], ['1.15', 'Urgente']],
  };
  const calc = FEAT.has('presupuesto') && $('#calc');
  let calcSet = null;
  if (calc) {
    calc.innerHTML = `
      <div class="calc-form">
        <fieldset><legend><span>1</span>¿Qué necesitas? <small>Puedes elegir varias</small></legend>${chips('areas', AREAS.map(a => [a.id, a.n]), true, [])}</fieldset>
        <fieldset><legend><span>2</span>Alcance</legend>${chips('alcance', V.alcance, false, '1')}<p class="hint" id="c-hint"></p></fieldset>
        <fieldset><legend><span>3</span>Tamaño de tu organización</legend>${chips('tam', V.tam, false, '1')}</fieldset>
        <fieldset><legend><span>4</span>Punto de partida</legend>${chips('inicio', V.inicio, false, '1')}</fieldset>
        <fieldset><legend><span>5</span>Complejidad del contexto</legend>${chips('comp', V.comp, false, '1')}</fieldset>
        <fieldset><legend><span>6</span>Plazo</legend>${chips('plazo', V.plazo, false, '1')}</fieldset>
        <fieldset><legend><span>7</span>Servicio continuado</legend>
          <div class="range"><input type="range" id="c-mes" min="0" max="12" value="0" aria-label="Meses de servicio continuado"><output id="c-mes-o" for="c-mes">Solo puntual</output></div></fieldset>
        <fieldset><legend><span>8</span>Presupuesto aproximado <small>Opcional</small></legend>
          <div class="eurin"><input type="number" id="c-pres" min="0" step="50" inputmode="numeric" placeholder="Por ejemplo, 1500" aria-label="Presupuesto aproximado en euros"><span>€</span></div></fieldset>
      </div>
      <aside class="calc-res" aria-live="polite" id="c-res"></aside>`;
    const hints = ['Lo esencial para resolver el problema.', 'La opción más elegida: resultado completo y medible.', 'Máximo alcance, más piezas y más seguimiento.'];
    const res = $('#c-res'), mes = $('#c-mes'), mesO = $('#c-mes-o'), pres = $('#c-pres');
    let ultimo = null;
    const pinta = () => {
      const sel = chipVal(calc, 'areas');
      const k = +chipVal(calc, 'alcance')[0];
      const f = +chipVal(calc, 'tam')[0] * +chipVal(calc, 'inicio')[0] * +chipVal(calc, 'comp')[0];
      const fp = +chipVal(calc, 'plazo')[0];
      let m = +mes.value;
      $('#c-hint').textContent = hints[k];
      mesO.textContent = m ? `${m} ${m === 1 ? 'mes' : 'meses'}` : 'Solo puntual';
      if (!sel.length) {
        res.innerHTML = `<p class="mono muted">Tu estimación</p><p class="calc-empty">Elige al menos un servicio para ver la horquilla.</p>
          <p class="small muted">¿No sabes qué necesitas? Empieza por el <a href="#diagnostico">Diagnóstico 360°</a>: es la entrada recomendada.</p>`;
        ultimo = null; return;
      }
      const filas = [];
      let u = 0, mm = 0;
      const sinMes = sel.includes('acomp') && !m;
      if (sinMes) m = 1;
      sel.forEach(id => {
        const a = AREAS.find(x => x.id === id);
        // El diagnóstico tiene precio cerrado: no se ajusta con los factores
        const pu = a.id === 'diag' ? a.unico[k] : a.unico[k] * f * fp;
        const pm = a.mes && m ? a.mes[k] * f : 0;
        u += pu; mm += pm;
        filas.push([a.n, pu, pm, a.mesN]);
      });
      const lo = x => r10(x * 0.85), hi = x => r10(x * (fp > 1 ? 1.25 : 1.15));
      const total = u + mm * m;
      const conf = 3 - (sel.length > 3) - (chipVal(calc, 'inicio')[0] === '1.15') - (chipVal(calc, 'comp')[0] === '1.3');
      const confT = ['baja', 'media', 'media', 'alta'][Math.max(0, conf)];
      const p = +pres.value || 0;
      let encaje = '';
      if (p) {
        if (p >= hi(total)) encaje = `<p class="fit ok">Tu presupuesto cubre la estimación completa.</p>`;
        else if (p >= lo(total)) encaje = `<p class="fit mid">Tu presupuesto está dentro de la horquilla. Ajustaremos el alcance para que encaje.</p>`;
        else encaje = `<p class="fit low">Tu presupuesto queda por debajo. Te propondremos hacerlo por fases, empezando por lo que más impacto tiene.</p>`;
      }
      res.innerHTML = `<p class="mono muted">Tu estimación orientativa</p>
        ${u ? `<p class="calc-amt">${eur(lo(u))} – ${eur(hi(u))}</p><p class="small muted">pago único, sin IVA</p>` : ''}
        ${mm ? `<p class="calc-amt${u ? ' sm' : ''}">${eur(lo(mm))} – ${eur(hi(mm))}<small>/mes</small></p><p class="small muted">durante ${m} ${m === 1 ? 'mes' : 'meses'}${sinMes ? ' (mínimo para el acompañamiento)' : ''}, sin IVA</p>` : ''}
        ${u && mm ? `<p class="small calc-tot">Total del periodo: <b>${eur(lo(total))} – ${eur(hi(total))}</b></p>` : ''}
        <ul class="calc-rows">${filas.map(([n, pu, pm, mn]) => `<li><span>${esc(n)}</span><b>${pu ? '≈ ' + eur(r10(pu)) : ''}${pu && pm ? ' + ' : ''}${pm ? '≈ ' + eur(r10(pm)) + '/mes' : ''}</b></li>`).join('')}</ul>
        ${encaje}
        <p class="small conf">Fiabilidad de la estimación: <b>${confT}</b>${conf < 3 ? '. Cuantos más servicios o más incertidumbre, más conviene empezar por el diagnóstico.' : '.'}</p>
        ${sel.includes('diag') ? '' : `<p class="small muted">Antes de un proyecto grande, recomendamos el <a href="#diagnostico">Diagnóstico 360°</a> (199 €).</p>`}
        <button type="button" class="btn full" id="c-pedir">Pedir presupuesto con estos datos</button>
        <form class="form calc-send" id="c-form" hidden novalidate>
          <label for="c-n">Nombre</label><input id="c-n" autocomplete="name" required>
          <label for="c-e">Correo electrónico</label><input id="c-e" type="email" autocomplete="email" required>
          <label for="c-o">Organización (opcional)</label><input id="c-o" autocomplete="organization">
          <label for="c-t">Algo más que debamos saber</label><textarea id="c-t" rows="3"></textarea>
          <label class="check"><input id="c-ok" type="checkbox" required> <span>He leído la <a href="privacidad.html">política de privacidad</a>.</span></label>
          <button class="btn full" type="submit">Enviar solicitud</button>
          <p id="c-msg" class="small" aria-live="polite"></p>
        </form>`;
      ultimo = { filas, u, mm, m, lo, hi, total, confT, p };
    };
    const etiquetas = name => { const v = chipVal(calc, name); return v.map(x => (V[name] || []).find(o => o[0] === x)?.[1] || x).join(', '); };
    chipsOn(calc, () => { pinta(); });
    mes.addEventListener('input', pinta); pres.addEventListener('input', pinta);
    res.addEventListener('click', e => {
      if (e.target.id !== 'c-pedir') return;
      const f = $('#c-form'); f.hidden = false; e.target.hidden = true; $('#c-n').focus();
      track('presupuesto', 'abrir');
    });
    res.addEventListener('submit', e => {
      e.preventDefault();
      const n = $('#c-n').value.trim(), m = $('#c-e').value.trim(), msg = $('#c-msg');
      if (!n || !okMail(m) || !$('#c-ok').checked) { msg.className = 'small err'; msg.textContent = 'Revisa tu nombre, tu correo y la casilla de privacidad.'; return; }
      const d = ultimo; if (!d) return;
      const cuerpo = [`Hola, quiero un presupuesto.`, ``, `Nombre: ${n}`, `Correo: ${m}`, `Organización: ${$('#c-o').value.trim() || '-'}`, ``,
        `Servicios: ${d.filas.map(f => f[0]).join(', ')}`, `Alcance: ${etiquetas('alcance')}`, `Tamaño: ${etiquetas('tam')}`, `Punto de partida: ${etiquetas('inicio')}`,
        `Complejidad: ${etiquetas('comp')}`, `Plazo: ${etiquetas('plazo')}`, `Meses de servicio continuado: ${d.m}`, `Presupuesto aproximado: ${d.p ? eur(d.p) : '-'}`, ``,
        `Estimación orientativa: ${d.u ? eur(d.lo(d.u)) + ' – ' + eur(d.hi(d.u)) + ' (único)' : ''}${d.u && d.mm ? ' + ' : ''}${d.mm ? eur(d.lo(d.mm)) + ' – ' + eur(d.hi(d.mm)) + '/mes' : ''} · Fiabilidad ${d.confT}`, ``,
        `Comentarios: ${$('#c-t').value.trim() || '-'}`].join('\n');
      track('presupuesto', 'enviar');
      enviar(`Solicitud de presupuesto · ${n}`, cuerpo, { nombre: n, correo: m, detalle: cuerpo }, msg, $('#c-form'));
    });
    pinta();
    window.flCalcSet = calcSet = (areas, o = {}) => { setChips(calc, 'areas', areas); Object.entries(o).forEach(([k, v]) => setChips(calc, k, [v])); pinta(); };
  }

  // =====================================================================
  // B3. Radiografía de comunicación (cuestionario con ponderación por sector)
  // =====================================================================
  const rx = FEAT.has('radiografia') && $('#rx');
  if (rx) {
    const BLOQ = ['Mensaje', 'Web', 'Redes', 'Reputación y medición'];
    const Q = [
      [0, 'Cualquiera entiende qué haces y para quién en menos de 5 segundos.', 'Reescribe tu propuesta en una sola frase: qué haces, para quién y qué cambia gracias a ti.'],
      [0, 'Tienes un relato propio (por qué existes) que usas en web, redes y presentaciones.', 'Define tu relato de marca y úsalo igual en todos los canales.'],
      [0, 'Tu imagen es coherente en todos los canales: logo, colores y tono.', 'Unifica tu identidad visual con una guía básica y aplícala en todos los perfiles.'],
      [1, 'Tu web carga rápido y se ve bien en el móvil.', 'Revisa la velocidad y la versión móvil: es donde llega la mayoría de visitas.'],
      [1, 'Cada página tiene una acción clara: llamar, reservar, comprar o apuntarse.', 'Pon un único botón principal por página con un verbo claro.'],
      [1, 'Apareces cuando alguien busca tu actividad y tu zona en Google.', 'Completa tu ficha de Google y trabaja las palabras con las que te buscan.'],
      [2, 'Publicas con una frecuencia constante y planificada.', 'Haz un calendario mensual sencillo y cúmplelo antes de subir la frecuencia.'],
      [2, 'Tus contenidos generan conversación, no solo «me gusta».', 'Publica menos anuncios y más historias, preguntas y contenido útil.'],
      [2, 'Respondes mensajes y comentarios en menos de 24 horas.', 'Fija un responsable y un horario diario para responder.'],
      [3, 'Tienes reseñas o testimonios reales y recientes a la vista.', 'Pide una reseña a cada cliente satisfecho y muéstralas en tu web.'],
      [3, 'Mides cada mes de dónde vienen tus clientes o participantes.', 'Empieza por una pregunta en cada alta: «¿cómo nos conociste?».'],
      [3, 'Sabes qué harías si mañana te llega una crítica pública grave.', 'Prepara un protocolo de crisis de una página: quién habla, qué se dice y en cuánto tiempo.'],
    ];
    const SECT = [
      ['com', 'Comercio u hostelería', [1, 1.2, 1, 1.4]], ['prof', 'Servicios profesionales', [1.3, 1.2, 0.9, 1]],
      ['social', 'Entidad social', [1.3, 1, 1.2, 1]], ['pol', 'Política o institución', [1.3, 0.9, 1.2, 1.3]],
      ['ind', 'Industria o B2B', [1.2, 1.3, 0.8, 1]], ['otro', 'Otro', [1, 1, 1, 1]],
    ];
    const OBJ = 70; // nivel recomendado: «sólido»
    rx.innerHTML = `<form class="rx-form" id="rx-f" novalidate>
      <fieldset><legend><span>1</span>Tu sector</legend>${chips('sector', SECT.map(s => [s[0], s[1]]), false, 'otro')}</fieldset>
      ${BLOQ.map((b, bi) => `<fieldset class="rx-b"><legend><span>${bi + 2}</span>${b}</legend>${Q.map((q, i) => q[0] !== bi ? '' : `
        <div class="rx-q"><p id="rq${i}">${q[1]}</p>${chips('q' + i, [['2', 'Sí'], ['1', 'A medias'], ['0', 'No']], false, '')}</div>`).join('')}</fieldset>`).join('')}
      <label for="rx-url" class="rx-url">Tu web o perfil (opcional)<small>No lo analizamos automáticamente: lo revisamos a mano si nos envías el resultado.</small></label>
      <input id="rx-url" type="url" inputmode="url" placeholder="https://">
      <button class="btn" type="submit">Ver mi radiografía</button>
      <p class="small" id="rx-err" aria-live="polite"></p>
    </form><div id="rx-out" class="rx-out" aria-live="polite"></div>`;
    $$('.rx-q .chips', rx).forEach((g, i) => g.setAttribute('aria-labelledby', 'rq' + $$('.rx-q', rx).indexOf(g.parentElement)));
    chipsOn(rx);
    const out = $('#rx-out');
    $('#rx-f').addEventListener('submit', e => {
      e.preventDefault();
      const vals = Q.map((q, i) => chipVal(rx, 'q' + i)[0]);
      const falta = vals.filter(v => v == null).length;
      if (falta) { $('#rx-err').className = 'small err'; $('#rx-err').textContent = `Te ${falta === 1 ? 'falta 1 pregunta' : `faltan ${falta} preguntas`} por responder.`; return; }
      $('#rx-err').textContent = '';
      const sec = SECT.find(s => s[0] === chipVal(rx, 'sector')[0]) || SECT[5];
      const w = sec[2];
      let num = 0, den = 0; const porB = [0, 0, 0, 0];
      Q.forEach((q, i) => { num += w[q[0]] * +vals[i]; den += w[q[0]] * 2; porB[q[0]] += +vals[i]; });
      const nota = Math.round(num / den * 100);
      const fallos = Q.map((q, i) => ({ i, peso: w[q[0]] * (2 - +vals[i]) })).filter(x => x.peso > 0).sort((a, b) => b.peso - a.peso || a.i - b.i).slice(0, 3);
      const nivel = nota < 40 ? 'Crítico' : nota < 70 ? 'Mejorable' : nota < 85 ? 'Sólido' : 'Referente';
      track('radiografia', `${sec[1]} · ${nota}`);
      out.innerHTML = `<div class="rx-card">
        <div class="rx-top"><div><p class="mono muted">Tu nota</p><p class="rx-nota">${nota}<small>/100</small></p><p class="rx-nivel">${nivel}</p></div>
          <div class="rx-bar" aria-hidden="true"><i style="width:${nota}%"></i><b style="left:${OBJ}%"><span>Recomendado ${OBJ}</span></b></div></div>
        <p>${nota >= OBJ ? `Estás por encima del nivel recomendado para <b>${esc(sec[1].toLowerCase())}</b>. Ahora toca consolidar y medir.` : `Te faltan <b>${OBJ - nota} puntos</b> para el nivel recomendado en <b>${esc(sec[1].toLowerCase())}</b>.`}</p>
        <div class="rx-bloq">${BLOQ.map((b, bi) => `<div><span>${b}</span><i><em style="width:${Math.round(porB[bi] / 6 * 100)}%"></em></i><b>${Math.round(porB[bi] / 6 * 100)}</b></div>`).join('')}</div>
        ${fallos.length ? `<h3>Tus 3 fallos clave</h3><ol class="rx-fallos">${fallos.map(f => `<li><b>${Q[f.i][1]}</b><span>${Q[f.i][2]}</span></li>`).join('')}</ol>` : '<p><b>No hemos encontrado fallos.</b> Pocas organizaciones llegan aquí.</p>'}
        <div class="rx-cta"><a href="contacto.html#cita" class="btn">Comentarlo en 15 minutos</a><button type="button" class="btn ghost" id="rx-send">Enviar el resultado</button></div>
        <form class="form" id="rx-sf" hidden novalidate>
          <label for="rx-n">Nombre</label><input id="rx-n" autocomplete="name" required>
          <label for="rx-m">Correo electrónico</label><input id="rx-m" type="email" autocomplete="email" required>
          <label class="check"><input id="rx-ok" type="checkbox" required> <span>He leído la <a href="privacidad.html">política de privacidad</a>.</span></label>
          <button class="btn full" type="submit">Enviar y pedir revisión</button><p id="rx-msg" class="small" aria-live="polite"></p>
        </form></div>`;
      out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      $('#rx-send').addEventListener('click', ev => { $('#rx-sf').hidden = false; ev.target.hidden = true; $('#rx-n').focus(); });
      $('#rx-sf').addEventListener('submit', ev => {
        ev.preventDefault();
        const n = $('#rx-n').value.trim(), m = $('#rx-m').value.trim(), msg = $('#rx-msg');
        if (!n || !okMail(m) || !$('#rx-ok').checked) { msg.className = 'small err'; msg.textContent = 'Revisa tu nombre, tu correo y la casilla de privacidad.'; return; }
        const cuerpo = [`Radiografía de comunicación`, ``, `Nombre: ${n}`, `Correo: ${m}`, `Sector: ${sec[1]}`, `Web o perfil: ${$('#rx-url').value.trim() || '-'}`, `Nota: ${nota}/100 (${nivel})`, ``,
          ...Q.map((q, i) => `${['No', 'A medias', 'Sí'][+vals[i]]} · ${q[1]}`)].join('\n');
        enviar(`Radiografía · ${nota}/100 · ${n}`, cuerpo, { nombre: n, correo: m, detalle: cuerpo }, msg, $('#rx-sf'));
      });
    });
  }

  // =====================================================================
  // B4. Sala de crisis: botón y protocolo guiado
  // =====================================================================
  if (FEAT.has('crisis') && pagina !== 'crisis.html') {
    const a = document.createElement('a');
    a.href = 'crisis.html'; a.className = 'sos'; a.innerHTML = '<i aria-hidden="true"></i>Tengo una crisis';
    a.addEventListener('click', () => track('crisis', 'boton ' + pagina));
    document.body.appendChild(a);
    // Se oculta al bajar y reaparece al subir, para no tapar contenido
    let y0 = scrollY;
    addEventListener('scroll', () => { const y = scrollY; a.classList.toggle('hid', y > 200 && y > y0); y0 = y; }, { passive: true });
  }
  const cx = FEAT.has('crisis') && $('#cx');
  if (cx) {
    // Reloj de la sala
    const reloj = $('#sala-reloj');
    if (reloj) { const tic = () => { reloj.textContent = new Date().toLocaleTimeString('es-ES'); }; tic(); setInterval(tic, 1000); }
    // Tipos de crisis: no todas son polémicas públicas
    const TIPOS = [
      ['reputacion', 'Reputación o polémica pública', 'Críticas en redes, una noticia, una reseña viral o una queja que se extiende.', 'No respondas en caliente ni borres comentarios: guarda capturas y prepara una única respuesta revisada.'],
      ['operativa', 'Operativa', 'Avería, corte de suministro, un proveedor que falla o un pedido que no se puede entregar.', 'Avisa pronto a los clientes afectados con una fecha realista y busca una alternativa provisional.'],
      ['economica', 'Económica', 'Impago importante, caída brusca de ventas o falta de liquidez para pagar a tiempo.', 'Haz una foto exacta de caja y pagos de las próximas 4 semanas antes de decidir nada.'],
      ['legal', 'Legal o inspección', 'Una inspección, una sanción, una demanda o un requerimiento oficial.', 'No firmes ni declares nada sin asesoramiento y anota cada plazo que te comuniquen.'],
      ['personas', 'Personas y equipo', 'Baja de una persona clave, un conflicto interno, un accidente o una salida difícil.', 'Atiende primero a las personas y decide qué se cuenta, a quién y quién lo cuenta.'],
      ['datos', 'Ciberseguridad y datos', 'Hackeo, robo de cuentas, virus o datos de clientes expuestos.', 'Cambia contraseñas, desconecta lo afectado y no pagues rescates. Si hay datos personales expuestos, tienes 72 horas para avisar a la AEPD.'],
      ['producto', 'Producto, salud o seguridad', 'Un producto defectuoso, una intoxicación o un riesgo para clientes o trabajadores.', 'Lo primero es la seguridad: retira o detén lo que suponga riesgo y avisa a quien pueda estar afectado.'],
      ['otra', 'Otra', 'Algo distinto que pone en riesgo tu negocio o tu proyecto.', 'Escribe en una frase qué ha pasado y qué es lo que más te preocupa perder.']];
    const PASOS = ['Para, respira y no tomes decisiones irreversibles en caliente.', 'Guarda pruebas: capturas, correos, documentos y una cronología con fechas y horas.', 'Decide quién coordina y quién habla. El resto no comenta, ni dentro ni fuera.',
      'Haz una lista de a quién afecta: clientes, equipo, proveedores, bancos o administración.', 'Si hay riesgo para personas o un posible delito, llama antes al 112, a la policía o a tu abogado.'];
    const GRAV = ['¿Afecta ya a clientes, proveedores o personas de fuera de tu negocio?', '¿Puede parar tu actividad o tus ventas más de unos días?', '¿Afecta a la seguridad, la salud o puede tener consecuencias legales?', '¿Hay datos personales, dinero importante o medios de comunicación implicados?'];
    const NIV = { 1: ['Nivel 1 · Contenida', 'Está bajo control. Actúa con calma, documenta lo que hagas y vigila la evolución durante 48 horas.'],
      2: ['Nivel 2 · En expansión', 'Puede crecer. Prepara un plan para los próximos días, decide qué se comunica y a quién, y revisa la situación cada pocas horas. Te conviene apoyo.'],
      3: ['Nivel 3 · Grave', 'No tomes decisiones ni publiques nada sin asesoramiento. Activa al equipo ahora y, si hay riesgo legal o para personas, avisa a tu abogado o a las autoridades.'] };
    const pago = !!STRIPE_CRISIS;
    cx.innerHTML = `
      <div class="cx-panel"><h2><span>0</span>¿Qué tipo de crisis es?</h2>
        <p id="cx-tipo-l" class="small">Elige la que más se parezca. Si no lo tienes claro, elige «Otra».</p><div class="cx-tipos" style="margin-top:12px">${chips('tipo', TIPOS.map(t => [t[0], t[1]]), false, '')}</div>
        <div id="cx-tipo" class="cx-niv" aria-live="polite"></div></div>
      <div class="cx-grid">
        <div class="cx-panel"><h2><span>1</span>Protocolo · primeros 30 minutos</h2>
          <div class="cx-prog" aria-hidden="true"><i id="cx-bar"></i></div>
          <ul class="cx-list">${PASOS.map((p, i) => `<li><label><input type="checkbox" data-p="${i}"> <span>${p}</span></label></li>`).join('')}</ul>
          <p class="small" id="cx-p" aria-live="polite">0 de ${PASOS.length} hechos.</p></div>
        <div class="cx-panel"><h2><span>2</span>Nivel de amenaza</h2>
          <div class="cx-gauge" id="cx-gauge" data-n="0" aria-hidden="true"><i></i><i></i><i></i></div>
          ${GRAV.map((g, i) => `<div class="rx-q"><p id="cg${i}">${g}</p>${chips('g' + i, [['1', 'Sí'], ['0', 'No']], false, '')}</div>`).join('')}
          <div id="cx-niv" class="cx-niv" aria-live="polite"></div></div>
      </div>
      <div class="cx-panel cx-act" id="activar"><h2><span>3</span>Activa al equipo</h2>
        <div class="cx-modos" role="radiogroup" aria-label="Tipo de activación">
          <button type="button" class="cx-modo" role="radio" aria-checked="true" data-m="std"><span class="mono">Estándar</span><b>Respuesta en 2 horas laborables</b><span>Te llamamos o escribimos con un primer análisis y una propuesta. No se cobra nada hasta que aceptes. Si activas el gabinete: 250 € + 75 €/h.</span></button>
          <button type="button" class="cx-modo urg" role="radio" aria-checked="false" data-m="now"><span class="mono">Inmediata</span><b>Pagas y empezamos ya</b><span>Activación de 250 € con tarjeta. Tu caso pasa al primer puesto y empezamos en cuanto se confirma el pago. Después, 75 €/h.</span></button>
        </div>
        <form class="form" id="cx-f" novalidate>
          <div class="two"><div><label for="cx-n">Nombre</label><input id="cx-n" autocomplete="name" required></div>
          <div><label for="cx-m">Correo electrónico</label><input id="cx-m" type="email" autocomplete="email" required></div></div>
          <div class="two"><div><label for="cx-tel">Tu teléfono (para llamarte)</label><input id="cx-tel" type="tel" autocomplete="tel" inputmode="tel"></div>
          <div><label for="cx-o">Organización</label><input id="cx-o" autocomplete="organization"></div></div>
          <label for="cx-t">¿Qué ha pasado y dónde?</label><textarea id="cx-t" rows="4" required></textarea>
          <label class="check"><input id="cx-ok" type="checkbox" required> <span>He leído la <a href="privacidad.html">política de privacidad</a>.</span></label>
          <button class="btn full" type="submit" id="cx-go">Activar en 2 horas laborables</button>
          <p class="small cx-pnote" id="cx-pnote" hidden>${pago ? 'Se abrirá la página de pago seguro con tarjeta. Al confirmarse, recibimos tu caso como prioritario.' : 'El pago con tarjeta todavía no está conectado: te enviamos el enlace de pago seguro por correo en cuanto recibamos tu solicitud.'} Precios sin IVA.</p>
          <p id="cx-msg" class="small" aria-live="polite"></p>
        </form></div>
      <div class="cx-grid">
        <div class="cx-panel no"><h2>Mientras tanto, no</h2><ul><li>Borrar pruebas, correos o publicaciones</li><li>Firmar, pagar o prometer algo con prisas</li><li>Discutir con quien reclama o critica</li><li>Comunicar nada sin revisarlo</li></ul></div>
        <div class="cx-panel si"><h2>Mientras tanto, sí</h2><ul><li>Guardar pruebas de todo</li><li>Anotar plazos, cifras y personas afectadas</li><li>Preparar los datos y la cronología</li><li>Cuidar a tu equipo</li></ul></div>
      </div>`;
    $$('#cx .rx-q .chips').forEach((g, i) => g.setAttribute('aria-labelledby', 'cg' + i));
    $('#cx .cx-tipos .chips').setAttribute('aria-labelledby', 'cx-tipo-l');
    const tipo = () => TIPOS.find(t => t[0] === chipVal(cx, 'tipo')[0]) || null;
    const pintaTipo = () => { const t = tipo(); $('#cx-tipo').innerHTML = t ? `<b>${esc(t[1])}</b><span>${esc(t[2])} <strong>Primer consejo:</strong> ${esc(t[3])}</span>` : ''; };
    let modo = 'std';
    const nivel = () => {
      const v = GRAV.map((g, i) => chipVal(cx, 'g' + i)[0]);
      const s = v.filter(x => x === '1').length;
      $('#cx-gauge').dataset.n = v.every(x => x == null) ? 0 : s >= 3 || v[2] === '1' ? 3 : s >= 1 ? 2 : 1;
      if (v.some(x => x == null)) { $('#cx-niv').innerHTML = ''; return null; }
      const n = +$('#cx-gauge').dataset.n;
      $('#cx-niv').className = 'cx-niv n' + n;
      $('#cx-niv').innerHTML = `<b>${NIV[n][0]}</b><span>${NIV[n][1]}</span>${n === 3 ? '<a href="#activar" class="btn sm">Activar ahora</a>' : ''}`;
      return NIV[n][0];
    };
    cx.addEventListener('change', e => {
      if (e.target.dataset.p == null) return;
      const h = $$('[data-p]:checked', cx).length;
      $('#cx-p').textContent = `${h} de ${PASOS.length} hechos.`; $('#cx-bar').style.width = (h / PASOS.length * 100) + '%';
    });
    chipsOn(cx, () => { pintaTipo(); nivel(); });
    cx.addEventListener('click', e => {
      const b = e.target.closest('.cx-modo'); if (!b) return;
      modo = b.dataset.m;
      $$('.cx-modo', cx).forEach(x => x.setAttribute('aria-checked', x === b));
      $('#cx-go').textContent = modo === 'now' ? 'Pagar 250 € y activar ahora' : 'Activar en 2 horas laborables';
      $('#cx-go').classList.toggle('urg', modo === 'now');
      $('#cx-pnote').hidden = modo !== 'now';
    });
    $('#cx-f').addEventListener('submit', e => {
      e.preventDefault();
      const n = $('#cx-n').value.trim(), m = $('#cx-m').value.trim(), t = $('#cx-t').value.trim(), msg = $('#cx-msg');
      if (!n || !okMail(m) || !t || !$('#cx-ok').checked) { msg.className = 'small err'; msg.textContent = 'Revisa tu nombre, tu correo, qué ha pasado y la casilla de privacidad.'; return; }
      const niv = nivel() || 'Sin valorar';
      const tp = tipo();
      const ref = 'CRISIS-' + Date.now().toString(36).toUpperCase();
      const inmediata = modo === 'now';
      const cuerpo = [`CRISIS · ${inmediata ? 'ACTIVACIÓN INMEDIATA (pago con tarjeta)' : 'Activación estándar (2 h laborables)'}`, `Referencia: ${ref}`, ``, `Nombre: ${n}`, `Correo: ${m}`, `Teléfono: ${$('#cx-tel').value.trim() || '-'}`,
        `Organización: ${$('#cx-o').value.trim() || '-'}`, `Tipo de crisis: ${tp ? tp[1] : 'Sin indicar'}`, `Gravedad: ${niv}`, ``, `Qué ha pasado:`, t, ``,
        `Primeros pasos hechos: ${$$('[data-p]:checked', cx).map(x => PASOS[+x.dataset.p]).join(' / ') || 'ninguno'}`,
        ...(inmediata ? ['', pago ? 'Pago iniciado en la página de pago seguro con esta referencia.' : 'Enviadme el enlace de pago para activar al momento.'] : [])].join('\n');
      track('crisis', inmediata ? 'inmediata' : 'estandar');
      // Pago: el enlace de Stripe se abre en otra pestaña con el correo y la referencia ya puestos
      if (inmediata && pago) window.open(`${STRIPE_CRISIS}${STRIPE_CRISIS.includes('?') ? '&' : '?'}prefilled_email=${encodeURIComponent(m)}&client_reference_id=${ref}`, '_blank', 'noopener');
      enviar(`${inmediata ? 'CRISIS INMEDIATA' : 'CRISIS'} · ${tp ? tp[1] : 'Sin tipo'} · ${niv} · ${$('#cx-o').value.trim() || n} · ${ref}`, cuerpo, { nombre: n, correo: m, detalle: cuerpo }, msg, $('#cx-f'));
    });
  }

  // B6. Observatorio: aviso
  const obs = FEAT.has('observatorio') && $('#obs');
  if (obs) obs.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#o-name').value.trim(), m = $('#o-mail').value.trim(), msg = $('#omsg');
    if (!n || !okMail(m) || !$('#o-ok').checked) { msg.className = 'small err'; msg.textContent = 'Revisa tu nombre, tu correo y la casilla de privacidad.'; return; }
    const cuerpo = [`Quiero el aviso del Observatorio de comunicación social.`, ``, `Nombre: ${n}`, `Correo: ${m}`, `Entidad: ${$('#o-ent').value.trim() || '-'}`, `Quiere participar en la muestra: ${$('#o-part').checked ? 'Sí' : 'No'}`].join('\n');
    track('observatorio', 'aviso');
    enviar(`Observatorio · aviso · ${n}`, cuerpo, { nombre: n, correo: m, detalle: cuerpo }, msg, obs);
  });

}
