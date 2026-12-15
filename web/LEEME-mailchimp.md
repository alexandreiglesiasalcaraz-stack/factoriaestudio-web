# Newsletter con Mailchimp

La newsletter de cada web se gestiona desde **el panel de esa web** (`/admin/` › Newsletter): suscriptores, altas,
bajas, envío de prueba y envío a sus suscriptores. El superadmin de la matriz no interviene. Hay una sola audiencia de
Mailchimp y cada web es una etiqueta (`factoria-estudio`, `factoria-lab`, `contraste`, `sobremesa`).

## 1. Mailchimp

1. Crea una cuenta en mailchimp.com (el plan gratuito sirve para empezar).
2. **Audiencia**: Audience › Settings › *Audience name and defaults*. Copia el **Audience ID**.
3. **Remitente**: Website › Domains. Verifica el dominio y el correo desde el que enviarás. Sin esto Mailchimp no deja enviar.
4. **Clave de la API**: Profile › Extras › API keys › *Create A Key*. Termina en `-us` y un número. Nunca en el código.

## 2. Variables de entorno en Netlify

**En cada web que envíe newsletter** (Project configuration › Environment variables), las mismas en las cuatro:

| Variable | Valor |
|---|---|
| `MAILCHIMP_API_KEY` | la clave de la API |
| `MAILCHIMP_LIST_ID` | el Audience ID |
| `MAIL_REPLY_TO` | correo de respuesta verificado en Mailchimp (también recibe las pruebas) |
| `MAIL_FROM_NAME` | opcional: nombre del remitente (si no, el nombre de la web) |
| `ADMIN_PASSWORD` | contraseña del panel `/admin/` de esa web |

La etiqueta de cada web es su `FE_SITE_ID` (o `NEWSLETTER_ETIQUETA` si quieres otra).

## 3. Cómo funciona

- El formulario de suscripción envía el correo a la función `enlace` de la propia web, que lo da de alta en Mailchimp con
  la etiqueta de esa web y **doble confirmación** (RGPD). No pasa por la matriz.
- Desde `/admin/` › Newsletter, «Enviar» crea una campaña solo para la etiqueta de esa web y la envía. Mailchimp añade el enlace de baja.
- Factoría Estudio usa la plantilla de 7 secciones (`js/nl-render.js`), con vista previa en su panel.
