/* Factoría Estudio · plantilla de la newsletter (7 secciones, misma estética que la maqueta del N.º 01).
   window.FENL.html(datos) devuelve el correo en HTML; window.FENL.css son sus estilos. Todo el texto se escapa. */
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const paras = (t, cls) => String(t ?? '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean)
    .map(x => `<p${cls ? ` class="${cls}"` : ''}>${esc(x).replace(/\n/g, '<br>')}</p>`).join('');
  const SYM = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="0" y="0" width="31" height="31" fill="currentColor"/><rect x="34.5" y="0" width="31" height="31" fill="currentColor"/><rect x="69" y="0" width="31" height="31" fill="currentColor"/><rect x="0" y="34.5" width="31" height="31" fill="currentColor"/><rect x="34.5" y="34.5" width="31" height="31" fill="currentColor"/><rect x="0" y="69" width="31" height="31" fill="currentColor"/><rect x="69" y="69" width="31" height="31" fill="#FF5A1F"/></svg>';
  const sec = (n, name, inner, cls = '') => inner ? `<section class="${cls}"><h2><span>${n}</span>${name}</h2>${inner}</section>` : '';

  const css = `
.nlm{max-width:640px;margin:0 auto;background:#fff;color:#0B0B0C;font:16px/1.6 "Inter",system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}
.nlm *{box-sizing:border-box}
.nlm a{color:#0B0B0C}
.nlm .pad{padding:0 clamp(20px,6vw,48px)}
.nlm header{background:#0B0B0C;color:#fff;padding:28px clamp(20px,6vw,48px) 36px}
.nlm .nlhd{display:flex;justify-content:space-between;align-items:center;gap:16px}
.nlm .lg{display:inline-flex;align-items:center;gap:12px}
.nlm .lg svg{width:30px;height:30px;color:#fff;flex:none}
.nlm .wm{display:flex;flex-direction:column;line-height:1}
.nlm .wm b{font-weight:600;font-size:15px;letter-spacing:.08em}
.nlm .wm i{font:400 8px/1 "JetBrains Mono",ui-monospace,monospace;font-style:normal;letter-spacing:.62em;margin-top:5px;color:#E7E7E4}
.nlm .num{font:400 12px/1.3 "JetBrains Mono",ui-monospace,monospace;color:#8C8C93;text-align:right}
.nlm header h1{font-size:clamp(30px,6vw,46px);line-height:1.05;font-weight:600;letter-spacing:-.02em;margin:44px 0 12px;color:#fff}
.nlm header p{margin:0;color:#C9C9CC;max-width:30em}
.nlm section{padding:36px 0;border-bottom:1px solid #E7E7E4}
.nlm section:last-of-type{border-bottom:0}
.nlm h2{font:500 12px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#8C8C93;margin:0 0 18px;display:flex;gap:10px}
.nlm h2 span{color:#0B0B0C}
.nlm h3{font-size:24px;line-height:1.2;font-weight:600;letter-spacing:-.01em;margin:0 0 14px;color:#0B0B0C}
.nlm p{margin:0 0 14px;color:#0B0B0C}
.nlm p:last-child{margin-bottom:0}
.nlm .open p{font-size:19px;line-height:1.5}
.nlm .fig{font-size:clamp(56px,14vw,104px);line-height:.95;font-weight:600;letter-spacing:-.04em;color:#FF5A1F;margin:0 0 10px}
.nlm .cap{font-weight:600;font-size:17px;margin-bottom:12px}
.nlm .src{font:400 12px/1.4 "JetBrains Mono",ui-monospace,monospace;color:#8C8C93}
.nlm .lead{color:#5C5C63;font-size:17px}
.nlm .meta{font:400 12px/1 "JetBrains Mono",ui-monospace,monospace;color:#8C8C93;margin-bottom:14px}
.nlm blockquote{margin:22px 0;padding:0 0 0 18px;border-left:2px solid #0B0B0C;font-size:19px;line-height:1.45;font-weight:500}
.nlm .more{display:inline-block;margin-top:6px;font-weight:600;text-decoration:none;border-bottom:1px solid #0B0B0C;padding-bottom:2px}
.nlm ol.radar{list-style:none;margin:0;padding:0}
.nlm .radar li{display:grid;grid-template-columns:28px minmax(0,1fr);gap:4px 10px;padding:14px 0;border-top:1px solid #E7E7E4}
.nlm .radar li:first-child{border-top:0;padding-top:0}
.nlm .radar .n{font:400 12px/1.7 "JetBrains Mono",ui-monospace,monospace;color:#8C8C93}
.nlm .radar b{display:block;font-weight:600;line-height:1.35;margin-bottom:4px}
.nlm .radar em{font-style:normal;color:#5C5C63;font-size:15px}
.nlm .tsub{font:400 12px/1 "JetBrains Mono",ui-monospace,monospace;color:#8C8C93;margin-bottom:10px}
.nlm .close{background:#F4F4F2;margin:0 calc(-1*clamp(20px,6vw,48px));padding:36px clamp(20px,6vw,48px);border:0}
.nlm .close p.q{font-size:22px;line-height:1.3;font-weight:600;letter-spacing:-.01em}
.nlm .sign{display:flex;align-items:center;gap:10px;margin-top:20px;font-size:15px;color:#5C5C63}
.nlm .sign svg{width:18px;height:18px;color:#0B0B0C}
.nlm footer{background:#0B0B0C;color:#8C8C93;padding:28px clamp(20px,6vw,48px);font-size:13px;line-height:1.6}
.nlm footer a{color:#C9C9CC}
.nlm footer .row{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:10px;font:400 11px/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase}`;

  function html(d = {}, opts = {}) {
    const num = String(d.num ?? '').padStart(2, '0');
    const dato = d.dato || {}, fondo = d.fondo || {}, cur = d.cur || {}, tool = d.tool || {}, close = d.close || {};
    const radar = (d.radar || []).filter(r => r && (r.t || r.w));
    const open = d.open ?? d.body; // compatibilidad con números antiguos
    return `<article class="nlm">
<header><div class="nlhd"><span class="lg">${SYM}<span class="wm"><b>FACTORÍA</b><i>ESTUDIO</i></span></span><span class="num">N.º ${esc(num)}${d.date ? '<br>' + esc(d.date) : ''}</span></div>
<h1>${esc(d.title || 'Título del número')}</h1><p>La newsletter mensual de Factoría Estudio. Datos, ideas y curiosidades sobre empresa. 5 minutos de lectura.</p></header>
<div class="pad">
${sec('01', 'Apertura', paras(open), 'open')}
${sec('02', 'El dato', (dato.fig ? `<p class="fig">${esc(dato.fig)}</p>` : '') + (dato.cap ? `<p class="cap">${esc(dato.cap)}</p>` : '') + paras(dato.text) + (dato.src ? `<p class="src">Fuente: ${esc(dato.src)}</p>` : ''))}
${sec('03', 'A fondo', (fondo.title ? `<h3>${esc(fondo.title)}</h3>` : '') + (fondo.mins ? `<p class="meta">Lectura de ${esc(fondo.mins)} minutos</p>` : '') + paras(fondo.lead, 'lead') + paras(fondo.text) + (fondo.quote ? `<blockquote>${esc(fondo.quote)}</blockquote>` : '') + (/^https:\/\//.test(fondo.link || '') ? `<a class="more" href="${esc(fondo.link)}">Seguir leyendo →</a>` : ''))}
${sec('04', 'Radar', radar.length ? '<ol class="radar">' + radar.map((r, i) => `<li><span class="n">${String(i + 1).padStart(2, '0')}</span><div><b>${esc(r.t)}</b>${r.w ? `<em>Lo que importa: ${esc(r.w)}</em>` : ''}</div></li>`).join('') + '</ol>' : '')}
${sec('05', 'Curiosidad', (cur.title ? `<h3>${esc(cur.title)}</h3>` : '') + paras(cur.text))}
${sec('06', 'Herramienta', (tool.title ? `<h3 style="font-size:19px">${esc(tool.title)}</h3>` : '') + (tool.sub ? `<p class="tsub">${esc(tool.sub)}</p>` : '') + paras(tool.text))}
${sec('07', 'Cierre', (close.q ? `<p class="q">${esc(close.q)}</p>` : '') + paras(close.text) + `<div class="sign">${SYM}El equipo de Factoría Estudio</div>`, 'close')}
</div>
<footer><div class="row"><span>Factoría Estudio · Ideas en marcha</span>${opts.site ? `<a href="${esc(opts.site)}">Ver la web</a>` : ''}</div>
<p style="margin:0;color:#8C8C93">Recibes este correo porque te suscribiste a la newsletter de Factoría Estudio. ${opts.mailchimp ? '<a href="*|UNSUB|*">Darte de baja</a>' : 'Si no quieres recibir más, responde con «Baja».'}</p></footer>
</article>`;
  }

  function email(d, o = {}) {
    return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.title || 'Newsletter')}</title><style>body{margin:0;padding:24px 8px;background:#E7E7E4}${css}</style></head><body>${html(d, { site: 'https://factoriaestudio.com', mailchimp: !!o.mailchimp })}</body></html>`;
  }

  window.FENL = { css, html, email, esc };
})();
