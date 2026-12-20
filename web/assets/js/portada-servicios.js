// Portada: añade a su banda (Adecuación, Mantenimiento u Obras) una pastilla y un botón «Más información»
// por cada servicio NUEVO que María haya creado y dejado visible en el panel («Páginas de servicio»).
(function () {
  if (!window.fetch) return;
  var BANDAS = { adecuacion: 0, mantenimiento: 1, obras: 2 };
  fetch('api/?r=servicios', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var todos = (d && d.valor) || {};
      var bandas = document.querySelectorAll('#como-trabajamos details.banda-d');
      Object.keys(todos).forEach(function (slug) {
        var s = todos[slug];
        if (!s || !s.nuevo || !s.visible || s.portada === false || !s.nombre) return;
        var banda = bandas[BANDAS[s.banda] != null ? BANDAS[s.banda] : 1];
        var ul = banda && banda.querySelector('ul.pastillas');
        if (!ul) return;
        var li = document.createElement('li'); li.textContent = s.nombre; ul.appendChild(li);
        var fila = banda.querySelector('.banda-mas'), a = document.createElement('a');
        a.className = 'btn-serv'; a.href = 'servicio.php?s=' + encodeURIComponent(slug); a.textContent = s.nombre;
        if (fila) fila.appendChild(a);
      });
    })
    .catch(function () {});
})();
