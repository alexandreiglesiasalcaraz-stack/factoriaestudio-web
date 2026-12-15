/* Factoría Estudio · web v1 */
{
  const EN = document.documentElement.lang === 'en';
  const t = (es, en) => (EN ? en : es);
  // Año en el pie
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  // Menú en móvil
  const top = document.querySelector('.top');
  const menuBtn = document.querySelector('.menu-btn');
  if (top && menuBtn) {
    const setMenu = open => {
      top.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? t('Cerrar menú', 'Close menu') : t('Abrir menú', 'Open menu'));
    };
    menuBtn.addEventListener('click', () => setMenu(!top.classList.contains('open')));
    document.querySelectorAll('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  // Aparición suave de secciones al hacer scroll
  const items = document.querySelectorAll('.sec-head, .rows li, .est-in > *, .news-in > *, .contact-in > *');
  items.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => revealObs.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

  // Newsletter.
  // Para conectarla, pon aquí la URL del formulario de tu proveedor
  // (Mailchimp, Brevo, Substack, etc.). Mientras esté vacía no se envía nada.
  const NEWSLETTER_ENDPOINT = '';

  const form = document.getElementById('nl');
  const input = document.getElementById('nl-email');
  const msg = document.getElementById('nl-msg');
  if (form) form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = t('Revisa el correo: parece que falta algo.', 'Check your email address: something seems to be missing.');
      input.focus();
      return;
    }
    const API = (window.FE_CONFIG && window.FE_CONFIG.api) || '';
    if (API) {
      msg.textContent = t('Enviando…', 'Sending…');
      try {
        // Alta con la etiqueta de esta web y doble confirmación, a través de la función «enlace» (kit del ecosistema)
        const res = await fetch(API + '/enlace', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'suscripcion', email, website: (document.getElementById('nl-web') || {}).value || '' }) });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        msg.textContent = t('Casi está: revisa tu correo y confirma la suscripción.', 'Almost there: check your inbox and confirm your subscription.');
      } catch (err) {
        msg.textContent = t('No se ha podido enviar. Inténtalo de nuevo en un momento.', 'It could not be sent. Please try again in a moment.');
      }
      return;
    }
    if (!NEWSLETTER_ENDPOINT) {
      msg.textContent = t('La suscripción abrirá muy pronto.', 'Subscriptions open very soon.');
      return;
    }
    msg.textContent = t('Enviando…', 'Sending…');
    try {
      const body = new FormData(); body.append('email', email);
      const res = await fetch(NEWSLETTER_ENDPOINT, { method: 'POST', body });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      msg.textContent = t('Listo. Nos leemos el mes que viene.', 'Done. See you next month.');
    } catch (err) {
      msg.textContent = t('No se ha podido enviar. Inténtalo de nuevo en un momento.', 'It could not be sent. Please try again in a moment.');
    }
  });
}
