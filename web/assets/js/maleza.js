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
    // Primero las de atrás (claras), luego las de delante (oscuras)
    matas.sort((a, b) => VERDES.indexOf(b.color) - VERDES.indexOf(a.color));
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
      const c = suave(m.corte, m.corte + 0.14, p);             // 0 entera, 1 podada
      const queda = m.tipo === 'hoja' ? 1 - c * 0.9 : 1 - c;   // de la hierba queda un poco de rastrojo
      const viento = Math.sin(tiempo / 1400 + m.fase) * 0.06 * (1 - c);
      const largo = m.largo * queda;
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
  function bucle(t) {
    const p = leer();
    intro.style.setProperty('--p', p.toFixed(3));
    if (cab) cab.classList.toggle('oculta-intro', p < 0.85 && intro.getBoundingClientRect().bottom > 0);
    if (p < 1) dibujar(p, t); else if (progreso < 1) ctx.clearRect(0, 0, W, H);
    progreso = p;
    requestAnimationFrame(bucle);
  }
  function medir() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = lienzo.clientWidth; H = lienzo.clientHeight;
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    crear();
  }
  addEventListener('resize', medir);
  medir();
  intro.classList.add('activa');
  requestAnimationFrame(bucle);
})();
