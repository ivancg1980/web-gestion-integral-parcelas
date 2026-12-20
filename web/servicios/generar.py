#!/usr/bin/env python3
"""Genera las páginas de servicio (una por servicio) en la raíz de web/.

Uso: python3 web/servicios/generar.py [--borrador]
  --borrador  las páginas salen con noindex (vista previa, no aparecen en Google).
Sin --borrador salen indexables. Copia cabecera, pie y estilos de aviso-legal.html,
así que si cambian allí, basta con volver a ejecutar este script.
"""
import html, json, re, sys
from pathlib import Path
from urllib.parse import quote

WEB = Path(__file__).resolve().parent.parent
DOM = "https://gestionintegraldeparcelas.es/"
BORRADOR = "--borrador" in sys.argv
ZONA = "Albacete, Castilla-La Mancha, Murcia y Alicante"

def wa(tema):
    t = f"Hola, Mario. Quiero pedir presupuesto sobre {tema} para que me aconsejes. Muchas gracias."
    return "https://wa.me/34695191696?text=" + quote(t)

# Cada servicio: slug, título <title>, descripción, H1, entradilla, foto, tema (WhatsApp), bloques y preguntas.
SERVICIOS = [
  dict(
    slug="desbroces-y-limpieza-de-parcelas",
    corto="Desbroces y limpieza de parcelas",
    title="Desbroces y limpieza de parcelas en Albacete | Mario Sotos",
    desc="Desbrozamos y limpiamos parcelas en Albacete, Murcia y Alicante, también las que llevan años abandonadas. Visita y presupuesto gratis: 695 191 696.",
    h1="Desbroces y limpieza de parcelas en Albacete",
    lead="Dejamos limpia tu parcela, aunque lleve años sin que nadie entre. Vamos a verla gratis y te damos precio cerrado antes de empezar.",
    foto=("real/desbroce-hierba", 576, 1024, "Desbrozando hierba alta en una parcela"),
    tema="un desbroce o limpieza de parcela",
    bloques=[
      ("Qué hacemos", ["Desbroce de hierba alta, matorral y zarzas", "Limpieza de restos, ramas y basura", "Desbroces para prevenir incendios en verano", "Hierba entre adoquines y limpieza de suelos", "Retirada de todo lo que cortamos"]),
      ("Cuándo conviene", "Cuanto antes. Con la parcela limpia se evita el riesgo de incendio, las plagas y los problemas con los vecinos. Muchos ayuntamientos piden además que los solares estén desbrozados antes del verano."),
      ("Y después, si quieres", "Podemos volver cuando haga falta para que no vuelva a crecer. Antes de cada visita te avisamos y tú decides."),
    ],
    faq=[
      ("¿Cuánto cuesta venir a ver mi parcela?", "Nada. Vamos, te aconsejamos lo que de verdad necesita y te damos precio sin compromiso."),
      ("¿Cuándo conviene desbrozar?", "Cuanto antes. Una parcela limpia evita el riesgo de incendio, las plagas y los problemas con los vecinos."),
      ("¿Os lleváis lo que cortáis?", "Sí. La parcela queda limpia y sin montones de restos."),
    ],
    rel=["poda-y-tala-en-altura", "mantenimiento-de-jardines", "venta-de-terrenos-y-parcelas"],
  ),
  dict(
    slug="poda-y-tala-en-altura",
    corto="Poda y tala en altura",
    title="Poda y tala de árboles en altura en Albacete | Mario Sotos",
    desc="Poda y tala de árboles en altura con técnicas de escalada en Albacete, Murcia y Alicante. Con seguro de responsabilidad civil. Presupuesto gratis.",
    h1="Poda y tala de árboles en altura en Albacete",
    lead="Subimos al árbol con técnicas de escalada, así llegamos a donde no llega una escalera y sin dañar lo que hay debajo. Con seguro de responsabilidad civil.",
    foto=("real/foto-16", 900, 1600, "Poda de un árbol alto con técnicas de escalada"),
    tema="una poda o tala en altura",
    bloques=[
      ("Qué hacemos", ["Poda de árboles grandes y en altura", "Tala de árboles secos o peligrosos, por partes si hace falta", "Rebaje de ramas que tocan tejados, cables o la casa del vecino", "Recorte de setos altos con pértiga", "Retirada de ramas y restos"]),
      ("Cuándo conviene podar", "La mayoría de árboles se podan mejor en invierno, cuando están parados. Un árbol seco o con ramas que amenazan con caer no espera: llámanos y vamos a verlo."),
      ("Sin riesgos", "Trabajamos asegurados con cuerdas y tenemos seguro de responsabilidad civil. Si pasa algo durante el trabajo, está cubierto."),
    ],
    faq=[
      ("¿Cuánto cuesta venir a ver el árbol?", "Nada. Vamos, te aconsejamos lo que de verdad necesita y te damos precio sin compromiso."),
      ("¿Tenéis seguro?", "Sí, de responsabilidad civil. Si pasa algo durante el trabajo, está cubierto."),
      ("¿Atendéis urgencias?", "Sí. Te cogemos el teléfono las 24 horas, también para un árbol caído o a punto de caer."),
    ],
    rel=["mantenimiento-de-jardines", "desbroces-y-limpieza-de-parcelas", "tratamiento-antimosquitos"],
  ),
  dict(
    slug="mantenimiento-de-jardines",
    corto="Mantenimiento de jardines",
    title="Mantenimiento de jardines en Albacete | Mario Sotos",
    desc="Mantenimiento de jardines, setos, césped y riego en Albacete, Murcia y Alicante, para casas, comunidades y fincas. Presupuesto gratis.",
    h1="Mantenimiento de jardines en Albacete",
    lead="Tu jardín siempre a punto, sin que tengas que estar encima. Hacemos solo lo que necesita y tú quieres, y antes de cada visita te avisamos.",
    foto=("real/foto-07", 1600, 900, "Jardín de un chalet cuidado por nosotros"),
    tema="el mantenimiento de mi jardín",
    bloques=[
      ("Qué hacemos", ["Corte de césped y cuidado de plantas", "Setos perfilados", "Recogida de hojas en otoño", "Riego automático: instalación y arreglos", "Comunidades de vecinos y fincas todo el año", "Leña de olivo, almendro y carrasca a domicilio"]),
      ("Cada cuánto vamos", "Cuando hace falta. Cada jardín pide unos cuidados distintos según las plantas y la época del año. Antes de empezar te decimos cada cuánto conviene ir y cuánto cuesta, y tú decides."),
      ("Sin pagar de más", "No hay paquetes cerrados. Te decimos qué haríamos, tú eliges y no pagas por trabajos que no hacen falta. Cuando podemos, usamos productos ecológicos."),
    ],
    faq=[
      ("¿Qué incluye el mantenimiento?", "Solo lo que tu parcela necesita y tú quieres, nada más. Te decimos qué haríamos, tú eliges y no pagas por trabajos que no hacen falta."),
      ("¿Cada cuánto venís?", "Cuando hace falta. Antes de empezar te decimos cada cuánto conviene ir y cuánto cuesta, y tú decides."),
      ("¿Trabajáis con comunidades de vecinos?", "Sí, cuidamos las zonas verdes de comunidades y también de fincas, todo el año."),
      ("¿Usáis productos ecológicos?", "Sí, les damos preferencia siempre que es posible."),
    ],
    rel=["tratamiento-antimosquitos", "poda-y-tala-en-altura", "puesta-a-punto-de-piscinas"],
  ),
  dict(
    slug="puesta-a-punto-de-piscinas",
    corto="Piscinas a punto",
    title="Arreglo y puesta a punto de piscinas en Albacete",
    desc="Limpiamos, reparamos y dejamos lista tu piscina para el verano en Albacete, Murcia y Alicante, aunque lleve años abandonada. Presupuesto gratis.",
    h1="Puesta a punto y arreglo de piscinas en Albacete",
    lead="Recuperamos piscinas que llevan tiempo sin usarse y dejamos la tuya lista para el verano. Si hay algo que arreglar, lo hacemos nosotros.",
    foto=("real/foto-09", 1600, 900, "Piscina vacía con hidrolimpiadora, lista para repararla"),
    tema="poner a punto mi piscina",
    bloques=[
      ("Qué hacemos", ["Vaciado y limpieza a fondo", "Limpieza con hidrolimpiadora de vaso y bordes", "Reparación de grietas y juntas", "Arreglos de albañilería alrededor de la piscina", "Fontanería y electricidad"]),
      ("Cuándo conviene", "En primavera, antes de que llegue el calor. Si esperas a junio, la piscina se queda sin usar las primeras semanas buenas."),
      ("Todo con un solo teléfono", "Si además hay que desbrozar alrededor o arreglar el jardín, lo hacemos en la misma visita."),
    ],
    faq=[
      ("¿Cuánto cuesta venir a ver la piscina?", "Nada. Vamos, te aconsejamos lo que de verdad necesita y te damos precio sin compromiso."),
      ("¿Arregláis piscinas abandonadas?", "Sí. Hemos recuperado piscinas que llevaban años sin agua."),
    ],
    rel=["mantenimiento-de-jardines", "desbroces-y-limpieza-de-parcelas", "tratamiento-antimosquitos"],
  ),
  dict(
    slug="tratamiento-antimosquitos",
    corto="Tratamiento antimosquitos",
    title="Tratamiento antimosquitos en Albacete | Mario Sotos",
    desc="Tratamiento antimosquitos en setos y jardines en Albacete, Murcia y Alicante. Dura alrededor de un mes y se pide aparte, sin contratar nada más.",
    h1="Tratamiento antimosquitos para jardines en Albacete",
    lead="Tratamos los setos y las zonas de sombra, que es donde se esconden los mosquitos. El efecto dura más o menos un mes.",
    foto=("real/tratamiento-seto", 576, 1024, "Aplicando el tratamiento antimosquitos en un seto"),
    tema="el tratamiento antimosquitos",
    bloques=[
      ("Cómo lo hacemos", ["Tratamos setos, arbustos y zonas de sombra", "Damos preferencia a productos ecológicos siempre que es posible"]),
      ("Cuándo conviene", "Desde finales de primavera hasta el final del verano, que es cuando más pican. Lo puedes repetir cada mes si lo necesitas."),
      ("Sin compromiso", "Es un servicio aparte: lo pides cuando lo necesites, sin contratar nada más."),
    ],
    faq=[
      ("¿Cuánto dura el tratamiento antimosquitos?", "Más o menos un mes. Es un servicio aparte: lo pides cuando lo necesites, sin contratar nada más."),
      ("¿Usáis productos ecológicos?", "Sí, les damos preferencia siempre que es posible."),
    ],
    rel=["mantenimiento-de-jardines", "puesta-a-punto-de-piscinas", "desbroces-y-limpieza-de-parcelas"],
  ),
  dict(
    slug="venta-de-terrenos-y-parcelas",
    corto="Vender tu terreno",
    title="Vender un terreno o parcela en Albacete | Mario Sotos",
    desc="Te ayudamos a vender tu terreno o parcela en Albacete y Levante: la preparamos, buscamos comprador y te acompañamos hasta la firma.",
    h1="Vender tu terreno o parcela en Albacete",
    lead="Una parcela limpia y cuidada se vende antes y mejor. La preparamos, le buscamos comprador y te acompañamos hasta la firma.",
    foto=("venta-olivar", 670, 840, "Olivar con vallado de madera al atardecer"),
    tema="vender mi terreno",
    bloques=[
      ("Qué hacemos", ["Dejamos la parcela limpia y presentable para las visitas", "Te ayudamos a poner un precio justo", "Buscamos comprador y enseñamos el terreno", "Te acompañamos con los papeles hasta la firma"]),
      ("Por qué con nosotros", "Conocemos de primera mano lo que pide una compraventa de terrenos: papeles, visitas, precio justo y plazos. Y sabemos preparar una parcela para que entre por los ojos desde la primera visita."),
    ],
    faq=[
      ("¿Tengo que limpiar la parcela antes de venderla?", "No es obligatorio, pero se nota. Una parcela limpia se vende antes y a mejor precio, y la limpieza la hacemos nosotros."),
      ("¿Cuánto cuesta venir a verla?", "Nada. Vamos, te aconsejamos y te contamos cómo lo haríamos, sin compromiso."),
    ],
    rel=["desbroces-y-limpieza-de-parcelas", "mantenimiento-de-jardines", "poda-y-tala-en-altura"],
  ),
]
POR_SLUG = {s["slug"]: s for s in SERVICIOS}
e = html.escape

