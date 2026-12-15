# Kit común de las webs

Cada web del grupo (Factoría Estudio, Factoría LAB, Contraste y Sobremesa) lleva este kit. Da a cada web **su propio
panel de administración** en `/admin/` y una única función para sus formularios públicos. El superadmin de la matriz
solo recibe lo común: incidencias y reclamaciones.

```
netlify/functions/_kit.mjs        utilidades: sesión del panel, Netlify Blobs, Mailchimp, envío firmado a la matriz
netlify/functions/enlace.mjs      formularios públicos de la web (ver abajo)
netlify/functions/admin.mjs       API del panel /admin/: login, formularios, newsletter, contenido, datos, acceso, registro
netlify/functions/contenido.mjs   lectura pública del contenido editable (publicaciones, episodios…)
admin/index.html · admin.css · admin.js   el panel /admin/ (lo configura admin/config.js)
js/enlace.js                      opcional: envía cualquier <form data-enlace="…"> a la función enlace
```

Para instalarlo o actualizarlo en las webs: `python3 tools/instalar_kit.py` (copia las funciones y `admin/`, y escribe
`admin/config.js` de cada web con su nombre, color y módulos). No edites las copias de cada web: edita el kit y reinstala.

## Qué hace cada tipo de envío

| `tipo` | Adónde va | Dónde se gestiona |
|---|---|---|
| `formulario` (contacto, bulo, tema, reserva…) | Netlify Blobs de la web, almacén `formularios` | `/admin/` › Formularios |
| `suscripcion` | Mailchimp, etiqueta de la web, doble confirmación | `/admin/` › Newsletter |
| `incidencia` | Firmada a la matriz (`FE_HUB_URL`) → ticket `INC-AAAA-NNNN` | Superadmin › Incidencias |
| `reclamacion` | Firmada a la matriz → `REC-AAAA-NNNN`, plazo de un mes | Superadmin › Reclamaciones |

## Variables de entorno de cada web

| Variable | Para qué |
|---|---|
| `ADMIN_PASSWORD` | contraseña del panel `/admin/` (distinta en cada web) |
| `ADMIN_SESSION_SECRET` | opcional: firma de la sesión (si no, se deriva de la contraseña) |
| `MAILCHIMP_API_KEY`, `MAILCHIMP_LIST_ID`, `MAIL_REPLY_TO`, `MAIL_FROM_NAME` | newsletter |
| `FE_SITE_ID` | `factoria-estudio`, `factoria-lab`, `contraste` o `sobremesa` (también es la etiqueta de Mailchimp) |
| `FE_HUB_URL`, `FE_HUB_SECRET` | dirección del superadmin y secreto de esta web, para incidencias y reclamaciones |
| `CLAVE_ACCESO` | contraseña de la pantalla «Acceso restringido» |

## Marcar formularios con `js/enlace.js`

```html
<form data-enlace="contacto">            <!-- cualquier nombre: es el que verás en /admin/ -->
  <input name="nombre" required> <input name="email" type="email" required> <textarea name="mensaje" required></textarea>
  <input name="website" tabindex="-1" autocomplete="off" hidden>   <!-- trampa para bots -->
  <button type="submit">Enviar</button>
  <p data-enlace-msg role="status" aria-live="polite"></p>
</form>
```

- Newsletter: `data-enlace="suscripcion"` con un campo `email`.
- Incidencia: `data-enlace="incidencia"` con `asunto`, `descripcion`, `nombre`, `email`, `referencia`.
- Reclamación: `data-enlace="reclamacion"` con `motivo` (los hechos), `solicitud`, `nombre`, `email`, `telefono`, `dni`, `referencia`.
- Mensajes propios: `data-ok="…"` y `data-error="…"` en el `<form>`.

El visitante solo habla con su propia web: no ve la matriz, ni su dirección, ni ninguna clave.
