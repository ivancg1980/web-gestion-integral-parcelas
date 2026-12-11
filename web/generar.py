"""Genera la web completa (estilo «Verde vivo»): index, trabajos y páginas legales. Uso: python3 generar.py (desde esta carpeta)."""
import pathlib
AQUI = pathlib.Path(__file__).parent

TEL, TEL_HREF = "695 191 696", "tel:+34695191696"
WA = "https://wa.me/34695191696?text=Hola%2C%20quer%C3%ADa%20pedir%20una%20visita%20para%20mi%20parcela."
MAIL = "gestionintegraldeparcelas@gmail.com"
IG = "https://www.instagram.com/gestionintegraldeparcelas_ms/"
FB = "https://www.facebook.com/share/1F9PcRMspE/"

WA_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="{s}" height="{s}"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'
TEL_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>'
FLECHA = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>'
MAIL_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 6h18v12H3zM3 7l9 6 9-6"/></svg>'

MAILTO = f"mailto:{MAIL}?subject=Presupuesto&body=Hola%20Mario%2C%20quer%C3%ADa%20pedir%20presupuesto%20para%20"
CONTACTO_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 8v6M16 11h6"/></svg>'

from urllib.parse import quote
def botones_tema(titulo):
    tema = titulo[0].lower() + titulo[1:] if not titulo.isupper() else titulo
    txt = f"Hola, Mario. Quiero pedir presupuesto sobre {tema} para que me aconsejes. Muchas gracias."
    w = "https://wa.me/34695191696?text=" + quote(txt)
    m = f"mailto:{MAIL}?subject=" + quote(f"Presupuesto sobre {tema}") + "&body=" + quote(txt)
    return (f'<div class="tema-btns"><a class="mini mini-wa" href="{w}" aria-label="Pedir presupuesto de {tema} por WhatsApp" title="WhatsApp">{wa(20)}</a>'
            f'<a class="mini" href="{m}" aria-label="Pedir presupuesto de {tema} por correo" title="Correo">{MAIL_SVG}</a>'
            f'<a class="mini" href="{TEL_HREF}" aria-label="Llamar para hablar de {tema}" title="Llamar">{TEL_SVG}</a></div>')

def wa(s=20): return WA_SVG.format(s=s)

# Fotos de archivo (Unsplash, uso libre), guardadas en la propia web. Se cambian por las de Mario al final.
FOTO = {  # real/ = fotos y fotogramas de vídeo de la empresa; el resto, de archivo (Unsplash)
    "portada":     ("real/foto-17", "Perfilando un seto de ciprés con cortasetos junto a un camino"),
    "adecuacion":  ("real/desbroce-valla", "Desbrozando una parcela con hierba alta junto a una valla"),
    "mantenimiento": ("real/foto-12", "Jardín con césped y piscina cuidados"),
    "antes":       ("real/antes-callejon", "Callejón con la hierba alta antes de desbrozar"),
    "despues":     ("real/despues-callejon", "El mismo callejón desbrozado"),
    "limpieza":    ("real/foto-15", "Seto recortado junto a una pista de tenis"),
    "riego":       ("aspersor-arbol", "Aspersor regando el césped junto a un árbol"),
    "poda":        ("real/foto-16", "Podador subido a un árbol seco con escalera y cuerdas"),
    "hojas":       ("sopladora-hojas", "Jardinero recogiendo hojas con una sopladora"),
    "desbroces":   ("real/desbroce-hierba", "Desbrozando hierba alta entre casas"),
    "fincas":      ("finca-arboles", "Finca con olivos y la sierra al fondo"),
    "comunidades": ("real/foto-18", "Setos de ciprés recortados en una urbanización"),
    "piscinas":    ("real/foto-09", "Piscina vacía preparada para limpiarla y pintarla"),
    "mosquitos":   ("real/tratamiento-seto", "Aplicando el tratamiento antimosquitos en un seto"),
    "venta":       ("terreno-tierra-arbustos", "Terreno de tierra con arbustos listo para vender"),
    "banda":       ("real/foto-03", "Seto alto recortado junto a un bloque de pisos"),
}

def img(clave, w=1200, cls="", lazy=True, extra=""):
    n, alt = FOTO[clave]
    c = f' class="{cls}"' if cls else ""
    l = ' loading="lazy"' if lazy else ' fetchpriority="high"'
    return (f'<img{c} src="assets/img/{n}.jpg" srcset="assets/img/{n}-800.jpg 800w, assets/img/{n}.jpg 1600w" '
            f'sizes="(max-width:900px) 100vw, {min(w,1200)}px" alt="{alt}" width="1600" height="1067" decoding="async"{l}{extra}>')

HEAD = """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="Desbroces, jardinería, podas en altura, riego y venta de terrenos en Albacete, Castilla-La Mancha, Murcia y Alicante. Visita y presupuesto sin coste. Llama o escribe al 695 191 696.">
<meta name="theme-color" content="#0E3B1F">
<meta property="og:title" content="Gestión Integral de Parcelas · Jardinería y terrenos en Albacete">
<meta property="og:description" content="Limpiamos, cuidamos y vendemos parcelas, fincas y jardines. Visita y presupuesto sin coste.">
<meta property="og:image" content="https://ivancg1980.github.io/web-gestion-integral-parcelas/web/assets/img/og-ms.jpg">
<meta property="og:type" content="website">
<link rel="icon" href="assets/img/simbolo-ms.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/icono-180.png?v=3">
<link rel="preload" href="assets/fonts/bricolage-grotesque-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/estilo.css?v=20261211v">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"LocalBusiness","name":"Gestión Integral de Parcelas","founder":"Mario Sotos","telephone":"+34695191696","email":"{mail}","areaServed":["Albacete","Castilla-La Mancha","Región de Murcia","Provincia de Alicante"],"address":{{"@type":"PostalAddress","addressRegion":"Albacete","addressCountry":"ES"}},"sameAs":["{ig}","{fb}"]}}</script>
</head>
<body>
<a class="salto" href="#contenido">Saltar al contenido</a>
"""

