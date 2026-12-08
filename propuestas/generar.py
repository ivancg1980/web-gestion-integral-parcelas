"""4 direcciones visuales (portada + servicios) para elegir. Uso: python3 generar.py"""
import pathlib
AQUI = pathlib.Path(__file__).parent

WA = "https://wa.me/34695191696?text=Hola%2C%20quer%C3%ADa%20pedir%20presupuesto%20para%20mi%20parcela."
TEL = "695 191 696"
H1 = "Tu parcela limpia, cuidada y sin preocupaciones"
FRASE = "Un solo teléfono para limpiar, cuidar o vender tu parcela. 10 años trabajando de Albacete a Levante."
ETQ = "Visita y presupuesto gratis"
SERV = [
    ("dos-jardineros", "Limpieza de parcelas", "Parcela limpia y lista para usar. Quitamos lo que sobra y la dejamos como el primer día."),
    ("aspersor-arbol", "Riego automático", "Riego que funciona solo. Lo instalamos o lo arreglamos y tu jardín se mantiene verde gastando menos agua."),
    ("trepador-arbol", "Poda y tala en altura", "¿Ese árbol te da miedo? Subimos nosotros, lo podamos o lo talamos con seguridad y nos llevamos todo."),
    ("sopladora-hojas", "Recogida de hojas", "¿El jardín lleno de hojas? Pasamos cuando haga falta, lo recogemos todo y no te dejamos ni un saco."),
    ("desbrozadora", "Desbroces", "¿La hierba te llega por la cintura? La cortamos, la retiramos y tu parcela queda limpia y sin riesgo de incendio."),
    ("finca-arboles", "Fincas", "Fincas cuidadas todo el año: talas controladas, limpieza del monte y prevención de incendios."),
    ("escalera-ladera", "Comunidades de vecinos", "Vecinos contentos y administrador tranquilo: cuidamos jardines y zonas comunes con visitas fijas y una sola persona de contacto."),
]
WA_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'
FL = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>'
I = "../assets/img/"

FUENTES = """
@font-face{font-family:"Barlow";src:url(../assets/fonts/barlow-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Barlow";src:url(../assets/fonts/barlow-latin-500-normal.woff2) format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"Barlow Semi Condensed";src:url(../assets/fonts/barlow-semi-condensed-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Instrument Serif";src:url(../assets/fonts/instrument-serif-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Inter Tight";src:url(../assets/fonts/inter-tight-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Inter Tight";src:url(../assets/fonts/inter-tight-latin-500-normal.woff2) format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"Inter Tight";src:url(../assets/fonts/inter-tight-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Bricolage Grotesque";src:url(../assets/fonts/bricolage-grotesque-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Bricolage Grotesque";src:url(../assets/fonts/bricolage-grotesque-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Bricolage Grotesque";src:url(../assets/fonts/bricolage-grotesque-latin-800-normal.woff2) format("woff2");font-weight:800;font-display:swap}
*,*::before,*::after{box-sizing:border-box}
html,body{overflow-x:clip;margin:0}
img{display:block;max-width:100%;height:auto}
h1,h2,h3,p,ul{margin:0}
a{color:inherit}
a:focus-visible,button:focus-visible{outline:3px solid var(--foco);outline-offset:3px}
.wrap{max-width:1240px;margin-inline:auto;padding-inline:clamp(20px,4vw,48px)}
.marca-prop{position:fixed;left:12px;bottom:12px;z-index:99;background:#111;color:#fff;font:600 13px system-ui;padding:6px 10px;border-radius:6px}
@media (prefers-reduced-motion:no-preference){
  .entra{animation:entra .9s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--d,0s)}
  @keyframes entra{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
  @supports (animation-timeline:view()){
    .revela{animation:entra linear both;animation-timeline:view();animation-range:entry 0% entry 55%}
    .paralaje{animation:par linear both;animation-timeline:scroll(root);animation-range:0 100svh}
    @keyframes par{to{transform:translateY(10%) scale(1.05)}}
  }
}
"""

def pagina(n, nombre, css, cuerpo):
    html = f"""<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Propuesta {n}: {nombre} · Gestión Integral de Parcelas</title>
<link rel="icon" href="../assets/img/simbolo.svg" type="image/svg+xml">
<style>{FUENTES}{css}</style></head>
<body>{cuerpo}<span class="marca-prop">Propuesta {n} · {nombre}</span></body></html>"""
    d = AQUI / str(n); d.mkdir(exist_ok=True); (d / "index.html").write_text(html, encoding="utf-8")

