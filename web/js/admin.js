/* Factoría Estudio · panel de administración
   OJO: la contraseña se comprueba en el navegador. Evita entradas por despiste, pero no es seguridad real.
   Lo que protege los datos son las reglas de la base de datos: solo el propietario (o un editor) puede
   publicar números y ver o cambiar el directorio de suscriptores. */
{
  const PASSWORD = '152';      // contraseña provisional
  const ANALYTICS_URL = '';    // dirección de tu panel de analíticas (p. ej. Cloudflare Web Analytics)

  const API = (window.FE_CONFIG && window.FE_CONFIG.api) || '';   // con Mailchimp: '/.netlify/functions'
  let pass = '';
  const call = async (action, extra = {}) => {
    const res = await fetch(API + '/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass, action, ...extra }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(data.error || 'Error ' + res.status); e.status = res.status; throw e; }
    return data;
  };

  const $ = id => document.getElementById(id);
  const KEY = 'fe-admin';
  const isIn = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
  const setMsg = (id, t, err) => { const el = $(id); el.textContent = t; el.className = 'msg' + (err ? ' err' : ''); };
  const fmt = ms => new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  const copy = async (text, msgId, ok) => {
    try { await navigator.clipboard.writeText(text); setMsg(msgId, ok); }
    catch { setMsg(msgId, 'No se pudo copiar. Tu navegador lo ha bloqueado.', true); }
  };

  // Acceso
  $('gate').addEventListener('submit', async e => {
    e.preventDefault();
    if (API) {
      pass = $('pw').value; setMsg('gate-msg', 'Comprobando…');
      try { await call('ping'); enter(); }
      catch (err) { setMsg('gate-msg', err.status === 401 ? 'Contraseña incorrecta.' : err.status === 503 ? err.message : 'No se puede conectar con el servidor.', true); $('pw').select(); }
      return;
    }
    if ($('pw').value === PASSWORD) { try { sessionStorage.setItem(KEY, '1'); } catch {} enter(); }
    else { setMsg('gate-msg', 'Contraseña incorrecta.', true); $('pw').select(); }
  });
  $('logout').addEventListener('click', () => { try { sessionStorage.removeItem(KEY); } catch {} location.reload(); });

  // Pestañas
  const tabs = [['t-nl', 'p-nl'], ['t-sub', 'p-sub'], ['t-inc', 'p-inc'], ['t-an', 'p-an']];
  tabs.forEach(([t, p]) => $(t).addEventListener('click', () => {
    tabs.forEach(([t2, p2]) => { $(t2).setAttribute('aria-selected', String(t2 === t)); $(p2).hidden = p2 !== p; });
  }));

  // Analíticas
  if (ANALYTICS_URL.startsWith('https://')) {
    $('an-link').href = ANALYTICS_URL; $('an-link').hidden = false;
    $('an-text').textContent = 'Tus analíticas se consultan en el panel de tu herramienta.';
  }

  // Vista previa de la newsletter
  const style = document.createElement('style'); style.textContent = FENL.css; document.head.append(style);
  const v = id => $(id).value.trim();
  const read = () => ({
    num: Number(v('n-num')) || '', date: v('n-date'), title: v('n-title'),
    open: v('f-open'),
    dato: { fig: v('f-dfig'), cap: v('f-dcap'), text: v('f-dtext'), src: v('f-dsrc') },
    fondo: { title: v('f-ftitle'), mins: v('f-fmins'), lead: v('f-flead'), text: v('f-ftext'), quote: v('f-fquote'), link: v('f-flink') },
    radar: [1, 2, 3].map(i => ({ t: v(`f-r${i}t`), w: v(`f-r${i}w`) })),
    cur: { title: v('f-ctitle'), text: v('f-ctext') },
    tool: { title: v('f-ttitle'), sub: v('f-tsub'), text: v('f-ttext') },
    close: { q: v('f-cq'), text: v('f-ctext2') }
  });
  const DRAFT = 'fe-nl-draft';
  const fields = [...$('compose').querySelectorAll('input, textarea')];
  const preview = () => { $('pv').innerHTML = FENL.html(read()); };
  try { const d = JSON.parse(localStorage.getItem(DRAFT) || '{}'); fields.forEach(f => { if (d[f.id] != null) f.value = d[f.id]; }); } catch {}
  let t;
  $('compose').addEventListener('input', () => {
    clearTimeout(t); t = setTimeout(preview, 150);
    try { localStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(fields.map(f => [f.id, f.value])))); } catch {}
  });
  $('clear').addEventListener('click', () => { fields.forEach(f => { if (f.id !== 'n-num') f.value = ''; }); try { localStorage.removeItem(DRAFT); } catch {} preview(); });
  preview();

  // Datos
  let db = null, started = false, issues = [], subs = [], current = null;

  const showSend = issue => {
    current = issue;
    $('send').hidden = false;
    $('send-text').textContent = issue.sent
      ? `N.º ${String(issue.num).padStart(2, '0')} · ${issue.title.replace(/[.!?…]+$/, '')}. Enviado con Mailchimp a tus suscriptores.`
      : `N.º ${String(issue.num).padStart(2, '0')} · ${issue.title.replace(/[.!?…]+$/, '')}. Ya está publicado en la web. Para enviarlo a tus ${subs.length} suscriptores: copia el correo, pégalo en tu programa o servicio de envío y pon las direcciones en CCO.`;
    setMsg('send-msg', '');
    $('send').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('cp-html').addEventListener('click', () => current && copy(FENL.email(current), 'send-msg', 'Correo copiado en HTML.'));
  $('cp-to').addEventListener('click', () => copy(subs.map(s => s.email).join(', '), 'send-msg', `${subs.length} direcciones copiadas.`));

  const renderSent = list => { // con Mailchimp: números ya enviados
    const ul = $('alist'); ul.textContent = '';
    if (!list.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Aún no se ha enviado ningún número.'; ul.append(li); return; }
    for (const it of list) {
      const li = document.createElement('li'); const left = document.createElement('div');
      const tt = document.createElement('div'); tt.className = 't'; tt.textContent = it.title || 'Newsletter';
      const dd = document.createElement('div'); dd.className = 'd'; dd.textContent = it.ts ? fmt(it.ts) : '';
      left.append(tt, dd); li.append(left);
      if (/^https:\/\//.test(it.url || '')) { const a = document.createElement('a'); a.className = 'btn small ghost'; a.href = it.url; a.rel = 'noopener'; a.textContent = 'Ver'; li.append(a); }
      ul.append(li);
    }
  };
  const loadSent = () => fetch(API + '/issues').then(r => r.json()).then(d => renderSent(d.issues || [])).catch(() => renderSent([]));

  const renderIssues = () => {
    if (API) return;
    const ul = $('alist'); ul.textContent = '';
    if (!issues.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Aún no hay números publicados.'; ul.append(li); return; }
    for (const it of issues) {
      const li = document.createElement('li');
      const left = document.createElement('div');
      const tt = document.createElement('div'); tt.className = 't'; tt.textContent = `N.º ${String(it.num ?? '').padStart(2, '0')} · ${it.title}`;
      const dd = document.createElement('div'); dd.className = 'd'; dd.textContent = it.ts ? fmt(it.ts) : '';
      left.append(tt, dd);
      const acts = document.createElement('div'); acts.className = 'acts';
      const send = document.createElement('button'); send.type = 'button'; send.className = 'btn small ghost'; send.textContent = 'Enviar';
      send.addEventListener('click', () => showSend(it));
      const del = document.createElement('button'); del.type = 'button'; del.className = 'btn small danger'; del.textContent = 'Borrar';
      del.addEventListener('click', async () => {
        if (!del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = '¿Seguro?'; setTimeout(() => { del.classList.remove('sure'); del.textContent = 'Borrar'; }, 4000); return; }
        del.disabled = true;
        try { await db.doc('newsletter/' + it.id).delete(); } catch { del.disabled = false; del.textContent = 'No se pudo borrar'; }
      });
      acts.append(send, del); li.append(left, acts); ul.append(li);
    }
  };

  const renderSubs = () => {
    $('sub-count').textContent = String(subs.length);
    const q = $('sub-q').value.trim().toLowerCase();
    const list = subs.filter(s => !q || s.email.includes(q));
    const ul = $('slist'); ul.textContent = '';
    if (!list.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = subs.length ? 'Ningún correo coincide.' : 'Todavía no hay suscriptores.'; ul.append(li); return; }
    for (const s of list) {
      const li = document.createElement('li');
      const left = document.createElement('div');
      const tt = document.createElement('div'); tt.className = 't'; tt.textContent = s.email;
      const dd = document.createElement('div'); dd.className = 'd'; dd.textContent = (s.ts ? 'Alta: ' + fmt(s.ts) : '') + (s.status === 'pending' ? ' · pendiente de confirmar' : '');
      left.append(tt, dd);
      const del = document.createElement('button'); del.type = 'button'; del.className = 'btn small danger'; del.textContent = 'Quitar';
      del.addEventListener('click', async () => {
        if (!del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = '¿Seguro?'; setTimeout(() => { del.classList.remove('sure'); del.textContent = 'Quitar'; }, 4000); return; }
        del.disabled = true;
        try {
          if (API) { await call('remove', { email: s.email }); subs = subs.filter(x => x.email !== s.email); renderSubs(); }
          else await db.doc('subscribers/' + s.id).delete();
        } catch { del.disabled = false; del.textContent = 'No se pudo quitar'; }
      });
      li.append(left, del); ul.append(li);
    }
  };
  $('sub-q').addEventListener('input', renderSubs);

  const idFor = email => email.replace(/[^a-z0-9]/g, '_').slice(0, 120);
  const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

  $('sub-add').addEventListener('submit', async e => {
    e.preventDefault();
    if (!db && !API) return setMsg('sub-msg', 'Sin conexión con la base de datos.', true);
    const raw = $('sub-in').value.split(/[\s,;]+/).map(x => x.trim().toLowerCase()).filter(Boolean);
    const good = [...new Set(raw.filter(x => EMAIL.test(x)))];
    const bad = raw.filter(x => !EMAIL.test(x));
    const known = new Set(subs.map(s => s.email));
    const fresh = good.filter(x => !known.has(x));
    if (!fresh.length) return setMsg('sub-msg', bad.length ? `Revisa: ${bad.join(', ')}` : 'Esos correos ya estaban en el directorio.', !!bad.length);
    setMsg('sub-msg', 'Guardando…');
    let n = 0;
    if (API) {
      try { n = (await call('add', { emails: fresh })).added || 0; await loadSubs(); } catch {}
    } else {
      for (const email of fresh) {
        try { await db.doc('subscribers/' + idFor(email)).set({ email, ts: Date.now() }); n++; } catch {}
      }
    }
    $('sub-in').value = '';
    setMsg('sub-msg', `${n} añadido${n === 1 ? '' : 's'}.` + (bad.length ? ` No válidos: ${bad.join(', ')}` : ''), !!bad.length);
  });
  $('sub-copy').addEventListener('click', () => copy(subs.map(s => s.email).join(', '), 'sub-msg', `${subs.length} direcciones copiadas.`));

  $('compose').addEventListener('submit', async e => {
    e.preventDefault();
    if (!db && !API) return setMsg('compose-msg', 'Sin conexión con la base de datos.', true);
    const d = read();
    if (!d.num || !d.title) return setMsg('compose-msg', 'Pon al menos el número y el título.', true);
    const btn = e.submitter; if (btn) btn.disabled = true;
    setMsg('compose-msg', 'Publicando…');
    try {
      const id = 'n' + String(d.num).padStart(3, '0') + '-' + Date.now().toString(36);
      const doc = { ...d, ts: Date.now() };
      if (db) await db.doc('newsletter/' + id).set(doc);
      if (API) {
        setMsg('compose-msg', 'Enviando con Mailchimp…');
        await call('send', { subject: `${d.title} · N.º ${String(d.num).padStart(2, '0')}`, title: `Newsletter N.º ${String(d.num).padStart(2, '0')}`, html: FENL.email(d, { mailchimp: true }) });
        doc.sent = true;
        setTimeout(loadSent, 3000);
      }
      setMsg('compose-msg', API ? 'Enviado a todos los suscriptores.' : 'Publicado en la web.');
      try { localStorage.removeItem(DRAFT); } catch {}
      showSend({ id, ...doc });
    } catch {
      setMsg('compose-msg', API ? 'No se pudo enviar con Mailchimp. Revisa la configuración (remitente verificado y audiencia).' : 'No se pudo publicar. Solo el propietario de la web puede hacerlo.', true);
    } finally { if (btn) btn.disabled = false; }
  });

  async function loadSubs() {
    const d = await call('subscribers');
    subs = (d.subscribers || []).sort((a, b) => (b.ts || 0) - (a.ts || 0)); renderSubs();
  }

  window.FEADM = { call: (a, x) => call(a, x), api: API };

  function enter() {
    $('gate').hidden = true; $('app').hidden = false;
    if (started) return; started = true;
    document.dispatchEvent(new CustomEvent('fe:enter'));
    if (API) {
      loadSubs().catch(() => { setMsg('sub-msg', 'No se puede conectar con Mailchimp. Revisa la configuración.', true); renderSubs(); });
      $('compose').querySelector('button[type=submit]').textContent = 'Publicar y enviar';
      loadSent();
    }
    const fail = () => !API && setMsg('db-msg', 'No se puede conectar con la base de datos. Abre la web desde tu cuenta de claude.ai.', true);
    const timer = setTimeout(() => { if (!db) fail(); }, 10000);
    const use = window.claude && window.claude.use ? window.claude.use('db') : Promise.resolve(null);
    use.then(d => {
      clearTimeout(timer);
      if (!d) { if (!API) fail(); return; }
      db = d; setMsg('db-msg', '');
      document.dispatchEvent(new CustomEvent('fe:db', { detail: db }));
      db.collection('newsletter').onSnapshot(snap => {
        issues = snap.docs.map(s => ({ id: s.id, ...s.data() })).sort((a, b) => (b.ts || 0) - (a.ts || 0));
        renderIssues();
        if (!$('n-num').value) { $('n-num').value = issues.reduce((m, x) => Math.max(m, Number(x.num) || 0), 0) + 1; preview(); }
      }, () => setMsg('compose-msg', 'No se pudieron leer los números publicados.', true));
      db.collection('subscribers').onSnapshot(snap => {
        if (API) return;
        subs = snap.docs.map(s => ({ id: s.id, ...s.data() })).filter(s => s.email).sort((a, b) => (b.ts || 0) - (a.ts || 0));
        renderSubs();
      }, () => setMsg('sub-msg', 'No se pudo leer el directorio.', true));
    }).catch(() => { clearTimeout(timer); fail(); });
  }

  if (isIn() && !API) enter();
}