INTRO_T = """<section class="intro" aria-label="Gestión Integral de Parcelas, Mario Sotos">
  <div class="intro-fijo">
    {fondo}<img class="intro-logo" src="assets/img/logo-completo.svg" alt="Gestión Integral de Parcelas. Mario Sotos. Jardinería, albañilería y pintura" width="654" height="390">
    <canvas aria-hidden="true"></canvas>
    <p class="intro-pista" aria-hidden="true">Baja y lo dejamos limpio<svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/></svg></p>
  </div>
</section>
"""

INTRO = INTRO_T.replace("{fondo}", "")
INTRO_FONDO = INTRO_T.replace("{fondo}", '<picture><source media="(max-width: 899px)" srcset="assets/img/real/atardecer-movil-720.jpg?v=4 720w, assets/img/real/atardecer-movil-1080.jpg?v=4 1080w" sizes="100vw"><img class="intro-fondo" src="assets/img/real/atardecer-pc-2000.jpg?v=4" srcset="assets/img/real/atardecer-pc-1280.jpg?v=4 1280w, assets/img/real/atardecer-pc-2000.jpg?v=4 2000w" sizes="100vw" alt="" width="2000" height="1250"></picture><div class="intro-velo"></div>').replace('class="intro"', 'class="intro con-fondo"', 1)

FASES = [
    ("real/foto-06", "1 · Visita", "Te visitamos gratis", "Vemos la parcela contigo, te aconsejamos lo que de verdad necesita y te damos precio sin compromiso."),
    ("real/desbroce-valla", "2 · Adecuación", "De solar abandonado a parcela lista", "Desbrozamos, limpiamos, vallamos y dejamos el riego y el césped funcionando."),
    ("real/foto-19", "3 · Mantenimiento", "Nosotros nos encargamos", "Vamos cuando hace falta y hacemos solo lo que necesitas. Antes de cada visita te avisamos y tú decides."),
    ("real/foto-12", "4 · A disfrutar", "Tu parcela, siempre a punto", "Sin acordarte de nada y sin sorpresas en el precio. Solo te queda disfrutarla."),
]
FRENTES = [
    ("adecuacion", "real/desbroce-valla", "Adecuación", "Dejamos lista la parcela, aunque lleve años abandonada.",
     ["Desbroces", "Limpieza de parcelas", "Poda y tala en altura", "Vallados nuevos y arreglos", "Riego automático", "Césped y plantaciones", "Desbroces para prevenir incendios"]),
    ("mantenimiento", "real/foto-19", "Mantenimiento", "Vamos cuando hace falta. Antes te avisamos y tú decides.",
     ["Jardines siempre a punto", "Setos perfilados", "Recogida de hojas", "Tratamiento antimosquitos", "Comunidades de vecinos", "Fincas todo el año", "Hierba entre adoquines y limpieza de suelos", "Leña de olivo, almendro y carrasca a domicilio"]),
    ("obras", "real/foto-09", "Obras y reparaciones", "Si hay que adecuar algo, lo hacemos nosotros.",
     ["Piscinas a punto para el verano", "Albañilería", "Zanjas y encofrados", "Tejados", "Fontanería y electricidad", "Jardines de ayuntamientos"]),
]
CHECK = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
CAB_CICLO = """<div class="cab-sec aparece"><h2>Del primer desbroce a un jardín que da gusto ver</h2><p class="lead">Nada de buscar a uno para desbrozar y a otro para el jardín. Lo hacemos todo nosotros.</p></div>"""
def lista_serv(xs): return "".join(f"<li>{CHECK}{x}</li>" for x in xs)
def ciclo_variante(v):
    if v == "a":   # bandas alternas
        cuerpo = "".join(f"""<article class="banda-f aparece"><img src="assets/img/{f}-800.jpg" alt="" width="800" height="600" loading="lazy"><div><h3>{t}</h3><p>{d}</p><ul class="pastillas">{"".join(f"<li>{x}</li>" for x in xs)}</ul></div></article>""" for _, f, t, d, xs in FRENTES)
        return f'<section class="sec oscuro redondo ciclo var-a" id="como-trabajamos"><div class="wrap">{CAB_CICLO}<div class="bandas-f">{cuerpo}</div></div></section>\n'
    if v == "b":   # pestañas
        tabs = "".join(f'<button type="button" role="tab" id="tab-{k}" aria-controls="pan-{k}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{t}</button>' for i, (k, _, t, _, _) in enumerate(FRENTES))
        pans = "".join(f"""<div class="panel-f" role="tabpanel" id="pan-{k}" aria-labelledby="tab-{k}"><img src="assets/img/{f}.jpg" alt="" width="1600" height="1200" loading="lazy"><div><h3>{t}</h3><p>{d}</p><ul class="checks">{lista_serv(xs)}</ul><a class="btn btn-lima" href="{WA}">{wa()}Pide presupuesto</a></div></div>""" for i, (k, f, t, d, xs) in enumerate(FRENTES))
        return f'<section class="sec oscuro redondo ciclo var-b" id="como-trabajamos"><div class="wrap">{CAB_CICLO}<div class="pestanas"><div class="tabs" role="tablist" aria-label="Tipos de trabajo">{tabs}</div>{pans}</div></div></section>\n'
    # c: tres columnas
    cols = "".join(f"""<article class="col-f aparece" style="--d:{i*.08:.2f}s"><div class="col-foto"><img src="assets/img/{f}-800.jpg" alt="" width="800" height="600" loading="lazy"><h3>{t}</h3></div><p>{d}</p><ul class="checks">{lista_serv(xs)}</ul></article>""" for i, (_, f, t, d, xs) in enumerate(FRENTES))
    return f'<section class="sec oscuro redondo ciclo var-c" id="como-trabajamos"><div class="wrap">{CAB_CICLO}<div class="cols-f">{cols}</div></div></section>\n'

