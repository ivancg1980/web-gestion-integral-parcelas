// Galería de animaciones de prueba: cada tarjeta se repite sola (0 → 1 y vuelta) y se puede mover con la barra.
// Con ?a=<id> se ve una a pantalla completa y se mueve bajando, igual que la entrada de la web.
(() => {
  const ANIMS = window.GIP_ANIMACIONES || [];
  const COLORES = { Invierno: ['#E6EDF2', '#EEF3F6', '#D3E8F5'], Otoño: ['#EFE3D3', '#F4EADD', '#EED5BC'], Primavera: ['#F5F3E2', '#F9F7EA', '#FBD3DC'], Verano: ['#F5E6CC', '#F9EEDB', '#FBE5B5'] };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const foto = '<img class="foto" src="../assets/img/real/atardecer-pc-1280.jpg?v=5n" alt="" width="1280" height="800">';
  const logo = '<div class="logo"><img src="../assets/img/logo-completo.svg" alt="" width="654" height="390"></div>';
  function escena(el, a) {
    const ep = { invierno: 'Invierno', otono: 'Otoño', primavera: 'Primavera', verano: 'Verano' }[a.estacion], c = COLORES[ep] || ['#F4F8EC', '#ECEFD8', '#E3F4B8'];
    el.style.setProperty('--c-fondo', c[0]); el.style.setProperty('--c-logo', c[1]); el.style.setProperty('--c-etq', c[2]);
    el.innerHTML = foto + '<div class="velo"></div>' + logo + '<canvas aria-hidden="true"></canvas>';
    const lienzo = el.querySelector('canvas'), ctx = lienzo.getContext('2d');
    let W = 0, H = 0, dpr = 1, estado = null;
    const medir = () => { dpr = Math.min(2, devicePixelRatio || 1); const w = lienzo.clientWidth, h = lienzo.clientHeight;
      if (!w || (w === W && h === H)) return; W = w; H = h; lienzo.width = W * dpr; lienzo.height = H * dpr; estado = a.init(W, H); };
    new ResizeObserver(medir).observe(lienzo); medir();
    return { pintar(p, t) { if (!estado) medir(); if (!estado) return; el.style.setProperty('--p', p.toFixed(3));
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, lienzo.width, lienzo.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (p < 1) a.draw(ctx, W, H, p, t, estado); }, color: c };
  }
  const q = new URLSearchParams(location.search), sola = ANIMS.find(a => a.id === q.get('a'));
  // Para las capturas: window.__pinta(id, p, t)
  const escenas = {};
  window.__pinta = (id, p, t) => escenas[id] && escenas[id].pintar(p, t);

  if (sola) {
    document.getElementById('galeria').hidden = true; const c = document.getElementById('completa'); c.hidden = false;
    document.title = sola.nombre + ' · prueba';
    const sec = c.querySelector('.an-full'), es = escena(c.querySelector('.an-escena'), sola);
    escenas[sola.id] = es;
    c.querySelector('.an-full-pie h2').textContent = sola.nombre + ' · ' + sola.epoca;
    c.querySelector('.an-full-pie p').textContent = sola.desc;
    let suav = 0;
    const bucle = t => { const r = sec.getBoundingClientRect(), obj = Math.min(1, Math.max(0, -r.top / ((sec.offsetHeight - innerHeight) * 0.85)));
      suav += (obj - suav) * 0.08; if (Math.abs(obj - suav) < 0.001) suav = obj; sec.style.setProperty('--p', suav.toFixed(3)); es.pintar(suav, t); requestAnimationFrame(bucle); };
    requestAnimationFrame(bucle);
    return;
  }

  // Ninguna se reproduce sola (iba lentísimo): cada tarjeta enseña una imagen quieta y tiene su botón.
  // Solo una a la vez: al dar a una, la que estaba en marcha se para.
  let activa = null, bucleId = 0;
  const QUIETA = 0.28;
  const cartas = [];
  for (const a of ANIMS) {
    const rej = document.querySelector(`.an-rejilla[data-tipo="${a.tipo}"]`); if (!rej) continue;
    const art = document.createElement('article'); art.className = 'an-carta';
    art.innerHTML = `<div class="an-escena"></div><div class="an-txt"><div class="an-etq"><span class="ep"></span><span></span></div><h3></h3><p></p></div>
      <div class="an-mandos"><button class="btn btn-sec" type="button" data-b="play" aria-pressed="false">Reproducir</button><input type="range" min="0" max="1000" value="${QUIETA * 1000}" aria-label="Cuánto has bajado"><a class="btn btn-prim" href="?a=${a.id}">Probar a pantalla completa</a></div>`;
    art.querySelector('.ep').textContent = a.epoca; art.querySelector('.an-etq span:last-child').textContent = a.tipo;
    art.querySelector('h3').textContent = a.nombre; art.querySelector('.an-txt p').textContent = a.desc;
    rej.append(art);
    const es = escena(art.querySelector('.an-escena'), a); escenas[a.id] = es;
    const barra = art.querySelector('input'), boton = art.querySelector('[data-b]');
    const v = { es, barra, boton, t0: 0, dibujada: false };
    const quieta = () => v.es.pintar(Math.min(0.999, +barra.value / 1000), 4000);
    v.quieta = quieta;
    boton.addEventListener('click', () => activa === v ? parar() : empezar(v));
    barra.addEventListener('input', () => { if (activa === v) parar(); quieta(); });
    // la imagen quieta se pinta cuando la tarjeta aparece en pantalla (una sola vez)
    new IntersectionObserver(([en], ob) => { if (en.isIntersecting && !v.dibujada) { v.dibujada = true; requestAnimationFrame(quieta); ob.disconnect(); } }, { rootMargin: '200px' }).observe(art);
    new IntersectionObserver(([en]) => { if (!en.isIntersecting && activa === v) parar(); }).observe(art);
    cartas.push(v);
  }
  // ciclo: 5,2 s de bajada, 1,4 s limpio, 1,8 s de vuelta y 1 s tapado
  const ciclo = d => { const s = (d / 1000) % 9.4; return s < 5.2 ? s / 5.2 : s < 6.6 ? 1 : s < 8.4 ? 1 - (s - 6.6) / 1.8 : 0; };
  function empezar(v) {
    if (activa) parar();
    activa = v; v.boton.textContent = 'Pausa'; v.boton.setAttribute('aria-pressed', 'true');
    v.t0 = performance.now() - (+v.barra.value / 1000) * 5200;
    const bucle = t => { if (activa !== v) return; v.barra.value = Math.round(ciclo(t - v.t0) * 1000); v.es.pintar(Math.min(0.999, +v.barra.value / 1000), t); bucleId = requestAnimationFrame(bucle); };
    bucleId = requestAnimationFrame(bucle);
  }
  function parar() {
    if (!activa) return; cancelAnimationFrame(bucleId);
    activa.boton.textContent = 'Reproducir'; activa.boton.setAttribute('aria-pressed', 'false'); activa = null;
  }
})();