NAV = '<li><a href="#servicios">Servicios</a></li><li><a href="#">Trabajos</a></li><li><a href="#">Vender tu terreno</a></li><li><a href="#">Preguntas</a></li>'

# ---------- 1. Oscura (referencia Pearl Landscaping) ----------
css1 = """
:root{--fondo:#0D110D;--fondo-2:#161C16;--texto:#F2F0E8;--suave:#A9B0A2;--acento:#C9A54B;--foco:#C9A54B;--linea:#2A322A}
body{background:var(--fondo);color:var(--texto);font:400 18px/1.6 "Inter Tight",system-ui,sans-serif}
.cab{position:absolute;inset:0 0 auto;z-index:5}
.cab .wrap{display:flex;align-items:center;justify-content:space-between;height:96px}
.cab img{height:46px;width:auto}
.cab ul{list-style:none;display:flex;gap:32px;padding:0;font-size:15px;letter-spacing:.01em}
.cab ul a{text-decoration:none;opacity:.85}.cab ul a:hover{opacity:1}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 26px;border-radius:999px;font:500 16px "Inter Tight";text-decoration:none;transition:background-color .2s,color .2s}
.btn-acento{background:var(--acento);color:#0D110D}.btn-acento:hover{background:#E0BE62}
.btn-linea{border:1px solid rgb(242 240 232 / .5);color:var(--texto)}.btn-linea:hover{background:var(--texto);color:var(--fondo)}
.hero{position:relative;min-height:100svh;display:grid;align-items:end;overflow:clip}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgb(13 17 13 / .55) 0%,rgb(13 17 13 / .15) 30%,rgb(13 17 13 / .8) 62%,rgb(13 17 13 / .95) 100%)}
.hero .wrap{position:relative;z-index:1;width:100%;padding-bottom:72px;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,4fr);gap:48px;align-items:end}
.hero h1{font:400 clamp(52px,7vw,112px)/.95 "Instrument Serif",serif;letter-spacing:-.01em}
.hero p{color:#D9DDD2;font-size:19px;max-width:36ch}
.hero .acc{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.etq{display:inline-block;font-size:14px;color:var(--acento);margin-bottom:20px}
.serv{padding-block:140px}
.serv h2{font:400 clamp(40px,5vw,72px)/1 "Instrument Serif",serif;max-width:14ch}
.lista{list-style:none;padding:0;margin-top:72px;border-top:1px solid var(--linea)}
.lista li{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,4fr) minmax(0,3fr);gap:40px;align-items:center;padding-block:28px;border-bottom:1px solid var(--linea)}
.lista h3{font:400 clamp(28px,2.6vw,40px)/1.05 "Instrument Serif",serif}
.lista p{color:var(--suave);font-size:17px}
.lista img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:4px;filter:saturate(.9) brightness(.92);transition:filter .4s}
.lista li:hover img{filter:none}
@media (max-width:900px){.cab ul{display:none}.hero .wrap{grid-template-columns:minmax(0,1fr)}.lista li{grid-template-columns:minmax(0,1fr);gap:16px}.lista img{order:-1}}
"""
lista1 = "".join(f'<li class="revela"><h3>{t}</h3><p>{d}</p><img src="{I}{f}.jpg" alt="" loading="lazy" width="1600" height="1000"></li>' for f, t, d in SERV)
pagina(1, "Oscura, de foto a pantalla completa", css1, f"""
<header class="cab"><div class="wrap"><img src="{I}logo-horizontal-blanco.svg" alt="Gestión Integral de Parcelas"><ul>{NAV}</ul><a class="btn btn-acento" href="{WA}">{WA_SVG}WhatsApp</a></div></header>
<section class="hero"><img class="paralaje" src="{I}casa-blanca-cesped.jpg" alt="Villa con césped impecable, setos y palmeras" fetchpriority="high">
<div class="wrap"><div><span class="etq entra">{ETQ}</span><h1 class="entra" style="--d:.1s">{H1}</h1></div>
<div class="entra" style="--d:.3s"><p>{FRASE}</p><div class="acc"><a class="btn btn-acento" href="{WA}">{WA_SVG}Pide presupuesto</a><a class="btn btn-linea" href="tel:+34695191696">Llamar al {TEL}</a></div></div></div></section>
<section class="serv" id="servicios"><div class="wrap"><h2 class="revela">Lo que podemos hacer por tu parcela</h2><ul class="lista">{lista1}</ul></div></section>""")

