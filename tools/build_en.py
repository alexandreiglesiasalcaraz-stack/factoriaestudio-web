#!/usr/bin/env python3
"""Genera la versión en inglés (web/en/) a partir de las páginas en español.
Uso: python3 build_en.py   (se ejecuta después de cambiar cualquier página en español)
1. Añade a las páginas en español el selector ES/EN y las etiquetas hreflang (si aún no los tienen).
2. Crea web/en/<página> traduciendo cada texto exacto con el diccionario T.
   Si un texto no está en el diccionario, se queda en español y se avisa al final."""
import os, re, sys, html

WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web')
SITE = 'https://factoriaestudio.com'
PAGES = {  # página en español -> página en inglés
    'index.html': 'index.html', 'lab.html': 'lab.html', 'proyectos.html': 'projects.html',
    'producciones.html': 'productions.html', 'codigo-etico.html': 'code-of-ethics.html',
    'newsletter.html': 'newsletter.html', 'aviso-legal.html': 'legal-notice.html',
    'privacidad.html': 'privacy.html', 'cookies.html': 'cookies.html', '404.html': '404.html'}

T = {
 # Cabecera, pie y comunes
 'Factoría Estudio · Ideas en marcha': 'Factoría Estudio · Ideas in motion',
 'Factoría Estudio, inicio': 'Factoría Estudio, home', 'Principal': 'Main', 'Abrir menú': 'Open menu',
 'Áreas': 'Areas', 'Estudio': 'Studio', 'Contacto': 'Contact', 'Newsletter': 'Newsletter',
 'Factoría Estudio, volver arriba': 'Factoría Estudio, back to top', 'Legal': 'Legal',
 'Aviso legal': 'Legal notice', 'Privacidad': 'Privacy', 'Cookies': 'Cookies', 'Código ético': 'Code of ethics', 'Admin': 'Admin',
 'Ideas en marcha': 'Ideas in motion', 'Idioma': 'Language', 'Inicio': 'Home', 'Volver': 'Back',
 'Escríbenos': 'Write to us', 'Hablemos.': "Let's talk.",
 # Portada
 'Web de Factoría Estudio, un estudio de estrategia, proyectos y contenidos. Fondo negro, titulares grandes, retícula técnica y color naranja de señal y un color propio para cada área. Incluye las áreas de trabajo con una página para cada una, suscripción a la newsletter y contacto. Es una landing page corporativa minimalista.':
   'Factoría Estudio website, a studio for strategy, projects and content. Black background, large headlines, a technical grid, an orange signal colour and a colour for each area. It covers the work areas, each with its own page, newsletter sign-up and contact. A minimalist corporate landing page.',
 'Factoría Estudio. Ideas en marcha: estrategia, proyectos y contenidos.': 'Factoría Estudio. Ideas in motion: strategy, projects and content.',
 'Un estudio donde las ideas se convierten en proyectos. Estrategia, proyectos y contenidos.': 'A studio where ideas become projects. Strategy, projects and content.',
 'Ideas': 'Ideas', 'en marcha.': 'in motion.',
 'Conoce las áreas': 'Explore the areas', 'Suscríbete a la newsletter': 'Subscribe to the newsletter',
 'N.º 001': 'No. 001', 'N.º 002': 'No. 002', 'N.º 003': 'No. 003', 'Estado: activo': 'Status: active',
 'En qué trabajamos': 'What we work on', 'Cada proyecto,': 'Every project,', 'a su ritmo.': 'at its own pace.',
 'Estrategia y comunicación.': 'Strategy and communication.', 'Proyectos': 'Projects',
 'Creamos y gestionamos proyectos.': 'We create and manage projects.', 'Producciones': 'Productions',
 'Contenidos audiovisuales, digitales y editoriales.': 'Audiovisual, digital and editorial content.',
 'Damos forma': 'We give shape', 'a ideas.': 'to ideas.',
 'Factoría Estudio es un lugar para poner ideas en marcha. Pensamos con método y trabajamos con cuidado.': 'Factoría Estudio is a place to set ideas in motion. We think with method and work with care.',
 'Preciso': 'Precise', 'Cada elemento tiene una medida y un motivo.': 'Every element has a measure and a reason.',
 'Sobrio': 'Restrained', 'Lo justo, bien hecho.': 'Just what is needed, done well.',
 'Avanzado': 'Advanced', 'Datos, tecnología e IA al servicio de la idea.': 'Data, technology and AI at the service of the idea.',
 'Fiable': 'Reliable', 'Una base estable para cada proyecto.': 'A stable foundation for every project.',
 'Escríbenos y te respondemos.': "Write to us and we'll get back to you.",
 'Newsletter mensual': 'Monthly newsletter', 'Una lectura al mes.': 'One read a month.', 'Cero ruido.': 'Zero noise.',
 'Datos empresariales, curiosidades y artículos sobre el mundo de la empresa, cada mes en tu correo.': 'Business data, curiosities and articles about the business world, in your inbox every month. Written in Spanish.',
 'Leer los números publicados': 'Read past issues', 'Tu correo electrónico': 'Your email address',
 'tu@email.com': 'you@email.com', 'No rellenar': 'Do not fill in', 'Suscribirme': 'Subscribe',
 'Al suscribirte aceptas la': 'By subscribing you accept the', 'política de privacidad': 'privacy policy',
 '. Puedes darte de baja cuando quieras.': '. You can unsubscribe at any time.',
 # LAB
 'Factoría LAB · Factoría Estudio': 'Factoría LAB · Factoría Estudio',
 'Consultoría de estrategia y comunicación para pymes, autónomos y entidades sociales. Ponemos orden en la idea y la ayudamos a llegar a quien tiene que llegar.':
   'Strategy and communication consulting for small businesses, freelancers and non-profits. We bring order to the idea and help it reach the people it needs to reach.',
 'Qué hacemos': 'What we do', 'Estrategia': 'Strategy', 'Objetivos, público y un plan claro para conseguirlos.': 'Goals, audience and a clear plan to achieve them.',
 'Comunicación': 'Communication', 'Mensajes coherentes en cada canal, sin ruido.': 'Consistent messages on every channel, without noise.',
 'Marketing': 'Marketing', 'Acciones medibles para crecer con sentido.': 'Measurable actions to grow with purpose.',
 'IA aplicada': 'Applied AI', 'Herramientas de inteligencia artificial útiles en el día a día.': 'Artificial intelligence tools that are useful day to day.',
 'Para quién': "Who it's for", 'Pymes': 'Small businesses', 'Que quieren crecer con un plan claro.': 'That want to grow with a clear plan.',
 'Autónomos': 'Freelancers', 'Que necesitan foco y una comunicación profesional.': 'Who need focus and professional communication.',
 'Entidades sociales': 'Non-profits', 'Que quieren contar mejor lo que hacen.': 'That want to tell their story better.',
 # Proyectos
 'Factoría Proyectos · Factoría Estudio': 'Factoría Projects · Factoría Estudio', 'PROYECTOS': 'PROJECTS', 'Factoría Proyectos': 'Factoría Projects',
 'Creamos y gestionamos proyectos. De la idea al lanzamiento, y después.': 'We create and manage projects. From the idea to the launch, and beyond.',
 'Idea': 'Idea', 'Validamos la idea antes de invertir en ella.': 'We validate the idea before investing in it.',
 'Marca': 'Brand', 'Nombre, identidad y posicionamiento.': 'Name, identity and positioning.',
 'Producto': 'Product', 'Diseño, lanzamiento y gestión.': 'Design, launch and management.',
 'En marcha': 'Live', 'En desarrollo': 'In development',
 'Plataforma de participación para gente joven.': 'A participation platform for young people.',
 'Iremos sumando cada proyecto a medida que se ponga en marcha.': 'We will add each project as it gets under way.',
 # Producciones
 'Factoría Producciones · Factoría Estudio': 'Factoría Productions · Factoría Estudio', 'PRODUCCIONES': 'PRODUCTIONS', 'Factoría Producciones': 'Factoría Productions',
 'Contenidos audiovisuales, digitales y editoriales. Formatos propios y encargos, hechos con el mismo cuidado.': 'Audiovisual, digital and editorial content. Our own formats and commissions, made with the same care.',
 'Audiovisual': 'Audiovisual', 'Vídeo y sonido con criterio.': 'Video and sound with judgement.',
 'Digital': 'Digital', 'Contenido para redes y web.': 'Content for social media and the web.',
 'Editorial': 'Editorial', 'Textos, publicaciones y formatos propios.': 'Texts, publications and our own formats.',
 'Podcast': 'Podcast', 'Iremos sumando cada producción a medida que se publique.': 'We will add each production as it is released.',
 # Código ético
 'Código ético · Factoría Estudio': 'Code of ethics · Factoría Estudio',
 'Código ético de Factoría Estudio: los principios que guían todo lo que hacemos.': 'Factoría Estudio code of ethics: the principles that guide everything we do.',
 'Los principios que guían todo lo que hacemos.': 'The principles that guide everything we do.', 'Diez principios': 'Ten principles',
 'Derechos humanos.': 'Human rights.', 'Respetamos los derechos humanos en todo lo que hacemos y no colaboramos con quien los vulnera.': 'We respect human rights in everything we do and we do not work with those who violate them.',
 'No discriminación.': 'Non-discrimination.', 'Aquí no se discrimina a nadie por sexo, género, orientación sexual, origen, religión, ideología, edad, discapacidad ni ninguna otra condición.': 'No one is discriminated against here on the basis of sex, gender, sexual orientation, origin, religion, beliefs, age, disability or any other condition.',
 'Igualdad.': 'Equality.', 'Garantizamos la igualdad de trato y de oportunidades entre mujeres y hombres.': 'We guarantee equal treatment and equal opportunities for women and men.',
 'Libertad.': 'Freedom.', 'Respetamos la libertad de expresión, de pensamiento y de creación de cada persona.': "We respect every person's freedom of expression, thought and creation.",
 'Tolerancia cero con el acoso.': 'Zero tolerance for harassment.', 'No toleramos ningún tipo de acoso, abuso ni discurso de odio.': 'We do not tolerate any kind of harassment, abuse or hate speech.',
 'Trabajo digno.': 'Decent work.', 'Ofrecemos condiciones de trabajo justas y legales, y remuneramos todas las colaboraciones.': 'We offer fair and lawful working conditions, and we pay for every collaboration.',
 'Transparencia.': 'Transparency.', 'Actuamos con honestidad, identificamos los patrocinios y rechazamos cualquier forma de corrupción.': 'We act honestly, disclose sponsorships and reject any form of corruption.',
 'Privacidad.': 'Privacy.', 'Protegemos los datos personales y usamos la tecnología de forma responsable.': 'We protect personal data and use technology responsibly.',
 'Legalidad.': 'Lawfulness.', 'Cumplimos la legislación vigente en todas nuestras actividades.': 'We comply with the law in all our activities.',
 'Sostenibilidad.': 'Sustainability.', 'Actuamos con respeto al medio ambiente y con criterios de sostenibilidad.': 'We act with respect for the environment and with sustainability criteria.',
 # Newsletter
 'Newsletter · Factoría Estudio': 'Newsletter · Factoría Estudio',
 'Números publicados de la newsletter mensual de Factoría Estudio.': 'Past issues of the Factoría Estudio monthly newsletter.',
 'La newsletter': 'The newsletter',
 'Datos empresariales, curiosidades y artículos sobre el mundo de la empresa. Una lectura al mes.': 'Business data, curiosities and articles about the business world. One read a month, written in Spanish.',
 'Números publicados': 'Past issues', 'Cargando…': 'Loading…',
 # Aviso legal
 'Aviso legal · Factoría Estudio': 'Legal notice · Factoría Estudio',
 'Información sobre el titular de esta web, según la Ley 34/2002 (LSSI-CE).': 'Information about the owner of this website, under Spanish Law 34/2002 (LSSI-CE).',
 'Titular': 'Owner', 'Denominación social: Factoría Estudio y Estrategia, S.L.U.': 'Company name: Factoría Estudio y Estrategia, S.L.U.',
 'NIF:': 'Tax ID (NIF):', '[pendiente]': '[pending]', 'Domicilio social:': 'Registered office:',
 'Datos registrales: Registro Mercantil de': 'Registration details: Commercial Registry of', ', tomo': ', volume', ', folio': ', folio', ', hoja': ', sheet',
 'Correo electrónico: hola@factoriaestudio.com': 'Email: hola@factoriaestudio.com',
 'Objeto': 'Purpose', 'Esta web presenta la actividad de Factoría Estudio y permite suscribirse a su newsletter y contactar con el estudio.': "This website presents Factoría Estudio's work and lets you subscribe to its newsletter and contact the studio.",
 'Propiedad intelectual e industrial': 'Intellectual and industrial property',
 'Los textos, el diseño, el logotipo y el resto de contenidos de esta web pertenecen a Factoría Estudio o se usan con permiso de sus titulares. No se pueden reproducir, distribuir ni transformar sin autorización, salvo para uso personal y privado.':
   'The texts, design, logo and other content on this website belong to Factoría Estudio or are used with the permission of their owners. They may not be reproduced, distributed or altered without permission, except for personal and private use.',
 'Responsabilidad': 'Liability',
 'Factoría Estudio cuida la exactitud de la información publicada, pero no se hace responsable del uso que se haga de ella ni de los contenidos de webs externas enlazadas.': 'Factoría Estudio takes care that the information published is accurate, but is not liable for how it is used or for the content of linked external websites.',
 'Legislación aplicable': 'Applicable law', 'Este aviso se rige por la legislación española.': 'This notice is governed by Spanish law. The Spanish version prevails.',
 # Privacidad
 'Política de privacidad · Factoría Estudio': 'Privacy policy · Factoría Estudio', 'Política de privacidad': 'Privacy policy',
 'Cómo tratamos tus datos personales, según el RGPD y la LOPDGDD.': 'How we process your personal data, under the GDPR and Spanish data protection law (LOPDGDD).',
 'Responsable': 'Data controller', 'Factoría Estudio y Estrategia, S.L.U., NIF': 'Factoría Estudio y Estrategia, S.L.U., tax ID (NIF)',
 ', con domicilio en': ', registered office at', '. Contacto: hola@factoriaestudio.com.': '. Contact: hola@factoriaestudio.com.',
 'Qué datos tratamos y para qué': 'What data we process and why', 'Newsletter:': 'Newsletter:',
 'tu correo electrónico, para enviarte la newsletter mensual.': 'your email address, to send you the monthly newsletter.',
 'Contacto:': 'Contact:', 'los datos que nos envíes por correo, para responderte.': 'the details you send us by email, to reply to you.',
 'Base legal': 'Legal basis', 'Tu consentimiento, que das al suscribirte y confirmar el alta, o al escribirnos. Puedes retirarlo cuando quieras.': 'Your consent, which you give when you subscribe and confirm, or when you write to us. You can withdraw it at any time.',
 'Cuánto tiempo los guardamos': 'How long we keep it', 'Mientras sigas suscrito o mientras sea necesario para atender tu consulta. Después, solo el tiempo que exija la ley.': 'For as long as you stay subscribed or as long as needed to answer your enquiry. After that, only for as long as the law requires.',
 'Con quién los compartimos': 'Who we share it with',
 'La newsletter se envía con Mailchimp (Intuit Inc.), que actúa como encargado del tratamiento. Puede implicar transferencias a Estados Unidos amparadas en el Marco de Privacidad de Datos UE-EE. UU. y en cláusulas contractuales tipo. La web se aloja en Netlify. No vendemos ni cedemos tus datos a nadie más.':
   'The newsletter is sent with Mailchimp (Intuit Inc.), which acts as data processor. This may involve transfers to the United States covered by the EU-US Data Privacy Framework and standard contractual clauses. The website is hosted on Netlify. We do not sell or pass your data on to anyone else.',
 'Tus derechos': 'Your rights',
 'Puedes acceder, rectificar, suprimir, oponerte, limitar el tratamiento y pedir la portabilidad de tus datos escribiendo a hola@factoriaestudio.com. Cada newsletter incluye un enlace para darte de baja. Si crees que no hemos atendido bien tu petición, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).':
   'You can access, rectify, erase, object to, restrict the processing of and port your data by writing to hola@factoriaestudio.com. Every newsletter includes an unsubscribe link. If you think we have not handled your request properly, you can complain to the Spanish Data Protection Agency (aepd.es).',
 # Cookies
 'Política de cookies · Factoría Estudio': 'Cookie policy · Factoría Estudio', 'Política de cookies': 'Cookie policy',
 'Qué cookies usa esta web.': 'Which cookies this website uses.',
 'Esta web no usa cookies de seguimiento': 'This website does not use tracking cookies',
 'No instalamos cookies publicitarias ni analíticas, y las tipografías se sirven desde la propia web, sin llamadas a terceros.': 'We do not set advertising or analytics cookies, and the fonts are served from this website, with no calls to third parties.',
 'Almacenamiento técnico': 'Technical storage',
 'El panel de administración, que solo usa el equipo, guarda en tu navegador el borrador de la newsletter y la sesión abierta. Es estrictamente necesario para que funcione y no se usa para seguirte.': 'The admin panel, used only by the team, stores the newsletter draft and the open session in the browser. This is strictly necessary for it to work and is not used to track you.',
 'Analíticas': 'Analytics',
 'Si medimos las visitas, usaremos una herramienta que no instala cookies (Cloudflare Web Analytics). Si algún día usamos otra que sí las use, te pediremos permiso antes.': 'If we measure visits, we will use a tool that does not set cookies (Cloudflare Web Analytics). If we ever use one that does, we will ask for your permission first.',
 # 404
 'Página no encontrada · Factoría Estudio': 'Page not found · Factoría Estudio', 'Esta página no existe.': 'This page does not exist.',
 'Error 404': 'Error 404', 'Puede que el enlace esté mal o que la página se haya movido.': 'The link may be wrong or the page may have moved.',
 'Volver al inicio': 'Back to home',
}
KEEP = {'FACTORÍA', 'ESTUDIO', 'Factoría Estudio · 2026', 'LAB', '↗', '→', '←', '©', '2026', '+', 'Factoría Estudio y Estrategia, S.L.U.',
        'hola@factoriaestudio.com', 'LinkedIn', 'Instagram', 'X', '12.2026', 'Factoría LAB', 'Contraste', 'Orbita', 'Participa', 'Sobremesa',
        'Factoría Estudio', 'ES', 'EN', '/', 'Language', 'en_GB', 'noindex, nofollow', 'website', 'Factoría Estudio', 'summary_large_image', '#0B0B0C'}

