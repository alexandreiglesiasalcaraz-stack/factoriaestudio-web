# Factoría Estudio · web y panel

Repositorio con las cuatro webs del grupo (cada una con su propio panel `/admin/`) y el panel superadmin de la matriz.
Cada carpeta se publica como un sitio aparte de Netlify, desde este mismo repositorio.

| Carpeta | Qué es | Sitio de Netlify | Dominio |
|---|---|---|---|
| `web/` | Web pública (ES + EN) y su panel `/admin/` (formularios, newsletter) | Base directory: `web` | factoriaestudio.com |
| `panel/` | Superadmin de la matriz: contabilidad, proveedores, reclamaciones, incidencias y compliance (privado, sin indexar) | Base directory: `panel` | admin.factoriaestudio.com |
| `lab/` | Factoría Lab y su panel `/admin/` (formularios, newsletter, gestión de clientes) | Base directory: `lab` · proyecto `factoria-lab` | factoria-lab.netlify.app |
| `contraste/` | Contraste y su panel `/admin/` (publicaciones, formularios, newsletter) | Base directory: `contraste` · proyecto `contraste-web` | contraste-web.netlify.app |
| `sobremesa/` | Sobremesa y su panel `/admin/` (episodios, formularios, newsletter) | Base directory: `sobremesa` · proyecto `sobremesa-web` | sobremesa-web.netlify.app |
| `ecosistema/` | Guía de puesta en marcha y kit común de las webs (panel `/admin/` y función `enlace`) | no se publica | |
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
propia marca y sin mencionar a las demás. Se quita y se pone desde el panel de esa web (`/admin/` › Acceso): se guarda
en los Netlify Blobs de la propia web y el cambio se nota en menos de un minuto, sin volver a publicar.
La variable `SITIO_PUBLICO = si` sigue funcionando si nadie ha tocado ese botón.

En `lab/`, `contraste/` y `sobremesa/`, `build.mjs` copia los archivos públicos a `dist/` y escribe `dist/_headers` con
la política de seguridad: los scripts en línea de las páginas se permiten por su huella, que se recalcula en cada publicación.
Sus formularios van a su propia función `enlace` (kit del ecosistema): los formularios y las altas de la newsletter se quedan
en la web; solo las incidencias y las reclamaciones se reenvían, firmadas, a la matriz.

Contraste y Sobremesa guardaban sus publicaciones en la base de datos de la vista previa de Claude. En Netlify las leen de
`contraste/contenido/publicaciones.json` y `sobremesa/episodios/lista.json` (mismo formato que los documentos de esa base de
datos, con su `id`) mientras no se guarde nada desde su panel `/admin/`. A partir del primer guardado, el contenido vive en los
Netlify Blobs de esa web y la página lo lee de `/.netlify/functions/contenido`. El editor antiguo (`#admin`) solo funciona dentro de Claude.

## Quién gestiona qué

**Cada web gestiona lo suyo** en su panel `https://<web>/admin/` (contraseña `ADMIN_PASSWORD` de ese sitio):

| Qué | Dónde se guarda | Panel |
|---|---|---|
| Formularios de la web (contacto, bulos, temas, reservas…) | Netlify Blobs de la web, almacén `formularios` | `/admin/` › Formularios |
| Newsletter de la web (una audiencia de Mailchimp, una etiqueta por web) | Mailchimp | `/admin/` › Newsletter |
| Publicaciones de Contraste y episodios de Sobremesa | Netlify Blobs de la web, almacén `contenido` | `/admin/` › Publicaciones / Episodios |
| Gestión de clientes de Factoría Lab (CRM, procesos, documentos, horas, facturas, Quality) | Netlify Blobs de Lab, almacén `datos` (clave `crm`) | `/admin/gestion.html` |
| Acceso restringido de la web | Netlify Blobs de la web, almacén `ajustes` | `/admin/` › Acceso |

Todo sale de un mismo kit (`ecosistema/kit-web/`), instalado en cada web con `python3 tools/instalar_kit.py`.

**El superadmin (`panel/`) solo centraliza lo común de la matriz:**

| Qué | Dónde se guarda |
|---|---|
| Contabilidad (preparada para Holded, en lectura) | Netlify Blobs del panel, almacén `datos` (clave `panel`), con versión y copia diaria en `copias` |
| Proveedores comunes | ídem |
| Reclamaciones `REC-AAAA-NNNN` (las de las webs llegan firmadas a `ingest` y se incorporan al abrir el panel) | almacén `reclamaciones` → datos del panel |
| Incidencias `INC-AAAA-NNNN` de todas las áreas | almacén `incidencias` → datos del panel |
| Compliance: obligaciones de la sociedad y archivo de documentos | datos del panel |

Variables del superadmin en Netlify: `ADMIN_PASSWORD`, `PANEL_SESSION_SECRET` (puestas), `ADMIN_TOTP_SECRET` (opcional, activa el
doble factor), `FE_SECRET_<WEB>` (uno por web) y `HOLDED_API_KEY`.

Variables de cada web: `CLAVE_ACCESO` (puesta), `ADMIN_PASSWORD` (su panel), `MAILCHIMP_API_KEY`, `MAILCHIMP_LIST_ID`,
`MAIL_REPLY_TO`, `MAIL_FROM_NAME` (opcional), `FE_SITE_ID`, `FE_HUB_URL` (dirección del superadmin) y `FE_HUB_SECRET`.
