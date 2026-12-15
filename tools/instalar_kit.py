#!/usr/bin/env python3
"""Copia el kit del ecosistema (ecosistema/kit-web) en las cuatro webs y escribe el admin/config.js de cada una.
Uso, desde la raíz del repositorio:  python3 tools/instalar_kit.py
El kit es la única fuente: si cambias una función o el panel /admin/, cámbialo en ecosistema/kit-web y vuelve a ejecutar esto."""
import json, shutil, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
KIT = RAIZ / 'ecosistema' / 'kit-web'

CONTRASTE = [['sec', 'Sección', ['vk', 'pu'], {'vk': 'VerifiK', 'pu': 'Puls0'}], ['kind', 'Tipo', ['verificacion', 'guia', 'ficha', 'explicador']], ['title', 'Título'], ['lead', 'Entradilla', 'area'], ['date', 'Fecha', 'date'], ['author', 'Autoría'], ['reviewer', 'Revisión'],
  ['claim', 'Afirmación verificada', 'area'], ['claimant', 'Quién lo dijo'], ['claimWhere', 'Dónde'], ['verdict', 'Veredicto', ['', '0', '1', '2', '3', '4'], {'': 'Sin veredicto', '0': 'Cierto', '1': 'Cierto, pero…', '2': 'Impreciso', '3': 'Falso', '4': 'Sin pruebas'}], ['verdictText', 'Explicación del veredicto', 'area'],
  ['body', 'Texto (## para subtítulos)', 'big'], ['figure', 'Cifra destacada'], ['figureLabel', 'Qué mide la cifra'], ['chartTitle', 'Gráfico · título'], ['chartUnit', 'Gráfico · unidad'], ['rows', 'Gráfico · filas (etiqueta | valor, una por línea)', 'pares:l:v'], ['chartNote', 'Gráfico · nota'],
  ['dataSource', 'Fuente de los datos'], ['dataDate', 'Fecha de los datos'], ['limits', 'Límites', 'area'], ['reply', 'Réplica', 'area'], ['sources', 'Fuentes (título | https://…, una por línea)', 'pares:t:u'], ['corrDate', 'Corrección · fecha', 'date'], ['corrText', 'Corrección · texto', 'area']]
SOBREMESA = [['num', 'Número', 'num'], ['date', 'Fecha de publicación', 'date'], ['title', 'Título'], ['desc', 'Descripción', 'area'], ['dur', 'Duración (minutos)', 'num'], ['url', 'Enlace al vídeo o audio (https://…)'], ['facts', 'Cifras clave (cifra | texto | fuente, una por línea)', 'trios:v:l:s']]

WEBS = {
  'web': {'nombre': 'Factoría Estudio', 'color': '#FF5A1F', 'modulos': ['formularios', 'newsletter', 'acceso', 'registro'], 'newsletter': {'plantilla': 'fenl'}},
  'lab': {'nombre': 'Factoría Lab', 'color': '#4C6BFF', 'modulos': ['formularios', 'newsletter', 'acceso', 'registro'], 'enlaces': [{'t': 'Gestión de clientes', 'href': 'gestion.html'}]},
  'contraste': {'nombre': 'Contraste', 'color': '#d7262e', 'modulos': ['contenido', 'formularios', 'newsletter', 'acceso', 'registro'],
                'contenido': {'coleccion': 'publicaciones', 'titulo': 'Publicaciones', 'uno': 'publicación', 'archivo': '/contenido/publicaciones.json', 'esquema': CONTRASTE}},
  'sobremesa': {'nombre': 'Sobremesa', 'color': '#C8452C', 'modulos': ['contenido', 'formularios', 'newsletter', 'acceso', 'registro'],
                'contenido': {'coleccion': 'episodios', 'titulo': 'Episodios', 'uno': 'episodio', 'nuevo': 'Nuevo episodio', 'archivo': '/episodios/lista.json', 'esquema': SOBREMESA}},
}

for carpeta, cfg in WEBS.items():
    dst = RAIZ / carpeta
    for f in (KIT / 'netlify' / 'functions').glob('*.mjs'):
        shutil.copy(f, dst / 'netlify' / 'functions' / f.name)
    (dst / 'admin').mkdir(exist_ok=True)
    for f in (KIT / 'admin').iterdir():
        if f.name != 'config.js': shutil.copy(f, dst / 'admin' / f.name)
    (dst / 'admin' / 'config.js').write_text('/* Configuración del panel de administración de esta web. La genera tools/instalar_kit.py: no la edites a mano. */\nwindow.ADMIN_CONFIG = ' + json.dumps(cfg, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    print('kit instalado en', carpeta)
