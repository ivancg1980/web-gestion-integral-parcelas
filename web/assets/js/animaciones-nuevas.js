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
    id: 'escarcha', nombre: 'Cristal escarchado', epoca: 'Invierno (diciembre a febrero)', tipo: 'Recargada',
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
    id: 'remolino', nombre: 'Remolino de hojas', epoca: 'Otoño (septiembre a noviembre)', tipo: 'Recargada',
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
    id: 'pradera', nombre: 'Pradera en flor', epoca: 'Primavera (marzo a mayo)', tipo: 'Recargada',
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
    id: 'aspersores', nombre: 'Riego de verano', epoca: 'Verano (junio a agosto)', tipo: 'Recargada',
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
    id: 'corte', nombre: 'Un corte limpio', epoca: 'Invierno, para la campaña de poda', tipo: 'Minimalista',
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
    id: 'una-hoja', nombre: 'La última hoja', epoca: 'Otoño, para recogida de hojas', tipo: 'Minimalista',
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
    id: 'rayas', nombre: 'Rayas de siega', epoca: 'Primavera, para césped y jardines', tipo: 'Minimalista',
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
    id: 'gota', nombre: 'Una gota en la piscina', epoca: 'Verano, para piscinas', tipo: 'Minimalista',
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

  return [escarcha, remolino, pradera, aspersores, corte, unaHoja, rayas, gota];
})();
