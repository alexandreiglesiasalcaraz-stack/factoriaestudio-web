# Factoría Lab · web base

Web estática (HTML, CSS y JavaScript sin dependencias) construida a partir de la **propuesta de identidad A · Señal eléctrica**.

## Estructura

```
web-lab/
├── index.html        Inicio, con el simulador de servicios
├── servicios.html    Diagnóstico 360° (único servicio con precio), catálogo por áreas y compromiso social
├── metodo.html       Método y cómo es trabajar con nosotros
├── nosotros.html     Sobre nosotros y valores
├── contacto.html     Hablemos: formulario y pre-diagnóstico con solicitud de llamada
├── _interno/         Panel de administración (admin.html, admin.js, admin.css, biblioteca.js). Solo se sirve con sesión abierta
├── aviso-legal.html, privacidad.html, cookies.html   Textos legales (borrador, datos pendientes marcados en amarillo)
├── css/styles.css    Estilos y tokens de marca. Tema claro por defecto y tema oscuro ([data-tema="oscuro"])
├── js/main.js        Modo claro/oscuro, simulador, pre-diagnóstico y formulario
├── js/admin.js       Panel de administración: CRM, proceso, documentos, horas, facturas y analíticas
├── css/admin.css     Estilos del panel
├── js/simulaciones.js  Los 68 casos ficticios del simulador (7 grupos, con Storytelling)
└── assets/           Logotipos SVG (texto en trazados) y favicon
```

## Verla en local

Abre `index.html` en el navegador, o sirve la carpeta:

```
npx serve .        # o: python3 -m http.server
```

## Antes de publicar

- [ ] Comprobar disponibilidad del nombre, el dominio y las redes (el correo `hola@factorialab.es` es provisional).
- [ ] Conectar el formulario a un servicio real (Formspree, Netlify Forms, Tally o el CRM elegido). Ahora solo valida y avisa de que no envía.
- [ ] Enlazar el perfil real de LinkedIn.
- [ ] Completar los datos pendientes de los textos legales (NIF, domicilio, registro, dominio, proveedores) y revisarlos con asesoría jurídica.
- [ ] Quitar el aviso de «Borrador» de las páginas legales cuando estén revisadas.
- [ ] Alojar las fuentes en el propio servidor en lugar de Google Fonts (recomendado por privacidad).
- [ ] Si se añade analítica, cargarla solo desde `cargarOpcionales()` en `js/main.js` y añadirla a la tabla de cookies.
- [ ] Revisar el precio del Diagnóstico 360° (hipótesis del plan de negocio v0.2, sin IVA).
- [ ] Añadir analítica respetuosa con la privacidad si se necesita medir conversión.

## Dónde tocar

- Menú y pie: se repiten en cada página; si cambias un enlace, cámbialo en las cinco.
- Simulaciones: edita o añade casos en `js/simulaciones.js`; cada servicio tiene nombre y una lista de casos.
- Servicios: bloques `<details class="card">` en `servicios.html`.
- Preguntas del pre-diagnóstico: el array `areas` en `js/main.js`.
- Colores: variables `:root` (claro) y `:root[data-tema="oscuro"]` en `css/styles.css`.

Hosting sugerido sin coste: Netlify, Vercel, Cloudflare Pages o GitHub Pages (subir la carpeta tal cual).

## Administración: antes de usarla con clientes reales

El panel es un prototipo funcional para estandarizar el proceso. Ahora mismo:

- La contraseña se comprueba en el navegador, así que cualquiera con conocimientos puede saltársela. No es una protección real.
- Los clientes, documentos y facturas se guardan solo en el navegador donde se crean (localStorage e IndexedDB). Si se borra el navegador, se pierden. Usa «Exportar copia de seguridad» con frecuencia.
- Las analíticas muestran datos de ejemplo o los eventos de tu propio navegador. Para medir visitas reales hay que conectar Plausible, Matomo o GA4 en `enviar()` de `js/main.js` (solo con consentimiento de cookies analíticas).
- Las facturas son de control interno. Para facturas oficiales, usa un programa adaptado a Veri*factu.

