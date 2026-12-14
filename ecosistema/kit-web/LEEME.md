# Kit del ecosistema para cada web

Copia estas dos piezas en la web (Factoría Estudio, Factoría LAB, Contraste o Sobremesa):

```
netlify/functions/enlace.mjs
js/enlace.js
```

Variables de entorno de la web en Netlify: `FE_SITE_ID`, `FE_HUB_URL` y `FE_HUB_SECRET` (ver `../GUIA.md`, paso 6).

## Marcar los formularios

Carga el script al final de la página:

```html
<script src="js/enlace.js"></script>
```

Y marca cada formulario con `data-enlace`. Cada uno lleva un campo trampa oculto para bots y un párrafo para el mensaje.

**Contacto, o cualquier otro formulario** (el valor de `data-enlace` es el nombre que verás en el panel):

```html
<form data-enlace="contacto">
  <input name="nombre" required>
  <input name="email" type="email" required>
  <textarea name="mensaje" required></textarea>
  <input name="website" tabindex="-1" autocomplete="off" hidden>
  <button type="submit">Enviar</button>
  <p data-enlace-msg role="status" aria-live="polite"></p>
</form>
```

Ejemplos de nombres: `bulo` y `error` en Contraste, `tema` en Sobremesa, `prediagnostico` y `reserva` en Factoría LAB.

**Newsletter** (se añade a la audiencia común con la etiqueta de esta web y doble confirmación):

```html
<form data-enlace="suscripcion">
  <input name="email" type="email" required>
  <input name="website" tabindex="-1" autocomplete="off" hidden>
  <button type="submit">Suscribirme</button>
  <p data-enlace-msg role="status" aria-live="polite"></p>
</form>
```

**Incidencia** (entra como ticket INC del área de esta web; responde con su número):

```html
<form data-enlace="incidencia">
  <input name="asunto" required>
  <textarea name="descripcion"></textarea>
  <input name="nombre"> <input name="email" type="email"> <input name="referencia">
  <input name="website" tabindex="-1" autocomplete="off" hidden>
  <button type="submit">Enviar</button>
  <p data-enlace-msg role="status" aria-live="polite"></p>
</form>
```

Puedes cambiar los mensajes con `data-ok="…"` y `data-error="…"` en el `<form>`.

Nada de esto se ve en la web: el visitante solo habla con la propia web y no sabe que existe el panel.
