document.documentElement.classList.add('js');
// La copia de GitHub es solo un borrador: que Google no la indexe (la buena es gestionintegraldeparcelas.es)
if (/github\.io$/.test(location.hostname)) { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex, follow'; document.head.append(m); }
// Efectos de la web: cabecera, menú, 360 con scroll, antes y después, formulario y respaldo de animaciones.
(() => {
  // Copia por correo: la envía enviar.php desde el propio hosting (IONOS) a gestionintegraldeparcelas@gmail.com. keepalive y sendBeacon para que salga aunque se cambie de página.
  const FS = '/enviar.php';
  const copiaCorreo = datos => {
    const cuerpo = JSON.stringify(datos);
    try {
      fetch(FS, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: cuerpo }).catch(() => {
        try { navigator.sendBeacon && navigator.sendBeacon(FS, new Blob([cuerpo], { type: 'application/json' })); } catch (e) {}
      });
    } catch (e) {
      try { navigator.sendBeacon && navigator.sendBeacon(FS, new Blob([cuerpo], { type: 'application/json' })); } catch (e2) {}
    }
  };
  // El formulario sí espera la respuesta: solo dice «Recibido» si el correo ha salido
  const enviaFormulario = async datos => {
    const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 12000);
    try {
      const r = await fetch(FS, { method: 'POST', signal: corte.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(datos) });
      return r.ok && (await r.json()).ok === true;
    } catch (e) { return false; } finally { clearTimeout(reloj); }
  };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cabecera: se compacta al bajar
  const cab = document.querySelector('.cab');
  if (cab) {
    const fijo = cab.dataset.fija === 'si';
    const mira = () => cab.classList.toggle('compacta', fijo || scrollY > 40);
    mira(); addEventListener('scroll', mira, { passive: true });
  }

  // Menú móvil
  const mb = document.querySelector('.menu-btn'), nav = document.querySelector('.cab nav');
  if (mb && nav) {
    mb.addEventListener('click', () => {
      const ab = nav.classList.toggle('abierto');
      mb.setAttribute('aria-expanded', ab);
      cab.classList.add('compacta');
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('abierto'); mb.setAttribute('aria-expanded', 'false'); } });
  }

  // Imágenes de archivo: si no cargan, se usa la copia local
  document.querySelectorAll('img[data-local]').forEach(img => {
    const usarLocal = () => { if (img.src.indexOf(img.dataset.local) === -1) { img.removeAttribute('srcset'); img.src = img.dataset.local; } };
    img.addEventListener('error', usarLocal, { once: true });
    if (img.complete && img.naturalWidth === 0) usarLocal();
  });

  // 360: la foto fija cambia según el capítulo que se lee
  const fotos = document.querySelector('.ciclo-fotos');
  const caps = [...document.querySelectorAll('.capitulo')];
  if (fotos && caps.length) {
    const imgs = [...fotos.querySelectorAll('img')];
    const barra = fotos.querySelector('.progreso span');
    fotos.classList.add('listo');
    imgs[0].classList.add('activa');
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      if (!en.isIntersecting) return;
      const i = caps.indexOf(en.target);
      imgs.forEach((im, k) => im.classList.toggle('activa', k === i));
    }), { rootMargin: '-45% 0px -45% 0px' });
    caps.forEach(c => io.observe(c));
    const lista = document.querySelector('.capitulos');
    const avanza = () => {
      const r = lista.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height));
      barra.style.setProperty('--p', p.toFixed(3));
    };
    avanza(); addEventListener('scroll', avanza, { passive: true });
  }

  // Pestañas (propuesta B)
  document.querySelectorAll('.pestanas').forEach(caja => {
    const tabs = [...caja.querySelectorAll('[role=tab]')];
    const elige = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => elige(t));
      if (i === 0) setTimeout(() => elige(t));
      t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const n = tabs[(i + d + tabs.length) % tabs.length]; elige(n); n.focus(); });
    });
  });

  // Antes y después
  document.querySelectorAll('.comparador').forEach(c => {
    const r = c.querySelector('input');
    const pon = () => c.style.setProperty('--pos', r.value + '%');
    r.addEventListener('input', pon); pon();
  });

  // Respaldo de apariciones si el navegador no tiene animaciones ligadas al scroll
  if (!quieto && !CSS.supports('animation-timeline: view()') && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-revela');
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.aparece,.escalon').forEach(e => io.observe(e));
    // Parallax de respaldo, solo portada y banda
    const capas = [...document.querySelectorAll('.portada-foto img,.banda img')];
    let pend = false;
    const mueve = () => {
      pend = false;
      capas.forEach(im => {
        const r = im.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const d = (r.top + r.height / 2 - innerHeight / 2) * -0.12;
        im.style.transform = `translateY(${d.toFixed(1)}px)`;
      });
    };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mueve); } }, { passive: true });
    mueve();
  }

  // Formulario: valida al salir del campo y abre WhatsApp con los datos
  const f = document.querySelector('#form-cita');
  if (f) {
    const reglas = {
      nombre: v => v.trim().length >= 2 || 'Escribe tu nombre para saber a quién llamar.',
      telefono: v => /^[+\d][\d\s]{8,}$/.test(v.trim()) || 'Revisa el teléfono: faltan números o hay alguno de más.',
      pueblo: v => v.trim().length >= 2 || 'Dinos el pueblo para organizar la visita.',
      acepto: v => v === true || 'Marca la casilla para que podamos contestarte.'
    };
    const comprueba = campo => {
      const regla = reglas[campo.name]; if (!regla) return true;
      const r = regla(campo.type === 'checkbox' ? campo.checked : campo.value), err = document.getElementById('e-' + campo.name);
      const ok = r === true;
      campo.setAttribute('aria-invalid', ok ? 'false' : 'true');
      err.textContent = ok ? '' : r;
      return ok;
    };
    f.querySelectorAll('input').forEach(c => {
      c.addEventListener('blur', () => { if (c.type !== 'checkbox' && c.value) comprueba(c); });
      c.addEventListener('change', () => { if (c.type === 'checkbox') comprueba(c); });
      c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') comprueba(c); });
    });
    let enviando = false;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (enviando) return;
      const campos = [...f.querySelectorAll('input[name]')];
      const malos = campos.filter(c => !comprueba(c));
      if (malos.length) { malos[0].focus(); return; }
      const d = Object.fromEntries(new FormData(f));
      const texto = `Hola Mario, soy ${d.nombre}. Quiero pedir presupuesto.\nQué necesito: ${d.servicio}\nPueblo: ${d.pueblo}\nTeléfono: ${d.telefono}` + (d.mensaje ? `\n${d.mensaje}` : '') + '\nMuchas gracias.';
      const boton = f.querySelector('button[type="submit"], button:not([type])'), rotulo = boton && boton.textContent;
      enviando = true; if (boton) { boton.disabled = true; boton.textContent = 'Enviando…'; }
      // Copia por correo a la empresa (enviar.php la manda a gestionintegraldeparcelas@gmail.com)
      const zona = { timeZone: 'Europe/Madrid' }, hoy = new Date();
      const ahora = hoy.toLocaleDateString('es-ES', { ...zona, day: '2-digit', month: '2-digit', year: 'numeric' }) + ' a las ' + hoy.toLocaleTimeString('es-ES', { ...zona, hour: '2-digit', minute: '2-digit' });
      const llego = await enviaFormulario({
          _subject: `Presupuesto de ${d.telefono.trim()} el día ${ahora}`,
          _web: (f.querySelector('[name="_web"]') || {}).value || '',
          'Teléfono': d.telefono.trim(), 'Nombre': d.nombre.trim(), 'Qué necesita': d.servicio, 'Pueblo': d.pueblo.trim(),
          'Mensaje': d.mensaje || '(sin mensaje)', 'Texto completo del WhatsApp': texto
      });
      enviando = false; if (boton) { boton.disabled = false; boton.textContent = rotulo; }
      const g = f.querySelector('.gracias');
      const nombre = d.nombre.trim().split(' ')[0];
      g.innerHTML = '<strong></strong><span></span><a class="btn btn-lima"></a>';
      g.querySelector('strong').textContent = llego ? `Recibido, ${nombre}.` : `${nombre}, falta un paso.`;
      g.querySelector('span').textContent = llego
        ? 'Ya tenemos tus datos. Te llamamos lo antes posible para quedar y ver tu parcela. Si quieres, mándanoslo también por WhatsApp.'
        : 'El formulario no ha podido enviarse. Mándanoslo por WhatsApp con este botón, que ya lleva tus datos, o llámanos al 695 191 696.';
      const wa = g.querySelector('a'); wa.href = 'https://wa.me/34695191696?text=' + encodeURIComponent(texto); wa.textContent = llego ? 'Enviar también por WhatsApp' : 'Enviar por WhatsApp';
      f.classList.add('enviado'); g.hidden = false; g.setAttribute('tabindex', '-1'); g.focus();
    });
  }
  // Correo: asunto «Presupuesto de [nombre]» con el nombre del formulario si ya lo ha escrito
  document.querySelectorAll('a[data-correo]').forEach(a => a.addEventListener('click', () => {
    const campo = document.querySelector('#form-cita [name="nombre"]');
    const nombre = campo && campo.value.trim();
    const asunto = nombre ? `Presupuesto de ${nombre}` : 'Presupuesto';
    a.href = 'mailto:gestionintegraldeparcelas@gmail.com?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent('Hola Mario, quería pedir presupuesto para ');
  }));

  // Copia por correo de cada botón de WhatsApp (la web no sabe el teléfono de quien escribe)
  const fechaHora = () => {
    const z = { timeZone: 'Europe/Madrid' }, h = new Date();
    return h.toLocaleDateString('es-ES', { ...z, day: '2-digit', month: '2-digit', year: 'numeric' }) + ' a las ' + h.toLocaleTimeString('es-ES', { ...z, hour: '2-digit', minute: '2-digit' });
  };
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => a.addEventListener('click', e => {
    let texto = '';
    try { texto = new URL(a.href).searchParams.get('text') || ''; } catch (e) {}
    const m = /sobre (.+?) para que/.exec(texto);
    const tema = m ? m[1] : /vender/i.test(texto) ? 'vender terreno' : 'visita para la parcela';
    const donde = a.closest('.caja') ? 'tarjeta del servicio' : a.closest('.venta') ? 'bloque de vender terreno' : a.closest('.cab') ? 'cabecera' : a.closest('.wa-flota') || a.classList.contains('wa-flota') ? 'botón flotante' : a.closest('.barra-movil') ? 'barra del móvil' : a.closest('.portada') ? 'portada' : a.closest('.cierre') ? 'final de la página' : 'web';
    const cuando = fechaHora();
    copiaCorreo({
        _subject: `WhatsApp desde la web: ${tema} el día ${cuando}`,
        'Tema': tema, 'Botón pulsado': donde, 'Página': location.pathname, 'Fecha y hora': cuando,
        'Texto que se abre en WhatsApp': texto,
        'Aviso': 'Alguien ha pulsado este botón. El teléfono lo verás en WhatsApp si llega a enviar el mensaje.'
    });
    e.preventDefault();
    setTimeout(() => { location.href = a.href; }, 300);
  }));
})();
// En ordenador los servicios salen abiertos
if (matchMedia('(min-width: 900px)').matches) document.querySelectorAll('details.banda-d').forEach(d => { d.open = true; });
// Opiniones de clientes: las que se ponen a mano en el panel (no se leen solas de Google). Sin ninguna, no sale el hueco.
(function () {
  const caja = document.querySelector('[data-resenas]');
  if (!caja || caja.hasAttribute('data-pintado')) return;   // ya vienen escritas desde el servidor (pintar.php)
  fetch((document.documentElement.dataset.api || 'api/') + '?r=resenas', { cache: 'no-store' })
    .then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null).then(d => {
      const v = d && d.valor, lista = ((v && v.lista) || []).filter(x => x.visible && x.texto).slice(0, 3);
      if (!lista.length) return;
      const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; return e; };
      // Normas de Ivan: texto en cursiva entre comillas y de 35 palabras como mucho (el panel deja poner «lo importante» con …); nombre en iniciales (Jose Luis Gómez Heredia → J.L.G.H) o tal cual, según el panel
      const PART = ['de', 'del', 'la', 'las', 'los', 'y', 'e', 'i'];
      const iniciales = n => (n || '').split(/[\s.]+/).filter(w => w && !PART.includes(w.toLowerCase())).map(w => w[0].toUpperCase()).join('.');
      const comillas = t => '“' + t.trim().replace(/^["“”«»']+|["“”«»']+$/g, '').trim() + '”';
      const corta = t => { const w = t.trim().split(/\s+/); return w.length <= 35 ? t.trim() : w.slice(0, 30).join(' ').replace(/[,;:.!?…]+$/, '') + '…'; };
      lista.forEach(x => {
        const fig = el('figure', 'resena');
        // de media en media: 4,5 = cuatro llenas y la quinta a la mitad
        const n = Math.max(1, Math.min(5, Math.round((+x.estrellas || 5) * 2) / 2)), llenas = Math.floor(n), media = n % 1 ? 1 : 0;
        const est = el('span', 'estrellas', '★'.repeat(llenas));
        if (media) est.append(el('span', 'media', '★'));
        est.append('☆'.repeat(5 - llenas - media));
        const txt = String(n).replace('.', ',');
        est.setAttribute('role', 'img'); est.setAttribute('aria-label', `${txt} de 5 estrellas`);
        const nota = el('span', 'puntos', txt + '/5'); nota.setAttribute('aria-hidden', 'true');
        const fila = el('div', 'fila-estrellas'); fila.append(est, nota);
        const q = el('blockquote', '', comillas(corta(x.corto || x.texto)));
        const cap = el('figcaption', '', (x.iniciales === false ? x.nombre.trim() : iniciales(x.nombre)) + (x.pueblo ? ' · ' + x.pueblo : ''));
        fig.append(fila, q, cap); caja.append(fig);
      });
      if (v.enlace) { const a = el('a', 'btn btn-linea', 'Ver opiniones en Google'); a.href = v.enlace; a.rel = 'noopener'; caja.append(a); }
      caja.hidden = false; caja.closest('.confianza').classList.add('con-resenas');
    }).catch(() => {});
})();
// Si un enlace del menú lleva a una sección plegada, se abre sola
(function () {
  function abrir() { const s = location.hash && document.querySelector(location.hash); const d = s && s.querySelector('details.faq-d'); if (d) d.open = true; }
  addEventListener('hashchange', abrir); abrir();
})();
// Fotos de «Mira la diferencia» desde el panel (tabla ajustes, clave comparador)
(function () {
  const c = document.querySelector('.comparador');
  if (!c) return;
  fetch('api/?r=ajustes&clave=comparador')
    .then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : {}).then(f => {
      const v = f && f.valor; if (!v || !v.antes || !v.despues) return;
      const [a, d] = c.querySelectorAll('img');
      a.removeAttribute('srcset'); d.removeAttribute('srcset'); a.src = v.antes; d.src = v.despues;
      if (v.alt_antes) a.alt = v.alt_antes; if (v.alt_despues) d.alt = v.alt_despues;
      const n = document.querySelector('[data-comp-nota]'); if (n && v.nota) n.textContent = v.nota;
    }).catch(() => {});
})();