# ---------- 2. Revista (referencia ERA Residence) ----------
css2 = """
:root{--papel:#F1ECE1;--tinta:#1E211B;--suave:#5E6155;--verde:#24402A;--foco:#24402A;--linea:#D5CDBB}
body{background:var(--papel);color:var(--tinta);font:400 18px/1.6 "Inter Tight",system-ui,sans-serif}
.cab .wrap{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:92px;border-bottom:1px solid var(--linea)}
.cab ul{list-style:none;display:flex;gap:28px;padding:0;font-size:15px}.cab ul a{text-decoration:none}
.cab img{height:44px;width:auto}
.cab .der{justify-self:end}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:50px;padding:0 24px;font:500 16px "Inter Tight";text-decoration:none;border-radius:2px;transition:background-color .2s,color .2s}
.btn-verde{background:var(--verde);color:var(--papel)}.btn-verde:hover{background:var(--tinta)}
.btn-txt{padding:0;min-height:0;border-bottom:1px solid currentColor;border-radius:0}
.hero .wrap{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:56px;padding-block:56px 96px;align-items:end}
.hero h1{font:400 clamp(60px,8vw,132px)/.9 "Instrument Serif",serif;letter-spacing:-.02em}
.hero h1 em{font-style:italic;color:var(--verde)}
.hero p{font-size:20px;color:var(--suave);max-width:38ch;margin-top:32px}
.hero .acc{display:flex;align-items:center;gap:28px;margin-top:32px}
.hero figure{margin:0}
.hero figure img{width:100%;aspect-ratio:4/5;object-fit:cover}
.hero figcaption{font-size:14px;color:var(--suave);margin-top:10px;display:flex;justify-content:space-between}
.serv{padding-block:120px;border-top:1px solid var(--linea)}
.serv .cab-s{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:56px;align-items:end}
.serv h2{font:400 clamp(44px,5.4vw,84px)/.95 "Instrument Serif",serif}
.serv .cab-s p{color:var(--suave);max-width:46ch}
.revista{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:56px 32px;margin-top:80px}
.pieza img{width:100%;object-fit:cover}
.pieza h3{font:400 32px/1.05 "Instrument Serif",serif;margin-top:18px}
.pieza p{color:var(--suave);font-size:16px;margin-top:8px;max-width:40ch}
.p1{grid-column:1/8}.p1 img{aspect-ratio:3/2}
.p2{grid-column:9/13;margin-top:120px}.p2 img{aspect-ratio:4/5}
.p3{grid-column:2/6}.p3 img{aspect-ratio:4/5}
.p4{grid-column:7/13;margin-top:64px}.p4 img{aspect-ratio:3/2}
@media (max-width:900px){.cab ul{display:none}.cab .wrap{grid-template-columns:1fr auto}.hero .wrap,.serv .cab-s{grid-template-columns:minmax(0,1fr)}.revista{grid-template-columns:minmax(0,1fr)}.p1,.p2,.p3,.p4{grid-column:auto;margin-top:0}}
"""
p2 = [SERV[0], SERV[2], SERV[1], SERV[5]]
piezas = "".join(f'<article class="pieza p{i+1} revela"><img src="{I}{f}.jpg" alt="" loading="lazy" width="1600" height="1067"><h3>{t}</h3><p>{d}</p></article>' for i, (f, t, d) in enumerate(p2))
pagina(2, "Revista, clara y elegante", css2, f"""
<header class="cab"><div class="wrap"><ul>{NAV}</ul><img src="{I}logo-horizontal.svg" alt="Gestión Integral de Parcelas"><a class="btn btn-verde der" href="{WA}">{WA_SVG}WhatsApp</a></div></header>
<section class="hero"><div class="wrap">
<div class="entra"><h1>Tu parcela limpia, cuidada y <em>sin preocupaciones</em></h1><p>{FRASE}</p><div class="acc"><a class="btn btn-verde" href="{WA}">{WA_SVG}Pide presupuesto gratis</a><a class="btn btn-txt" href="tel:+34695191696">{TEL}</a></div></div>
<figure class="entra" style="--d:.2s"><img src="{I}escalera-ladera.jpg" alt="Jardín mediterráneo en terrazas con escalera de piedra" fetchpriority="high"><figcaption><span>Jardín en terrazas</span><span>{ETQ}</span></figcaption></figure>
</div></section>
<section class="serv" id="servicios"><div class="wrap"><div class="cab-s revela"><h2>Lo que podemos hacer por tu parcela</h2><p>Desbroces, jardines, riego, podas en altura y fincas. Un solo equipo para todo, de Albacete a Levante.</p></div><div class="revista">{piezas}</div></div></section>""")