def ciclo_nuevo():
    fases = "".join(f'<li class="fase aparece" style="--d:{i*.08:.2f}s"><img src="assets/img/{k}-800.jpg" alt="" width="800" height="600" loading="lazy"><span class="num">{n}</span><h3>{t}</h3><p>{d}</p></li>' for i, (k, n, t, d) in enumerate(FASES))
    return f"""<section class="sec oscuro redondo ciclo ciclo-4" id="como-trabajamos"><div class="wrap">
  <div class="cab-sec aparece"><h2>Del primer desbroce a un jardín que da gusto ver</h2><p class="lead">Nada de buscar a uno para desbrozar y a otro para el jardín. Lo hacemos todo nosotros.</p></div>
  <ol class="fases">{fases}</ol>
</div></section>
"""

def cabecera(fija=False, inicio=""):
    return f"""<header class="cab{' compacta' if fija else ''}"{' data-fija="si"' if fija else ''}><div class="wrap">
  <a class="logo" href="{inicio or '#inicio'}" aria-label="Gestión Integral de Parcelas, inicio"><img src="assets/img/logo-horizontal.svg?v=2" alt="" width="642" height="120"></a>
  <nav id="menu" aria-label="Principal"><ul>
    <li><a href="{inicio}#servicios">Servicios</a></li><li><a href="{inicio}#trabajos">Trabajos</a></li><li><a href="{inicio}#vender">Vender tu terreno</a></li><li><a href="{inicio}#preguntas">Preguntas</a></li><li><a href="{inicio}#contacto">Presupuesto gratis</a></li>
  </ul></nav>
  <a class="cab-tel" href="{TEL_HREF}">{TEL_SVG}{TEL}</a>
  <a class="btn btn-prim btn-cab" href="{WA}">{wa()}WhatsApp</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
</div></header>
"""

def pie_y_fijos():
    return f"""<footer class="pie"><div class="wrap">
  <div><img class="pie-logo" src="assets/img/logo-completo-blanco.svg" alt="Gestión Integral de Parcelas, Mario Sotos. Jardinería, albañilería y pintura" width="654" height="390" loading="lazy"><p>Mario Sotos. Albacete, Castilla-La Mancha, Murcia y Alicante.</p><p class="pie-nota">Fotos de nuestros trabajos y algunas de archivo (<a href="https://unsplash.com">Unsplash</a>).</p></div>
  <ul><li><a href="{TEL_HREF}">{TEL}</a></li><li><a href="{MAILTO}" data-correo>{MAIL}</a></li><li><a href="contacto.vcf" download="Mario Sotos - Gestion Integral de Parcelas.vcf">Guardar contacto</a></li><li><a href="{IG}">Instagram</a></li><li><a href="{FB}">Facebook</a></li></ul>
  <ul><li><a href="aviso-legal.html">Aviso legal</a></li><li><a href="privacidad.html">Privacidad</a></li><li><a href="cookies.html">Cookies</a></li></ul>
</div></footer>
<a class="wa-flota" href="{WA}" aria-label="Escríbenos por WhatsApp">{wa(30)}</a>
<div class="barra-movil"><a class="btn btn-sec" href="{TEL_HREF}">{TEL_SVG}Llamar</a><a class="btn btn-prim" href="{WA}">{wa()}WhatsApp</a></div>
"""

def h1_palabras(t):
    return " ".join(f'<span class="palabra" style="--i:{i}">{p}</span>' for i, p in enumerate(t.split()))

CAPS = [
    ("adecuacion", "De solar abandonado a parcela lista", "Desbrozamos, limpiamos, vallamos y dejamos el riego y el césped funcionando."),
    ("mantenimiento", "Tú disfrutas, nosotros nos encargamos", "Vamos cuando hace falta y el jardín está siempre a punto, sin que tengas que acordarte."),
]
SERV = [  # (foto, título, texto, clase) · elegidos por Ivan, bloque 4
    ("limpieza", "Limpieza de parcelas", "Parcela limpia y lista para usar. Quitamos lo que sobra y la dejamos como el primer día.", "c-grande"),
    ("riego", "Riego automático", "Riego que funciona solo. Lo instalamos o lo arreglamos y tu jardín se mantiene verde gastando menos agua.", ""),
    ("poda", "Poda y tala en altura", "¿Ese árbol te da miedo? Subimos nosotros, lo podamos o lo talamos con seguridad y nos llevamos todo.", ""),
    ("hojas", "Recogida de hojas", "¿El jardín lleno de hojas? Pasamos cuando haga falta, lo recogemos todo y no te dejamos ni un saco.", ""),
    ("desbroces", "Desbroces", "¿La hierba te llega por la cintura? La cortamos, la retiramos y tu parcela queda limpia y sin riesgo de incendio.", ""),
    ("fincas", "Fincas", "Fincas cuidadas todo el año: talas controladas, limpieza del monte y prevención de incendios.", ""),
    ("comunidades", "Comunidades de vecinos", "Vecinos contentos y administrador tranquilo: cuidamos jardines y zonas comunes con visitas fijas y una sola persona de contacto.", ""),
    ("piscinas", "Piscinas y reparaciones", "Piscina lista para el verano: la limpiamos, la pintamos y la ponemos a punto. Y arreglamos lo que haga falta en la casa y el jardín.", ""),
    ("mosquitos", "Tratamiento antimosquitos", "¿Mosquitos en la parcela? Tratamos los setos con un producto que los aleja durante un mes, más o menos.", ""),
]
ADEMAS = ["Césped natural, artificial y siembra", "Setos perfilados y recortados", "Plantaciones y paisajismo",           "Tratamientos contra plagas y malas hierbas", "Desbroces para prevenir incendios", "Hierba entre adoquines y limpieza de suelos", "Vallados y tejados: los ponemos y los arreglamos",
          "Albañilería, zanjas y encofrados", "Fontanería y electricidad", "Jardines y zonas verdes de ayuntamientos", "Leña de olivo, almendro y carrasca a domicilio"]
