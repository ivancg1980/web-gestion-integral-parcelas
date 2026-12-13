// Trabajos realizados: lee api/ (o datos/trabajos.json si no hay API) y pinta tarjetas con visor de fotos y vídeos.
{
  const CLAVE_DEMO = 'gip-demo-trabajos';
  const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const fechaBonita = f => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f || ''); return m ? `${+m[3]} de ${meses[+m[2] - 1]} de ${m[1]}` : ''; };
  const el = (tag, attrs = {}, ...hijos) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
    }
    hijos.forEach(h => h && e.append(h));
    return e;
  };
  const medio = (m, base, opciones = {}) => {
    const abs = s => /^(data:|https?:|\/)/.test(s) ? s : base + s;
    const src = abs(m.src);
    if (m.tipo === 'video') {
      const v = el('video', { src, playsinline: '', preload: 'metadata' });
      if (m.poster) v.poster = abs(m.poster);
      if (opciones.controles) v.controls = true; else { v.muted = true; }
      return v;
    }
    return el('img', { src, alt: opciones.alt || '', loading: 'lazy' });
  };

  async function cargar(base) {
    // En el hosting los trabajos salen de la API (los que se suben desde el panel); si no hay API, del JSON
    try {
      const r = await fetch(base + 'api/?r=trabajos');
      if (r.ok && /json/.test(r.headers.get('content-type') || '')) { const d = await r.json(); if (Array.isArray(d)) return d.filter(t => t && t.titulo); }
    } catch (e) {}
    let datos = [];
    try { const r = await fetch(base + 'datos/trabajos.json', { cache: 'no-store' }); if (r.ok) datos = await r.json(); } catch (e) {}
    return datos.filter(t => t && t.titulo);
  }

  // Visor
  let visor, vMedio, vTitulo, vMeta, vTexto, vMinis, vCont, actual = [], idx = 0, baseVisor = '';
  function crearVisor() {
    visor = el('dialog', { class: 'visor', 'aria-label': 'Trabajo' });
    const cerrar = el('button', { class: 'visor-cerrar', type: 'button', 'aria-label': 'Cerrar', text: '×' });
    const ant = el('button', { class: 'visor-flecha ant', type: 'button', 'aria-label': 'Anterior', text: '‹' });
    const sig = el('button', { class: 'visor-flecha sig', type: 'button', 'aria-label': 'Siguiente', text: '›' });
    vMedio = el('div', { class: 'visor-medio' });
    vCont = el('p', { class: 'visor-cont' });
    vTitulo = el('h2'); vMeta = el('p', { class: 'visor-meta' }); vTexto = el('p', { class: 'visor-texto' });
    vMinis = el('div', { class: 'visor-minis' });
    visor.append(cerrar, el('div', { class: 'visor-escena' }, ant, vMedio, sig, vCont), el('div', { class: 'visor-info' }, vTitulo, vMeta, vTexto, vMinis));
    document.body.append(visor);
    cerrar.addEventListener('click', () => visor.close());
    ant.addEventListener('click', () => mostrar(idx - 1));
    sig.addEventListener('click', () => mostrar(idx + 1));
    visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mostrar(idx - 1); if (e.key === 'ArrowRight') mostrar(idx + 1); });
    visor.addEventListener('close', () => vMedio.querySelectorAll('video').forEach(v => v.pause()));
  }
  function mostrar(i) {
    if (!actual.length) return;
    idx = (i + actual.length) % actual.length;
    vMedio.replaceChildren(medio(actual[idx], baseVisor, { controles: true, alt: vTitulo.textContent }));
    vCont.textContent = actual.length > 1 ? `${idx + 1} de ${actual.length}` : '';
    visor.querySelectorAll('.visor-flecha').forEach(b => b.hidden = actual.length < 2);
    vMinis.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-current', j === idx ? 'true' : 'false'));
  }
  function abrir(t, base) {
    if (!visor) crearVisor();
    baseVisor = base; actual = t.medios || [];
    vTitulo.textContent = t.titulo;
    vMeta.textContent = [fechaBonita(t.fecha), t.lugar].filter(Boolean).join(', ');
    vTexto.textContent = t.texto || '';
    vMinis.replaceChildren(...actual.map((m, j) => {
      const b = el('button', { type: 'button', 'aria-label': `Ver ${m.tipo === 'video' ? 'vídeo' : 'foto'} ${j + 1}` }, medio(m, base));
      if (m.tipo === 'video') b.classList.add('es-video');
      b.addEventListener('click', () => mostrar(j));
      return b;
    }));
    vMinis.hidden = actual.length < 2;
    visor.showModal();
    mostrar(0);
  }

  function tarjeta(t, base) {
    const fotos = (t.medios || []).filter(m => m.tipo !== 'video').length;
    const videos = (t.medios || []).filter(m => m.tipo === 'video').length;
    const cuenta = [fotos && `${fotos} ${fotos === 1 ? 'foto' : 'fotos'}`, videos && `${videos} ${videos === 1 ? 'vídeo' : 'vídeos'}`].filter(Boolean).join(' y ');
    const portada = t.medios && t.medios[0] ? medio(t.medios[0], base, { alt: t.titulo }) : el('div', { class: 'sin-foto' });
    const fig = el('div', { class: 'tarjeta-foto' }, portada);
    if (videos) fig.append(el('span', { class: 'marca-video', text: 'Vídeo' }));
    const b = el('button', { class: 'tarjeta', type: 'button' },
      fig,
      el('span', { class: 'tarjeta-meta', text: [fechaBonita(t.fecha), t.lugar].filter(Boolean).join(', ') }),
      el('span', { class: 'tarjeta-titulo', text: t.titulo }),
      t.texto ? el('span', { class: 'tarjeta-texto', text: t.texto.length > 140 ? t.texto.slice(0, 137) + '…' : t.texto }) : null,
      cuenta ? el('span', { class: 'tarjeta-cuenta', text: cuenta }) : null);
    b.addEventListener('click', () => abrir(t, base));
    return b;
  }

  document.querySelectorAll('[data-trabajos]').forEach(async cont => {
    const base = cont.dataset.base || '';
    const max = +cont.dataset.max || Infinity;
    const lista = await cargar(base);
    if (!lista.length) { const a = el('a', { class: 'btn btn-prim', href: 'https://wa.me/34695191696?text=' + encodeURIComponent('Hola, Mario. ¿Me enseñas algún trabajo parecido al que necesito? Muchas gracias.'), text: 'Pide fotos de trabajos por WhatsApp' }); cont.append(el('div', { class: 'vacio' }, el('p', { text: 'Pronto subiremos aquí nuestros trabajos.' }), a)); return; }
    cont.replaceChildren(...lista.slice(0, max).map(t => tarjeta(t, base)));
  });

  // Lo último en Instagram (lo guarda el hosting; si no hay nada, la sección no se enseña)
  document.querySelectorAll('[data-instagram]').forEach(async cont => {
    let d = null;
    try { const r = await fetch((cont.dataset.base || '') + 'api/?r=instagram'); if (r.ok && /json/.test(r.headers.get('content-type') || '')) d = await r.json(); } catch (e) {}
    const pubs = (d && d.publicaciones) || [];
    if (!pubs.length) return;
    cont.replaceChildren(...pubs.slice(0, 3).map(p => {
      const fig = el('div', { class: 'tarjeta-foto' }, el('img', { src: p.foto, alt: p.texto ? p.texto.slice(0, 120) : 'Publicación de Instagram', loading: 'lazy' }));
      if (p.video) fig.append(el('span', { class: 'marca-video', text: 'Vídeo' }));
      const texto = p.texto && p.texto.length > 120 ? p.texto.slice(0, 117) + '…' : p.texto;
      return el('a', { class: 'tarjeta ig-tarjeta', href: p.enlace, target: '_blank', rel: 'noopener' }, fig,
        p.fecha ? el('span', { class: 'tarjeta-meta', text: fechaBonita(p.fecha) }) : null,
        texto ? el('span', { class: 'tarjeta-texto', text: texto }) : null,
        el('span', { class: 'tarjeta-cuenta', text: 'Ver en Instagram' }));
    }));
    const sec = cont.closest('section'); if (sec) sec.hidden = false;
  });
}
