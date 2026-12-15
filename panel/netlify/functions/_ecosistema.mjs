// Registro interno del ecosistema: las cuatro webs y cómo se conectan con el panel.
// Por fuera cada web es independiente (dominio, diseño y textos propios, sin enlaces entre ellas).
// Por dentro, todas envían sus formularios, suscripciones e incidencias aquí, con una firma secreta.
// Rellena dominio, netlifyId y repo cuando existan (ver ecosistema/GUIA.md).
// carpeta: subcarpeta del repositorio donde vive la web ('' si la web ocupa todo el repositorio).
export const SITES = {
  'factoria-estudio': {
    nombre: 'Factoría Estudio', area: 'matriz', dominio: 'factoriaestudio-web.netlify.app',
    repo: 'alexandreiglesiasalcaraz-stack/factoriaestudio-web', carpeta: 'web', rama: 'main', netlifyId: 'd477508f-aac9-4beb-be96-19b79dff9bf0',
    etiquetaNewsletter: 'factoria-estudio', areaIncidencias: null,
    editable: [/^[a-z0-9-]+\.html$/, /^en\/[a-z0-9-]+\.html$/]
  },
  'factoria-lab': {
    nombre: 'Factoría LAB', area: 'lab', dominio: 'factoria-lab.netlify.app',
    repo: 'alexandreiglesiasalcaraz-stack/factoriaestudio-web', carpeta: 'lab', rama: 'main', netlifyId: '609b0706-d385-4ff3-a67b-bc67ac876ad0',
    etiquetaNewsletter: 'factoria-lab', areaIncidencias: 'lab',
    editable: [/^[a-z0-9-]+\.html$/]
  },
  contraste: {
    nombre: 'Contraste', area: 'proyectos', dominio: 'contraste-web.netlify.app',
    repo: 'alexandreiglesiasalcaraz-stack/factoriaestudio-web', carpeta: 'contraste', rama: 'main', netlifyId: '384c3ebc-5867-48d8-960c-b7f7c38fd0df',
    etiquetaNewsletter: 'contraste', areaIncidencias: 'proyectos',
    editable: [/^[a-z0-9-]+\.html$/, /^contenido\/[a-z0-9-\/]+\.json$/]
  },
  sobremesa: {
    nombre: 'Sobremesa', area: 'producciones', dominio: 'sobremesa-web.netlify.app',
    repo: 'alexandreiglesiasalcaraz-stack/factoriaestudio-web', carpeta: 'sobremesa', rama: 'main', netlifyId: '7fb5647c-85fe-4122-afa7-67dad23064cb',
    etiquetaNewsletter: 'sobremesa', areaIncidencias: 'producciones',
    editable: [/^[a-z0-9-]+\.html$/, /^episodios\/[a-z0-9-]+\.json$/]
  }
};
// Variable de entorno con el secreto de cada web: FE_SECRET_FACTORIA_ESTUDIO, FE_SECRET_FACTORIA_LAB, …
export const secretVar = id => 'FE_SECRET_' + id.toUpperCase().replace(/-/g, '_');