FAQ = [  # bloque 7, ideas de Ivan
    ("¿Cuánto cuesta venir a ver mi parcela?", "Nada. Vamos, te aconsejamos lo que de verdad necesita y te damos precio sin compromiso."),
    ("¿Qué incluye el mantenimiento?", "Solo lo que tu parcela necesita y tú quieres, nada más. Te decimos qué haríamos, tú eliges y no pagas por trabajos que no hacen falta."),
    ("¿Cada cuánto venís?", "Cuando hace falta. Cada parcela pide unos cuidados distintos según el jardín y la época del año. Antes de empezar te decimos cada cuánto conviene ir y cuánto cuesta, y tú decides."),
    ("¿Trabajáis con comunidades de vecinos?", "Sí. Hacemos un plan para cada comunidad, con visitas fijas y una sola persona de contacto."),
    ("¿Me ayudáis a vender mi terreno?", "Sí. Lo dejamos limpio para que luzca, le buscamos comprador y te acompañamos hasta cerrar."),
    ("¿Tenéis seguro?", "Sí, de responsabilidad civil para todos los trabajos. Tú tranquilo."),
    ("¿Cuánto dura el tratamiento antimosquitos?", "Más o menos un mes. Es un servicio aparte: lo pides cuando lo necesites, sin contratar nada más."),
    ("¿Hacéis también obras?", "Sí, cualquier trabajo de adecuación: albañilería, zanjas, encofrados, vallados y tejados, nuevos o para arreglar. También adecuamos jardines y zonas verdes de ayuntamientos."),
    ("¿Usáis productos ecológicos?", "Sí, les damos preferencia siempre que es posible."),
    ("¿Cuándo conviene desbrozar?", "Cuanto antes. Una parcela limpia evita el riesgo de incendio, las plagas y los problemas con los vecinos."),
    ("¿Hasta dónde vais?", "De Albacete a Levante: toda Castilla-La Mancha, Murcia y Alicante. Si estás en otra zona, llámanos y lo hablamos."),
]

def xy(lon, lat): return round((lon + 5.5) * 110), round((41.4 - lat) * 110)
CLM = [(-5.40,39.90),(-4.95,40.12),(-4.55,40.25),(-4.25,40.55),(-3.90,40.62),(-3.55,40.95),(-3.20,41.25),(-2.70,41.32),(-2.10,41.18),(-1.80,40.90),(-1.55,40.45),(-1.15,40.05),(-1.30,39.65),(-0.95,39.35),(-0.95,38.95),(-1.05,38.62),(-1.45,38.42),(-2.05,38.30),(-2.55,38.05),(-3.10,38.30),(-3.65,38.38),(-4.30,38.40),(-5.05,38.72),(-4.95,39.20),(-5.35,39.45)]
MUR = [(-1.05,38.62),(-0.95,38.45),(-0.75,38.20),(-0.65,37.85),(-0.75,37.62),(-1.30,37.55),(-1.65,37.38),(-1.85,37.45),(-2.05,37.75),(-2.35,38.00),(-2.05,38.30),(-1.45,38.42)]
ALI = [(-0.95,38.95),(-0.55,38.88),(-0.20,38.88),(0.20,38.75),(-0.05,38.55),(-0.40,38.35),(-0.55,38.15),(-0.65,37.85),(-0.75,38.20),(-0.95,38.45),(-1.05,38.62)]
CIUDADES = []
IZQ = {"Elche", "Cieza", "Yecla"}
def mapa():
    poly = lambda pts: " ".join(f"{x},{y}" for x, y in (xy(*p) for p in pts))
    ax, ay = xy(-1.86, 38.99)
    c = ""
    for n, lo, la in CIUDADES:
        x, y = xy(lo, la)
        tx = f'x="{x-10}" text-anchor="end"' if n in IZQ else f'x="{x+10}"'
        c += f'<circle class="punto" cx="{x}" cy="{y}" r="5"/><text {tx} y="{y+5}">{n}</text>'
    return f"""<svg class="mapa" viewBox="0 0 650 460" role="img" aria-labelledby="mapa-t"><title id="mapa-t">Mapa de Castilla-La Mancha, Murcia y Alicante con Albacete en el centro de la zona de trabajo</title>
<polygon class="region" points="{poly(CLM)}"/><polygon class="region" points="{poly(MUR)}"/><polygon class="region" points="{poly(ALI)}"/>
<circle class="onda" cx="{ax}" cy="{ay}" r="150"/><circle class="onda" cx="{ax}" cy="{ay}" r="90"/>
<circle class="casa" cx="{ax}" cy="{ay}" r="11"/><text class="t-casa" x="{ax-14}" y="{ay-18}" text-anchor="end">Albacete</text>{c}
<text class="t-region" x="{xy(-4.3,39.7)[0]}" y="{xy(-4.3,39.7)[1]}">Castilla-La Mancha</text><text class="t-region" x="{xy(-1.35,37.95)[0]}" y="{xy(-1.35,37.95)[1]}" text-anchor="middle">Murcia</text><text class="t-region" x="{xy(-0.35,38.62)[0]}" y="{xy(-0.35,38.62)[1]}" text-anchor="middle">Alicante</text></svg>"""

