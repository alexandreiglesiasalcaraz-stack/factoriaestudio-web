# Ecosistema Factoría · guía de puesta en marcha

**Idea:** por fuera, cuatro webs independientes, cada una con su dominio, su diseño, sus textos **y su propio panel de
administración** (`/admin/`). Por dentro, un único **superadmin** de la matriz que solo centraliza lo común del grupo.

```
 Factoría Estudio  /admin/ ─┐                                  ┌─ Contabilidad (Holded, lectura)
 Factoría LAB      /admin/ ─┤  incidencias y reclamaciones     ├─ Proveedores comunes
 Contraste         /admin/ ─┼────── firmadas ─────────────►    ├─ Reclamaciones
 Sobremesa         /admin/ ─┘        superadmin (panel/)       ├─ Incidencias
                                                               └─ Compliance
```

| Qué | Dónde se hace |
|---|---|
| Formularios de cada web | En el `/admin/` de esa web. No salen de ella. |
| Newsletter | En el `/admin/` de cada web: una audiencia de Mailchimp, una etiqueta por web, doble confirmación. |
| Contenido (publicaciones de Contraste, episodios de Sobremesa) | En el `/admin/` de esa web. |
| Gestión de clientes de Factoría LAB | En `factoria-lab/admin/gestion.html`. |
| Acceso restringido (contraseña de la web) | En el `/admin/` de cada web › Acceso. |
| Incidencias `INC-AAAA-NNNN` | Superadmin. Llegan desde las webs firmadas y se crean también a mano. |
| Reclamaciones `REC-AAAA-NNNN` | Superadmin, con plazo de respuesta de un mes. |
| Contabilidad, proveedores comunes y compliance | Superadmin. |

---

## Qué hay en el repositorio

```
panel/                              → superadmin de la matriz
  netlify/functions/
    login.mjs                       acceso: contraseña (+ código TOTP si ADMIN_TOTP_SECRET existe), bloqueo tras 5 fallos
    api.mjs                         datos del superadmin, incidencias, reclamaciones, Holded (lectura), auditoría
    ingest.mjs                      entrada firmada desde las webs: solo incidencias y reclamaciones
    _ecosistema.mjs                 registro de las 4 webs (nombre, área de sus incidencias)
    _auth.mjs · _util.mjs · _incidencias.mjs · _reclamaciones.mjs
  js/mods/matriz.js                 Inicio, Proveedores y Reclamaciones

ecosistema/kit-web/                 → kit común instalado en cada web (tools/instalar_kit.py)
  netlify/functions/                _kit, enlace, admin, contenido
  admin/                            el panel /admin/ de cada web
  LEEME.md                          detalle del kit y variables
```

---

## Paso a paso

### 1. Secretos

Con Node instalado, ejecuta una vez por web y copia el resultado (es el secreto que une esa web con la matriz):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Opcional, para volver a activar el doble factor del superadmin:

```bash
node -e "const c=require('crypto'),A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let b='',s='';for(const x of c.randomBytes(20))b+=x.toString(2).padStart(8,'0');for(let i=0;i<b.length;i+=5)s+=A[parseInt(b.slice(i,i+5).padEnd(5,'0'),2)];console.log(s)"
```

### 2. Variables del superadmin (sitio `factoriaestudio-web-jfpw`)

| Variable | Valor |
|---|---|
| `ADMIN_PASSWORD`, `PANEL_SESSION_SECRET` | ya puestas |
| `ADMIN_TOTP_SECRET` | opcional: activa el doble factor |
| `FE_SECRET_FACTORIA_ESTUDIO`, `FE_SECRET_FACTORIA_LAB`, `FE_SECRET_CONTRASTE`, `FE_SECRET_SOBREMESA` | el secreto de cada web |
| `HOLDED_API_KEY` | en Holded: Configuración › API, solo lectura |

### 3. Variables de cada web

| Variable | Factoría Estudio | Factoría LAB | Contraste | Sobremesa |
|---|---|---|---|---|
| `ADMIN_PASSWORD` | contraseña de su `/admin/` | otra | otra | otra |
| `FE_SITE_ID` | `factoria-estudio` | `factoria-lab` | `contraste` | `sobremesa` |
| `FE_HUB_URL` | dirección del superadmin | ← igual | ← igual | ← igual |
| `FE_HUB_SECRET` | su secreto | su secreto | su secreto | su secreto |
| `MAILCHIMP_API_KEY`, `MAILCHIMP_LIST_ID`, `MAIL_REPLY_TO` | ver `web/LEEME-mailchimp.md` | ← igual | ← igual | ← igual |
| `CLAVE_ACCESO` | ya puesta | ya puesta | ya puesta | ya puesta |

Después de añadirlas, vuelve a publicar cada sitio.

### 4. Probar

1. Entra en `https://<web>/admin/` de cada web con su contraseña: Formularios, Newsletter, Acceso y Registro deben cargar.
2. Envía un formulario de contacto desde la web: aparece en su `/admin/` › Formularios.
3. Suscríbete con un correo tuyo: en Mailchimp aparece con la etiqueta de esa web, pendiente de confirmar.
4. En Contraste, edita una publicación desde `/admin/` › Publicaciones y comprueba que la web la muestra.
5. Abre una incidencia o una reclamación de prueba desde una web: entra en el superadmin al abrirlo.

---

## Seguridad, en corto

- Las claves solo existen como variables de entorno de cada sitio. El navegador no ve ninguna.
- Cada `/admin/` tiene su propia contraseña, sesión de 8 horas en cookie segura y bloqueo de 15 minutos tras 5 fallos. No se indexa ni se enlaza desde la web.
- Cada web tiene su propio secreto con la matriz. Si uno se filtra, cambias solo ese.
- Cada mensaje de una web a la matriz va firmado y caduca a los 5 minutos: no se puede falsificar ni reenviar.
- El superadmin no se indexa, no se cachea y no se puede incrustar en otra web.
- Las funciones están probadas en local con datos simulados, no contra Netlify, Mailchimp ni Holded reales. Haz la prueba del paso 4 antes de darlo por bueno.