# ---------- 3. Minimal (referencia Floema) ----------
css3 = """
:root{--fondo:#FAFAF7;--tinta:#191A17;--suave:#6B6D66;--verde:#1F4D2B;--foco:#1F4D2B;--gris:#ECEBE5}
body{background:var(--fondo);color:var(--tinta);font:400 17px/1.65 "Inter Tight",system-ui,sans-serif}
.cab .wrap{display:flex;align-items:center;justify-content:space-between;height:84px}
.cab img{height:40px;width:auto}
.cab ul{list-style:none;display:flex;gap:28px;padding:0;font-size:15px;color:var(--suave)}.cab ul a{text-decoration:none}.cab ul a:hover{color:var(--tinta)}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 22px;border-radius:999px;font:500 15px "Inter Tight";text-decoration:none;transition:background-color .2s,color .2s}
.btn-negro{background:var(--tinta);color:var(--fondo)}.btn-negro:hover{background:var(--verde)}
.btn-gris{background:var(--gris);color:var(--tinta)}.btn-gris:hover{background:#DFDED6}
.hero{text-align:center;padding-top:72px}
.hero .etq{font-size:14px;color:var(--verde)}
.hero h1{font:500 clamp(40px,5.2vw,76px)/1.02 "Inter Tight",sans-serif;letter-spacing:-.035em;max-width:16ch;margin:16px auto 0}
.hero p{color:var(--suave);max-width:46ch;margin:24px auto 0;font-size:18px}
.hero .acc{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:32px}
.hero .foto{margin-top:72px;border-radius:20px;overflow:clip;aspect-ratio:21/9}
.hero .foto img{width:100%;height:100%;object-fit:cover}
.serv{padding-block:160px}
.serv h2{font:500 clamp(30px,3vw,44px)/1.1 "Inter Tight";letter-spacing:-.025em;max-width:18ch}
.trio{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;margin-top:64px;align-items:start}
.trio article:nth-child(2){margin-top:96px}.trio article:nth-child(3){margin-top:48px}
.trio img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:16px}
.trio h3{font:500 20px/1.3 "Inter Tight";margin-top:20px;letter-spacing:-.01em}
.trio p{color:var(--suave);font-size:15px;margin-top:6px}
.mas{margin-top:96px;display:flex;flex-wrap:wrap;gap:10px}
.mas span{background:var(--gris);border-radius:999px;padding:8px 16px;font-size:15px}
@media (max-width:900px){.cab ul{display:none}.trio{grid-template-columns:minmax(0,1fr)}.trio article{margin-top:0 !important}.hero .foto{aspect-ratio:4/3}}
"""
trio = "".join(f'<article class="revela"><img src="{I}{f}.jpg" alt="" loading="lazy" width="1200" height="1600"><h3>{t}</h3><p>{d}</p></article>' for f, t, d in [SERV[2], SERV[0], SERV[1]])
mas = "".join(f"<span>{t}</span>" for _, t, _ in SERV[3:])
pagina(3, "Minimalista, mucho aire", css3, f"""
<header class="cab"><div class="wrap"><img src="{I}logo-horizontal.svg" alt="Gestión Integral de Parcelas"><ul>{NAV}</ul><a class="btn btn-negro" href="{WA}">{WA_SVG}WhatsApp</a></div></header>
<section class="hero"><div class="wrap"><span class="etq entra">{ETQ}</span><h1 class="entra" style="--d:.1s">{H1}</h1><p class="entra" style="--d:.2s">{FRASE}</p>
<div class="acc entra" style="--d:.3s"><a class="btn btn-negro" href="{WA}">{WA_SVG}Pide presupuesto</a><a class="btn btn-gris" href="tel:+34695191696">Llamar al {TEL}</a></div>
<div class="foto entra" style="--d:.4s"><img src="{I}finca-arboles.jpg" alt="Olivar al pie de la sierra" fetchpriority="high"></div></div></section>
<section class="serv" id="servicios"><div class="wrap"><h2 class="revela">Lo que podemos hacer por tu parcela</h2><div class="trio">{trio}</div><div class="mas revela">{mas}<span>Y mucho más</span></div></div></section>""")