def url(p): return SITE + ('/' if p == 'index.html' else '/' + p)
def url_en(p): return SITE + ('/en/' if p == 'index.html' else '/en/' + p)

def es_extras(name, s):
    """Selector y hreflang en la página en español."""
    en = PAGES[name]
    absolute = name == '404.html'
    if 'class="lang"' not in s:
        href = ('/en/' if absolute else 'en/' + en) if en != '404.html' else '/en/'
        sw = f'<div class="lang" role="group" aria-label="Idioma"><span aria-current="true">ES</span><a href="{href}" hreflang="en" lang="en">EN</a></div>\n    '
        s = s.replace('<div class="m-actions">', sw + '<div class="m-actions">', 1)
    if 'hreflang="x-default"' not in s and name != '404.html':
        tags = (f'<link rel="alternate" hreflang="es" href="{url(name)}">\n<link rel="alternate" hreflang="en" href="{url_en(en)}">\n'
                f'<link rel="alternate" hreflang="x-default" href="{url(name)}">\n')
        s = s.replace('</head>', tags + '</head>', 1)
    return s

missing = set()
def tr(text):
    core = text.strip()
    if not core or core in KEEP: return text
    if core in T: return text.replace(core, T[core])
    if re.fullmatch(r'[\W\d_]+', core): return text
    missing.add(core); return text

