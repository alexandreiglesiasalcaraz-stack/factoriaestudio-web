# Activar la newsletter con Mailchimp

Con esto, al pulsar **Publicar y enviar** en el panel de administración, el número se envía solo a toda tu audiencia de Mailchimp. El formulario de la portada da de alta a la gente con doble confirmación (reciben un correo para confirmar, como pide el RGPD).

Mientras no hagas estos pasos, la web sigue en modo vista previa y no envía nada.

## 1. Mailchimp

1. Crea una cuenta en mailchimp.com (el plan gratuito sirve para empezar; revisa sus límites en mailchimp.com/pricing).
2. **Audiencia**: Audience → Settings → *Audience name and defaults*. Copia el **Audience ID** (algo como `a1b2c3d4e5`).
3. **Remitente**: Website → Domains. Verifica el dominio `factoriaestudio.com` y el correo desde el que enviarás (por ejemplo `hola@factoriaestudio.com`). Sin esto Mailchimp no deja enviar.
4. **Clave de la API**: Profile → Extras → API keys → *Create A Key*. Cópiala (termina en `-us` y un número). No la pongas nunca en el código.

## 2. Alojar la web en Netlify

Las funciones que hablan con Mailchimp están en `netlify/functions/`. Netlify solo las activa si publicas con Git o con su herramienta de línea de comandos (arrastrar la carpeta a Netlify Drop no las incluye).

- **Con GitHub (recomendado):** sube la carpeta `web/` a un repositorio y en Netlify elige *Add new site → Import an existing project*. No hace falta comando de build.
- **Con la línea de comandos:** `npm i -g netlify-cli`, luego dentro de `web/`: `netlify deploy --prod`.

## 3. Variables de entorno en Netlify

Site configuration → Environment variables:

| Variable | Valor |
|---|---|
| `MAILCHIMP_API_KEY` | tu clave de la API |
| `MAILCHIMP_LIST_ID` | el Audience ID |
| `ADMIN_PASSWORD` | la contraseña del panel: 12 caracteres o más. Sin ella el panel no deja entrar |
| `MAIL_FROM_NAME` | `Factoría Estudio` |
| `MAIL_REPLY_TO` | el correo verificado en Mailchimp |

Vuelve a publicar después de añadirlas.

## 4. Encender la conexión en la web

En `js/config.js` cambia `api: ''` por:

```js
api: '/.netlify/functions'
```

y publica de nuevo.

## Qué cambia al activarlo

- **Formulario de la portada:** alta en Mailchimp con doble confirmación.
- **Panel → Newsletter:** «Publicar y enviar» crea la campaña con el diseño de la web y la envía a todos los suscritos.
- **Panel → Suscriptores:** el directorio se lee de Mailchimp; puedes añadir y dar de baja correos.
- **Contraseña:** la comprueba siempre el servidor (también antes de activar Mailchimp). En el código de la web no hay ninguna contraseña ni clave.
- **Página de la newsletter:** lista los números enviados con enlace a su versión web en Mailchimp.
- **Bajas:** cada correo lleva el enlace «Darte de baja» de Mailchimp en el pie.

## Incidencias

El panel de administración tiene una pestaña de Incidencias con tres subapartados, uno por área: LAB, Proyectos y Producciones (y una vista con todas). Cada incidencia es un ticket con número (INC-2027-0001), área, proyecto, estado, prioridad, responsable, plazos en días hábiles según la prioridad e historial de cambios.

- En el hosting se guardan en **Netlify Blobs**, el almacén de datos que incluye Netlify. No hay que crear nada: se activa solo al publicar, gracias a `package.json` (instala `@netlify/blobs`).
- La compilación de Netlify copia solo los archivos públicos a la carpeta `dist`, así que `package.json`, `node_modules` y las funciones nunca se sirven como páginas.
- En la vista previa de claude.ai se guardan en la base de datos de la vista previa.

## Versión en inglés

La web tiene versión en inglés en la carpeta `en/`, con el selector ES/EN en la cabecera. Se genera a partir de las páginas en español con `tools/build_en.py` (en la raíz del repositorio, fuera de la carpeta `web`):

1. Cambia la página en español.
2. Añade la traducción del texto nuevo al diccionario `T` del script.
3. Ejecuta `python3 build_en.py`. Si algún texto queda sin traducir, el script lo dice y no termina.

El panel de administración sigue solo en español. La newsletter se escribe en español; la web en inglés lo indica.