# ---------- 4. Verde vivo (referencia MindMarket) ----------
css4 = """
:root{--fondo:#F4F8EC;--verde:#0E3B1F;--lima:#C5EA6B;--lima-2:#E3F4B8;--tinta:#0E1A10;--suave:#4A5A4C;--blanco:#FFFFFF;--foco:#0E3B1F}
body{background:var(--fondo);color:var(--tinta);font:400 18px/1.55 "Bricolage Grotesque",system-ui,sans-serif}
.cab .wrap{display:flex;align-items:center;justify-content:space-between;height:88px}
.cab img{height:44px;width:auto}
.cab ul{list-style:none;display:flex;gap:6px;padding:6px;background:var(--blanco);border-radius:999px;font-size:15px}
.cab ul a{display:block;padding:8px 16px;border-radius:999px;text-decoration:none}.cab ul a:hover{background:var(--lima-2)}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:54px;padding:0 26px;border-radius:999px;font:700 17px "Bricolage Grotesque";text-decoration:none;transition:transform .2s,background-color .2s}
.btn:hover{transform:translateY(-2px)}
.btn-verde{background:var(--verde);color:var(--lima)}
.btn-blanco{background:var(--blanco);color:var(--verde)}
.hero .wrap{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:40px;align-items:center;padding-block:32px 96px}
.hero h1{font:800 clamp(44px,5vw,80px)/.95 "Bricolage Grotesque";letter-spacing:-.035em;color:var(--verde)}
.hero p{font-size:20px;color:var(--suave);max-width:36ch;margin-top:24px}
.hero .acc{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.foto{position:relative}
.foto img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:40px}
.pegatina{position:absolute;left:-28px;bottom:40px;background:var(--lima);color:var(--verde);font:800 20px/1.1 "Bricolage Grotesque";padding:20px 24px;border-radius:24px;transform:rotate(-4deg);max-width:200px}
.serv{background:var(--verde);color:var(--blanco);border-radius:48px 48px 0 0;padding-block:120px}
.serv h2{font:800 clamp(40px,4.8vw,72px)/.98 "Bricolage Grotesque";letter-spacing:-.03em;max-width:15ch;color:var(--lima)}
.bento{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:300px;gap:16px;margin-top:64px}
.tar{position:relative;border-radius:28px;overflow:clip;display:flex;flex-direction:column;justify-content:flex-end;padding:24px;color:var(--blanco)}
.tar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.tar:hover img{transform:scale(1.05)}
.tar::before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgb(14 26 16 / .92) 0%,rgb(14 26 16 / .75) 45%,rgb(14 26 16 / 0) 85%);z-index:1}
.tar h3,.tar p{position:relative;z-index:2}
.tar h3{font:800 26px/1.05 "Bricolage Grotesque";letter-spacing:-.02em}
.tar p{font-size:15px;margin-top:6px;opacity:.9}
.t-grande{grid-column:span 2;grid-row:span 2}.t-grande h3{font-size:40px}
.t-lima{background:var(--lima);color:var(--verde)}.t-lima::before{display:none}
.t-lima .btn{margin-top:16px;align-self:flex-start}
@media (max-width:900px){.cab ul{display:none}.hero .wrap{grid-template-columns:minmax(0,1fr)}.pegatina{left:16px}.bento{grid-template-columns:minmax(0,1fr)}.t-grande{grid-column:auto;grid-row:span 1}}
"""
b = [SERV[0], SERV[2], SERV[1], SERV[4], SERV[3]]
tars = f'<article class="tar t-grande revela"><img src="{I}{b[0][0]}.jpg" alt="" loading="lazy"><h3>{b[0][1]}</h3><p>{b[0][2]}</p></article>'
tars += "".join(f'<article class="tar revela"><img src="{I}{f}.jpg" alt="" loading="lazy"><h3>{t}</h3><p>{d}</p></article>' for f, t, d in b[1:])
tars += f'<article class="tar t-lima revela"><h3>¿Quieres vender tu terreno?</h3><p>Una parcela cuidada se vende antes y mejor.</p><a class="btn btn-verde" href="{WA}">Cuéntanos {FL}</a></article>'
pagina(4, "Verde vivo y cercana", css4, f"""
<header class="cab"><div class="wrap"><img src="{I}logo-horizontal.svg" alt="Gestión Integral de Parcelas"><ul>{NAV}</ul><a class="btn btn-verde" href="{WA}">{WA_SVG}WhatsApp</a></div></header>
<section class="hero"><div class="wrap"><div class="entra"><h1>{H1}</h1><p>{FRASE}</p><div class="acc"><a class="btn btn-verde" href="{WA}">{WA_SVG}Pide presupuesto</a><a class="btn btn-blanco" href="tel:+34695191696">Llamar al {TEL}</a></div></div>
<div class="foto entra" style="--d:.2s"><img src="{I}cortacesped-empuje.jpg" alt="Jardinero cortando el césped" fetchpriority="high"><span class="pegatina">{ETQ}</span></div></div></section>
<section class="serv" id="servicios"><div class="wrap"><h2 class="revela">Lo que podemos hacer por tu parcela</h2><div class="bento">{tars}</div></div></section>""")
print("ok")
