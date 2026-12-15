// Animaciones nuevas de entrada (prueba). Cada una recibe p (0 = tapado, 1 = limpio) y t (ms, para el movimiento quieto).
// Nada de negro ni blanco puros: el más claro es #F2F5F1 y el más oscuro #16222D.
window.GIP_ANIMACIONES = (() => {
  const TAU = Math.PI * 2;
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mezcla = (a, b, k) => a + (b - a) * k;
  const azarCon = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  // ---------- piezas de dibujo compartidas ----------
  // Hoja con nervio, sombreada en dos tonos
  function hoja(ctx, x, y, largo, giro, c1, c2, alfa, ancho = 0.42) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.globalAlpha = alfa;
    const w = largo * ancho;
    ctx.beginPath(); ctx.moveTo(-largo / 2, 0);
    ctx.bezierCurveTo(-largo * 0.2, -w, largo * 0.25, -w * 0.9, largo / 2, 0);
    ctx.bezierCurveTo(largo * 0.25, w * 0.9, -largo * 0.2, w, -largo / 2, 0);
    ctx.fillStyle = c1; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-largo / 2, 0); ctx.bezierCurveTo(-largo * 0.2, -w, largo * 0.25, -w * 0.9, largo / 2, 0); ctx.closePath();
    ctx.fillStyle = c2; ctx.fill();
    if (largo > 9) { ctx.strokeStyle = rgba('#3A2414', 0.35); ctx.lineWidth = Math.max(0.6, largo / 28);
      ctx.beginPath(); ctx.moveTo(-largo / 2 - largo * 0.12, 0); ctx.lineTo(largo / 2, 0); ctx.stroke(); }
    ctx.restore();
  }
  // Copo de seis brazos
  function copo(ctx, x, y, r, giro, alfa, color = '#F2F5F1') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.globalAlpha = alfa; ctx.strokeStyle = color; ctx.lineWidth = Math.max(0.7, r / 7); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.8); ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.8); ctx.stroke(); }
    ctx.restore();
  }

  // =====================================================================================================
  // 1. ESCARCHA — invierno, recargada. El cristal de la entrada está helado, con helechos de hielo que
  //    nacen de los bordes; al bajar se limpia un círculo desde el logo hacia fuera mientras nieva fuerte.
  // =====================================================================================================
  const escarcha = {
    id: 'escarcha', estacion: 'invierno', frase: 'escarcha y ventisca', pista: 'Baja y desempañamos', nombre: 'Cristal escarchado', epoca: 'Invierno (diciembre a febrero)', tipo: 'Recargada',
    desc: 'La pantalla amanece helada: helechos de hielo crecen desde los bordes y nieva con viento. Al bajar se desempaña un círculo desde el logo, como si limpiaras el cristal con la mano.',
    init(W, H) {
      const az = azarCon(11);
      // la escarcha se pinta una vez en un lienzo aparte
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      x.fillStyle = rgba('#DCE7EE', 0.78); x.fillRect(0, 0, W, H);
      // grano helado
      for (let i = 0; i < W * H / 90; i++) { x.fillStyle = rgba(az() < 0.5 ? '#F2F5F1' : '#B9CCD9', az() * 0.35); x.fillRect(az() * W, az() * H, 1.4, 1.4); }
      // helechos de hielo: ramas a 60° que nacen de los bordes y crecen hacia dentro
      const rama = (px, py, ang, largo, grosor, nivel) => {
        if (nivel > 5 || largo < 3) return;
        const qx = px + Math.cos(ang) * largo, qy = py + Math.sin(ang) * largo;
        x.strokeStyle = rgba('#F2F5F1', 0.5 + 0.1 * (5 - nivel)); x.lineWidth = grosor; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke();
        x.strokeStyle = rgba('#9DB6C8', 0.25); x.lineWidth = grosor * 0.5; x.beginPath(); x.moveTo(px + 1, py + 1); x.lineTo(qx + 1, qy + 1); x.stroke();
        const n = 3 + (az() * 3 | 0);
        for (let i = 1; i <= n; i++) {
          const k = i / (n + 1), bx = px + (qx - px) * k, by = py + (qy - py) * k, l = largo * (0.42 - k * 0.22) * (0.8 + az() * 0.4);
          rama(bx, by, ang - Math.PI / 3, l, grosor * 0.6, nivel + 1); rama(bx, by, ang + Math.PI / 3, l, grosor * 0.6, nivel + 1);
        }
        rama(qx, qy, ang + (az() - 0.5) * 0.3, largo * 0.55, grosor * 0.75, nivel + 1);
      };
      x.lineCap = 'round';
      const borde = Math.max(W, H);
      for (let i = 0; i < 46; i++) {
        const lado = i % 4, s = az();
        const [px, py, ang] = lado === 0 ? [s * W, -4, Math.PI / 2] : lado === 1 ? [W + 4, s * H, Math.PI] : lado === 2 ? [s * W, H + 4, -Math.PI / 2] : [-4, s * H, 0];
        rama(px, py, ang + (az() - 0.5) * 1.1, borde * (0.06 + az() * 0.09), 2.2, 0);
      }
      // estrellas de hielo sueltas por el centro
      for (let i = 0; i < 70; i++) copo(x, az() * W, az() * H, 3 + az() * 9, az() * TAU, 0.35 + az() * 0.4);
      const copos = Array.from({ length: 340 }, () => ({ x: az(), y: az(), z: 0.25 + az() * 0.75, g: az() * TAU, v: az() }));
      return { c, copos };
    },
    draw(ctx, W, H, p, t, e) {
      const limpio = suave(0.05, 0.78, p);
      // escarcha con un agujero que crece desde el logo (borde suave)
      ctx.drawImage(e.c, 0, 0);
      const r = limpio * Math.hypot(W, H) * 0.62, cx = W / 2, cy = H / 2;
      if (r > 1) {
        ctx.save(); ctx.globalCompositeOperation = 'destination-out';
        const g = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.restore();
        // gotitas de agua en el borde de lo limpiado
        ctx.fillStyle = rgba('#F2F5F1', 0.55 * (1 - limpio));
        for (let i = 0; i < 60; i++) { const a = i * 2.39996, rr = r * (0.86 + (i % 7) * 0.02); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.2 + (i % 3), 0, TAU); ctx.fill(); }
      }
      // ventisca: tres capas, la de delante más grande y rápida
      const viento = Math.sin(t / 1900) * 0.6 + 1.2, fuera = 1 - suave(0.7, 0.95, p);
      for (const f of e.copos) {
        const y = ((f.y * H + t * 0.06 * f.z * (1 + f.v)) % (H + 40)) - 20;
        const x = ((f.x * W + t * 0.05 * f.z * viento + Math.sin(t / 900 + f.g) * 18 * f.z) % (W + 40) + W + 40) % (W + 40) - 20;
        if (f.z > 0.8) copo(ctx, x, y, 4 + f.z * 5, f.g + t / 3000, 0.85 * fuera);
        else { ctx.globalAlpha = (0.3 + f.z * 0.6) * fuera; ctx.fillStyle = '#F2F5F1'; ctx.beginPath(); ctx.arc(x, y, 0.8 + f.z * 2.4, 0, TAU); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 2. REMOLINO — otoño, recargada. Cientos de hojas tapan la pantalla; al bajar se las lleva un remolino
  //    (como la sopladora) que gira, se estrecha y sale por la esquina.
  // =====================================================================================================
  const OTONO = [['#B5541F', '#C9692E'], ['#C98B2A', '#DBA23D'], ['#8E3B1C', '#A44A26'], ['#D9A441', '#E7BB5A'], ['#6E4A22', '#82592B'], ['#A8652B', '#BD783A']];
  const remolino = {
    id: 'remolino', estacion: 'otono', frase: 'hojas en remolino', pista: 'Baja y soplamos las hojas', nombre: 'Remolino de hojas', epoca: 'Otoño (septiembre a noviembre)', tipo: 'Recargada',
    desc: 'La entrada está cubierta de hojas de todos los ocres. Al bajar se levanta un remolino que las hace girar, las aprieta en espiral y se las lleva por la esquina, como la sopladora.',
    init(W, H) {
      const az = azarCon(23), n = W < 520 ? 420 : 820;
      return { hojas: Array.from({ length: n }, () => {
        const col = OTONO[az() * OTONO.length | 0];
        return { x: az() * W, y: H * (0.05 + Math.pow(az(), 0.6) * 0.98), l: 9 + az() * 17, g: az() * TAU, c: col, d: az() * 0.45, r: 30 + az() * Math.max(W, H) * 0.42, a: az() * TAU, w: 0.6 + az() * 1.4, z: az() };
      }).sort((a, b) => a.z - b.z) };
    },
    draw(ctx, W, H, p, t, e) {
      const cx = mezcla(W * 0.42, W * 1.25, suave(0.35, 0.85, p)), cy = mezcla(H * 0.62, H * -0.2, suave(0.35, 0.85, p));
      // el aire del remolino: unas líneas finas que giran
      const aire = suave(0.05, 0.3, p) * (1 - suave(0.6, 0.85, p));
      if (aire > 0) { ctx.strokeStyle = rgba('#F4EADD', 0.35 * aire); ctx.lineWidth = 1.4;
        for (let i = 0; i < 9; i++) { const r0 = 40 + i * 34, a0 = t / 400 + i; ctx.beginPath(); ctx.ellipse(cx, cy, r0, r0 * 0.42, -0.35, a0, a0 + 1.6 + i * 0.1); ctx.stroke(); } }
      for (const h of e.hojas) {
        const k = suave(h.d * 0.5, h.d * 0.5 + 0.5, p);
        const giro = h.a + t / 1000 * h.w * (1 + k * 3) + k * 9;
        const rr = h.r * (1 - k * 0.25) * (0.7 + 0.3 * Math.sin(giro * 0.5 + h.z * 6));
        const ox = cx + Math.cos(giro) * rr, oy = cy + Math.sin(giro) * rr * 0.55 - k * h.z * H * 0.25;
        // en reposo se mecen un poco
        const x = mezcla(h.x + Math.sin(t / 1300 + h.a) * 3, ox, k), y = mezcla(h.y + Math.cos(t / 1700 + h.a) * 2, oy, k);
        const s = mezcla(1, 0.75 + h.z * 0.5, k);
        hoja(ctx, x, y, h.l * s * (0.8 + h.z * 0.4), h.g + giro * k * 1.5, h.c[0], h.c[1], (0.75 + h.z * 0.25) * (1 - suave(0.82, 0.97, p)));
      }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 3. PRADERA EN FLOR — primavera, recargada. Hierba alta con amapolas, margaritas y lavanda, mariposas y
  //    abejas; al bajar pasa la cortacésped, deja el césped a rayas y los pétalos salen volando.
  // =====================================================================================================
  const FLORES = [['#E0413A', '#2A1A14'], ['#F2F0E6', '#E8B730'], ['#8F6CC7', '#5B3F8F'], ['#F2577C', '#F7D35A'], ['#F0A93B', '#9C4B1C']];
  const pradera = {
    id: 'pradera', estacion: 'primavera', frase: 'una pradera en flor', pista: 'Baja y segamos', nombre: 'Pradera en flor', epoca: 'Primavera (marzo a mayo)', tipo: 'Recargada',
    desc: 'Hierba alta llena de amapolas, margaritas y lavanda, con mariposas y abejas. Al bajar pasa la segadora de izquierda a derecha, deja el césped a rayas y los pétalos salen volando con el aire.',
    init(W, H) {
      const az = azarCon(37), m = W < 520;
      const briznas = Array.from({ length: m ? 900 : 1800 }, () => ({ x: az() * W, b: H * (0.86 + az() * 0.18), l: H * (0.12 + Math.pow(az(), 1.6) * 0.42), v: az() * TAU, c: az(), w: 1.2 + az() * 2.4 })).sort((a, b) => a.b - b.b);
      const flores = Array.from({ length: m ? 60 : 120 }, () => { const b = H * (0.9 + az() * 0.12); return { x: az() * W, b, l: H * (0.2 + az() * 0.38), t: FLORES[az() * FLORES.length | 0], r: 4 + az() * 6, v: az() * TAU, ptl: Array.from({ length: 6 }, () => ({ a: az() * TAU, s: 0.6 + az(), vy: 0.5 + az() })) }; }).sort((a, b) => a.b - b.b);
      const bichos = Array.from({ length: m ? 7 : 14 }, (_, i) => ({ x: az(), y: 0.2 + az() * 0.55, f: az() * TAU, abeja: i % 3 === 0, c: ['#F0A93B', '#E9E2F5', '#7FB3E0', '#F2577C'][i % 4] }));
      return { briznas, flores, bichos };
    },
    draw(ctx, W, H, p, t, e) {
      const corte = mezcla(-0.1, 1.15, suave(0.05, 0.78, p)) * W, fuera = 1 - suave(0.8, 0.97, p);
      // césped segado a rayas detrás de la segadora
      // el suelo del prado
      ctx.fillStyle = rgba('#2B6B33', 0.55 * fuera); ctx.fillRect(0, H * 0.9, W, H * 0.1);
      if (corte > 0) for (let i = 0; i < 12; i++) {
        const x0 = (i / 12) * W; if (x0 > corte) break;
        ctx.fillStyle = rgba(i % 2 ? '#43A050' : '#5BAE66', 0.5 * fuera); ctx.fillRect(x0, H * 0.82, Math.min(W / 12, corte - x0), H * 0.18);
      }
      const viento = Math.sin(t / 1400) * 0.18;
      for (const b of e.briznas) {
        const segada = b.x < corte;
        const l = segada ? H * 0.03 + b.c * H * 0.02 : b.l;
        const dob = (viento + Math.sin(t / 900 + b.v) * 0.08) * l;
        ctx.strokeStyle = rgba(['#2E7D3A', '#388F45', '#4C9A3A', '#6DAA3F', '#2B6B33'][b.c * 5 | 0], (segada ? 0.6 : 0.9) * fuera); ctx.lineWidth = b.w;
        ctx.beginPath(); ctx.moveTo(b.x, b.b); ctx.quadraticCurveTo(b.x + dob * 0.3, b.b - l * 0.6, b.x + dob, b.b - l); ctx.stroke();
      }
      for (const f of e.flores) {
        const pasado = Math.max(0, (corte - f.x) / W);
        const dob = (viento + Math.sin(t / 900 + f.v) * 0.08) * f.l, tx = f.x + dob, ty = f.b - f.l;
        if (!pasado) {
          ctx.strokeStyle = rgba('#2E6B33', 0.9 * fuera); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(f.x, f.b); ctx.quadraticCurveTo(f.x + dob * 0.3, f.b - f.l * 0.6, tx, ty); ctx.stroke();
        }
        // pétalos: en la flor o volando con el aire después de pasar la segadora
        for (let i = 0; i < f.ptl.length; i++) {
          const q = f.ptl[i], a = q.a + i * TAU / 6, k = Math.min(1, pasado * 3);
          const px = tx + Math.cos(a) * f.r * 1.1 + k * (W * 0.5 * q.s), py = ty + Math.sin(a) * f.r * 1.1 - k * (H * 0.45 * q.vy) + Math.sin(t / 300 + i) * 8 * k;
          ctx.save(); ctx.translate(px, py); ctx.rotate(a + k * 8 + t / 500 * k); ctx.globalAlpha = fuera * (1 - k * 0.6);
          ctx.fillStyle = f.t[0]; ctx.beginPath(); ctx.ellipse(0, 0, f.r * 0.95, f.r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        if (!pasado) { ctx.globalAlpha = fuera; ctx.fillStyle = f.t[1]; ctx.beginPath(); ctx.arc(tx, ty, f.r * 0.45, 0, TAU); ctx.fill(); }
      }
      // mariposas y abejas: se van hacia arriba al pasar la segadora
      for (const b of e.bichos) {
        const huye = suave(0.1, 0.7, p), x = (b.x * W + Math.sin(t / 1600 + b.f) * 60 + huye * W * 0.3), y = b.y * H + Math.sin(t / 500 + b.f) * 14 - huye * H * 0.9;
        const aleteo = Math.abs(Math.sin(t / (b.abeja ? 40 : 120) + b.f));
        ctx.globalAlpha = fuera;
        if (b.abeja) { ctx.fillStyle = '#E8B730'; ctx.beginPath(); ctx.ellipse(x, y, 5, 3.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2A1A14'; ctx.fillRect(x - 1, y - 3.4, 1.6, 6.8);
          ctx.fillStyle = rgba('#E9EEF2', 0.7); ctx.beginPath(); ctx.ellipse(x - 1, y - 4, 3, 2 * aleteo + 0.5, -0.4, 0, TAU); ctx.fill(); }
        else { ctx.fillStyle = b.c; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 6 * aleteo, y - 2, 7 * aleteo + 1, 9, s * 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + s * 4 * aleteo, y + 6, 4 * aleteo + 1, 5, s * 0.6, 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#2A1A14'; ctx.fillRect(x - 0.8, y - 7, 1.6, 15); }
      }
      // la segadora: una franja de recortes que vuela justo en la línea de corte
      if (corte > 0 && corte < W) { const az = azarCon(Math.floor(t / 60) + 3); ctx.fillStyle = rgba('#5BAE66', 0.8 * fuera);
        for (let i = 0; i < 40; i++) ctx.fillRect(corte - az() * 40, H * 0.8 - az() * H * 0.25, 2 + az() * 3, 1.5); }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 4. ASPERSORES — verano, recargada. Tierra seca y amarilla; tres aspersores giran, el agua dibuja arcos
  //    de gotas, sale un arcoíris y la tierra se vuelve verde. Al final se cierran y queda limpio.
  // =====================================================================================================
  const aspersores = {
    id: 'aspersores', estacion: 'verano', frase: 'los aspersores', pista: 'Baja y regamos', nombre: 'Riego de verano', epoca: 'Verano (junio a agosto)', tipo: 'Recargada',
    desc: 'La parcela está seca y amarilla bajo el sol. Al bajar se encienden tres aspersores: los chorros barren el aire, la tierra se vuelve verde a su alrededor y aparece un arcoíris. Luego se cierran y queda todo limpio.',
    init(W, H) {
      const az = azarCon(51), m = W < 520;
      const pos = m ? [0.5] : [0.18, 0.5, 0.82];
      const gotas = Array.from({ length: m ? 420 : 1000 }, () => ({ s: az() * pos.length | 0, f: az(), v: 0.7 + az() * 0.5, r: 1 + az() * 2.2 }));
      const tierra = Array.from({ length: m ? 500 : 1100 }, () => ({ x: az() * W, y: H * (0.7 + az() * 0.3), l: 4 + az() * 16, c: az() }));
      return { pos, gotas, tierra };
    },
    draw(ctx, W, H, p, t, e) {
      const on = suave(0.06, 0.2, p) * (1 - suave(0.62, 0.78, p)), fuera = 1 - suave(0.8, 0.97, p), verde = suave(0.1, 0.6, p);
      const suelo = H * 0.74;
      // calor: el suelo seco tiembla un poco
      ctx.fillStyle = rgba('#D9B15A', 0.55 * fuera); ctx.fillRect(0, suelo, W, H - suelo);
      for (const s of e.pos) { const r = verde * W * 0.32, x = s * W;
        ctx.fillStyle = rgba('#5E8F3A', 0.6 * fuera); ctx.beginPath(); ctx.ellipse(x, H, r, r * 0.4 + 1, 0, Math.PI, TAU); ctx.fill(); }
      for (const h of e.tierra) {
        const cerca = Math.min(...e.pos.map(s => Math.abs(s * W - h.x))) < verde * W * 0.32;
        ctx.strokeStyle = cerca ? rgba(h.c < 0.5 ? '#3F7D32' : '#5E9A3A', 0.85 * fuera) : rgba(h.c < 0.5 ? '#B98A3A' : '#C99F4D', 0.75 * fuera);
        ctx.lineWidth = 1.3; const tb = Math.sin(t / 700 + h.x) * (cerca ? 2 : 0.6);
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + tb, h.y - h.l * (cerca ? 1.2 : 0.8)); ctx.stroke();
      }
      // arcoíris en la neblina
      const arco = suave(0.28, 0.45, p) * (1 - suave(0.6, 0.75, p));
      if (arco > 0) ['#E0413A', '#F0A93B', '#F2D35A', '#5BAE66', '#58A6D3', '#6C5BB8'].forEach((c, i) => {
        ctx.strokeStyle = rgba(c, 0.22 * arco); ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(W * 0.5, suelo + H * 0.1, Math.min(W, H) * 0.62 - i * 9, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); });
      // aspersores: cuerpo y chorro que barre de lado a lado
      for (let i = 0; i < e.pos.length; i++) { const x = e.pos[i] * W;
        ctx.globalAlpha = fuera; ctx.fillStyle = '#4A5A4C'; ctx.fillRect(x - 3, suelo - 16, 6, 18); ctx.fillStyle = '#6A7A6C'; ctx.beginPath(); ctx.arc(x, suelo - 18, 6, 0, TAU); ctx.fill(); }
      for (const g of e.gotas) {
        const x0 = e.pos[g.s] * W, ang = -Math.PI / 2 + Math.sin(t / 1100 + g.s * 2) * 0.9;
        const e2 = H / 420, vida = (g.f + t / 1600 * g.v) % 1, vx = Math.cos(ang) * 9 * g.v * e2, vy = Math.sin(ang) * 13 * g.v * e2, k = vida * 34;
        const x = x0 + vx * k, y = suelo - 18 + vy * k + 0.42 * e2 * k * k;
        if (y > suelo + 6) continue;
        ctx.globalAlpha = on * (0.45 + 0.5 * (1 - vida)) * fuera; ctx.fillStyle = vida < 0.15 ? '#E9F4FA' : '#8FC6E6';
        ctx.beginPath(); ctx.ellipse(x, y, g.r * e2 ** 0.5, g.r * 1.7 * e2 ** 0.5, Math.atan2(vy + 0.84 * e2 * k, vx) + Math.PI / 2, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 5. UN CORTE — invierno, minimalista. Una sola rama dibujada a línea entra desde la derecha; aparece la
  //    marca del corte y la punta cae girando. Nada más.
  // =====================================================================================================
  const corte = {
    id: 'corte', estacion: 'invierno', frase: 'una rama de poda', pista: 'Baja y podamos', nombre: 'Un corte limpio', epoca: 'Invierno, para la campaña de poda', tipo: 'Minimalista',
    desc: 'Una sola rama dibujada a línea fina entra desde el lado. Al bajar aparece la marca del corte, la punta se separa y cae girando despacio. Tres copos y mucho aire.',
    init(W, H) {
      const az = azarCon(5), s = Math.min(W, H);
      const pts = []; let x = W + 10, y = H * 0.3, a = Math.PI + 0.12;
      for (let i = 0; i < 40; i++) { pts.push([x, y]); a += (az() - 0.5) * 0.1; x += Math.cos(a) * W * 0.0155; y += Math.sin(a) * W * 0.0155; }
      const ramitas = [6, 10, 14, 19, 25, 29, 33, 37].map((i, n) => ({ i, a: (n % 2 ? -1 : 1) * (0.6 + az() * 0.4), l: s * (0.07 + az() * 0.08) }));
      return { pts, ramitas, cortaEn: 22 };
    },
    draw(ctx, W, H, p, t, e) {
      const dibuja = suave(0, 0.18, p), marca = suave(0.22, 0.32, p), cae = suave(0.32, 0.82, p), fuera = 1 - suave(0.86, 0.98, p);
      const n = Math.max(2, Math.round(e.pts.length * dibuja)), c = e.cortaEn;
      const linea = (desde, hasta) => { ctx.beginPath(); ctx.moveTo(...e.pts[desde]); for (let i = desde + 1; i < hasta; i++) ctx.lineTo(...e.pts[i]); ctx.stroke(); };
      const ramas = (desde, hasta) => { for (const r of e.ramitas) if (r.i >= desde && r.i < hasta && r.i < n) { const [x, y] = e.pts[r.i], [x2, y2] = e.pts[r.i + 1], a = Math.atan2(y2 - y, x2 - x) + r.a;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * r.l * 0.6, y + Math.sin(a) * r.l * 0.6 - 4, x + Math.cos(a) * r.l, y + Math.sin(a) * r.l); ctx.stroke(); } };
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = fuera;
      // tronco: de la entrada al corte
      const g = Math.max(2.5, W / 260); ctx.strokeStyle = '#2E241C'; ctx.lineWidth = g * 1.6; linea(0, Math.min(n, c + 1)); ctx.lineWidth = g * 0.7; ramas(0, c);
      // la punta: cae girando desde el punto del corte
      if (n > c) { const [px, py] = e.pts[c];
        ctx.save(); ctx.translate(px, py + cae * cae * H * 0.9); ctx.rotate(cae * 1.6); ctx.translate(-px, -py); ctx.globalAlpha = fuera * (1 - cae * 0.6);
        ctx.lineWidth = g * 1.2; linea(c, n); ctx.lineWidth = g * 0.6; ramas(c, n); ctx.restore(); }
      // la marca del corte: un trazo fino en lima con un destello
      if (marca > 0) { const [px, py] = e.pts[c]; ctx.globalAlpha = fuera * (1 - cae);
        ctx.strokeStyle = '#2F7FB0'; ctx.lineWidth = 2.5; const m2 = W / 30 * marca; ctx.beginPath(); ctx.moveTo(px - m2 * 0.7, py - m2); ctx.lineTo(px + m2 * 0.7, py + m2); ctx.stroke();
        ctx.fillStyle = '#D9E8F2'; ctx.beginPath(); ctx.arc(px, py, g * 1.1, 0, TAU); ctx.fill(); }
      // tres copos y mucho aire
      for (let i = 0; i < 3; i++) copo(ctx, W * (0.2 + i * 0.28), ((t / 40 + i * 230) % (H + 60)) - 30, 7 + i * 2, t / 4000 + i, 0.75 * fuera, '#E6EDF2');
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 6. UNA HOJA — otoño, minimalista. Una hoja grande, con todas sus venas, baja meciéndose y deja un rastro
  //    de puntos; se posa bajo el logo y se apaga.
  // =====================================================================================================
  const unaHoja = {
    id: 'una-hoja', estacion: 'otono', frase: 'una hoja de otoño', pista: 'Baja despacio', nombre: 'La última hoja', epoca: 'Otoño, para recogida de hojas', tipo: 'Minimalista',
    desc: 'Una sola hoja de plátano, grande y con todas sus venas, baja meciéndose de un lado a otro y deja un rastro de puntos. Se posa bajo el logo y se apaga.',
    init() { return {}; },
    draw(ctx, W, H, p, t) {
      const k = suave(0, 0.8, p), fuera = 1 - suave(0.84, 0.98, p), s = Math.min(W, H) * 0.16;
      const pos = q => [W * 0.5 + Math.sin(q * 7.5) * W * 0.24 * (1 - q * 0.6), mezcla(-s, H * 0.84, q)];
      // rastro
      ctx.fillStyle = rgba('#7C583D', 0.45 * fuera);
      for (let q = 0; q < k; q += 0.012) { const [x, y] = pos(q); ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.fill(); }
      const [x, y] = pos(k), giro = Math.cos(k * 7.5) * 0.9 + Math.sin(t / 1200) * 0.05;
      ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.globalAlpha = fuera; ctx.scale(1, 0.75 + Math.abs(Math.cos(k * 7.5)) * 0.25);
      // hoja de plátano: cinco lóbulos con dientes, color en degradado suave del centro al borde
      const L = [[-90, 1], [-38, 0.86], [-142, 0.86], [10, 0.56], [-190, 0.56]];
      ctx.beginPath(); ctx.moveTo(0, s * 0.32);
      const puntos = [];
      for (const [ang, r] of L.sort((a, b) => b[0] - a[0])) puntos.push([ang * Math.PI / 180, r]);
      // recorre los lóbulos de derecha a izquierda: punta con dos dientes y entrante redondeado entre lóbulos
      puntos.forEach(([a, r], i) => {
        const px = Math.cos(a) * s * r, py = Math.sin(a) * s * r;
        const an = i ? puntos[i - 1][0] : a + 0.5, med = (a + an) / 2;
        ctx.quadraticCurveTo(Math.cos(med) * s * 0.25, Math.sin(med) * s * 0.25, Math.cos(a + 0.22) * s * r * 0.6, Math.sin(a + 0.22) * s * r * 0.6);
        ctx.lineTo(Math.cos(a + 0.12) * s * r * 0.78, Math.sin(a + 0.12) * s * r * 0.78);
        ctx.lineTo(Math.cos(a + 0.16) * s * r * 0.72, Math.sin(a + 0.16) * s * r * 0.72);
        ctx.lineTo(px, py);
        ctx.lineTo(Math.cos(a - 0.16) * s * r * 0.72, Math.sin(a - 0.16) * s * r * 0.72);
        ctx.lineTo(Math.cos(a - 0.12) * s * r * 0.78, Math.sin(a - 0.12) * s * r * 0.78);
        ctx.lineTo(Math.cos(a - 0.22) * s * r * 0.6, Math.sin(a - 0.22) * s * r * 0.6);
      });
      ctx.quadraticCurveTo(-s * 0.2, s * 0.3, 0, s * 0.32); ctx.closePath();
      const gr = ctx.createRadialGradient(0, -s * 0.1, s * 0.05, 0, -s * 0.2, s);
      gr.addColorStop(0, '#E0A04A'); gr.addColorStop(0.55, '#C07A3E'); gr.addColorStop(1, '#8E3B1C');
      ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = rgba('#5A2A12', 0.6); ctx.lineWidth = 1.1; ctx.stroke();
      // venas: principales y secundarias
      ctx.strokeStyle = rgba('#F2DDB8', 0.75); ctx.lineCap = 'round';
      for (const [a, r] of puntos) { ctx.lineWidth = s / 55; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * r * 0.95, Math.sin(a) * s * r * 0.95); ctx.stroke();
        ctx.lineWidth = s / 110; for (const k of [0.3, 0.5, 0.7]) for (const lado of [-1, 1]) { const bx = Math.cos(a) * s * r * k, by = Math.sin(a) * s * r * k, b2 = a + lado * 0.7;
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(b2) * s * r * 0.14, by + Math.sin(b2) * s * r * 0.14); ctx.stroke(); } }
      ctx.strokeStyle = '#6E4A22'; ctx.lineWidth = s / 28; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.04, s * 0.45, -s * 0.05, s * 0.62); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 7. RAYAS DE SIEGA — primavera, minimalista. Líneas finas en dos verdes se trazan en diagonal, como el
  //    dibujo que deja la segadora en un césped bien cuidado, y se recogen.
  // =====================================================================================================
  const rayas = {
    id: 'rayas', estacion: 'primavera', frase: 'las rayas de siega', pista: 'Baja y segamos', nombre: 'Rayas de siega', epoca: 'Primavera, para césped y jardines', tipo: 'Minimalista',
    desc: 'Líneas finas en dos verdes se trazan en diagonal, una detrás de otra, como el dibujo que deja la segadora en un césped bien cuidado. Al terminar se recogen hacia un lado y queda el logo.',
    init() { return {}; },
    draw(ctx, W, H, p) {
      // bandas anchas en dos verdes, como el césped recién segado, con un filo fino entre banda y banda
      const n = 9, ancho = (W + H) / n, fuera = 1 - suave(0.84, 0.98, p), recoge = suave(0.6, 0.86, p);
      ctx.save(); ctx.globalAlpha = fuera;
      for (let i = 0; i < n; i++) {
        const k = suave(i / n * 0.5, i / n * 0.5 + 0.12, p); if (k <= 0) continue;
        const x0 = i * ancho - H, L = H * Math.SQRT2;
        const d0 = recoge * L, d1 = k * L, c = Math.SQRT1_2;
        ctx.fillStyle = i % 2 ? rgba('#2E7D3A', 0.34) : rgba('#9BD07E', 0.34);
        ctx.beginPath(); ctx.moveTo(x0 + d0 * c, d0 * c); ctx.lineTo(x0 + d1 * c, d1 * c); ctx.lineTo(x0 + ancho + d1 * c, d1 * c); ctx.lineTo(x0 + ancho + d0 * c, d0 * c); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = rgba('#F2F5F1', 0.7); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x0 + d0 * c, d0 * c); ctx.lineTo(x0 + d1 * c, d1 * c); ctx.stroke();
      }
      ctx.restore();
    }
  };

  // =====================================================================================================
  // 8. UNA GOTA — verano, minimalista. Cae una gota, toca el agua bajo el logo y salen ondas finas que se
  //    abren hasta los bordes de la pantalla.
  // =====================================================================================================
  const gota = {
    id: 'gota', estacion: 'verano', frase: 'la gota en la piscina', pista: 'Baja y la piscina, lista', nombre: 'Una gota en la piscina', epoca: 'Verano, para piscinas', tipo: 'Minimalista',
    desc: 'Cae una sola gota y toca el agua justo debajo del logo. Salen ondas finas, cada una un poco más tarde, que se abren hasta los bordes y se desvanecen.',
    init() { return {}; },
    draw(ctx, W, H, p, t) {
      const cx = W / 2, cy = H * 0.72, cae = suave(0, 0.2, p), fuera = 1 - suave(0.86, 0.98, p);
      if (cae < 1) { const y = mezcla(-20, cy, cae * cae); ctx.fillStyle = '#58A6D3'; ctx.globalAlpha = fuera;
        const g = Math.max(1, W / 500); ctx.beginPath(); ctx.moveTo(cx, y - 22 * g); ctx.bezierCurveTo(cx + 11 * g, y - 6 * g, cx + 10 * g, y + 8 * g, cx, y + 8 * g); ctx.bezierCurveTo(cx - 10 * g, y + 8 * g, cx - 11 * g, y - 6 * g, cx, y - 22 * g); ctx.fill();
        ctx.fillStyle = '#E9F4FA'; ctx.beginPath(); ctx.ellipse(cx - 3 * g, y - 2 * g, 2 * g, 4 * g, -0.3, 0, TAU); ctx.fill(); }
      const o = suave(0.2, 0.82, p);
      if (o > 0) for (let i = 0; i < 7; i++) {
        const k = Math.max(0, (o - i * 0.07) / (1 - i * 0.07)); if (k <= 0) continue;
        const r = k * Math.max(W, H) * 0.75; ctx.globalAlpha = (1 - k) * fuera * (i === 0 ? 1 : 0.7);
        ctx.strokeStyle = i % 2 ? '#8FC6E6' : '#2F7FB0'; ctx.lineWidth = i === 0 ? 2.4 : 1.2;
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.32, 0, 0, TAU); ctx.stroke();
      }
      // salpicadura
      if (p > 0.18 && p < 0.4) { const k = suave(0.18, 0.4, p); ctx.fillStyle = '#58A6D3';
        for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.15 + i * 0.0875), d = k * 60; ctx.globalAlpha = (1 - k) * fuera; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.3 + k * k * 40, 2.4, 0, TAU); ctx.fill(); } }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 9. CHISPAS DE CHIMENEA — invierno (leña), recargada. Brasas y chispas suben desde una fila de troncos,
  //    con humo que se enrosca; al bajar el aire las arrastra hacia arriba y los troncos se apagan.
  // =====================================================================================================
  const chispas = {
    id: 'chispas', estacion: 'invierno', frase: 'brasas y chispas', pista: 'Baja y echamos leña', nombre: 'Chispas de chimenea', epoca: 'Invierno, para leña a domicilio', tipo: 'Recargada',
    desc: 'Una fila de troncos de olivo y encina ardiendo abajo, con cientos de chispas que suben, brasas que laten y humo que se enrosca. Al bajar el aire tira de todo hacia arriba y se queda la pantalla limpia y templada.',
    init(W, H) {
      const az = azarCon(61), m = W < 520;
      const nt = m ? 7 : 13, troncos = Array.from({ length: nt }, (_, i) => ({ x: (i + 0.5) / nt * W + (az() - 0.5) * 30, r: H * (0.05 + az() * 0.035), l: W * (0.09 + az() * 0.05), g: (az() - 0.5) * 0.5, a: az() }));
      const chis = Array.from({ length: m ? 220 : 480 }, () => ({ x: az(), f: az(), v: 0.4 + az() * 0.9, r: 0.8 + az() * 2.4, o: az() * TAU, c: az() }));
      const humo = Array.from({ length: 18 }, () => ({ x: az(), f: az(), r: 24 + az() * 50, o: az() * TAU }));
      return { troncos, chis, humo };
    },
    draw(ctx, W, H, p, t, e) {
      const fuera = 1 - suave(0.8, 0.97, p), tira = suave(0.15, 0.8, p), base = H * 0.93;
      // resplandor del fuego sobre la parte baja
      const g = ctx.createLinearGradient(0, H, 0, H * 0.45); g.addColorStop(0, rgba('#E8742A', 0.42 * fuera * (1 - tira * 0.7))); g.addColorStop(1, rgba('#E8742A', 0));
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.45, W, H * 0.55);
      // humo
      for (const h of e.humo) { const vida = (h.f + t / 9000) % 1, y = base - vida * H * (1.1 + tira), x = h.x * W + Math.sin(t / 2200 + h.o + vida * 4) * 50;
        ctx.globalAlpha = 0.08 * (1 - vida) * (1 - vida) * fuera; ctx.fillStyle = '#9A948E'; ctx.beginPath(); ctx.arc(x, y, h.r * (0.6 + vida), 0, TAU); ctx.fill(); }
      // troncos con la corteza, la cara cortada con anillos y la brasa
      for (const tr of e.troncos) {
        const y = base + tira * H * 0.25; ctx.save(); ctx.translate(tr.x, y); ctx.rotate(tr.g); ctx.globalAlpha = fuera;
        ctx.fillStyle = '#4B3A2E'; ctx.beginPath(); ctx.roundRect(-tr.l / 2, -tr.r, tr.l, tr.r * 2, tr.r); ctx.fill();
        ctx.strokeStyle = rgba('#2E241C', 0.6); ctx.lineWidth = 1.2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-tr.l / 2 + tr.r, i * tr.r * 0.35); ctx.lineTo(tr.l / 2 - tr.r, i * tr.r * 0.35 + 2); ctx.stroke(); }
        ctx.fillStyle = '#C99A62'; ctx.beginPath(); ctx.ellipse(tr.l / 2 - tr.r * 0.2, 0, tr.r * 0.55, tr.r * 0.95, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = rgba('#8A5A2E', 0.7); for (const k of [0.3, 0.55, 0.8]) { ctx.beginPath(); ctx.ellipse(tr.l / 2 - tr.r * 0.2, 0, tr.r * 0.55 * k, tr.r * 0.95 * k, 0, 0, TAU); ctx.stroke(); }
        const lat = 0.55 + 0.45 * Math.sin(t / 260 + tr.a * 9); ctx.fillStyle = rgba('#F08A2C', 0.55 * lat * (1 - tira)); ctx.beginPath(); ctx.ellipse(-tr.l * 0.1, -tr.r * 0.7, tr.l * 0.3, tr.r * 0.4, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // llamas: lenguas que suben y bajan entre los troncos
      for (let i = 0; i < 18; i++) { const x = (i + 0.5) / 18 * W, alto = H * (0.08 + 0.06 * Math.sin(t / 180 + i * 1.7)) * (1 - tira);
        if (alto < 2) continue; ctx.globalAlpha = 0.8 * fuera;
        for (const [c, k] of [['#E8742A', 1], ['#F6B93B', 0.65], ['#FBE5B5', 0.3]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 16 * k, base - 6); ctx.quadraticCurveTo(x - 10 * k, base - alto * k * 0.6, x + Math.sin(t / 150 + i) * 6, base - alto * k); ctx.quadraticCurveTo(x + 10 * k, base - alto * k * 0.6, x + 16 * k, base - 6); ctx.fill(); } }
      // chispas
      for (const c of e.chis) { const vida = (c.f + t / 4200 * c.v * (1 + tira * 2)) % 1, y = base - vida * H * 1.05, x = c.x * W + Math.sin(t / 600 + c.o + vida * 6) * 26 + tira * vida * W * 0.2;
        const brillo = 0.6 + 0.4 * Math.sin(t / 90 + c.o); ctx.globalAlpha = (1 - vida) * brillo * fuera; ctx.fillStyle = c.c < 0.5 ? '#F6B93B' : c.c < 0.85 ? '#F08A2C' : '#FBE5B5';
        ctx.beginPath(); ctx.arc(x, y, c.r * (1 - vida * 0.5), 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 10. DESBROCE — final de primavera (campaña contra incendios), recargada. Pasto alto y seco con espigas
  //     tapa la pantalla y tiembla con el calor; pasa la desbrozadora en diagonal y vuela la paja.
  // =====================================================================================================
  const desbroce = {
    id: 'desbroce', estacion: 'primavera', tambien: ['verano'], frase: 'pasto seco', pista: 'Baja y desbrozamos', nombre: 'Desbroce contra incendios', epoca: 'Mayo y junio, campaña contra incendios', tipo: 'Recargada',
    desc: 'Pasto alto, seco y lleno de espigas tapa la pantalla y tiembla con el calor. Al bajar pasa la desbrozadora en diagonal, la paja sale volando y detrás queda la parcela rapada y segura.',
    init(W, H) {
      const az = azarCon(71), m = W < 520;
      const tallos = Array.from({ length: m ? 800 : 1600 }, () => ({ x: az() * (W + 200) - 100, b: H * (0.9 + az() * 0.14), l: H * (0.3 + Math.pow(az(), 0.7) * 0.6), c: az(), w: 1 + az() * 1.8, v: az() * TAU, esp: az() < 0.35 })).sort((a, b) => a.b - b.b);
      const paja = Array.from({ length: m ? 160 : 320 }, () => ({ f: az(), a: az() * TAU, s: 0.5 + az(), l: 6 + az() * 14 }));
      return { tallos, paja };
    },
    draw(ctx, W, H, p, t, e) {
      const fuera = 1 - suave(0.82, 0.97, p), k = suave(0.05, 0.78, p);
      // la línea de corte avanza en diagonal (de abajo a la izquierda hacia arriba a la derecha)
      const d = mezcla(-0.25, 1.35, k) * (W + H);
      const cortado = (x, y) => x + (H - y) < d;
      ctx.fillStyle = rgba('#B99A5A', 0.35 * fuera); ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(Math.min(d, W + H), H); ctx.lineTo(Math.min(d, W + H) - H, 0); ctx.lineTo(0, 0); ctx.closePath();
      ctx.save(); ctx.clip(); ctx.fillRect(0, H * 0.85, W, H * 0.15); ctx.restore();
      const calor = Math.sin(t / 700) * 0.06;
      for (const s of e.tallos) {
        if (cortado(s.x, s.b - s.l * 0.3)) { ctx.globalAlpha = 0.7 * fuera; ctx.strokeStyle = '#A07F45'; ctx.lineWidth = s.w; ctx.beginPath(); ctx.moveTo(s.x, s.b); ctx.lineTo(s.x + 1, s.b - H * 0.035); ctx.stroke(); continue; }
        const dob = (calor + Math.sin(t / 1100 + s.v) * 0.05) * s.l, tx = s.x + dob, ty = s.b - s.l;
        ctx.globalAlpha = 0.95 * fuera; ctx.strokeStyle = ['#C9A55A', '#D8B86A', '#B38E46', '#E2C67E', '#A9853F'][s.c * 5 | 0]; ctx.lineWidth = s.w;
        ctx.beginPath(); ctx.moveTo(s.x, s.b); ctx.quadraticCurveTo(s.x + dob * 0.2, s.b - s.l * 0.6, tx, ty); ctx.stroke();
        if (s.esp) { ctx.fillStyle = '#B38E46'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(tx - dob * 0.02 * i, ty + i * 5, 2.2, 4, 0.3 * (i % 2 ? 1 : -1), 0, TAU); ctx.fill(); } }
      }
      // la desbrozadora: el filo del corte con paja volando
      if (k > 0 && k < 1) {
        ctx.globalAlpha = 0.9 * fuera;
        for (const q of e.paja) { const vida = (q.f + t / 900) % 1, bx = d - H + (1 - q.f) * H, by = q.f * H;
          const x = bx + Math.cos(q.a) * vida * 120 * q.s + 30, y = by - vida * 90 * q.s + vida * vida * 140;
          ctx.save(); ctx.translate(x, y); ctx.rotate(q.a + vida * 8); ctx.strokeStyle = '#D8B86A'; ctx.lineWidth = 1.6; ctx.globalAlpha = (1 - vida) * fuera;
          ctx.beginPath(); ctx.moveTo(-q.l / 2, 0); ctx.lineTo(q.l / 2, 0); ctx.stroke(); ctx.restore(); }
      }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 11. SETO ASILVESTRADO — primavera y verano (setos), recargada. Un seto enorme y sin cuidar, hecho de miles
  //     de hojitas, tapa la pantalla; el cortasetos lo va recortando hasta dejar una franja recta y perfilada.
  // =====================================================================================================
  const seto = {
    id: 'seto', estacion: 'verano', tambien: ['primavera'], frase: 'el seto sin recortar', pista: 'Baja y perfilamos el seto', nombre: 'Seto asilvestrado', epoca: 'Primavera y verano, para setos', tipo: 'Recargada',
    desc: 'Un seto de ciprés enorme y sin cuidar, hecho de miles de hojitas en varios verdes, tapa la pantalla. Al bajar el cortasetos baja de arriba abajo, caen los recortes y queda una franja recta y perfilada al pie del logo.',
    init(W, H) {
      const az = azarCon(83), m = W < 520, n = m ? 2600 : 5200;
      const hojas = Array.from({ length: n }, () => { const x = az() * W, y = Math.pow(az(), 0.8) * H; return { x, y, r: 3 + az() * 6, g: az() * TAU, c: az(), z: az() }; }).sort((a, b) => a.z - b.z);
      return { hojas };
    },
    draw(ctx, W, H, p, t, e) {
      const fuera = 1 - suave(0.86, 0.98, p), k = suave(0.05, 0.75, p);
      const tope = mezcla(-0.05, 0.82, k) * H;   // hasta aquí ya está recortado
      const VERDES = ['#1F5A33', '#2C6B40', '#2E7D3A', '#3F8F4A', '#4C9A3A', '#17452A'];
      // el seto perfilado: franja recta abajo
      const pie = H * 0.86;
      ctx.globalAlpha = fuera; ctx.fillStyle = '#245E36'; ctx.fillRect(0, Math.max(pie, tope), W, H);
      ctx.fillStyle = '#2E7D3A'; ctx.fillRect(0, Math.max(pie, tope), W, 4);
      for (const h of e.hojas) {
        if (h.y < tope && h.y < pie) {
          // recorte que cae
          const cae = (tope - h.y) / H; if (cae > 0.6) continue;
          const y = h.y + cae * cae * H * 2.2, x = h.x + Math.sin(h.g + cae * 9) * 20 * cae;
          ctx.globalAlpha = (1 - cae / 0.6) * fuera; ctx.fillStyle = VERDES[h.c * 6 | 0];
          ctx.beginPath(); ctx.ellipse(x, y, h.r, h.r * 0.5, h.g + cae * 6, 0, TAU); ctx.fill(); continue;
        }
        if (h.y > pie && tope < pie) continue;
        const mov = Math.sin(t / 1300 + h.g) * 1.5 * h.z;
        ctx.globalAlpha = (0.85 + h.z * 0.15) * fuera; ctx.fillStyle = VERDES[h.c * 6 | 0];
        ctx.beginPath(); ctx.ellipse(h.x + mov, h.y, h.r, h.r * 0.5, h.g, 0, TAU); ctx.fill();
      }
      // el cortasetos: una barra con dientes que baja
      if (k > 0 && k < 1) { ctx.globalAlpha = fuera; const y = Math.min(tope, pie); ctx.fillStyle = '#4A5A4C'; ctx.fillRect(0, y - 3, W, 6);
        ctx.fillStyle = '#C9D2C2'; for (let x = (t / 8) % 14; x < W; x += 14) ctx.fillRect(x, y - 7, 5, 4); }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 12. UN MOSQUITO — verano (antimosquitos), minimalista. Un mosquito dibujado a línea revolotea dejando una
  //     estela de puntos; al bajar lo rodea un círculo fino, se cierra y desaparece.
  // =====================================================================================================
  const mosquito = {
    id: 'mosquito', estacion: 'verano', frase: 'el mosquito', pista: 'Baja y adiós mosquitos', nombre: 'Ni un mosquito', epoca: 'Verano, para el tratamiento antimosquitos', tipo: 'Minimalista',
    desc: 'Un mosquito dibujado a línea fina revolotea alrededor del logo y deja una estela de puntos. Al bajar lo rodea un círculo, el círculo se cierra y el mosquito desaparece.',
    init() { return {}; },
    draw(ctx, W, H, p, t) {
      const fuera = 1 - suave(0.86, 0.98, p), cerca = suave(0.25, 0.55, p), cierra = suave(0.55, 0.75, p), s = Math.max(1, W / 600);
      const pos = tt => [W * 0.5 + Math.sin(tt / 900) * W * 0.32 + Math.sin(tt / 230) * 18, H * 0.45 + Math.sin(tt / 1300 + 1) * H * 0.28 + Math.cos(tt / 170) * 12];
      const ta = t * (1 - cerca * 0.85);
      ctx.fillStyle = rgba('#6A5242', 0.5 * fuera);
      for (let i = 1; i < 40; i++) { const [x, y] = pos(ta - i * 45); ctx.globalAlpha = (1 - i / 40) * 0.5 * fuera * (1 - cierra); ctx.beginPath(); ctx.arc(x, y, 1.3, 0, TAU); ctx.fill(); }
      const [x, y] = pos(ta);
      if (cierra < 1) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 - cierra), s * (1 - cierra)); ctx.globalAlpha = fuera; ctx.strokeStyle = '#2E1A12'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 2.4, -0.3, 0, TAU); ctx.stroke(); // cuerpo
        ctx.beginPath(); ctx.moveTo(-8, 2.5); ctx.lineTo(-17, 4); ctx.stroke(); // trompa
        for (const [a, b] of [[-0.3, 1], [0.2, 1], [0.7, 1]]) { ctx.beginPath(); ctx.moveTo(-2 + a * 8, 1.5); ctx.lineTo(-6 + a * 14, 12 * b); ctx.lineTo(-9 + a * 14, 16); ctx.stroke(); }
        const al = Math.sin(t / 25) * 0.5; ctx.fillStyle = rgba('#8FC6E6', 0.35); ctx.strokeStyle = rgba('#2E1A12', 0.6);
        ctx.beginPath(); ctx.ellipse(1, -6, 9, 3.4, -0.9 + al, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      if (cerca > 0) { const r = mezcla(Math.min(W, H) * 0.3, 4, cierra), a1 = cerca * TAU;
        ctx.globalAlpha = fuera * (1 - suave(0.72, 0.8, p)); ctx.strokeStyle = '#B5482A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + a1); ctx.stroke(); }
      // destello al cerrarse
      const zas = suave(0.72, 0.76, p) * (1 - suave(0.76, 0.86, p));
      if (zas > 0) { ctx.globalAlpha = zas * fuera; ctx.strokeStyle = '#F6B93B'; ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); ctx.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22); ctx.stroke(); } }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 13. LADRILLO A LADRILLO — todo el año (obras y reparaciones), minimalista. Se dibujan los ladrillos de un
  //     muro bajo, uno a uno, a línea fina, con la llana dejando la junta; luego el muro se aclara.
  // =====================================================================================================
  const muro = {
    id: 'muro', estacion: '', frase: 'el muro', pista: 'Baja y levantamos el muro', nombre: 'Ladrillo a ladrillo', epoca: 'Todo el año, para obras y reparaciones', tipo: 'Minimalista',
    desc: 'Debajo del logo se levanta un muro bajo, ladrillo a ladrillo, dibujado a línea fina y con la junta marcada. Cuando está acabado se rellena de color barro un instante y se desvanece.',
    init(W, H) { return {}; },
    draw(ctx, W, H, p) {
      const fuera = 1 - suave(0.86, 0.98, p), lw = Math.min(W * 0.8, 820), bw = lw / 9, bh = bw * 0.4, x0 = (W - lw) / 2, y0 = H - 6;
      const filas = 4, total = filas * 9, hechos = suave(0, 0.62, p) * total, color = suave(0.6, 0.72, p) * (1 - suave(0.78, 0.9, p));
      ctx.lineJoin = 'round';
      for (let i = 0; i < total; i++) {
        const f = (i / 9) | 0, c = i % 9, desp = f % 2 ? bw / 2 : 0, x = x0 + c * bw + desp - (f % 2 ? bw / 2 : 0) * (c === 0 ? 0 : 0), y = y0 - (f + 1) * bh;
        const k = Math.min(1, Math.max(0, hechos - i)); if (k <= 0) continue;
        const w = (f % 2 && c === 0) ? bw / 2 : bw, xx = f % 2 ? (c === 0 ? x0 : x0 + c * bw - bw / 2) : x0 + c * bw;
        ctx.globalAlpha = fuera;
        if (color > 0) { ctx.fillStyle = rgba(i % 3 ? '#B5482A' : '#C45634', 0.75 * color); ctx.fillRect(xx + 2, y + 2, w - 4, bh - 4); }
        ctx.strokeStyle = '#6A5242'; ctx.lineWidth = 1.6;
        // el ladrillo se dibuja: primero arriba, luego los lados y la base
        ctx.beginPath(); ctx.moveTo(xx + 2, y + 2); ctx.lineTo(xx + 2 + (w - 4) * Math.min(1, k * 2), y + 2);
        if (k > 0.5) { const q = (k - 0.5) * 2; ctx.moveTo(xx + w - 2, y + 2); ctx.lineTo(xx + w - 2, y + 2 + (bh - 4) * q); ctx.moveTo(xx + 2, y + 2); ctx.lineTo(xx + 2, y + 2 + (bh - 4) * q);
          if (q >= 1) { ctx.moveTo(xx + 2, y + bh - 2); ctx.lineTo(xx + w - 2, y + bh - 2); } }
        ctx.stroke();
        if (f % 2 && c === 8) { /* medio ladrillo al final de las filas impares */ const xe = x0 + 9 * bw - bw / 2; ctx.beginPath(); ctx.rect(xe + 2, y + 2, bw / 2 - 4, bh - 4); if (color > 0) ctx.fill(); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }
  };

  // =====================================================================================================
  // 14. BROTE — primavera (adecuación de jardines), minimalista. Un tallo crece desde abajo, abre dos hojas,
  //     un botón se hincha y se abre una flor; luego todo se recoge.
  // =====================================================================================================
  const brote = {
    id: 'brote', estacion: 'primavera', frase: 'el brote', pista: 'Baja y plantamos', nombre: 'El primer brote', epoca: 'Primavera, para jardines nuevos y plantaciones', tipo: 'Minimalista',
    desc: 'Desde el borde de abajo crece un tallo fino, se abren dos hojas, se hincha un botón y se abre una flor de cinco pétalos justo al lado del logo. Luego se recoge despacio.',
    init() { return {}; },
    draw(ctx, W, H, p, t) {
      const fuera = 1 - suave(0.86, 0.98, p), crece = suave(0, 0.35, p), hojas = suave(0.25, 0.45, p), flor = suave(0.42, 0.66, p), s = Math.min(W, H);
      const bx = W * 0.72, by = H, alto = s * 0.62 * crece, mec = Math.sin(t / 1600) * 8;
      const punto = k => [bx + Math.sin(k * 3) * s * 0.03 + mec * k, by - alto * k];
      ctx.globalAlpha = fuera; ctx.strokeStyle = '#2E7D3A'; ctx.lineWidth = Math.max(2.5, s / 180); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); for (let k = 0.05; k <= 1.001; k += 0.05) ctx.lineTo(...punto(k)); ctx.stroke();
      // dos hojas que se despliegan
      for (const [k, lado] of [[0.42, 1], [0.6, -1]]) { if (hojas <= 0) break; const [x, y] = punto(k), L = s * 0.11 * hojas;
        ctx.save(); ctx.translate(x, y); ctx.rotate(lado * (0.9 - hojas * 0.35) - Math.PI / 2 * 0); ctx.scale(lado, 1);
        ctx.fillStyle = '#5BAE66'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -L * 0.45, L, -L * 0.1); ctx.quadraticCurveTo(L * 0.5, L * 0.25, 0, 0); ctx.fill();
        ctx.strokeStyle = '#2E7D3A'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.9, -L * 0.1); ctx.stroke(); ctx.restore(); }
      // botón y flor
      if (crece > 0.95) { const [x, y] = punto(1);
        if (flor < 0.15) { ctx.fillStyle = '#2E7D3A'; ctx.beginPath(); ctx.ellipse(x, y - 6, 6, 10 * (0.6 + flor * 3), 0, 0, TAU); ctx.fill(); }
        else { const r = s * 0.05 * flor;
          for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5 + t / 8000; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
            ctx.fillStyle = i % 2 ? '#F2577C' : '#F37D9A'; ctx.beginPath(); ctx.ellipse(r * 0.95, 0, r, r * 0.6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
          ctx.fillStyle = '#F6B93B'; ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, TAU); ctx.fill();
          ctx.fillStyle = '#E39A1F'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22, 1.3, 0, TAU); ctx.fill(); } } }
      ctx.globalAlpha = 1;
    }
  };

  return [escarcha, remolino, pradera, aspersores, chispas, desbroce, seto, corte, unaHoja, rayas, gota, mosquito, muro, brote];
})();