def to_en(name, s):
    en = PAGES[name]
    absolute = name == '404.html'
    s = s.replace('<html lang="es">', '<html lang="en">', 1)
    s = s.replace('content="es_ES"', 'content="en_GB"')
    s = s.replace(f'<link rel="canonical" href="{SITE}/">', f'<link rel="canonical" href="{SITE}/en/">')
    s = s.replace(f'<meta property="og:url" content="{SITE}/">', f'<meta property="og:url" content="{SITE}/en/">')
    # enlaces y recursos
    def fix(m):
        attr, v = m.group(1), m.group(2)
        if v.startswith(('http', 'mailto:', '#', 'data:')) or '://' in v: return m.group(0)
        if absolute:
            if not v.startswith('/'): return m.group(0)
            path, _, frag = v[1:].partition('#')
            if path == '': nv = '/en/'
            elif path in PAGES: nv = '/en/' + ('' if PAGES[path] == 'index.html' else PAGES[path])
            else: nv = v; frag = ''
            if frag and path in PAGES: nv += '#' + frag
            return f'{attr}="{nv}"'
        path, hashmark, frag = v.partition('#')
        if path in PAGES and not path.startswith('admin'): nv = PAGES[path]
        else: nv = '../' + path
        return f'{attr}="{nv}{hashmark}{frag}"'
    head_end = s.index('</head>')
    body = s[head_end:]
    head = s[:head_end]
    head = re.sub(r'(?<!rel="alternate" hreflang="..." )\b(href|src)="([^"]+)"', lambda m: m.group(0) if 'factoriaestudio.com' in m.group(2) else fix(m), head)
    body = re.sub(r'\b(href|src)="([^"]+)"', fix, body)
    s = head + body
    # selector (después de corregir enlaces)
    es_href = '/' if absolute else '../' + name
    s = re.sub(r'<div class="lang" role="group" aria-label="Idioma">.*?</div>',
               f'<div class="lang" role="group" aria-label="Language"><a href="{es_href}" hreflang="es" lang="es">ES</a><span aria-current="true">EN</span></div>', s, flags=re.S)
    # atributos traducibles
    s = re.sub(r'\b(content|alt|aria-label|placeholder|title)="([^"]*)"', lambda m: f'{m.group(1)}="{html.escape(tr(html.unescape(m.group(2))), quote=True)}"' if m.group(1) != 'content' or not m.group(2).startswith(('http', 'width')) else m.group(0), s)
    # textos (fuera de <script> y <style>)
    parts = re.split(r'(<script.*?</script>|<style.*?</style>|<!--.*?-->)', s, flags=re.S)
    for i in range(0, len(parts), 2):
        parts[i] = re.sub(r'>([^<]+)<', lambda m: '>' + tr(m.group(1)) + '<', parts[i])
    s = ''.join(parts)
    return s

for name, en in PAGES.items():
    p = os.path.join(WEB, name)
    s = es_extras(name, open(p, encoding='utf-8').read())
    open(p, 'w', encoding='utf-8').write(s)
    os.makedirs(os.path.join(WEB, 'en'), exist_ok=True)
    open(os.path.join(WEB, 'en', en), 'w', encoding='utf-8').write(to_en(name, s))
if missing:
    print('Sin traducir:'); [print('  ', m) for m in sorted(missing)]; sys.exit(1)
print('Versión en inglés generada en web/en/')