def plantilla():
    p = (WEB / "aviso-legal.html").read_text(encoding="utf-8")
    cab = p[: p.index("<title>")]
    estilos = p[p.index('<link rel="icon"') : p.index('<script type="application/ld+json">')]
    cuerpo_ini = p[p.index("<body>") : p.index('<main id="contenido">')]
    pie = p[p.index("</main>") + len("</main>") :]
    return cab, estilos, cuerpo_ini, pie

def img(foto, cls="", lazy=False):
    base, w, h, alt = foto
    src = f"assets/img/{base}.jpg"
    peq = WEB / f"assets/img/{base}-800.jpg"
    srcset = f' srcset="assets/img/{base}-800.jpg {min(w,800) if w>=h else round(w*800/h)}w, {src} {w}w" sizes="(max-width:900px) 100vw, 560px"' if peq.exists() else ""
    carga = ' loading="lazy"' if lazy else ' fetchpriority="high"'
    return f'<img src="{src}"{srcset} alt="{e(alt)}" width="{w}" height="{h}" decoding="async"{carga}>'

def pagina(s, cab, estilos, cuerpo_ini, pie):
    url = DOM + s["slug"] + ".html"
    ld = [
      {"@context": "https://schema.org", "@type": "Service", "name": s["corto"], "serviceType": s["corto"],
       "url": url, "description": s["desc"], "provider": {"@id": DOM + "#empresa"},
       "areaServed": [{"@type": "City", "name": "Albacete"}, {"@type": "AdministrativeArea", "name": "Castilla-La Mancha"},
                      {"@type": "AdministrativeArea", "name": "Región de Murcia"}, {"@type": "AdministrativeArea", "name": "Provincia de Alicante"}]},
      {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": DOM},
        {"@type": "ListItem", "position": 2, "name": s["corto"], "item": url}]},
      {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]},
    ]
    head = (f'<title>{e(s["title"])}</title>\n'
            f'<link rel="canonical" href="{url}">\n'
            + ('<meta name="robots" content="noindex, follow" data-borrador>\n' if BORRADOR else '')
            + '<meta name="twitter:card" content="summary_large_image">\n<meta property="og:locale" content="es_ES">\n'
            '<meta property="og:site_name" content="Gestión Integral de Parcelas">\n'
            f'<meta property="og:url" content="{url}">\n<meta name="description" content="{e(s["desc"])}">\n'
            '<meta name="theme-color" content="#F4F8EC">\n'
            f'<meta property="og:title" content="{e(s["title"])}">\n<meta property="og:description" content="{e(s["desc"])}">\n'
            f'<meta property="og:image" content="{DOM}assets/img/{s["foto"][0]}.jpg">\n<meta property="og:type" content="website">\n')
    estilos2 = estilos.replace('<script src="api/?r=entrada">', '<link rel="stylesheet" href="assets/css/servicios.css?v=1">\n<script src="api/?r=entrada">')
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False, separators=(",", ":"))}</script>\n' for x in ld)

    bloques = []
    for tit, cont in s["bloques"]:
        cuerpo = ("<ul>" + "".join(f"<li>{e(x)}</li>" for x in cont) + "</ul>") if isinstance(cont, list) else f"<p>{e(cont)}</p>"
        bloques.append(f"<h2>{e(tit)}</h2>{cuerpo}")
    faq = "".join(f"<details open><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in s["faq"])
    rel = "".join(f'<li><a href="{r}.html">{e(POR_SLUG[r]["corto"])}</a></li>' for r in s["rel"])
    botones = (f'<div class="serv-btns"><a class="btn btn-prim" href="{wa(s["tema"])}">Pide presupuesto por WhatsApp</a>'
               '<a class="btn btn-sec" href="tel:+34695191696">Llamar al 695 191 696</a></div>')
    main = f'''<main id="contenido">
<nav class="wrap migas" aria-label="Estás en"><a href="index.html">Inicio</a> <span aria-hidden="true">/</span> <span aria-current="page">{e(s["corto"])}</span></nav>
<section class="wrap serv-cab">
  <div class="serv-txt"><h1 data-s="h1">{e(s["h1"])}</h1><p class="lead" data-s="lead">{e(s["lead"])}</p>{botones}<p class="serv-nota">Visita y presupuesto gratis · Seguro de responsabilidad civil · Más de 10 años de oficio</p></div>
  <figure class="serv-foto" data-s="foto">{img(s["foto"])}</figure>
</section>
<article class="wrap legal-txt serv-cuerpo">
<div data-s="bloques">{"".join(bloques)}</div>
<h2>Dónde trabajamos</h2><p>En Albacete capital y toda la provincia, el resto de Castilla-La Mancha, la Región de Murcia y la provincia de Alicante. Si estás en otra zona, llámanos y lo hablamos.</p>
<h2>Preguntas frecuentes</h2><div class="faq" data-s="faq">{faq}</div>
<div class="serv-cierre"><h2>Pide tu presupuesto gratis</h2><p>Vamos a ver tu parcela, te decimos qué haríamos y cuánto cuesta. Tú decides.</p>{botones.replace("btn-prim", "btn-lima")}<p><a href="index.html#contacto">O déjanos tus datos en el formulario</a></p></div>
<h2>Otros servicios</h2><ul class="serv-rel">{rel}<li><a href="index.html#como-trabajamos">Todos los servicios</a></li></ul>
</article>
</main>'''
    cab2 = cab.replace('<html lang="es">', f'<html lang="es" data-servicio="{s["slug"]}">')
    pie2 = pie.replace('</body>', '<script src="assets/js/servicios.js?v=1" defer></script>\n</body>')
    return cab2 + head + estilos2 + "\n" + lds + "</head>\n" + cuerpo_ini + main + pie2

def base_js():
    """Textos de siempre de cada página, para el panel («Volver al texto de siempre»)."""
    datos = []
    for s in SERVICIOS:
        datos.append({"slug": s["slug"], "nombre": s["corto"], "h1": s["h1"], "lead": s["lead"], "tema": s["tema"],
                      "foto": f'/assets/img/{s["foto"][0]}.jpg', "alt": s["foto"][3],
                      "bloques": [{"titulo": t, "lista": isinstance(c, list), "texto": "\n".join(c) if isinstance(c, list) else c} for t, c in s["bloques"]],
                      "faq": [{"p": q, "r": a} for q, a in s["faq"]]})
    (WEB / "assets/js/servicios-base.js").write_text(
        "// Generado por servicios/generar.py: textos de siempre de las páginas de servicio (los usa el panel).\n"
        "window.GIP_SERVICIOS = " + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")

def main():
    base_js()
    cab, estilos, cuerpo_ini, pie = plantilla()
    for s in SERVICIOS:
        (WEB / f'{s["slug"]}.html').write_text(pagina(s, cab, estilos, cuerpo_ini, pie), encoding="utf-8")
        print("escrita", s["slug"] + ".html", "(borrador, noindex)" if BORRADOR else "")

if __name__ == "__main__":
    main()
