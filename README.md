# Factoría Estudio · web y panel

Repositorio privado con la web pública de Factoría Estudio y el panel de control interno.
Cada carpeta se publica como un sitio aparte de Netlify, desde este mismo repositorio.

| Carpeta | Qué es | Sitio de Netlify | Dominio |
|---|---|---|---|
| `web/` | Web pública (ES + EN), newsletter con Mailchimp, incidencias | Base directory: `web` | factoriaestudio.com |
| `panel/` | Panel superadmin (privado, sin indexar; publica `panel/dist`) | Base directory: `panel` | admin.factoriaestudio.com |
| `lab/` | Factoría Lab (web propia, formularios al panel) | Base directory: `lab` · proyecto `factoria-lab` | factoria-lab.netlify.app |
| `contraste/` | Contraste (publicaciones en `contenido/publicaciones.json`) | Base directory: `contraste` · proyecto `contraste-web` | contraste-web.netlify.app |
| `sobremesa/` | Sobremesa (episodios en `episodios/lista.json`) | Base directory: `sobremesa` · proyecto `sobremesa-web` | sobremesa-web.netlify.app |
| `ecosistema/` | Guía de puesta en marcha y kit para conectar cada web con el panel | no se publica | |
| `tools/` | `build_en.py`: genera `web/en/` a partir de las páginas en español | no se publica | |

Cada sitio lee su propio `netlify.toml` (dentro de su carpeta): orden de compilación, carpeta `dist`,
funciones en `netlify/functions` y cabeceras de seguridad.

## Netlify

Para cada sitio: *Add new site › Import an existing project › GitHub* y elige este repositorio.

- **Web:** Base directory `web`. El resto lo toma de `web/netlify.toml`.
- **Panel:** Base directory `panel`. El resto lo toma de `panel/netlify.toml`.

Las claves (Mailchimp, contraseña del panel, TOTP, tokens…) van **solo** en las variables de entorno
de cada sitio en Netlify. Nunca en el repositorio. Lista completa en `ecosistema/GUIA.md`, paso 6,
y en `web/LEEME-mailchimp.md`.

## Generar la versión en inglés

```bash
python3 tools/build_en.py
```

La web se publica en Netlify desde este repositorio con Base directory `web`.

## Acceso restringido

Mientras la web no esté abierta, todo el mundo ve una pantalla de «Acceso restringido» (sin indexar) que pide contraseña.
La contraseña es la variable `CLAVE_ACCESO` de cada sitio en Netlify (nunca en el repositorio).
Lo hace `web/netlify/edge-functions/tapon.js`. Variables del sitio de la web en Netlify:

- `CLAVE_VISTA_PREVIA`: una clave larga (12 caracteres o más). Para ver la web real, abre
  `https://<dominio>/?vista=<clave>`; queda guardado 30 días en ese navegador. `?vista=salir` lo quita.
- `SITIO_PUBLICO = si`: quita el tapón y abre la web a todo el mundo (después, volver a publicar).

### Las cuatro webs

`web/`, `lab/`, `contraste/` y `sobremesa/` llevan la misma pantalla de acceso restringido (`netlify/edge-functions/tapon.js`), cada una con su
propia marca y sin mencionar a las demás. Se quita y se pone desde el panel (Webs › la web › Tapón): el panel lo guarda
en los Netlify Blobs de esa web y el cambio se nota en menos de un minuto, sin volver a publicar. Para que el botón funcione,
el panel necesita `NETLIFY_API_TOKEN` y `api: '/.netlify/functions'` en `panel/js/config.js` (ver `ecosistema/GUIA.md`).
La variable `SITIO_PUBLICO = si` sigue funcionando si el panel no ha tocado esa web.

En `lab/`, `contraste/` y `sobremesa/`, `build.mjs` copia los archivos públicos a `dist/` y escribe `dist/_headers` con
la política de seguridad: los scripts en línea de las páginas se permiten por su huella, que se recalcula en cada publicación.
Sus formularios van a su propia función `enlace` (kit del ecosistema), que los reenvía firmados al panel; necesitan
`FE_SITE_ID`, `FE_HUB_URL` y `FE_HUB_SECRET` en cada sitio.

Contraste y Sobremesa guardaban sus publicaciones en la base de datos de la vista previa de Claude. En Netlify las leen de
`contraste/contenido/publicaciones.json` y `sobremesa/episodios/lista.json` (mismo formato que los documentos de esa base de
datos, con su `id`), que se editan desde el panel o en GitHub. Su editor interno (`#admin`) solo guarda dentro de Claude.

## Todo se gestiona desde el panel

Con el panel conectado (`panel/js/config.js` → `api: '/.netlify/functions'`), estos datos son reales y viven en el servidor:

| Qué | Dónde se guarda | Desde dónde se gestiona |
|---|---|---|
| Datos del panel (contabilidad, clientes, proyectos, tareas, incidencias, editorial…) | Netlify Blobs del panel, almacén `datos` (clave `panel`), con número de versión y copia diaria en `copias` | Todo el panel |
| Gestión de Factoría Lab (CRM, procesos, documentos, horas, facturas, incidencias, Quality) | Netlify Blobs del panel, clave `lab-crm` | Webs › Factoría Lab › Gestión de Lab (`panel/sub/lab/`) |
| Formularios de las cuatro webs | Netlify Blobs del panel, almacén `entradas` | Webs › la web › Formularios |
| Incidencias que llegan desde las webs | Netlify Blobs del panel, almacén `incidencias` (se incorporan a la bandeja al abrir el panel) | Incidencias |
| Newsletter (una audiencia, una etiqueta por web) | Mailchimp | Webs › la web › Newsletter |
| Publicaciones de Contraste y episodios de Sobremesa | `contraste/contenido/publicaciones.json` y `sobremesa/episodios/lista.json` en GitHub | Webs › la web › Publicaciones / Episodios |
| Páginas de cada web | Este repositorio (cada guardado es un commit en `main`) | Webs › la web › Archivos |
| Acceso restringido de cada web | Netlify Blobs de cada web, almacén `ajustes` | Webs › la web (botón de acceso) |

Las webs públicas ya no llevan paneles propios: se quitaron `web/admin.html` y la administración de Lab. Sus formularios
y la newsletter van todos por la función `enlace` (kit del ecosistema) al panel.

Variables del panel en Netlify: `ADMIN_PASSWORD`, `PANEL_SESSION_SECRET` (puestas), `ADMIN_TOTP_SECRET` (opcional, activa el
doble factor), `NETLIFY_API_TOKEN`, `GITHUB_TOKEN`, `MAILCHIMP_API_KEY`, `MAILCHIMP_LIST_ID`, `MAIL_REPLY_TO`,
`FE_SECRET_<WEB>` (uno por web) y `HOLDED_API_KEY`. En cada web: `FE_SITE_ID`, `FE_HUB_URL`, `FE_HUB_SECRET` y `CLAVE_ACCESO`.
