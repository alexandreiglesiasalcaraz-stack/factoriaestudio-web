/* Configuración del panel de administración de esta web. La genera tools/instalar_kit.py: no la edites a mano. */
window.ADMIN_CONFIG = {
  "nombre": "Contraste",
  "color": "#d7262e",
  "modulos": [
    "contenido",
    "formularios",
    "newsletter",
    "acceso",
    "registro"
  ],
  "contenido": {
    "coleccion": "publicaciones",
    "titulo": "Publicaciones",
    "uno": "publicación",
    "archivo": "/contenido/publicaciones.json",
    "esquema": [
      [
        "sec",
        "Sección",
        [
          "vk",
          "pu"
        ],
        {
          "vk": "VerifiK",
          "pu": "Puls0"
        }
      ],
      [
        "kind",
        "Tipo",
        [
          "verificacion",
          "guia",
          "ficha",
          "explicador"
        ]
      ],
      [
        "title",
        "Título"
      ],
      [
        "lead",
        "Entradilla",
        "area"
      ],
      [
        "date",
        "Fecha",
        "date"
      ],
      [
        "author",
        "Autoría"
      ],
      [
        "reviewer",
        "Revisión"
      ],
      [
        "claim",
        "Afirmación verificada",
        "area"
      ],
      [
        "claimant",
        "Quién lo dijo"
      ],
      [
        "claimWhere",
        "Dónde"
      ],
      [
        "verdict",
        "Veredicto",
        [
          "",
          "0",
          "1",
          "2",
          "3",
          "4"
        ],
        {
          "": "Sin veredicto",
          "0": "Cierto",
          "1": "Cierto, pero…",
          "2": "Impreciso",
          "3": "Falso",
          "4": "Sin pruebas"
        }
      ],
      [
        "verdictText",
        "Explicación del veredicto",
        "area"
      ],
      [
        "body",
        "Texto (## para subtítulos)",
        "big"
      ],
      [
        "figure",
        "Cifra destacada"
      ],
      [
        "figureLabel",
        "Qué mide la cifra"
      ],
      [
        "chartTitle",
        "Gráfico · título"
      ],
      [
        "chartUnit",
        "Gráfico · unidad"
      ],
      [
        "rows",
        "Gráfico · filas (etiqueta | valor, una por línea)",
        "pares:l:v"
      ],
      [
        "chartNote",
        "Gráfico · nota"
      ],
      [
        "dataSource",
        "Fuente de los datos"
      ],
      [
        "dataDate",
        "Fecha de los datos"
      ],
      [
        "limits",
        "Límites",
        "area"
      ],
      [
        "reply",
        "Réplica",
        "area"
      ],
      [
        "sources",
        "Fuentes (título | https://…, una por línea)",
        "pares:t:u"
      ],
      [
        "corrDate",
        "Corrección · fecha",
        "date"
      ],
      [
        "corrText",
        "Corrección · texto",
        "area"
      ]
    ]
  }
};
