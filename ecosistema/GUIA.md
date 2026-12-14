# Ecosistema Factoría · guía de puesta en marcha

**Idea:** por fuera, cuatro webs independientes. Cada una tiene su dominio, su diseño y sus textos, y ninguna enlaza a las otras. Por dentro, todas comparten la misma fontanería y responden a un único panel privado.

```
 factoriaestudio.com ─┐                         ┌─ GitHub    (código de las 4 webs + panel)
 Factoría LAB ────────┤   formularios firmados  ├─ Netlify   (1 cuenta, 5 sitios)
 Contraste ───────────┼──────────────────────►  ├─ Mailchimp (1 audiencia, 4 etiquetas)
 Sobremesa ───────────┘    admin.factoriaestudio.com (panel)  └─ Holded   (contabilidad por área)
```

| Qué | Cómo queda |
|---|---|
| Visitante | Solo ve la web en la que está. No hay barra común, ni página «ecosistema», ni enlaces cruzados. El enlace «Admin» se ha quitado del pie de factoriaestudio.com. |
| Formularios | Cada web los envía a **su propia** función `enlace`. Esa función los reenvía, firmados, al panel. La dirección del panel no aparece en el código público. |
| Newsletter | Una sola audiencia de Mailchimp. Cada alta lleva la etiqueta de su web (`factoria-estudio`, `factoria-lab`, `contraste`, `sobremesa`). Siempre con doble confirmación (RGPD). |
| Incidencias | Entran como tickets `INC-AAAA-NNNN` del área de cada web: LAB → LAB, Contraste → Proyectos, Sobremesa → Producciones. |
| Publicación | El panel ve las publicaciones de cada web en Netlify y puede lanzar una nueva. |
| Contenido | Editar una página desde el panel guarda un cambio (commit) en su repositorio, y Netlify la publica sola. |
| Holded | Solo lo consulta el panel, y siempre de lectura. Las facturas se emiten en Holded, con una serie por área. |

---

## Qué hay preparado en los archivos del proyecto

```
panel/                              → el panel (va en admin.factoriaestudio.com)
  netlify.toml                      cabeceras de seguridad, sin indexar, sin caché
  netlify/functions/
    login.mjs                       acceso: contraseña + código de 6 cifras (TOTP), bloqueo tras 5 fallos
    api.mjs                         API privada: webs, publicaciones, contenido, formularios, incidencias, newsletter, Holded
    ingest.mjs                      entrada firmada desde las webs
    _ecosistema.mjs                 registro de las 4 webs (dominio, repositorio, sitio de Netlify, etiqueta, área)
    _auth.mjs · _util.mjs · _incidencias.mjs
  js/config.js                      api: '' (demostración) → '/.netlify/functions' (real)

ecosistema/kit-web/                 → se copia dentro de cada una de las 4 webs
  netlify/functions/enlace.mjs      recibe los formularios de esa web y los reenvía firmados
  js/enlace.js                      envía cualquier <form data-enlace="…">
  LEEME.md                          cómo marcar los formularios
```

---

## Paso a paso

Calcula una tarde para hacerlo todo. Los pasos 1 a 4 son de cuentas y no tocan código.

### 1. GitHub: un repositorio privado por web

1. Crea una cuenta (o una organización gratuita, por ejemplo `factoria-estudio`) en github.com.
2. Crea cinco repositorios **privados**: `factoria-estudio-web`, `factoria-lab-web`, `contraste-web`, `sobremesa-web` y `factoria-panel`.
3. Sube a cada uno sus archivos:
   - `factoria-estudio-web` ← carpeta `web/` del proyecto.
   - `factoria-panel` ← carpeta `panel/` del proyecto.
   - LAB, Contraste y Sobremesa hoy viven como vistas previas en Claude. Descarga sus archivos (o pídeme que los prepare como carpeta, igual que `web/`) y súbelos a su repositorio.
4. Crea un token para el panel: Settings › Developer settings › **Fine-grained tokens** › Generate. Elige «Only select repositories» con las cuatro webs y el permiso **Contents: Read and write**. Guárdalo: es `GITHUB_TOKEN`.

### 2. Netlify: una cuenta, cinco sitios

1. En netlify.com, con la misma cuenta, haz *Add new site › Import an existing project* cinco veces, una por repositorio.
2. Apunta el **Site ID** de cada web (Site configuration › General › Site details).
3. Crea un token: User settings › Applications › **Personal access tokens**. Es `NETLIFY_API_TOKEN`.

### 3. Dominios

1. Cada web con su dominio propio: Domain management › Add a domain. Netlify da el HTTPS gratis.
2. El panel en un subdominio que nadie conoce: `admin.factoriaestudio.com`. Si quieres más discreción, usa otro nombre menos evidente.
3. Como capa extra (opcional pero recomendable), pon el panel detrás de **Cloudflare Access** (gratis hasta 50 personas): pide tu correo antes de cargar el panel.

### 4. Mailchimp: una sola audiencia

