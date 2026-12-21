// «Trabajamos en…» del pie de todas las páginas: la lista de pueblos que se cambia en el panel
// («Lista de pueblos para SEO»). El HTML ya trae la lista de siempre; aquí se pone la del panel
// y se añaden los pueblos a los datos para Google (zona en la que trabaja la empresa).
(function () {
  if (!window.fetch) return;
  fetch('/api/?r=pueblos', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var lista = (d && Array.isArray(d.valor)) ? d.valor.filter(Boolean) : null;
      if (!lista) return;
      var txt = lista.join(', ');
      document.querySelectorAll('[data-pueblos]').forEach(function (el) {
        if (!txt) { var p = el.closest('.pie-pueblos'); if (p) p.hidden = true; return; }
        el.textContent = txt;
      });
      if (!lista.length) return;
      var ld = document.createElement('script'); ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'LandscapingBusiness', '@id': 'https://gestionintegraldeparcelas.es/#empresa',
        areaServed: lista.map(function (n) { return { '@type': 'City', name: n }; }) });
      document.head.appendChild(ld);
    })
    .catch(function () {});
})();
