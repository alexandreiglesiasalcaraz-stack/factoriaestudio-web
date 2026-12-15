# Factoría Estudio · web y panel

Repositorio privado con la web pública de Factoría Estudio y el panel de control interno.
Cada carpeta se publica como un sitio aparte de Netlify, desde este mismo repositorio.

| Carpeta | Qué es | Sitio de Netlify | Dominio |
|---|---|---|---|
| `web/` | Web pública (ES + EN), newsletter con Mailchimp, incidencias | Base directory: `web` | factoriaestudio.com |
| `panel/` | Panel superadmin (privado, sin indexar; publica `panel/dist`) | Base directory: `panel` | admin.factoriaestudio.com |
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

## Tapón «Próximamente»

Mientras la web no esté lista, todo el mundo ve una página de «Próximamente» (sin indexar), aunque esté publicada.
Lo hace `web/netlify/edge-functions/tapon.js`. Variables del sitio de la web en Netlify:

- `CLAVE_VISTA_PREVIA`: una clave larga (12 caracteres o más). Para ver la web real, abre
  `https://<dominio>/?vista=<clave>`; queda guardado 30 días en ese navegador. `?vista=salir` lo quita.
- `SITIO_PUBLICO = si`: quita el tapón y abre la web a todo el mundo (después, volver a publicar).