def index(intro=False, nuevo=False, variante=None):
    caps_fotos = "".join(img(k, 1200, lazy=(i > 0)) for i, (k, _, _) in enumerate(CAPS))
    caps = "".join(f'<li class="capitulo">{img(k, 900)}<span class="num">{("1 · Adecuación","2 · Mantenimiento")[i]}</span><h3>{t}</h3><p>{d}</p></li>' for i, (k, t, d) in enumerate(CAPS))
    serv = "".join(f'<article class="caja {c}">{img(k, 1200 if c else 700)}<div><h3>{t}</h3><p>{d}</p>{botones_tema(t)}</div></article>' for k, t, d, c in SERV)
    ademas = "".join(f"<li>{a}</li>" for a in ADEMAS)
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)
    CICLO = ciclo_variante(variante) if variante else ciclo_nuevo() if nuevo else f"""<section class="sec oscuro redondo ciclo" id="como-trabajamos"><div class="wrap">
  <div class="cab-sec aparece"><h2>Del primer desbroce a un jardín que da gusto ver</h2><p class="lead">Nada de buscar a uno para desbrozar y a otro para el jardín. Lo hacemos todo nosotros.</p></div>
  <div class="ciclo-cuerpo">
    <div class="ciclo-fotos" aria-hidden="true"><div class="progreso"><span></span></div>{caps_fotos}</div>
    <ol class="capitulos">{caps}</ol>
  </div>
</div></section>
"""
    return HEAD.format(titulo="Gestión Integral de Parcelas · Jardinería y terrenos en Albacete", mail=MAIL, ig=IG, fb=FB) + cabecera() + ((INTRO_FONDO if nuevo else INTRO) if intro else "") + f"""<main id="contenido">

<section class="portada" id="inicio"><div class="wrap portada-in">
  <div class="portada-txt">
    <h1>{h1_palabras("Tu parcela limpia, cuidada y sin preocupaciones")}</h1>
    <p class="frase entra">Un solo teléfono para limpiar, cuidar o vender tu parcela. 10 años trabajando de Albacete a Levante.</p>
    <div class="acciones entra" style="--d:.75s"><a class="btn btn-prim" href="{WA}">{wa()}Pide presupuesto por WhatsApp</a><a class="btn btn-sec" href="{TEL_HREF}">{TEL_SVG}Llamar al {TEL}</a></div>
    <a class="enlace-contacto entra" style="--d:.9s" href="contacto.vcf" download="Mario Sotos - Gestion Integral de Parcelas.vcf">{CONTACTO_SVG}Añádeme a tus contactos y me tendrás siempre a una llamada</a>
  </div>
  <div class="portada-foto entra" style="--d:.2s"><div class="marco">{img("portada", 1000, lazy=False)}</div><span class="pegatina">Visita y presupuesto gratis</span></div>
</div></section>

{CICLO}
<section class="sec" id="antes-despues"><div class="wrap ad">
  <div class="aparece"><h2>Mira la diferencia</h2><p class="lead">Desliza y verás cómo queda una parcela cuando pasamos por ella.</p><p class="nota">Un callejón que desbrozamos, antes y después.</p></div>
  <div class="comparador aparece">
    {img("antes", 1400)}{img("despues", 1400, cls="despues")}
    <span class="rotulo a">Antes</span><span class="rotulo d">Después</span><span class="linea"></span>
    <input type="range" min="0" max="100" value="50" aria-label="Deslizar para comparar antes y después">
    <span class="tirador" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span>
  </div>
</div></section>

<section class="sec oscuro redondo" id="servicios"><div class="wrap">
  <div class="aparece"><h2 class="t-lima">Lo que podemos hacer por tu parcela</h2></div>
  <div class="bento escalon">{serv}</div>
  <div class="ademas aparece"><div><h3>Y además</h3><p>Si hay que adecuar algo, lo hacemos. También trabajamos para ayuntamientos.</p></div><ul>{ademas}</ul></div>
</div></section>

<section class="sec venta-sec" id="vender"><div class="wrap">
  <div class="venta aparece">
    <div class="venta-txt"><h2>¿Quieres vender tu terreno?</h2><p class="lead">Una parcela limpia y cuidada se vende antes y mejor. La preparamos, le buscamos comprador y te acompañamos hasta cerrar.</p>
    <a class="btn btn-prim" href="https://wa.me/34695191696?text=Hola%2C%20quiero%20vender%20mi%20terreno.">Quiero vender mi terreno {FLECHA}</a></div>
    <div class="venta-foto">{img("venta", 900)}</div>
  </div>
</div></section>

<section class="banda-sec" aria-label="Tu parcela, en buenas manos"><div class="wrap"><div class="banda">{img("banda", 1600)}<p>Tu parcela, en buenas manos</p></div></div></section>

<section class="sec" id="mario"><div class="wrap mario">
  <div class="mario-foto aparece"><img src="assets/img/mario.jpg" alt="Mario Sotos cortando el césped de un jardín" width="998" height="1468" loading="lazy"></div>
  <div class="aparece"><h2>Mario Sotos</h2>
    <blockquote>Soy Mario y aquí no hay centralitas: me llamas, hablas conmigo y voy yo a ver tu parcela. Llevo 10 años en esto, de Albacete a Levante, así que te aconsejo lo que de verdad necesita, sin venderte de más, y te doy precio sin compromiso.</blockquote>
    <ul class="datos"><li>Unos 10 años de oficio</li><li>Seguro de responsabilidad civil</li><li>Podas en altura con técnicas de escalada</li></ul>
  </div>
</div></section>

<section class="sec blanco redondo" id="trabajos"><div class="wrap">
  <div class="trab-cab aparece"><div><h2>Trabajos de verdad, no fotos de catálogo</h2><p class="lead">Lo último que hemos hecho, con fotos y contado por nosotros.</p></div><a class="btn btn-linea" href="trabajos.html">Ver todos los trabajos {FLECHA}</a></div>
  <div class="trab-grid" data-trabajos data-max="3"></div>
</div></section>

<section class="sec oscuro redondo" id="zona"><div class="wrap zona">
  <div class="aparece"><h2 class="t-lima">De Albacete a Levante</h2><p class="lead">Trabajamos en Albacete y su provincia, en toda Castilla-La Mancha y en Levante: Región de Murcia y provincia de Alicante. ¿Tu parcela está en otra zona? Llámanos y lo hablamos.</p></div>
  {mapa()}
</div></section>

<section class="sec" id="preguntas"><div class="wrap pf">
  <div class="aparece"><h2>Preguntas frecuentes</h2></div>
  <div class="faq aparece">{faq}</div>
</div></section>

<section class="sec contacto-sec" id="contacto"><div class="wrap"><div class="cita">
  <div class="aparece"><h2>Pide tu presupuesto gratis</h2><p class="lead">Déjanos tus datos, vamos a ver tu parcela y te decimos qué haríamos y cuánto cuesta. Tú decides.</p></div>
  <form class="form aparece" id="form-cita" novalidate>
    <label>Nombre<input name="nombre" autocomplete="name" required aria-describedby="e-nombre"><span class="error" id="e-nombre" aria-live="polite"></span></label>
    <label>Teléfono<input name="telefono" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="e-telefono" placeholder="600 000 000"><span class="error" id="e-telefono" aria-live="polite"></span></label>
    <label>¿Qué necesitas?<select name="servicio"><option>Limpieza de parcela</option><option>Desbroce</option><option>Poda o tala</option><option>Riego</option><option>Recogida de hojas</option><option>Mantenimiento del jardín</option><option>Comunidad de vecinos</option><option>Piscina o reparaciones</option><option>Obra: albañilería, vallado o tejado</option><option>Tratamiento antimosquitos</option><option>Vender mi terreno</option><option>Otra cosa</option></select></label>
    <label>Pueblo<input name="pueblo" autocomplete="address-level2" required aria-describedby="e-pueblo"><span class="error" id="e-pueblo" aria-live="polite"></span></label>
    <label class="ancho">Mensaje (opcional)<textarea name="mensaje"></textarea></label>
    <label class="ancho casilla"><input type="checkbox" name="acepto" aria-describedby="e-acepto"> <span>He leído la <a href="privacidad.html">política de privacidad</a> y acepto que usemos mis datos solo para contestarme.</span><span class="error" id="e-acepto" aria-live="polite"></span></label>
    <div class="ancho"><button class="btn btn-lima" type="submit">Quiero mi presupuesto {FLECHA}</button></div>
    <p class="gracias" role="status" hidden></p>
  </form>
</div></div></section>

<section class="sec cierre"><div class="wrap aparece">
  <h2>Una llamada y solo tendrás que disfrutar tu parcela</h2>
  <a class="tel-grande" href="{TEL_HREF}">{TEL}</a>
  <div class="acciones"><a class="btn btn-prim" href="{WA}">{wa()}WhatsApp</a><a class="btn btn-sec" href="{TEL_HREF}">{TEL_SVG}Llamar</a><a class="btn btn-sec" href="{MAILTO}" data-correo>{MAIL_SVG}Enviar un correo</a></div>
  <div class="guardar"><p>Guarda nuestro teléfono, WhatsApp y correo en tu móvil con un toque. Cuando la parcela lo pida, nos tienes a mano sin buscar.</p><a class="btn btn-lima" href="contacto.vcf" download="Mario Sotos - Gestion Integral de Parcelas.vcf">{CONTACTO_SVG}Añádeme a tus contactos para que siempre me tengas a una llamada</a></div>
</div></section>
</main>
""" + pie_y_fijos() + """<script src="assets/js/efectos.js?v=20261211d" defer></script>
<script src="assets/js/config.js?v=2"></script>
<script src="assets/js/trabajos.js?v=3" defer></script>
</body>
</html>
"""

