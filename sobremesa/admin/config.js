/* Configuración del panel de administración de esta web. La genera tools/instalar_kit.py: no la edites a mano. */
window.ADMIN_CONFIG = {
  "nombre": "Sobremesa",
  "color": "#C8452C",
  "modulos": [
    "contenido",
    "formularios",
    "newsletter",
    "acceso",
    "registro"
  ],
  "contenido": {
    "coleccion": "episodios",
    "titulo": "Episodios",
    "uno": "episodio",
    "nuevo": "Nuevo episodio",
    "archivo": "/episodios/lista.json",
    "esquema": [
      [
        "num",
        "Número",
        "num"
      ],
      [
        "date",
        "Fecha de publicación",
        "date"
      ],
      [
        "title",
        "Título"
      ],
      [
        "desc",
        "Descripción",
        "area"
      ],
      [
        "dur",
        "Duración (minutos)",
        "num"
      ],
      [
        "url",
        "Enlace al vídeo o audio (https://…)"
      ],
      [
        "facts",
        "Cifras clave (cifra | texto | fuente, una por línea)",
        "trios:v:l:s"
      ]
    ]
  }
};
