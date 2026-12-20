// Apartados de la portada (Adecuación, Mantenimiento, Obras… y los que cree María en el panel).
// Lo usan la portada (portada-servicios.js) y el panel. Si en el panel nunca se han tocado,
// se sacan tal cual del HTML de la portada, para que todo siga igual que siempre.
(function () {
  var LEGADO = ['adecuacion', 'mantenimiento', 'obras'];
  var limpia = function (src) { return src ? '/' + src.replace(/^\.?\//, '').split('?')[0] : ''; };
  function desdeHTML(doc, srv) {
    var lista = [];
    doc.querySelectorAll('#como-trabajamos details.banda-d').forEach(function (b, i) {
      var img = b.querySelector('summary img');
      var t = b.querySelector('.bd-t'), d = b.querySelector('.bd-d');
      var ap = { id: LEGADO[i] || 'apartado-' + (i + 1), titulo: t ? t.textContent.trim() : '', texto: d ? d.textContent.trim() : '',
        foto: img ? limpia(img.getAttribute('src')) : '', alt: img ? img.getAttribute('alt') || '' : '', visible: true, servicios: [] };
      b.querySelectorAll('ul.pastillas a.enlace-serv').forEach(function (a) {
        ap.servicios.push({ slug: a.getAttribute('href').replace(/\.html$/, ''), nombre: a.textContent.trim(), visible: true });
      });
      lista.push(ap);
    });
    // los servicios nuevos creados antes de que hubiera apartados, en su banda de entonces
    Object.keys(srv || {}).forEach(function (slug) {
      var s = srv[slug];
      if (!s || !s.nuevo || !s.nombre) return;
      var ap = lista[LEGADO.indexOf(s.banda)] || lista[1] || lista[0];
      if (ap) ap.servicios.push({ slug: slug, nombre: s.nombre, visible: s.portada !== false });
    });
    return lista;
  }
  window.GIP_APARTADOS = { desdeHTML: desdeHTML };
})();