Para producción: autenticación en servidor (por ejemplo Supabase, Firebase o un backend propio), base de datos y almacenamiento de archivos cifrados en la UE, copias de seguridad y quitar el enlace «Administración» del menú público.

## Novedades (diciembre 2026)
- `cliente.html` + `js/cliente.js` + `css/cliente.css`: área de cliente de demostración (enlace en el pie). El usuario y la contraseña de prueba se comprueban en el servidor (`netlify/functions/cliente-acceso.mjs`, variables `CLIENTE_DEMO_USUARIO` y `CLIENTE_DEMO_CLAVE_SHA256`). Los datos de la demo siguen en el navegador: antes de usarla con clientes reales necesita un servidor con acceso seguro.
- `js/cita.js`: asistente para reservar la llamada de 15 minutos en Hablemos. Horario, franjas y festivos en el objeto `AGENDA`. Las citas se confirman por WhatsApp, correo o archivo .ics.
- Número de WhatsApp: rellena `WHATSAPP` en `js/main.js` (se usa en el botón flotante, Hablemos, el chat y el área de cliente).
- Seguridad: `_headers` (cabeceras para Netlify o Cloudflare Pages) y `robots.txt`. El panel limpia el HTML de documentos, copias importadas y textos pegados, y bloquea el acceso tras 5 intentos fallidos.

## Revisión final (13 de diciembre de 2026)
- WhatsApp: mientras `WHATSAPP` (en `js/main.js`) esté vacío, no se muestra ningún acceso a WhatsApp. Al rellenarlo aparecen solos el botón flotante, la tarjeta de Hablemos, la fila de contacto y las opciones del asistente y del área de cliente.
- Formularios: si `FORM_ENDPOINT` (en `js/main.js`) tiene la dirección de un servicio de formularios, se envían allí; si está vacío, se abre el correo del visitante con el mensaje ya escrito.
- Tipografías alojadas en `assets/fonts` (sin conexión con Google).
- El enlace al panel pasa al pie («Acceso interno») y deja de estar en el menú principal.

## Incidencias y Quality (14 de diciembre de 2026)
- Panel › Incidencias: tickets INC-AAAA-NNN con tipo, origen, prioridad P1-P4 y sus plazos de primera respuesta y resolución, estados (Abierto, En análisis, En curso, Pendiente de cliente, Resuelto, Cerrado), responsable, historial y cierre con causa raíz, acción correctora y satisfacción.
- Panel › Quality: los 8 indicadores con su objetivo, momentos Q1-Q4, evaluaciones por servicio con el checklist Q2 de 8 puntos y la encuesta Q3 (enlace de correo listo), seguimientos a 90 días y acciones de mejora (Abierta, En curso, Cerrada, Verificada).
- Términos y umbrales iguales a los del documento «Sistema Quality de Factoría Lab».

## Seguridad del panel (17 de diciembre de 2026)
- El panel ya no está en `/admin.html` (responde «No encontrado») ni enlazado desde la web. Se abre solo desde un enlace secreto: `https://<dominio>/gestion/<PANEL_RUTA>`.
- La contraseña del panel se comprueba en el servidor (`netlify/edge-functions/panel-acceso.js`). El código que descarga el navegador no lleva ninguna clave ni su resumen.
- Variables de Netlify: `PANEL_RUTA` (código del enlace, 32 caracteres o más), `PANEL_CLAVE` (contraseña; recomendado) o `PANEL_CLAVE_SHA256` (su resumen). Cambiar cualquiera de las dos cierra todas las sesiones abiertas. Los cambios de variables se aplican al volver a publicar.
- Los archivos del panel están en `_interno/` y sin sesión responden «No encontrado». La sesión dura 12 horas; «Salir» la cierra (`/gestion/salir`).
