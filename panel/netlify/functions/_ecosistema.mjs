// Registro interno de las webs del grupo. Por fuera cada web es independiente y tiene su propio panel /admin/
// (formularios, newsletter, contenido y acceso). Hacia la matriz solo envían, firmadas, incidencias y reclamaciones.
// areaIncidencias: área con la que entran sus incidencias (null = la que indique el formulario).
export const SITES = {
  'factoria-estudio': { nombre: 'Factoría Estudio', area: 'matriz', dominio: 'factoriaestudio-web.netlify.app', areaIncidencias: 'matriz' },
  'factoria-lab': { nombre: 'Factoría LAB', area: 'lab', dominio: 'factoria-lab.netlify.app', areaIncidencias: 'lab' },
  contraste: { nombre: 'Contraste', area: 'proyectos', dominio: 'contraste-web.netlify.app', areaIncidencias: 'proyectos' },
  sobremesa: { nombre: 'Sobremesa', area: 'producciones', dominio: 'sobremesa-web.netlify.app', areaIncidencias: 'producciones' }
};
// Variable de entorno con el secreto de cada web: FE_SECRET_FACTORIA_ESTUDIO, FE_SECRET_FACTORIA_LAB, …
export const secretVar = id => 'FE_SECRET_' + id.toUpperCase().replace(/-/g, '_');
