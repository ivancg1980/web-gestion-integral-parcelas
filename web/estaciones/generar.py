"""Vista previa de la web por estaciones (paleta + entrada animada distinta en invierno, otoño, primavera y verano).
Copia index.html con rutas ../, cambia maleza.js por estaciones.js y añade estaciones.css y el selector.
Uso: python3 web/estaciones/generar.py (desde la raíz del repo)."""
import re, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
s = (raiz / 'index.html').read_text(encoding='utf-8')
s = re.sub(r'(?<=["\s,(])assets/', '../assets/', s)
s = re.sub(r'href="(contacto\.vcf|trabajos\.html|privacidad\.html|aviso-legal\.html|cookies\.html)', r'href="../\1', s)
s = s.replace('data-trabajos', 'data-base="../" data-trabajos', 1)
s = re.sub(r'<html([^>]*)>', r'<html\1 data-previa data-api="../api/">', s, count=1)
# bloque «Prepárate para…» justo después de la portada
# (index.html ya lleva el bloque «Prepárate para…» y estaciones.css; solo se añaden si faltan)
if 'id="temporada"' not in s:
    i = s.index('<section class="portada"'); j = s.index('</section>', i) + len('</section>')
    s = s[:j] + '\n<section class="temporada" id="temporada" aria-labelledby="temporada-t" hidden></section>' + s[j:]
if 'estaciones.css' not in s:
    s = re.sub(r'(<link rel="stylesheet" href="\.\./assets/css/vectorlab\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="../assets/css/estaciones.css?v=8">', s, count=1)
s = s.replace('<meta name="theme-color"', '<meta name="robots" content="noindex,nofollow">\n<meta name="theme-color"', 1)
s = re.sub(r'<script src="\.\./assets/js/maleza\.js[^"]*" defer></script>', '<script src="../assets/js/temporadas-base.js?v=2" defer></script>\n<script src="../assets/js/animaciones-nuevas.js?v=3" defer></script>\n<script src="../assets/js/estaciones.js?v=9" defer></script>', s, count=1)
s = s.replace('<script src="api/?r=entrada"></script>', '<script src="../api/?r=entrada"></script>')
assert '../api/?r=entrada' in s and 'estaciones.js' in s and 'estaciones.css' in s
(raiz / 'estaciones' / 'index.html').write_text(s, encoding='utf-8')
print('ok')
