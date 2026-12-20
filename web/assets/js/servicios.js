// Páginas de servicio: si María ha cambiado los textos desde el panel («Páginas de servicio»),
// se ponen aquí encima de los de siempre. Si no hay cambios (o falla la API), se queda lo del HTML.
(function () {
  var slug = document.documentElement.getAttribute('data-servicio');
  if (!slug || !window.fetch) return;
  fetch('api/?r=servicios', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var s = d && d.valor && d.valor[slug];
      if (s) aplica(s);
    })
    .catch(function () {});

  function el(tag, txt) { var x = document.createElement(tag); if (txt != null) x.textContent = txt; return x; }
  function q(sel) { return document.querySelector('[data-s="' + sel + '"]'); }

  function aplica(s) {
    if (s.h1 && q('h1')) q('h1').textContent = s.h1;
    if (s.lead && q('lead')) q('lead').textContent = s.lead;
    var fig = q('foto');
    if (s.foto && fig) {
      var img = fig.querySelector('img');
      if (img && img.getAttribute('src').indexOf(s.foto.replace(/^\//, '')) === -1) {
        img.removeAttribute('srcset'); img.removeAttribute('width'); img.removeAttribute('height');
        img.src = s.foto; if (s.alt) img.alt = s.alt;
      }
    }
    if (Array.isArray(s.bloques) && s.bloques.length && q('bloques')) {
      var caja = q('bloques'); caja.textContent = '';
      s.bloques.forEach(function (b) {
        if (!b.titulo && !b.texto) return;
        if (b.titulo) caja.appendChild(el('h2', b.titulo));
        var lineas = String(b.texto || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
        if (b.lista) { var ul = el('ul'); lineas.forEach(function (l) { ul.appendChild(el('li', l)); }); caja.appendChild(ul); }
        else lineas.forEach(function (l) { caja.appendChild(el('p', l)); });
      });
    }
    if (Array.isArray(s.faq) && s.faq.length && q('faq')) {
      var faq = q('faq'); faq.textContent = '';
      var ld = [];
      s.faq.forEach(function (f) {
        if (!f.p || !f.r) return;
        var det = el('details'); det.open = true;
        det.appendChild(el('summary', f.p)); det.appendChild(el('p', f.r));
        faq.appendChild(det);
        ld.push({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } });
      });
      // Los datos para Google de las preguntas, iguales a lo que se ve
      Array.prototype.forEach.call(document.querySelectorAll('script[type="application/ld+json"]'), function (sc) {
        try { var j = JSON.parse(sc.textContent); if (j['@type'] === 'FAQPage') { j.mainEntity = ld; sc.textContent = JSON.stringify(j); } } catch (e) {}
      });
    }
    if (s.tema) {
      var t = 'Hola, Mario. Quiero pedir presupuesto sobre ' + s.tema + ' para que me aconsejes. Muchas gracias.';
      Array.prototype.forEach.call(document.querySelectorAll('a[href^="https://wa.me/"]'), function (a) {
        a.href = 'https://wa.me/34695191696?text=' + encodeURIComponent(t);
      });
      Array.prototype.forEach.call(document.querySelectorAll('main a[href^="mailto:"]'), function (a) {
        a.href = a.href.replace(/&body=.*$/, '&body=' + encodeURIComponent(t));
      });
    }
  }
})();