def trabajos():
    return HEAD.format(titulo="Trabajos realizados · Gestión Integral de Parcelas", mail=MAIL, ig=IG, fb=FB) + cabecera(fija=True, inicio="index.html") + f"""<main id="contenido">
<section class="wrap pag-cab"><h1>Trabajos realizados</h1><p class="lead">Lo que hemos hecho en parcelas, fincas y jardines, contado por nosotros. Pulsa en cada trabajo para ver todas sus fotos y vídeos.</p></section>
<section class="wrap pag-cuerpo"><div class="trab-grid" data-trabajos></div></section>
</main>
""" + pie_y_fijos() + """<script src="assets/js/efectos.js?v=20261211d" defer></script>
<script src="assets/js/config.js?v=2"></script>
<script src="assets/js/trabajos.js?v=3" defer></script>
</body>
</html>
"""

_previa = lambda html: html.replace('<script src="assets/js/efectos.js', '<script src="assets/js/maleza.js?v=7" defer></script>\n<script src="assets/js/efectos.js', 1)
(AQUI / "index.html").write_text(_previa(index(intro=True, nuevo=True, variante="a").replace('<section class="intro con-fondo"', '<section class="intro con-fondo" data-variante="hiedra"', 1)), encoding="utf-8")
for _v in "abc":
    (AQUI / f"propuesta-bloque-{_v}.html").write_text(_previa(index(intro=True, nuevo=True, variante=_v).replace('<section class="intro con-fondo"', '<section class="intro con-fondo" data-variante="hiedra"', 1)), encoding="utf-8")