1. Sigue `web/LEEME-mailchimp.md` para la cuenta, la audiencia y la clave (`MAILCHIMP_API_KEY`, `MAILCHIMP_LIST_ID`).
2. Verifica en Mailchimp los dominios desde los que enviarás (Website › Domains), uno por marca si cada web manda su propia newsletter.
3. Para enviar solo a los de una web: al crear la campaña, segmento → etiqueta de esa web.

### 5. Secretos (uno por web y tres para el panel)

En tu ordenador, con Node instalado, ejecuta cada línea una vez y copia lo que salga:

```bash
# Un secreto distinto por web (repítelo 4 veces)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Secreto de la sesión del panel
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Secreto del doble factor (TOTP) y su enlace para la app de autenticación
node -e "const c=require('crypto'),A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let b='',s='';for(const x of c.randomBytes(20))b+=x.toString(2).padStart(8,'0');for(let i=0;i<b.length;i+=5)s+=A[parseInt(b.slice(i,i+5).padEnd(5,'0'),2)];console.log(s);console.log('otpauth://totp/Factoria:admin?secret='+s+'&issuer=Factoria')"
```

Mete el secreto TOTP en tu app (Google Authenticator, 1Password, Authy…) con «Introducir clave de configuración». Guarda una copia del secreto en un lugar seguro: si pierdes el móvil, es lo que te devuelve el acceso.

### 6. Variables de entorno

**En el sitio del panel** (Site configuration › Environment variables):

| Variable | Valor |
|---|---|
| `ADMIN_PASSWORD` | contraseña larga, 16 caracteres o más |
| `ADMIN_TOTP_SECRET` | el secreto TOTP del paso 5 |
| `PANEL_SESSION_SECRET` | el secreto de sesión del paso 5 |
| `FE_SECRET_FACTORIA_ESTUDIO` | secreto de Factoría Estudio |
| `FE_SECRET_FACTORIA_LAB` | secreto de Factoría LAB |
| `FE_SECRET_CONTRASTE` | secreto de Contraste |
| `FE_SECRET_SOBREMESA` | secreto de Sobremesa |
| `NETLIFY_API_TOKEN` | paso 2 |
| `GITHUB_TOKEN` | paso 1 |
| `MAILCHIMP_API_KEY`, `MAILCHIMP_LIST_ID` | paso 4 |
| `HOLDED_API_KEY` | en Holded: Configuración › API. Dale solo permisos de **lectura** |

**En cada web**:

| Variable | Factoría Estudio | Factoría LAB | Contraste | Sobremesa |
|---|---|---|---|---|
| `FE_SITE_ID` | `factoria-estudio` | `factoria-lab` | `contraste` | `sobremesa` |
| `FE_HUB_URL` | `https://admin.factoriaestudio.com` | ← igual | ← igual | ← igual |
| `FE_HUB_SECRET` | su secreto | su secreto | su secreto | su secreto |

Después de añadirlas, vuelve a publicar cada sitio (Deploys › Trigger deploy).

### 7. Conectar el panel con las webs

1. En `panel/netlify/functions/_ecosistema.mjs` cambia `OWNER` por tu usuario u organización de GitHub, y rellena `dominio` y `netlifyId` de cada web.
2. En `panel/js/config.js` pon `api: '/.netlify/functions'`. Desde ese momento el acceso es real: contraseña + código de la app.
3. Publica el panel.

### 8. Conectar cada web con el panel

En cada repositorio de web:

1. Copia `ecosistema/kit-web/netlify/functions/enlace.mjs` y `ecosistema/kit-web/js/enlace.js`.
2. Carga `js/enlace.js` en las páginas con formularios y marca cada formulario con `data-enlace` (ver `kit-web/LEEME.md`).
3. Comprueba que la web tiene `connect-src 'self'` en su política de seguridad: el formulario solo habla con su propia web.
4. En factoriaestudio.com, la suscripción actual (`subscribe.mjs`) sigue funcionando. Para que lleve etiqueta, cambia el formulario de la portada a `data-enlace="suscripcion"`.

### 9. Probar

1. Entra en el panel con contraseña y código.
2. Envía un formulario de prueba desde cada web y míralo en Webs › (la web) › Formularios.
3. Suscríbete con un correo tuyo desde cada web: en Mailchimp debe aparecer con su etiqueta, pendiente de confirmar.
4. Abre una incidencia de prueba desde Contraste: debe entrar en Incidencias › Proyectos con su plazo.
5. En Webs › Ecosistema interno marca cada paso como listo.

---

## Seguridad, en corto

- Las claves solo existen como variables de entorno del servidor. El navegador no ve ninguna.
- Cada web tiene su propio secreto. Si uno se filtra, cambias solo ese.
- Cada mensaje de una web al panel va firmado y caduca a los 5 minutos, así que no se puede falsificar ni reenviar.
- El panel no se indexa, no se cachea, no se puede incrustar en otra web y bloquea el acceso durante 15 minutos tras 5 fallos.
- Todo inicio de sesión, publicación y edición queda en el registro de auditoría.
- Las funciones del panel están escritas y revisadas, pero no se han podido probar contra Netlify, GitHub, Mailchimp ni Holded reales porque aún no hay cuentas ni claves. Haz la prueba del paso 9 antes de darlo por bueno.
