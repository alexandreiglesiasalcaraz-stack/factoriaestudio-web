# Panel de control · Factoría Estudio (prototipo)

Panel superadmin para gestionar todo Factoría desde un solo sitio. Interfaz en español,
con la identidad visual del manual v1.0 (negro, grafito, niebla y un color de señal por área).

## Módulos

| Módulo | Qué hace |
|---|---|
| Inicio | Facturación del mes, resultado, cobros pendientes, tesorería, incidencias, agenda, tareas urgentes, actividad y estado de las webs |
| Contabilidad | Resumen y cuenta de resultados por área (con reparto de costes comunes), facturas por serie (FE, LAB, PRY, PRO, EDI), presupuestos, gastos con justificante, tesorería con previsión a 90 días e impuestos (303, 111, 390, 347, 200) |
| Clientes y ventas | Embudo comercial arrastrable y directorio de clientes y proveedores |
| Proyectos | Fichas con hitos, tareas, presupuesto, web asociada y cronograma |
| Tareas | Tablero (arrastrar y soltar) y lista, con pasos y vencimientos |
| Incidencias | Mismo modelo que `web/js/incidencias.js` y `netlify/functions/_incidencias.mjs` (INC-AAAA-NNNN, plazos en días hábiles) |
| Calendario | Impuestos, cobros, entregas, tareas, episodios de Sobremesa y eventos |
| Webs | Factoría Estudio, Factoría LAB, Contraste y Sobremesa, y las que se añadan: páginas, editor por bloques con vista previa, SEO, formularios, publicaciones |
| Editorial | Newsletter (números y suscriptores), revista anual (plan y ficha) y patrocinios |
| Documentación | Archivo por carpetas con caducidades y obligaciones de la S.L.U. |
| Ajustes y seguridad | Integraciones, doble factor, sesiones, auditoría, usuarios y roles, áreas, copia de datos |

Buscador global y órdenes rápidas con Ctrl/⌘ + K. Filtro por área en la barra superior.
Todo cambio se puede deshacer desde el aviso que aparece abajo.

## Estado del prototipo

- Datos de muestra (`js/data.js`). Los cambios se guardan solo en el navegador (localStorage).
- Acceso en modo demostración: vale cualquier contraseña y cualquier código de 6 cifras.
- Holded, Netlify, GitHub, Mailchimp, Google y Cloudflare **no están conectados**.

## Paso a producción

1. Servir el panel en `admin.factoriaestudio.com` como sitio aparte de Netlify, con `noindex` y sin enlaces desde la web pública.
2. Poner una puerta de identidad delante (Netlify Identity o Cloudflare Access) y comprobar contraseña + TOTP en el servidor, con cookie de sesión `httpOnly`, `Secure`, `SameSite=Strict`.
3. Sustituir `FE.store` (en `js/core.js`) por llamadas a funciones de Netlify; guardar datos en Netlify Blobs.
4. Crear `netlify/functions/holded.mjs` como único punto que habla con la API de Holded (`HOLDED_API_KEY` en variables de entorno). Series de factura por área y etiquetas de área en gastos.
5. Las claves de terceros van siempre en variables de entorno del servidor; nunca en el código del navegador.
6. Mantener la misma Content-Security-Policy que la web (`script-src 'self'`): el panel no usa scripts en línea ni externos.

## Archivos

```
index.html        entrada
css/panel.css     estilos
js/data.js        datos de muestra
js/core.js        núcleo: almacén, acceso, navegación, buscador, ventanas
js/mods/*.js      módulos
fonts/            Inter y JetBrains Mono (licencias incluidas)
```

## Ecosistema (conexión interna con las cuatro webs)

El servidor del panel ya está escrito en `netlify/functions/` (acceso con doble factor real, entrada firmada
de formularios, incidencias y suscripciones, publicaciones de Netlify, edición en GitHub, Mailchimp y Holded).
La guía completa está en `../ecosistema/GUIA.md` y el kit para cada web en `../ecosistema/kit-web/`.