(AQUI / "previa-portada.html").write_text(_previa(index(intro=True, nuevo=True).replace('<section class="intro con-fondo"', '<section class="intro con-fondo" data-variante="hiedra"', 1)), encoding="utf-8")
(AQUI / "previa-maleza-hiedra.html").write_text(_previa(index(intro=True).replace('<section class="intro"', '<section class="intro" data-variante="hiedra"', 1)), encoding="utf-8")
(AQUI / "previa-maleza.html").write_text(index(intro=True).replace('<script src="assets/js/efectos.js', '<script src="assets/js/maleza.js?v=7" defer></script>\n<script src="assets/js/efectos.js', 1), encoding="utf-8")
(AQUI / "trabajos.html").write_text(trabajos(), encoding="utf-8")

R = "[%s]"
TITULAR = "Gestión Integral de Parcelas, S.L."
NIF = "B22556617"
DIR = "Calle Clara Campoamor, 9, 5.º 6, 02006 Albacete"
REG = "Inscrita en el Registro Mercantil de Albacete [tomo, folio y hoja: pendiente de confirmar]"

def pagina_legal(archivo, titulo, cuerpo):
    html = HEAD.format(titulo=f"{titulo} · Gestión Integral de Parcelas", mail=MAIL, ig=IG, fb=FB) + cabecera(fija=True, inicio="index.html") + f"""<main id="contenido">
<section class="wrap pag-cab"><h1>{titulo}</h1><p class="lead">Última actualización: diciembre de 2026.</p></section>
<article class="wrap legal-txt">{cuerpo}</article>
</main>
""" + pie_y_fijos() + """<script src="assets/js/efectos.js?v=20261211d" defer></script>
</body>
</html>
"""
    (AQUI / archivo).write_text(html, encoding="utf-8")

AVISO = f"""
<h2>Datos del titular</h2>
<p>En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), te informamos de que esta web es de:</p>
<ul><li>Titular: {TITULAR}</li><li>Nombre comercial: Gestión Integral de Parcelas</li><li>NIF: {NIF}</li><li>Domicilio: {DIR}</li><li>Teléfono: {TEL}</li><li>Correo: <a href="mailto:{MAIL}">{MAIL}</a></li><li>{REG}</li></ul>
<h2>Uso de la web</h2>
<p>Al navegar por esta web aceptas usarla de forma lícita y sin dañar sus contenidos ni a terceros. Los textos, el logotipo y el diseño son de Gestión Integral de Parcelas o tiene permiso para usarlos. No se pueden copiar ni reutilizar sin autorización. Algunas fotos son de archivo, de Unsplash, y se usan bajo su licencia.</p>
<h2>Responsabilidad</h2>
<p>Intentamos que la información de la web sea correcta y esté al día, pero no garantizamos que no haya errores. Los precios y plazos se confirman siempre en el presupuesto. No respondemos del contenido de webs de terceros a las que enlazamos, como WhatsApp, Instagram o Facebook.</p>
<h2>Ley aplicable</h2>
<p>Esta web se rige por la ley española. Para cualquier conflicto, las partes se someten a los juzgados y tribunales que correspondan según la ley.</p>
"""

PRIV = f"""
<h2>Quién trata tus datos</h2>
<p>{TITULAR}, con NIF {NIF} y domicilio en {DIR}. Teléfono {TEL}, correo <a href="mailto:{MAIL}">{MAIL}</a>.</p>
<h2>Qué datos tratamos y para qué</h2>
<p>Solo los que nos das tú cuando nos escribes por el formulario, por WhatsApp, por teléfono o por correo: nombre, teléfono, pueblo, el servicio que te interesa y lo que nos cuentes en el mensaje. Los usamos para contestarte, ir a ver tu parcela, darte presupuesto y, si nos contratas, hacer el trabajo y facturarlo.</p>
<h2>Base legal</h2>
<p>Tu consentimiento al escribirnos y la aplicación de medidas precontractuales a petición tuya (el presupuesto). Si nos contratas, la ejecución del contrato y nuestras obligaciones fiscales y contables.</p>
<h2>Cómo nos llegan los datos del formulario</h2>
<p>El formulario no guarda nada en esta web. Al pulsar el botón pasan dos cosas: se abre WhatsApp con tus datos ya escritos, y eres tú quien decide enviarlos, y nos llega una copia de esos mismos datos a nuestro correo. El WhatsApp viaja por un servicio de Meta Platforms con su propia política de privacidad. La copia por correo pasa por FormSubmit (formsubmit.co), un servicio que solo la reenvía a nuestro buzón. Cuando pulsas cualquier otro botón de WhatsApp de la web, nos llega un aviso por el mismo camino con el tema y la hora, sin ningún dato tuyo.</p>
<h2>Cuánto tiempo los guardamos</h2>
<p>Mientras hablamos contigo sobre el presupuesto y, si no nos contratas, un máximo de un año. Si hay trabajo, el tiempo que obliga la ley para facturas y contabilidad.</p>
<h2>A quién se los damos</h2>
<p>A nadie, salvo obligación legal o a nuestra gestoría para la facturación. Para hacernos llegar el formulario usamos WhatsApp y FormSubmit, que solo transportan el mensaje. No vendemos ni cedemos datos.</p>
<h2>Tus derechos</h2>
<p>Puedes pedir ver, corregir o borrar tus datos, oponerte a que los usemos, limitar su uso o llevártelos, escribiendo a <a href="mailto:{MAIL}">{MAIL}</a>. Si crees que no los tratamos bien, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es">aepd.es</a>).</p>
"""

