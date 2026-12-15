/* Kit del ecosistema · formularios de la web
   Marca cada formulario con data-enlace y esta web lo envía a su propia función /.netlify/functions/enlace.
     <form data-enlace="contacto">            cualquier formulario (contacto, bulo, tema propuesto, reserva…)
     <form data-enlace="suscripcion">         alta en la newsletter (necesita un campo name="email")
     <form data-enlace="incidencia">          incidencia, va a la matriz (campos asunto, descripcion, nombre, email, referencia)
     <form data-enlace="reclamacion">         reclamación, va a la matriz (campos motivo, solicitud, nombre, email, telefono, dni, referencia)
   Los formularios y la newsletter se quedan en esta web (su panel /admin/); incidencias y reclamaciones van a la matriz.
   Añade dentro un campo trampa oculto: <input name="website" tabindex="-1" autocomplete="off" hidden>
   y un párrafo para el mensaje: <p data-enlace-msg role="status" aria-live="polite"></p>
   Textos opcionales: data-ok="Gracias…" y data-error="No se pudo enviar…" en el <form>. */
(() => {
  const EN = document.documentElement.lang === 'en';
  for (const f of document.querySelectorAll('form[data-enlace]')) {
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const tipo = f.dataset.enlace, msg = f.querySelector('[data-enlace-msg]'), btn = f.querySelector('[type=submit]');
      const fd = Object.fromEntries([...new FormData(f)].filter(([, v]) => typeof v === 'string'));
      const { website = '', email = '', ...datos } = fd;
      const body = tipo === 'suscripcion' ? { tipo, email, website } : tipo === 'incidencia' || tipo === 'reclamacion' ? { tipo, datos: { ...datos, email }, website } : { tipo: 'formulario', formulario: tipo, datos: { ...datos, ...(email ? { email } : {}) }, website };
      if (btn) btn.disabled = true;
      if (msg) msg.textContent = EN ? 'Sending…' : 'Enviando…';
      try {
        const r = await fetch('/.netlify/functions/enlace', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error);
        f.reset();
        if (msg) msg.textContent = f.dataset.ok || (tipo === 'suscripcion' ? (EN ? 'Check your inbox to confirm.' : 'Revisa tu correo para confirmar la suscripción.') : (EN ? 'Thanks, we got it.' : 'Gracias, lo hemos recibido.') + (d.id ? ` (${d.id})` : ''));
      } catch (err) {
        if (msg) msg.textContent = f.dataset.error || err.message || (EN ? 'Could not send. Try again.' : 'No se pudo enviar. Inténtalo de nuevo.');
      } finally { if (btn) btn.disabled = false; }
    });
  }
})();
