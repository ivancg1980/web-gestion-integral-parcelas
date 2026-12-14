"""Vista previa de la paleta arena/oliva/sandía: copia index.html con rutas ../ y la hoja paleta-arena.css.
Uso: python3 web/paleta-arena/generar.py (desde la raíz del repo)."""
import re, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
s = (raiz / 'index.html').read_text(encoding='utf-8')
s = re.sub(r'(?<=["\s,])assets/', '../assets/', s)
s = re.sub(r'href="(contacto\.vcf|trabajos\.html|privacidad\.html|aviso-legal\.html|cookies\.html)', r'href="../\1', s)
s = s.replace('data-trabajos', 'data-base="../" data-trabajos', 1)
s = s.replace('<link rel="stylesheet" href="../assets/css/vectorlab.css', '<link rel="stylesheet" href="../assets/css/vectorlab.css', 1)
s = re.sub(r'(<link rel="stylesheet" href="\.\./assets/css/vectorlab\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="../assets/css/paleta-arena.css?v=1">\n<meta name="robots" content="noindex,nofollow">', s, count=1)
(raiz / 'paleta-arena' / 'index.html').write_text(s, encoding='utf-8')
print('ok')