COOK = f"""
<h2>Esta web no usa cookies</h2>
<p>No instalamos cookies propias ni de terceros para analizar tu visita ni para publicidad, así que no te pedimos permiso al entrar.</p>
<h2>Qué carga de fuera</h2>
<p>Todo lo que ves se carga desde esta misma web, también las fotos. Los botones de WhatsApp, Instagram y Facebook solo te llevan a esos servicios cuando los pulsas; a partir de ahí se aplican sus propias políticas de cookies.</p>
<h2>Si esto cambia</h2>
<p>Si algún día añadimos estadísticas de visitas u otras cookies, actualizaremos esta página y te pediremos permiso antes de instalarlas.</p>
"""

pagina_legal("aviso-legal.html", "Aviso legal", AVISO)
pagina_legal("privacidad.html", "Política de privacidad", PRIV)
pagina_legal("cookies.html", "Política de cookies", COOK)

print("ok")

# Propuesta de web más corta (para que Ivan elija; no toca index.html)
def _corta(h):
    import re as _re
    for pat in [r'<section class="sec oscuro redondo" id="servicios">.*?</section>\n*',
                r'<section class="banda-sec".*?</section>\n*',
                r'<section class="sec oscuro redondo" id="zona">.*?</section>\n*',
                r'<section class="sec cierre">.*?</section>\n*']:
        h = _re.sub(pat, '', h, count=1, flags=_re.S)
    for q in ['¿Me ayudáis a vender mi terreno?', '¿Tenéis seguro?', '¿Hacéis también obras?', '¿Trabajáis con comunidades de vecinos?']:
        h = _re.sub(r'<details><summary>' + _re.escape(q) + r'</summary>.*?</details>', '', h, count=1, flags=_re.S)
    return h.replace('href="#servicios"', 'href="#como-trabajamos"').replace('href="index.html#servicios"', 'href="index.html#como-trabajamos"')
(AQUI / "propuesta-corta.html").write_text(_corta((AQUI / "index.html").read_text(encoding="utf-8")), encoding="utf-8")

# Propuesta con desplegables (sobre la versión corta)
CHEV = '<svg class="chev" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg>'
def _desp(h):
    import re as _re
    bandas = "".join(f"""<details class="banda-d aparece"><summary><img src="assets/img/{f}-800.jpg" alt="" width="800" height="600" loading="lazy"><span class="bd-txt"><span class="bd-t">{t}</span><span class="bd-d">{d}</span></span>{CHEV}</summary><ul class="pastillas">{"".join(f"<li>{x}</li>" for x in xs)}</ul></details>""" for k, f, t, d, xs in FRENTES)
    ciclo = f'<section class="sec oscuro redondo ciclo var-d" id="como-trabajamos"><div class="wrap">{CAB_CICLO}<div class="bandas-d">{bandas}</div></div></section>\n'
    h = _re.sub(r'<section class="sec oscuro redondo ciclo var-a".*?</section>\n', lambda m: ciclo, h, count=1, flags=_re.S)
    # antes y después: dentro de Trabajos, plegado
    m = _re.search(r'<section class="sec" id="antes-despues">(.*?)</section>\n*', h, flags=_re.S)
    comp = _re.search(r'<div class="comparador aparece">.*?</div>\n</div>', m.group(1), flags=_re.S).group(0)[:-len('\n</div>')]
    h = h.replace(m.group(0), '', 1)
    ad = f'<details class="ad-d"><summary><span class="bd-txt"><span class="bd-t">Mira la diferencia</span><span class="bd-d">Un callejón que desbrozamos, antes y después. Desliza para comparar.</span></span>{CHEV}</summary>{comp.replace("comparador aparece", "comparador")}</details>'
    # preguntas: toda la sección en un desplegable cerrado
    mq = _re.search(r'<section class="sec" id="preguntas"><div class="wrap pf">\s*<div class="aparece"><h2>Preguntas frecuentes</h2></div>\s*(<div class="faq aparece">.*?</div>)\s*</div></section>', h, flags=_re.S)
    if mq:
        h = h.replace(mq.group(0), f'<section class="sec sec-faq-d" id="preguntas"><div class="wrap"><details class="faq-d aparece"><summary><span class="bd-txt"><span class="bd-t">Preguntas frecuentes</span><span class="bd-d">Precio de la visita, mantenimiento, antimosquitos, zona…</span></span>{CHEV}</summary>{mq.group(1).replace("faq aparece", "faq")}</details></div></section>', 1)
    h = h.replace('<div class="trab-grid" data-trabajos data-max="3"></div>', '<div class="trab-grid carrusel" data-trabajos data-max="3"></div>' + ad, 1)
    return h
(AQUI / "propuesta-desplegables.html").write_text(_desp((AQUI / "propuesta-corta.html").read_text(encoding="utf-8")), encoding="utf-8")
