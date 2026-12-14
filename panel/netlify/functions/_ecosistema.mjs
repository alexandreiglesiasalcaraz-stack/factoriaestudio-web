// Registro interno del ecosistema: las cuatro webs y cómo se conectan con el panel.
// Por fuera cada web es independiente (dominio, diseño y textos propios, sin enlaces entre ellas).
// Por dentro, todas envían sus formularios, suscripciones e incidencias aquí, con una firma secreta.
// Rellena dominio, netlifyId y repo cuando existan (ver ecosistema/GUIA.md).
// carpeta: subcarpeta del repositorio donde vive la web ('' si la web ocupa todo el repositorio).
export const SITES = {
  'factoria-estudio': {
    nombre: 'Factoría Estudio', area: 'matriz', dominio: 'factoriaestudio.com',
    repo: 'alexandreiglesiasalcaraz-stack/factoriaestudio-web', carpeta: 'web', rama: 'main', netlifyId: '',
    etiquetaNewsletter: 'factoria-estudio', areaIncidencias: null,
    editable: [/^[a-z0-9-]+\.html$/, /^en\/[a-z0-9-]+\.html$/]
  },
  'factoria-lab': {
    nombre: 'Factoría LAB', area: 'lab', dominio: '',
    repo: 'OWNER/factoria-lab-web', rama: 'main', netlifyId: '',
    etiquetaNewsletter: 'factoria-lab', areaIncidencias: 'lab',
    editable: [/^[a-z0-9-]+\.html$/]
  },
  contraste: {
    nombre: 'Contraste', area: 'proyectos', dominio: '',
    repo: 'OWNER/contraste-web', rama: 'main', netlifyId: '',
    etiquetaNewsletter: 'contraste', areaIncidencias: 'proyectos',
    editable: [/^[a-z0-9-]+\.html$/, /^contenido\/[a-z0-9-\/]+\.json$/]
  },
  sobremesa: {
    nombre: 'Sobremesa', area: 'producciones', dominio: '',
    repo: 'OWNER/sobremesa-web', rama: 'main', netlifyId: '',
    etiquetaNewsletter: 'sobremesa', areaIncidencias: 'producciones',
    editable: [/^[a-z0-9-]+\.html$/, /^episodios\/[a-z0-9-]+\.json$/]
  }
};
// Variable de entorno con el secreto de cada web: FE_SECRET_FACTORIA_ESTUDIO, FE_SECRET_FACTORIA_LAB, …
export const secretVar = id => 'FE_SECRET_' + id.toUpperCase().replace(/-/g, '_');
