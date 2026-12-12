// Entrada con maleza: los lados están llenos de hierbas y ramas; al bajar se "podan" y queda el logo limpio.
// Todo depende de cuánto has bajado, así que si vuelves a subir la maleza vuelve a crecer.
(() => {
  const intro = document.querySelector('.intro');
  const lienzo = intro && intro.querySelector('canvas');
  if (!intro || !lienzo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = lienzo.getContext('2d');
  const cab = document.querySelector('.cab');
  let W = 0, H = 0, dpr = 1, matas = [], recortes = [];

  // Números aleatorios repetibles: la maleza sale igual cada vez
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
  const entre = (a, b) => a + azar() * (b - a);
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const VERDES = ['#0E3B1F', '#164A27', '#1F5A33', '#2C6B40', '#3E7A35', '#4F8A2E', '#5E9A35'];
  const SECOS = ['#A89A5C', '#B9A66A', '#8E8348'];

  function crear() {
    semilla = 7; matas = [];
    const movil = W < 700;
    const ancho = movil ? W * 0.34 : Math.min(W * 0.36, 560);
    const n = movil ? 70 : 130;
    for (const lado of [-1, 1]) {
      const x0 = lado < 0 ? 0 : W;
      // Hierbas que salen del suelo, más altas y densas pegadas al borde
      for (let i = 0; i < n; i++) {
        const d = Math.pow(azar(), 1.6) * ancho;              // distancia al borde
        const alto = H * entre(0.35, 1.0) * (1 - d / ancho * 0.7);
        matas.push({
          tipo: 'hoja', x: x0 - lado * d, y: H + 4, largo: alto,
          ang: -Math.PI / 2 - lado * entre(0.02, 0.3),   // se inclinan hacia el centro
          curva: lado * -entre(0.05, 0.35), grosor: entre(4, movil ? 9 : 13),
          color: azar() < 0.12 ? SECOS[(azar() * 3) | 0] : VERDES[(azar() * VERDES.length) | 0],
          fase: entre(0, 6.28), corte: 0.08 + (1 - d / ancho) * 0.08 + azar() * 0.42, espiga: azar() < 0.1
        });
      }
      // Ramas que salen del lateral hacia dentro
      const nr = movil ? 16 : 26;
      for (let i = 0; i < nr; i++) {
        const y = entre(H * 0.04, H * 0.92);
        matas.push({
          tipo: 'rama', x: x0 + lado * 6, y, largo: entre(ancho * 0.6, ancho * 1.25),
          ang: (lado < 0 ? 0 : Math.PI) + entre(-0.5, 0.5), curva: entre(-0.35, 0.35), grosor: entre(3, 6),
          color: VERDES[(azar() * 4) | 0], hojas: (entre(5, 10)) | 0, fase: entre(0, 6.28), corte: entre(0.06, 0.5)
        });
      }
    }
    if (intro.dataset.variante === 'hiedra') crearHiedra(movil, ancho);
    // Primero las de atrás (claras), luego las de delante (oscuras)
    matas.sort((a, b) => (a.tipo === 'hiedra') - (b.tipo === 'hiedra') || VERDES.indexOf(b.color) - VERDES.indexOf(a.color));
  }

  const HIEDRA = ['#0F3A1C', '#164A25', '#1D5A2C', '#26683A', '#2F7638'];
  function crearHiedra(movil, ancho) {
    const n = movil ? 8 : 24;
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1;
      const arriba = azar() < 0.35;                         // unas cuelgan desde arriba, otras trepan por el lateral
      let x = lado < 0 ? entre(-10, ancho * 0.5) : W - entre(-10, ancho * 0.5);
      let y = arriba ? -10 : entre(H * 0.15, H + 10);
      if (!arriba) x = lado < 0 ? -8 : W + 8;
      let a = arriba ? Math.PI / 2 + lado * -entre(0.1, 0.6) : (lado < 0 ? 0 : Math.PI) + entre(-0.9, 0.4) * (lado < 0 ? 1 : -1) - 0.4;
      const pasos = movil ? 34 : 48, paso = (arriba ? H * 0.95 : ancho * 1.5) / pasos;
      const pts = [[x, y]], hojas = [], zarcillos = [];
      const ondas = entre(0.25, 0.6), fase = entre(0, 6.28);
      for (let k = 1; k <= pasos; k++) {
        a += Math.sin(k * ondas + fase) * 0.22 + entre(-0.08, 0.08);
        // que no invada demasiado el centro
        const cx = (x - W / 2) / (W / 2);
        if (Math.abs(cx) < 0.35) a += (cx > 0 ? -1 : 1) * 0 + (lado < 0 ? Math.PI - a : -a) * 0.08;
        x += Math.cos(a) * paso; y += Math.sin(a) * paso; pts.push([x, y]);
        if (k % 2 === 0) hojas.push({ k, lado: (k / 2) % 2 ? 1 : -1, tam: entre(movil ? 9 : 12, movil ? 16 : 24), giro: entre(-0.5, 0.5),
          color: HIEDRA[(azar() * HIEDRA.length) | 0], clara: azar() < 0.18 });
        if (azar() < 0.07) zarcillos.push({ k, lado: azar() < 0.5 ? 1 : -1, r: entre(6, 12) });
      }
      matas.push({ tipo: 'hiedra', pts, hojas, zarcillos, color: '#3B5A2A', grosor: entre(2, 3.5), corte: entre(0.04, 0.5), fase: entre(0, 6.28), x: pts[0][0] });
    }
  }
  function hojaHiedra(x, y, tam, ang, color, alfa, clara) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alfa;
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0);
    // hoja de hiedra: cinco lóbulos
    const L = [[-0.95, 0.55], [-0.6, 0.35], [-0.3, 0.75], [0, 0.45], [0, 1.15], [0, 0.45], [0.3, 0.75], [0.6, 0.35], [0.95, 0.55]];
    let prev = [0, 0];
    for (let i = 0; i < L.length; i++) {
      const [ax, r] = L[i]; const px = Math.sin(ax * 1.4) * tam * r, py = -Math.cos(ax * 1.4) * tam * r * 0.9 - tam * 0.1;
      ctx.quadraticCurveTo((prev[0] + px) / 2 * 1.15, (prev[1] + py) / 2 * 1.15, px, py); prev = [px, py];
    }
    ctx.quadraticCurveTo(prev[0] * 0.6, prev[1] * 0.2, 0, 0);
    ctx.fill();
    if (clara) { ctx.strokeStyle = '#9DBA74'; ctx.lineWidth = 1.4; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,235,200,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -tam * 0.85); ctx.stroke();
    ctx.restore();
  }
  function hiedra(m, queda, viento, c) {
    const n = m.pts.length - 1, hasta = Math.max(0, Math.round(n * queda));
    const pt = k => { const [x, y] = m.pts[k]; const w = Math.sin(m.fase + k * 0.3) * viento * k * 0.6; return [x + w, y + w * 0.5]; };
    ctx.globalAlpha = 1; ctx.strokeStyle = m.color; ctx.lineWidth = m.grosor; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (hasta > 0) { ctx.beginPath(); ctx.moveTo(...pt(0)); for (let k = 1; k <= hasta; k++) ctx.lineTo(...pt(k)); ctx.stroke(); }
    for (const z of m.zarcillos) if (z.k <= hasta) {
      const [x, y] = pt(z.k); ctx.lineWidth = 1.2; ctx.beginPath();
      for (let t = 0; t < 14; t++) { const r = z.r * (1 - t / 14), an = t * 0.75 * z.lado; ctx.lineTo(x + Math.cos(an) * r + z.lado * (14 - t), y + Math.sin(an) * r); }
      ctx.stroke(); ctx.lineWidth = m.grosor;
    }
    for (const h of m.hojas) {
      const k = Math.min(h.k, n), [x, y] = pt(k), [x2, y2] = pt(Math.max(0, k - 1));
      const dir = Math.atan2(y - y2, x - x2) + h.lado * 1.2 + h.giro;
      if (k <= hasta) hojaHiedra(x, y, h.tam, dir + Math.PI / 2, h.color, 1, h.clara);
      else if (c < 1) {                                      // las hojas cortadas caen dando vueltas
        const v = Math.min(1, (k - hasta) / n * 0.6 + c * 0.9);
        hojaHiedra(x + h.lado * v * 60, y + v * v * 420, h.tam, dir + v * 5 * h.lado, h.color, Math.max(0, 1 - v * 1.3), h.clara);
      }
    }
  }

  // Recorre una hoja curva: devuelve puntos [x, y, ángulo] desde la raíz
  function camino(m, largo, viento, pasos) {
    const pts = [[m.x, m.y, m.ang]]; let x = m.x, y = m.y;
    for (let i = 1; i <= pasos; i++) {
      const a = m.ang + (m.curva + viento) * (i / pasos);
      x += Math.cos(a) * largo / pasos; y += Math.sin(a) * largo / pasos; pts.push([x, y, a]);
    }
    return pts;
  }

  function hoja(m, largo, viento, alfa) {
    if (largo < 2) return;
    const pts = camino(m, largo, viento, 10), izq = [], der = [];
    pts.forEach(([x, y, a], i) => {
      const t = i / (pts.length - 1), g = m.grosor * (1 - t * 0.92) * 0.5;
      const nx = -Math.sin(a), ny = Math.cos(a);
      izq.push([x + nx * g, y + ny * g]); der.push([x - nx * g, y - ny * g]);
    });
    ctx.globalAlpha = alfa; ctx.fillStyle = m.color; ctx.beginPath();
    ctx.moveTo(izq[0][0], izq[0][1]);
    for (const p of izq) ctx.lineTo(p[0], p[1]);
    for (let i = der.length - 1; i >= 0; i--) ctx.lineTo(der[i][0], der[i][1]);
    ctx.closePath(); ctx.fill();
    if (m.espiga && alfa > 0) {           // espiga seca en la punta
      const [x, y, a] = pts[pts.length - 1];
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#B9A66A';
      ctx.beginPath(); ctx.ellipse(10, 0, 14, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }

  function rama(m, largo, viento, alfa) {
    if (largo < 2) return;
    ctx.globalAlpha = alfa; ctx.strokeStyle = m.color; ctx.lineCap = 'round'; ctx.lineWidth = m.grosor;
    ctx.beginPath(); ctx.moveTo(m.x, m.y);
    const pasos = 10; let px = m.x, py = m.y, a = m.ang;
    const puntos = [];
    for (let i = 1; i <= pasos; i++) {
      a += (m.curva + viento) / pasos;
      px += Math.cos(a) * largo / pasos; py += Math.sin(a) * largo / pasos;
      ctx.lineTo(px, py); puntos.push([px, py, a]);
    }
    ctx.stroke();
    // hojitas a lo largo de la rama
    ctx.fillStyle = m.color;
    for (let k = 0; k < m.hojas; k++) {
      const p = puntos[Math.min(puntos.length - 1, ((k + 1) / (m.hojas + 1) * puntos.length) | 0)];
      const lado = k % 2 ? 1 : -1, tam = 9 + (k * 7) % 9;
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2] + lado * 0.9);
      ctx.beginPath(); ctx.ellipse(tam, 0, tam, tam * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }

  function dibujar(p, tiempo) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const m of matas) {
      const c = suave(Math.max(0, m.corte - 0.05), Math.max(0, m.corte - 0.05) + 0.24, p);             // 0 entera, 1 podada
      const queda = 1 - c;                                      // se poda entera: no queda nada
      const viento = Math.sin(tiempo / 1400 + m.fase) * 0.06 * (1 - c);
      const largo = m.largo * queda;
      if (m.tipo === 'hiedra') { if (c < 1) hiedra(m, 1 - c, viento * 0.5, c); continue; }
      if (m.tipo === 'hoja') hoja(m, largo, viento, 1); else rama(m, largo, viento, 1);
      // El trozo cortado sale volando y cae
      if (c > 0 && c < 1) {
        const v = c;                                            // avance del vuelo
        const fin = camino(m, largo, viento, 10).pop(); const cx = fin[0], cy = fin[1];
        const dir = m.x < W / 2 ? 1 : -1;
        const trozo = { ...m, x: cx + dir * v * 140, y: cy - v * 90 + v * v * 380, largo: m.largo * (1 - queda) * 0.8,
          ang: fin[2] + dir * v * 3.2, x0: 0, grosor: m.grosor * 0.9 };
        if (m.tipo === 'hoja') hoja(trozo, trozo.largo, 0, 1 - v); else rama({ ...trozo, hojas: 2 }, trozo.largo, 0, 1 - v);
      }
    }
    ctx.globalAlpha = 1;
  }

  let progreso = -1, pedido = false;
  function leer() {
    const r = intro.getBoundingClientRect();
    const recorrido = intro.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / (recorrido * 0.8)));
  }
  let suavizado = 0;
  const LIMPIO = 0.76;                                     // a partir de aquí ya no queda maleza
  function bucle(t) {
    // La poda sigue al scroll con retraso, para que sea suave aunque se baje de golpe
    const objetivo = leer();
    suavizado += (objetivo - suavizado) * (objetivo > suavizado + 0.3 ? 0.07 : 0.045);
    if (Math.abs(objetivo - suavizado) < 0.001) suavizado = objetivo;
    const p = suavizado;
    // La página no sigue hasta que la poda ha terminado: si se baja de golpe, se espera al final de la entrada
    const limite = intro.offsetTop + intro.offsetHeight - innerHeight;
    if (p < LIMPIO && scrollY > limite + 2) scrollTo({ top: limite, behavior: 'instant' });
    intro.style.setProperty('--p', p.toFixed(3));
    if (cab) cab.classList.toggle('oculta-intro', p < 0.85 && intro.getBoundingClientRect().bottom > 0);
    if (p < 1) dibujar(p, t); else if (progreso < 1) ctx.clearRect(0, 0, W, H);
    progreso = p;
    requestAnimationFrame(bucle);
  }
  function medir() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (w === W && h === H && matas.length) return;   // la barra del móvil no rehace la maleza
    W = w; H = h;
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    crear();
  }
  addEventListener('resize', medir);
  medir();
  intro.classList.add('activa');
  requestAnimationFrame(bucle);
})();
