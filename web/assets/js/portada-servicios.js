// Portada: pinta los apartados (bandas) y sus pastillas como los haya dejado María en el panel
// («Apartados de la portada»): orden, nombres, fotos, qué se ve y qué no. Cada pastilla lleva a su página.
// Si nunca se han tocado, se queda el HTML de siempre y solo se añaden los servicios nuevos.
(function () {
  if (!window.fetch || !window.GIP_APARTADOS) return;
  var leer = function (r) { return fetch('api/?r=' + r, { credentials: 'same-origin' }).then(function (x) { return x.ok ? x.json() : {}; }).catch(function () { return {}; }); };
  Promise.all([leer('apartados'), leer('servicios')]).then(function (res) {
    var srv = (res[1] && res[1].valor) || {};
    var guardado = res[0] && res[0].valor;
    var cont = document.querySelector('#como-trabajamos .bandas-d');
    var molde = cont && cont.querySelector('details.banda-d');
    if (!molde) return;
    var hayNuevos = Object.keys(srv).some(function (k) { return srv[k] && srv[k].nuevo; });
    if (!Array.isArray(guardado) && !hayNuevos) return;   // nada tocado: la portada tal cual
    var lista = Array.isArray(guardado) ? guardado : GIP_APARTADOS.desdeHTML(document, srv);
    var abiertas = matchMedia('(min-width: 900px)').matches;
    var nuevas = [];
    lista.forEach(function (ap) {
      if (!ap.visible) return;
      var pastillas = (ap.servicios || []).filter(function (x) {
        if (!x.visible) return false;
        var s = srv[x.slug];
        return !(s && s.nuevo) || s.visible;   // un servicio nuevo solo sale si su página está publicada
      });
      if (!pastillas.length) return;
      var b = molde.cloneNode(true);
      b.classList.remove('aparece'); b.open = abiertas;
      var img = b.querySelector('summary img');
      if (img && ap.foto) {
        img.removeAttribute('srcset'); img.removeAttribute('sizes');
        img.src = /^https:/.test(ap.foto) ? ap.foto : ap.foto.replace(/^\//, '');
        img.alt = ap.alt || '';
      }
      b.querySelector('.bd-t').textContent = ap.titulo || '';
      b.querySelector('.bd-d').textContent = ap.texto || '';
      var ul = b.querySelector('ul.pastillas'); ul.textContent = '';
      pastillas.forEach(function (x) {
        var s = srv[x.slug], li = document.createElement('li'), a = document.createElement('a');
        a.className = 'enlace-serv';
        a.href = s && s.nuevo ? 'servicio.php?s=' + encodeURIComponent(x.slug) : x.slug + '.html';
        a.textContent = x.nombre || (s && s.nombre) || x.slug;
        li.appendChild(a); ul.appendChild(li);
      });
      nuevas.push(b);
    });
    cont.replaceChildren.apply(cont, nuevas);
  });
})();
