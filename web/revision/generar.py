"""Versión de revisión (/revision/) con los 5 cambios de la revisión /impeccable del 15/12/2026.
Copia ../index.html y ../trabajos.html con rutas ../ y aplica los cambios. No toca la web principal.
Uso: python3 web/revision/generar.py (desde la raíz del repo)."""
import re, pathlib
aqui = pathlib.Path(__file__).resolve().parent
raiz = aqui.parent

def rutas(s):
    s = re.sub(r'(?<=["\s,(])assets/', '../assets/', s)
    s = re.sub(r'href="(contacto\.vcf|privacidad\.html|aviso-legal\.html|cookies\.html)', r'href="../\1', s)
    s = s.replace('<script src="api/?r=entrada"></script>', '<script src="../api/?r=entrada"></script>')
    s = re.sub(r'<html([^>]*)>', r'<html\1 data-api="../api/" data-intro-auto>', s, count=1)
    s = s.replace('<meta name="theme-color"', '<meta name="robots" content="noindex,nofollow">\n<meta name="theme-color"', 1)
    # 5 · logo de una tinta, del color de la estación
    s = re.sub(r'<img src="\.\./assets/img/logo-horizontal\.svg[^"]*" alt="" width="642" height="120">',
               '<span class="logo-tinta" style="--logo:url(../assets/img/logo-horizontal.svg)"></span>', s)
    s = re.sub(r'<img class="pie-logo" src="\.\./assets/img/logo-completo-blanco\.svg" alt="([^"]*)"[^>]*>',
               r'<span class="logo-tinta" role="img" aria-label="\1" style="--logo:url(../assets/img/logo-completo-blanco.svg)"></span>', s)
    return s

ICONO = '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m5 12 5 5 9-10"/></svg>'
FIARTE = [
    ('Empresa de verdad', 'Gestión Integral de Parcelas, S.L. · CIF B22556617.'),
    ('Seguro de responsabilidad civil', 'Si pasa algo durante el trabajo, está cubierto.'),
    ('Te cogemos el teléfono las 24 horas', 'También urgencias.'),
    ('10 años de oficio', 'De Albacete a Levante: Castilla-La Mancha, Murcia y Alicante.'),
]
CONFIANZA = ('<section class="sec confianza" id="confianza" aria-labelledby="confianza-t"><div class="wrap confianza-in">'
    '<div class="aparece"><h2 id="confianza-t">Por qué fiarte de nosotros</h2><ul class="fiarte">'
    + ''.join(f'<li>{ICONO}<p><b>{t}</b><span>{d}</span></p></li>' for t, d in FIARTE) +
    '</ul></div>'
    '<div class="resena aparece"><span class="estrellas" aria-hidden="true">★★★★★</span>'
    '<p class="falta">Aquí va el texto real de la reseña de Majo en Google (y las que lleguen). No me lo invento: pásamelo y lo pongo.</p>'
    '<cite>Majo · opinión en Google</cite>'
    '<a class="btn btn-lima" href="https://www.google.com/search?q=Gesti%C3%B3n+Integral+de+Parcelas+Albacete+opiniones">Ver opiniones en Google</a></div>'
    '</div></section>')

s = rutas((raiz / 'index.html').read_text(encoding='utf-8'))
s = s.replace('href="trabajos.html"', 'href="trabajos.html"')  # trabajos.html de esta carpeta
s = s.replace('data-trabajos', 'data-base="../" data-trabajos', 1)
s = re.sub(r'<script src="\.\./assets/js/estaciones\.js[^"]*" defer></script>', '<script src="estaciones.js?v=r1" defer></script>', s, count=1)
s = re.sub(r'<script src="\.\./assets/js/efectos\.js[^"]*" defer></script>', '<script src="efectos.js?v=r1" defer></script>', s, count=1)
s = re.sub(r'(<link rel="stylesheet" href="\.\./assets/css/estaciones\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="revision.css?v=r2">', s, count=1)
# 2 · bloque de confianza justo después de la portada
i = s.index('<section class="portada"'); j = s.index('</section>', i) + len('</section>')
s = s[:j] + '\n' + CONFIANZA + s[j:]
# 4 · preguntas frecuentes: sin el desplegable de fuera; las dos que quitan miedos, abiertas y primero
i = s.index('<details class="faq-d aparece">'); k = s.index('<div class="faq">', i)
fin = s.index('</div></details>', k)
dentro = s[k + len('<div class="faq">'):fin]
qs = re.findall(r'<details>.*?</details>', dentro, flags=re.S)
assert len(qs) == 7, len(qs)
hasta = next(q for q in qs if 'Hasta dónde' in q)
qs.remove(hasta); qs.insert(1, hasta)
qs = [q.replace('<details>', '<details open>', 1) if n < 2 else q for n, q in enumerate(qs)]
s = s[:i] + '<div class="faq-d faq-abierta aparece"><h2>Preguntas frecuentes</h2><div class="faq">' + ''.join(qs) + '</div></div>' + s[fin + len('</div></details>'):]
assert 'faq-abierta' in s and 'confianza' in s and 'revision.css' in s and 'logo-tinta' in s
(aqui / 'index.html').write_text(s, encoding='utf-8')

# 5 · Trabajos con los colores de la estación
t = rutas((raiz / 'trabajos.html').read_text(encoding='utf-8'))
t = t.replace(' data-intro-auto', '')
t = re.sub(r'href="index\.html', 'href="./', t)
t = t.replace('data-trabajos', 'data-base="../" data-trabajos', 1)
t = re.sub(r'(<link rel="stylesheet" href="\.\./assets/css/vectorlab\.css[^>]*>)',
           r'\1\n<link rel="stylesheet" href="../assets/css/estaciones.css?v=8">\n<link rel="stylesheet" href="revision.css?v=r2">', t, count=1)
t = re.sub(r'<script src="\.\./assets/js/efectos\.js[^"]*" defer></script>', '<script src="efectos.js?v=r1" defer></script>', t, count=1)
t = t.replace('</body>', '<script src="../assets/js/temporadas-base.js?v=2" defer></script>\n<script src="estaciones.js?v=r1" defer></script>\n</body>', 1)
assert 'estaciones.css' in t and 'estaciones.js' in t
(aqui / 'trabajos.html').write_text(t, encoding='utf-8')
print('ok')
