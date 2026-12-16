// Entrada que cambia con la estación. Al bajar se hace el trabajo de la época y queda el logo limpio:
//   invierno: podamos las ramas · otoño: soplamos las hojas · primavera: segamos el césped · verano: limpiamos la piscina
// Todo depende de cuánto has bajado: si vuelves a subir, vuelve a estar como al principio.
(() => {
  const raiz = document.documentElement;
  const AUTO = raiz.hasAttribute('data-intro-auto'); // versión de revisión: se poda sola en unos 3 s, una sola pantalla
  let t0 = null;
  const intro = document.querySelector('.intro');
  const lienzo = intro && intro.querySelector('canvas');
  let ctx = null, suavizado = 0;
  const T = window.GIP_TEMPORADAS;
  const ESTACIONES = ['invierno', 'otono', 'primavera', 'verano'];
  const PISTA = { invierno: 'Baja y podamos', otono: 'Baja y quitamos las hojas', primavera: 'Baja y segamos', verano: 'Baja y dejamos la piscina lista' };
  const API = raiz.dataset.api || 'api/';
  // Solo la vista previa del panel (data-previa) hace caso a la URL; en la web manda el panel
  const q = new URLSearchParams(raiz.hasAttribute('data-previa') ? location.search : '');
  const hoy = /^\d{4}-\d{2}-\d{2}$/.test(q.get('hoy') || '') ? new Date(q.get('hoy') + 'T12:00:00Z') : new Date();
  let cfg = T ? T.porDefecto() : null;
  let anim = 'invierno';

  // Qué se enseña: lo que diga la URL (vista previa) o lo que toque hoy según el calendario del panel
  function elegir() {
    if (!cfg) return null;
    const e = q.get('e'), c = q.get('campana');
    if (c) { const x = (cfg.campanas || []).find(x => x.id === c); if (x) { const d = new Date(x.desde + 'T12:00:00Z'); return T.heredar(cfg, x, hoy >= d && hoy <= new Date(x.hasta + 'T12:00:00Z') ? hoy : d); } }
    if (ESTACIONES.includes(e) && cfg.estaciones[e]) return { tipo: 'estacion', id: e, ...cfg.estaciones[e] };
    return T.activa(cfg, hoy);
  }
  function aplicar() {
    const act = elegir();
    const paleta = act ? act.paleta : 'invierno', nueva = act ? act.animacion : 'invierno';
    raiz.dataset.estacion = paleta;
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = getComputedStyle(raiz).getPropertyValue('--fondo').trim() || tc.content;
    const cambia = nueva !== anim; anim = nueva;
    if (caja) caja.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', act && act.tipo === 'estacion' && x.dataset.e === act.id));
    ponerPista(); pintarBloque(act);
    if (ctx && cambia) crear();
  }

  // Bloque «Prepárate para…» con foto y botones de WhatsApp, correo y llamar
  const ICONO_WA = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>', ICONO_TEL = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>';
  const ICONO_MAIL = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm0 1 8 7 8-7"/></svg>';
  function pintarBloque(act) {
    const sec = document.getElementById('temporada');
    if (!sec) return;
    if (!act || !act.mostrar || !act.titulo) { sec.hidden = true; return; }
    const serv = T.SERVICIOS[act.potenciar] || { nombre: '' };
    const msg = act.mensaje || '';
    const wa = 'https://wa.me/34695191696?text=' + encodeURIComponent(msg);
    const mail = 'mailto:gestionintegraldeparcelas@gmail.com?subject=' + encodeURIComponent('Presupuesto: ' + serv.nombre) + '&body=' + encodeURIComponent(msg);
    sec.innerHTML = '<div class="wrap"><div class="temporada-caja"><div class="temporada-foto"><img alt="" loading="lazy" decoding="async"></div>'
      + '<div class="temporada-txt"><h2 id="temporada-t"></h2><p class="lead"></p><div class="temporada-acc">'
      + `<a class="btn btn-lima" href="${wa}">${ICONO_WA}Pedir por WhatsApp</a>`
      + `<a class="btn btn-claro" href="${mail}">${ICONO_MAIL}Pedir por correo</a>`
      + `<a class="btn btn-claro" href="tel:+34695191696">${ICONO_TEL}Llamar</a></div></div></div></div>`;
    sec.querySelector('h2').textContent = act.titulo;
    sec.querySelector('p').textContent = act.texto || '';
    const img = sec.querySelector('img'); img.src = act.foto || serv.foto || ''; img.alt = serv.nombre;
    sec.hidden = false;
  }

  // Selector (solo en la vista previa: data-selector en <html>)
  let caja = null;
  if (raiz.hasAttribute('data-selector')) {
    caja = document.createElement('div');
    caja.className = 'selector-estacion'; caja.setAttribute('role', 'group'); caja.setAttribute('aria-label', 'Estación del año');
    caja.innerHTML = '<span>Estación</span>' + [['invierno', 'Invierno'], ['otono', 'Otoño'], ['primavera', 'Primavera'], ['verano', 'Verano']]
      .map(([k, t]) => `<button type="button" data-e="${k}" aria-pressed="false">${t}</button>`).join('');
    caja.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      q.set('e', b.dataset.e); q.delete('campana');
      history.replaceState(null, '', '?' + q.toString());
      aplicar(); if (ctx) { crear(); scrollTo({ top: 0, behavior: 'instant' }); suavizado = 0; }
    });
    document.body.append(caja);
  }
  function ponerPista() {
    const p = intro && intro.querySelector('.intro-pista');
    if (p && p.firstChild && p.firstChild.nodeType === 3) p.firstChild.nodeValue = AUTO ? 'Baja y conócenos' : PISTA[anim] || ((window.GIP_ANIMACIONES || []).find(a => a.id === anim) || {}).pista || 'Baja y lo dejamos limpio';
  }
  aplicar();
  // La configuración que se guarda en el panel
  // Con la entrada automática no se empieza a dibujar hasta saber la animación que eligió el panel (si no, se veían dos seguidas)
  const usar = v => { if (!v || !v.estaciones) return; const base = T.porDefecto(); cfg = { estaciones: { ...base.estaciones, ...v.estaciones }, campanas: v.campanas || [] }; aplicar(); };
  let listo = !T;
  if (T && 'GIP_TEMPORADAS_GUARDADAS' in window) {
    // Ya viene en el script de la cabecera (api/?r=entrada): colores y animación buenos desde el principio, sin esperar
    usar(window.GIP_TEMPORADAS_GUARDADAS); listo = true;
  } else if (T) {
    setTimeout(() => { listo = true; }, 2500);
    fetch(API + '?r=temporadas', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => usar(d && d.valor))
      .catch(() => {}).finally(() => { listo = true; });
  }

  // Animación apagada desde el panel: queda la foto con el logo, quieta; la cabecera aparece al bajar, como siempre
  if (intro && raiz.dataset.entrada === 'no' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cab = document.querySelector('.cab');
    const mira = () => cab && !AUTO && cab.classList.toggle('oculta-intro', intro.getBoundingClientRect().bottom > innerHeight * 0.35);
    addEventListener('scroll', mira, { passive: true }); mira();
    return;
  }
  if (!intro || !lienzo || raiz.dataset.entrada === 'no' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ctx = lienzo.getContext('2d');
  const cab = document.querySelector('.cab');
  let W = 0, H = 0, dpr = 1, piezas = [], extra = {};

  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
  const entre = (a, b) => a + azar() * (b - a);
  const elige = l => l[(azar() * l.length) | 0];
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const movil = () => W < 700;

  // ---------------------------------------------------------------- INVIERNO: ramas nevadas que se podan, nieve cayendo y en el suelo
  const CORTEZA = ['#4B3A2E', '#5A4636', '#3E3027', '#66503D'];
  const NIEVE = '#F2F5F1', NIEVE_SOMBRA = '#D9E2DD';
  function crearInvierno() {
    const n = movil() ? 12 : 22;
    const ramas = [];
    function crecer(x, y, ang, largo, grosor, nivel, color) {
      const x2 = x + Math.cos(ang) * largo, y2 = y + Math.sin(ang) * largo;
      const nodo = { x, y, x2, y2, grosor, color, hijos: [], corte: nivel === 1 ? entre(0.08, 0.5) : Infinity, yema: nivel >= 4 && azar() < 0.4,
        nieve: nivel <= 4 && Math.abs(Math.cos(ang)) > 0.3 && azar() < 0.85, copo: nivel >= 3 && azar() < 0.35 };
      if (nivel < (movil() ? 4 : 5) && largo > 12) {
        const k = nivel === 0 ? 3 : 2 + (azar() < 0.45 ? 1 : 0);
        for (let i = 0; i < k; i++) {
          const giro = (i - (k - 1) / 2) * entre(0.35, 0.65) + entre(-0.15, 0.15);
          nodo.hijos.push(crecer(x2, y2, ang + giro, largo * entre(0.62, 0.78), grosor * 0.66, nivel + 1, color));
        }
      }
      return nodo;
    }
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1;
      const arriba = azar() < 0.5;
      const x = lado < 0 ? -6 : W + 6;
      const y = arriba ? entre(-30, H * 0.3) : entre(H * 0.15, H * 0.9);
      const ang = (lado < 0 ? 0 : Math.PI) + lado * -1 * (arriba ? entre(-0.6, 0.1) : entre(-0.35, 0.45));
      const largo = Math.min(W, H) * entre(0.14, 0.23) * (movil() ? 0.9 : 1);
      const r = crecer(x, y, ang, largo, entre(10, 20) * (movil() ? 0.7 : 1), 0, elige(CORTEZA));
      r.corte = entre(0.5, 0.64);
      ramas.push(r);
    }
    // también desde arriba, colgando
    for (let i = 0; i < (movil() ? 3 : 5); i++) {
      const r = crecer(entre(W * 0.05, W * 0.95), -10, Math.PI / 2 + entre(-0.5, 0.5), Math.min(W, H) * entre(0.1, 0.16), entre(8, 14), 1, elige(CORTEZA));
      r.corte = entre(0.2, 0.5); ramas.push(r);
    }
    piezas = ramas;
    extra.copos = [];
    for (let i = 0; i < (movil() ? 90 : 180); i++) extra.copos.push({ x: entre(0, W), y: entre(0, H), r: entre(1.2, 3.4), v: entre(0.02, 0.06), fase: entre(0, 6.28), deriva: entre(10, 40) });
    // montones de nieve en el suelo
    extra.suelo = [];
    for (let x = -40; x <= W + 40; x += movil() ? 30 : 40) extra.suelo.push([x, H - (movil() ? 70 : 110) - Math.sin(x / 170) * 22 - Math.sin(x / 61 + 1) * 8 - (azar() * 6)]);
    extra.cortes = [];
  }
  function trazoRama(n) {
    ctx.strokeStyle = n.color; ctx.lineWidth = Math.max(1, n.grosor); ctx.beginPath(); ctx.moveTo(n.x, n.y);
    const mx = (n.x + n.x2) / 2 + (n.y2 - n.y) * 0.08, my = (n.y + n.y2) / 2 - (n.x2 - n.x) * 0.08;
    ctx.quadraticCurveTo(mx, my, n.x2, n.y2); ctx.stroke();
    if (n.nieve) {                                            // nieve posada encima de la rama
      const g = Math.max(1, n.grosor);
      ctx.strokeStyle = NIEVE_SOMBRA; ctx.lineWidth = g * 0.75;
      ctx.beginPath(); ctx.moveTo(n.x, n.y - g * 0.45); ctx.quadraticCurveTo(mx, my - g * 0.5, n.x2, n.y2 - g * 0.4); ctx.stroke();
      ctx.strokeStyle = NIEVE; ctx.lineWidth = g * 0.6;
      ctx.beginPath(); ctx.moveTo(n.x, n.y - g * 0.6); ctx.quadraticCurveTo(mx, my - g * 0.65, n.x2, n.y2 - g * 0.55); ctx.stroke();
    }
    if (n.copo) { ctx.fillStyle = NIEVE; ctx.beginPath(); ctx.arc(n.x2, n.y2 - n.grosor * 0.5, Math.max(2.4, n.grosor * 1.3), 0, 6.283); ctx.fill(); }
    else if (n.yema) { ctx.fillStyle = '#8B6B4F'; ctx.beginPath(); ctx.arc(n.x2, n.y2, Math.max(1.6, n.grosor * 0.9), 0, 6.283); ctx.fill(); }
  }
  function rama(n, p, entera) {
    if (!entera && p >= n.corte) {
      const v = (p - n.corte) / 0.22; if (v >= 1) return;
      // al cortar, la nieve de la rama sale despedida en una nube
      ctx.save(); ctx.fillStyle = NIEVE;
      for (let i = 0; i < 10; i++) { const a = i * 0.63 + n.x; ctx.globalAlpha = (1 - v) * 0.9; ctx.beginPath(); ctx.arc(n.x + Math.cos(a) * v * 60, n.y + Math.sin(a) * v * 40 + v * v * 80, 2.5 + (i % 3), 0, 6.283); ctx.fill(); }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = 1 - v * v;
      const giro = (n.x2 > n.x ? 1 : -1) * v * 1.6;
      ctx.translate(n.x, n.y + v * v * H * 0.7); ctx.rotate(giro); ctx.translate(-n.x, -n.y);
      rama(n, p, true); ctx.restore(); return;
    }
    trazoRama(n);
    for (const h of n.hijos) rama(h, p, entera);
  }
  function dibujarInvierno(p, t) {
    ctx.lineCap = 'round';
    const viento = Math.sin(t / 1800) * 0.004;
    for (const r of piezas) { ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(viento * (r.x < W / 2 ? 1 : -1)); ctx.translate(-r.x, -r.y); rama(r, p, false); ctx.restore(); }
    // nieve en el suelo: se retira al final, cuando ya está todo podado
    const suelo = 1 - suave(0.56, 0.74, p);
    if (suelo > 0) {
      const baja = (1 - suelo) * 90;
      ctx.globalAlpha = 1; ctx.fillStyle = NIEVE_SOMBRA; ctx.beginPath(); ctx.moveTo(-40, H + 10);
      for (const [x, y] of extra.suelo) ctx.lineTo(x, y + baja - 6);
      ctx.lineTo(W + 40, H + 10); ctx.fill();
      ctx.fillStyle = NIEVE; ctx.beginPath(); ctx.moveTo(-40, H + 10);
      for (const [x, y] of extra.suelo) ctx.lineTo(x, y + baja);
      ctx.lineTo(W + 40, H + 10); ctx.fill();
    }
    // copos cayendo despacio
    const copos = 1 - suave(0.6, 0.76, p);
    if (copos > 0) {
      ctx.fillStyle = NIEVE;
      for (const c of extra.copos) {
        const y = (c.y + t * c.v) % (H + 20) - 10, x = c.x + Math.sin(t / 1600 + c.fase) * c.deriva;
        ctx.globalAlpha = copos * 0.9; ctx.beginPath(); ctx.arc(x, y, c.r, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- OTOÑO: hojas por todas partes que se van soplando
  const OTONO = ['#B5522B', '#C8673A', '#D9852F', '#E3A72F', '#A3432A', '#8E5A2B', '#C99A4A', '#7A4A24'];
  const formaPlatano = new Path2D('M0 -1 L.18 -.62 L.52 -.78 L.42 -.4 L.86 -.32 L.5 -.06 L.66 .22 L.26 .14 L.08 .48 L0 .32 L-.08 .48 L-.26 .14 L-.66 .22 L-.5 -.06 L-.86 -.32 L-.42 -.4 L-.52 -.78 L-.18 -.62 Z');
  const formaAlmendra = new Path2D('M0 -1 C.5 -.6 .5 .3 0 .75 C-.5 .3 -.5 -.6 0 -1 Z');
  function crearOtono() {
    const n = movil() ? 170 : 320;
    piezas = [];
    for (let i = 0; i < n; i++) {
      // más hojas en los bordes y abajo, menos en el centro (donde está el logo)
      let x, y;
      do { x = entre(-20, W + 20); y = entre(-20, H + 20); } while (azar() < 0.55 * (1 - Math.min(1, Math.abs(x - W / 2) / (W * 0.32))) * (1 - y / H * 0.6));
      piezas.push({ x, y, tam: entre(14, movil() ? 26 : 34), giro: entre(0, 6.28), color: elige(OTONO), forma: azar() < 0.6 ? formaPlatano : formaAlmendra,
        corte: 0.04 + (x / W) * 0.4 + entre(0, 0.14), fase: entre(0, 6.28), vuela: entre(0.7, 1.3) });
    }
    piezas.sort((a, b) => a.tam - b.tam);
  }
  function hojaOtono(h, x, y, giro, alfa) {
    ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(giro); ctx.scale(h.tam, h.tam);
    ctx.fillStyle = h.color; ctx.fill(h.forma);
    ctx.strokeStyle = 'rgba(60,30,15,.35)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, .7); ctx.lineTo(0, -.85); ctx.stroke();
    ctx.restore();
  }
  function dibujarOtono(p, t) {
    for (const h of piezas) {
      const v = suave(h.corte, h.corte + 0.3, p);       // 0 quieta, 1 ya se fue
      if (v >= 1) continue;
      const tiembla = Math.sin(t / 900 + h.fase) * 0.06 * (1 - v);
      const x = h.x + v * v * W * 1.1 * h.vuela, y = h.y - Math.sin(v * Math.PI) * 140 * h.vuela + v * 40;
      hojaOtono(h, x, y, h.giro + tiembla + v * 9 * h.vuela, 1 - v * v);
    }
  }

  // ---------------------------------------------------------------- PRIMAVERA: hierba alta con flores que se siega
  const HIERBA = ['#4E6B2E', '#5E7E35', '#6E8F3C', '#7D9E45', '#5A7432', '#8AA84E'];
  const FLORES = ['#F2577C', '#F7C948', '#F4EEE2', '#E98AA4'];
  function crearPrimavera() {
    const n = movil() ? 260 : 520;
    piezas = [];
    for (let i = 0; i < n; i++) {
      const x = entre(-10, W + 10);
      const centro = 1 - Math.min(1, Math.abs(x - W / 2) / (W * 0.5));
      const alto = H * entre(0.22, 0.62) * (1 - centro * 0.45);
      piezas.push({ x, largo: alto, ang: -Math.PI / 2 + entre(-0.22, 0.22), curva: entre(-0.3, 0.3), grosor: entre(3, movil() ? 6 : 8),
        color: elige(HIERBA), fase: entre(0, 6.28), corte: 0.06 + (x / W) * 0.5 + entre(0, 0.04),
        flor: azar() < 0.12 ? elige(FLORES) : null });
    }
    piezas.sort((a, b) => HIERBA.indexOf(a.color) - HIERBA.indexOf(b.color));
    extra.recortes = [];
    for (let i = 0; i < (movil() ? 60 : 120); i++) extra.recortes.push({ x: entre(0, W), alto: entre(0.2, 0.6), fase: entre(0, 6.28), color: elige(HIERBA) });
  }
  function brizna(m, largo, viento, alfa, x0, y0) {
    if (largo < 2) return;
    const pasos = 8; let x = x0, y = y0; const izq = [], der = [];
    for (let i = 0; i <= pasos; i++) {
      const tt = i / pasos, a = m.ang + (m.curva + viento) * tt;
      if (i) { x += Math.cos(a) * largo / pasos; y += Math.sin(a) * largo / pasos; }
      const g = m.grosor * (1 - tt * 0.9) * 0.5, nx = -Math.sin(a), ny = Math.cos(a);
      izq.push([x + nx * g, y + ny * g]); der.push([x - nx * g, y - ny * g]);
    }
    ctx.globalAlpha = alfa; ctx.fillStyle = m.color; ctx.beginPath(); ctx.moveTo(...izq[0]);
    for (const q of izq) ctx.lineTo(...q);
    for (let i = der.length - 1; i >= 0; i--) ctx.lineTo(...der[i]);
    ctx.fill();
    return [x, y];
  }
  function dibujarPrimavera(p, t) {
    // franjas del césped recién segado: aparecen detrás de la siega y se van al final
    const siega = Math.min(1, Math.max(0, (p - 0.06) / 0.52));      // por dónde va la siega (0 a 1 del ancho)
    const franjas = 1 - suave(0.5, 0.7, p);
    if (franjas > 0 && siega > 0) {
      const alto = H * 0.09, banda = movil() ? 60 : 110;
      for (let x = 0, i = 0; x < siega * W; x += banda, i++) {
        ctx.globalAlpha = franjas * 0.55; ctx.fillStyle = i % 2 ? '#7D9E45' : '#6E8F3C';
        ctx.fillRect(x, H - alto, Math.min(banda, siega * W - x), alto);
      }
    }
    for (const m of piezas) {
      const c = suave(m.corte, m.corte + 0.06, p);
      const viento = Math.sin(t / 1300 + m.fase + m.x / 200) * 0.08 * (1 - c);
      const queda = m.largo * (1 - c);
      const punta = brizna(m, queda, viento, 1, m.x, H + 4);
      if (m.flor && c < 0.5 && punta) { ctx.globalAlpha = 1 - c * 2; flor(punta[0], punta[1], m.flor, m.grosor * 1.4); }
      if (c > 0 && c < 1) {                                       // lo cortado sale despedido hacia atrás
        const v = c, dx = -v * 160 - 40 * v * v, dy = -Math.sin(v * Math.PI) * 120 + v * v * 200;
        brizna({ ...m, grosor: m.grosor * 0.8 }, m.largo * 0.5, v * 3, 1 - v, m.x + dx, H - 40 - m.largo * 0.3 + dy);
      }
    }
    // recortes que saltan justo en la línea de siega
    if (siega > 0 && siega < 1) for (const r of extra.recortes) {
      const lx = siega * W, d = (r.x % 200) / 200;
      const x = lx - d * 220, y = H - 20 - Math.sin(d * Math.PI) * H * 0.18 * r.alto - Math.sin(t / 200 + r.fase) * 4;
      ctx.globalAlpha = (1 - d) * 0.9; ctx.fillStyle = r.color; ctx.fillRect(x, y, 6, 2.5);
    }
    ctx.globalAlpha = 1;
  }
  function flor(x, y, color, r) {
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r, r * 0.6, a, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = '#E3A72F'; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, 6.283); ctx.fill();
  }

  // ---------------------------------------------------------------- VERANO: agua de piscina con hojas flotando que se recogen
  const FLOTANTES = ['#6E8F3C', '#8E5A2B', '#B5522B', '#5A7432', '#C99A4A'];
  function crearVerano() {
    const n = movil() ? 46 : 90;
    piezas = [];
    for (let i = 0; i < n; i++) {
      let x, y;
      do { x = entre(0, W); y = entre(0, H); } while (Math.abs(x - W / 2) < W * 0.18 && Math.abs(y - H / 2) < H * 0.2 && azar() < 0.8);
      piezas.push({ x, y, tam: entre(9, movil() ? 18 : 24), giro: entre(0, 6.28), color: elige(FLOTANTES), forma: azar() < 0.7 ? formaAlmendra : formaPlatano,
        fase: entre(0, 6.28), corte: 0.06 + (x / W) * 0.4 + entre(0, 0.06) });
    }
    extra.ondas = [];
    for (let i = 0; i < (movil() ? 6 : 10); i++) extra.ondas.push({ y: entre(0, H), amp: entre(6, 18), lon: entre(140, 320), vel: entre(0.3, 0.8), fase: entre(0, 6.28) });
  }
  function dibujarVerano(p, t) {
    const agua = 1 - suave(0.5, 0.74, p);
    if (agua > 0) {
      // agua turquesa con reflejos que se mueven
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(76,201,192,.34)'); g.addColorStop(1, 'rgba(26,120,140,.46)');
      ctx.globalAlpha = agua; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(236,250,246,.6)'; ctx.lineWidth = 1.5;
      for (const o of extra.ondas) {
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 16) {
          const y = o.y + Math.sin(x / o.lon * 6.28 + t / 1000 * o.vel + o.fase) * o.amp + Math.sin(x / 90 + t / 700) * 2;
          x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.globalAlpha = agua * 0.28; ctx.stroke();
      }
    }
    // la corriente del skimmer se lleva las hojas hacia la pared de la izquierda
    for (const h of piezas) {
      const v = suave(h.corte, h.corte + 0.22, p);
      if (v >= 1) continue;
      const flota = Math.sin(t / 1100 + h.fase) * 4, deriva = Math.sin(t / 2600 + h.fase) * 8;
      const x = h.x + deriva + (-60 - h.x) * v * v, y = h.y + flota + (H * 0.55 - h.y) * v * v * 0.5;
      ctx.save(); ctx.globalAlpha = 1 - v * v; ctx.translate(x, y); ctx.rotate(h.giro + Math.sin(t / 1500 + h.fase) * 0.2 + v * 3); ctx.scale(h.tam, h.tam);
      ctx.fillStyle = h.color; ctx.fill(h.forma); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  const MODOS = { invierno: [crearInvierno, dibujarInvierno], otono: [crearOtono, dibujarOtono], primavera: [crearPrimavera, dibujarPrimavera], verano: [crearVerano, dibujarVerano] };
  // Las animaciones nuevas (animaciones-nuevas.js) van por módulo; las 4 de siempre, por MODOS
  let modulo = null, estadoMod = null;
  function crear() {
    modulo = MODOS[anim] ? null : (window.GIP_ANIMACIONES || []).find(a => a.id === anim) || null;
    if (!modulo && !MODOS[anim]) anim = 'invierno';
    if (modulo) { estadoMod = modulo.init(W, H); return; }
    semilla = 7; extra = {}; MODOS[anim][0]();
  }
  function dibujar(p, t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (modulo) modulo.draw(ctx, W, H, p, t, estadoMod); else MODOS[anim][1](p, t);
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- scroll (igual que la entrada de siempre)
  let progreso = -1;
  const LIMPIO = 0.76;
  function leer(t) {
    if (AUTO) { if (t0 === null) t0 = t; return Math.min(1, Math.max(0, (t - t0 - 600) / 2600)); }
    const r = intro.getBoundingClientRect(), recorrido = intro.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / (recorrido * 0.8)));
  }
  function bucle(t) {
    if (AUTO && !listo) { requestAnimationFrame(bucle); return; }
    const objetivo = leer(t);
    suavizado += (objetivo - suavizado) * (objetivo > suavizado + 0.3 ? 0.07 : 0.045);
    if (Math.abs(objetivo - suavizado) < 0.001) suavizado = objetivo;
    const p = suavizado;
    const limite = intro.offsetTop + intro.offsetHeight - innerHeight;
    if (!AUTO && p < LIMPIO && scrollY > limite + 2) scrollTo({ top: limite, behavior: 'instant' });
    intro.style.setProperty('--p', p.toFixed(3));
    if (cab && !AUTO) cab.classList.toggle('oculta-intro', p < 0.85 && intro.getBoundingClientRect().bottom > 0);
    if (p < 1) dibujar(p, t); else if (progreso < 1) ctx.clearRect(0, 0, W, H);
    progreso = p;
    requestAnimationFrame(bucle);
  }
  function medir() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (w === W && h === H && piezas.length) return;
    W = w; H = h; lienzo.width = W * dpr; lienzo.height = H * dpr;
    crear();
  }
  addEventListener('resize', medir);
  medir();
  intro.classList.add('activa');
  requestAnimationFrame(bucle);
})();
