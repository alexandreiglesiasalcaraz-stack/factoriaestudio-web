/* Factoría Estudio · números publicados de la newsletter */
{
  const EN = document.documentElement.lang === 'en';
  const SOON = EN ? 'The first issue is coming soon.' : 'Pronto, el primer número.';
  const box = document.getElementById('issues');
  const style = document.createElement('style'); style.textContent = FENL.css; document.head.append(style);
  const empty = text => { box.textContent = ''; const p = document.createElement('p'); p.className = 'empty'; p.textContent = text; box.append(p); };
  const render = docs => {
    const list = docs.map(d => d.data()).filter(x => x && x.title).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    if (!list.length) return empty(SOON);
    box.innerHTML = list.map(d => FENL.html(d)).join(''); // FENL.html escapa todo el texto
  };
  const API = (window.FE_CONFIG && window.FE_CONFIG.api) || '';
  if (API) { // con Mailchimp: lista de números enviados, enlazados a su archivo
    fetch(API + '/issues').then(r => r.json()).then(({ issues = [] }) => {
      if (!issues.length) return empty(SOON);
      const ul = document.createElement('ul'); ul.className = 'alist';
      for (const it of issues) {
        const li = document.createElement('li');
        const t = document.createElement('div'); t.className = 't'; t.textContent = it.title || 'Newsletter';
        const d = document.createElement('div'); d.className = 'd'; d.textContent = it.ts ? new Date(it.ts).toLocaleDateString(EN ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        const left = document.createElement('div'); left.append(t, d); li.append(left);
        if (/^https:\/\//.test(it.url || '')) { const a = document.createElement('a'); a.className = 'btn ghost small'; a.href = it.url; a.rel = 'noopener'; a.textContent = EN ? 'Read' : 'Leer'; li.append(a); }
        ul.append(li);
      }
      box.textContent = ''; box.append(ul);
    }).catch(() => empty(SOON));
  } else {
  const timer = setTimeout(() => empty(SOON), 10000);
  const use = window.claude && window.claude.use ? window.claude.use('db') : Promise.resolve(null);
  use.then(db => {
    if (!db) { clearTimeout(timer); return empty(SOON); }
    db.collection('newsletter').onSnapshot(snap => { clearTimeout(timer); render(snap.docs); },
      () => { clearTimeout(timer); empty(SOON); });
  }).catch(() => { clearTimeout(timer); empty(SOON); });
  }
}
