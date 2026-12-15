# Newsletter con Mailchimp

La newsletter de las cuatro webs se gestiona desde el **panel de administración** (Webs › la web › Newsletter):
suscriptores, altas, bajas, envío de prueba y envío a los suscriptores de esa web. Hay una sola audiencia de
Mailchimp y cada web es una etiqueta (`factoria-estudio`, `factoria-lab`, `contraste`, `sobremesa`).

## 1. Mailchimp

1. Crea una cuenta en mailchimp.com (el plan gratuito sirve para empezar).
2. **Audiencia**: Audience › Settings › *Audience name and defaults*. Copia el **Audience ID**.
3. **Remitente**: Website › Domains. Verifica el dominio y el correo desde el que enviarás. Sin esto Mailchimp no deja enviar.
4. **Clave de la API**: Profile › Extras › API keys › *Create A Key*. Termina en `-us` y un número. Nunca en el código.

## 2. Variables de entorno en Netlify

**En el panel** (Project configuration › Environment variables):

| Variable | Valor |
|---|---|
| `MAILCHIMP_API_KEY` | la clave de la API |
| `MAILCHIMP_LIST_ID` | el Audience ID |
| `MAIL_REPLY_TO` | correo de respuesta verificado en Mailchimp (también recibe las pruebas) |

**En esta web** (para la página pública `newsletter.html`, que lista los números enviados): `MAILCHIMP_API_KEY` y `MAILCHIMP_LIST_ID`.

## 3. Cómo funciona

- El formulario de la portada envía el correo a la función `enlace` de esta web, que lo reenvía firmado al panel.
  El panel lo da de alta con la etiqueta `factoria-estudio` y **doble confirmación** (RGPD).
- Desde el panel, «Enviar» crea una campaña solo para la etiqueta de esa web y la envía. Mailchimp añade el enlace de baja.
- Factoría Estudio usa la plantilla de 7 secciones (`js/nl-render.js`, copiada también en `panel/js/nl-render.js`).
