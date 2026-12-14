// Datos comunes de las temporadas (los usan la web y el panel): servicios que se pueden potenciar,
// lo recomendado en cada estación y la configuración por defecto.
window.GIP_TEMPORADAS = (() => {
  const msg = s => `Hola, Mario. Quiero pedir presupuesto para ${s} y que me aconsejes. Muchas gracias.`;
  const SERVICIOS = {
    poda: { nombre: 'Poda y tala en altura', titulo: 'Prepárate para la poda de invierno', texto: 'Es la mejor época para podar: el árbol descansa y rebrota con fuerza en primavera. Podamos y talamos en altura, con seguro y sin dejarte restos.', foto: '/assets/img/real/foto-16-800.jpg', mensaje: msg('la poda de mis árboles') },
    lena: { nombre: 'Leña a domicilio', titulo: 'Prepárate para el frío con leña en casa', texto: 'Te llevamos la leña a casa para la chimenea o la estufa. Dinos cuánta necesitas y te damos precio.', foto: '/assets/img/real/foto-13-800.jpg', mensaje: msg('leña a domicilio') },
    desbroce: { nombre: 'Desbroces y limpieza de parcelas', titulo: 'Prepárate para la primavera con la parcela limpia', texto: 'La hierba crece rápido y en verano se seca. Desbrozamos ahora y tu parcela queda limpia y segura antes del calor.', foto: '/assets/img/real/desbroce-hierba-800.jpg', mensaje: msg('desbrozar mi parcela') },
    cesped: { nombre: 'Césped y mantenimiento de jardines', titulo: 'Prepárate para disfrutar del jardín', texto: 'Con el buen tiempo la hierba se dispara. Segamos, perfilamos y dejamos el jardín listo para disfrutarlo.', foto: '/assets/img/real/foto-07-800.jpg', mensaje: msg('el césped y el mantenimiento de mi jardín') },
    incendios: { nombre: 'Desbroces contra incendios', titulo: 'Prepárate para un verano sin riesgo de incendio', texto: 'Una parcela con hierba seca es un riesgo para ti y para tus vecinos. La dejamos limpia antes de que apriete el calor.', foto: '/assets/img/real/desbroce-valla-800.jpg', mensaje: msg('un desbroce contra incendios') },
    piscinas: { nombre: 'Puesta a punto de piscinas', titulo: 'Prepárate para el verano con la piscina lista', texto: 'Limpiamos, reparamos y dejamos la piscina a punto para que solo tengas que bañarte.', foto: '/assets/img/real/foto-12-800.jpg', mensaje: msg('poner a punto mi piscina') },
    antimosquitos: { nombre: 'Tratamiento antimosquitos', titulo: 'Prepárate para un verano sin mosquitos', texto: 'Tratamos setos y jardín para que puedas estar fuera sin picaduras. El tratamiento dura más o menos un mes.', foto: '/assets/img/real/tratamiento-seto-800.jpg', mensaje: msg('un tratamiento antimosquitos') },
    setos: { nombre: 'Recorte de setos', titulo: 'Prepárate para lucir unos setos bien cuidados', texto: 'Recortamos y perfilamos setos de cualquier altura, también con pértiga, y nos llevamos los restos.', foto: '/assets/img/real/foto-17-800.jpg', mensaje: msg('recortar mis setos') },
    hojas: { nombre: 'Recogida de hojas', titulo: 'Prepárate para el otoño con el jardín sin hojas', texto: 'Recogemos las hojas del jardín, la piscina y los canalones antes de que se pudran y lo atasquen todo.', foto: '/assets/img/real/foto-04-800.jpg', mensaje: msg('recoger las hojas de mi jardín') },
    obras: { nombre: 'Obras y reparaciones', titulo: 'Prepárate para arreglar lo que tienes pendiente', texto: 'Albañilería, vallados, tejados y reparaciones. Te decimos qué haríamos y cuánto cuesta, sin compromiso.', foto: '/assets/img/real/foto-10-800.jpg', mensaje: msg('una obra o reparación') },
    venta: { nombre: 'Venta de terrenos', titulo: 'Prepárate para vender tu terreno', texto: 'Lo dejamos preparado para que entre por los ojos, le buscamos comprador y te acompañamos hasta cerrar.', foto: '/assets/img/venta-olivar.jpg', mensaje: 'Hola, Mario. Quiero vender mi terreno y me gustaría que me aconsejes. Muchas gracias.' }
  };
  const ESTACIONES = {
    invierno: { nombre: 'Invierno', inicio: '12-01', fin: '02-29', recomendado: ['poda', 'lena'] },
    primavera: { nombre: 'Primavera', inicio: '03-01', fin: '05-31', recomendado: ['desbroce', 'cesped', 'incendios'] },
    verano: { nombre: 'Verano', inicio: '06-01', fin: '08-31', recomendado: ['piscinas', 'antimosquitos'] },
    otono: { nombre: 'Otoño', inicio: '09-01', fin: '11-30', recomendado: ['hojas', 'lena'] }
  };
  const FOTOS = [
    ['/assets/img/real/foto-16-800.jpg', 'Poda en altura'], ['/assets/img/real/foto-13-800.jpg', 'Árbol podado con cielo'],
    ['/assets/img/real/desbroce-hierba-800.jpg', 'Desbroce de hierba alta'], ['/assets/img/real/desbroce-valla-800.jpg', 'Desbroce junto a una valla'],
    ['/assets/img/real/foto-07-800.jpg', 'Jardín de un chalet'], ['/assets/img/real/foto-04-800.jpg', 'Jardineras de un chalet'],
    ['/assets/img/real/foto-12-800.jpg', 'Piscina con césped'], ['/assets/img/real/foto-09-800.jpg', 'Piscina vacía para reparar'],
    ['/assets/img/real/foto-10-800.jpg', 'Reparación de piscina'], ['/assets/img/real/tratamiento-seto-800.jpg', 'Tratamiento de setos'],
    ['/assets/img/real/foto-17-800.jpg', 'Seto de ciprés'], ['/assets/img/real/foto-19-800.jpg', 'Seto alto delante de una casa'],
    ['/assets/img/venta-olivar.jpg', 'Olivar (venta de terrenos)']
  ];
  const contenido = id => { const s = SERVICIOS[id]; return { potenciar: id, titulo: s.titulo, texto: s.texto, foto: s.foto, mensaje: s.mensaje }; };
  function porDefecto() {
    const estaciones = {};
    for (const [k, e] of Object.entries(ESTACIONES)) estaciones[k] = { inicio: e.inicio, fin: e.fin, paleta: k, animacion: k, mostrar: true, ...contenido(e.recomendado[0]) };
    return { estaciones, campanas: [] };
  }
  const dentro = (e, md) => e.inicio <= e.fin ? (md >= e.inicio && md <= e.fin) : (md >= e.inicio || md <= e.fin);
  // Estación de un día según el calendario del panel
  function estacionDe(cfg, hoy) {
    const md = hoy.toISOString().slice(5, 10);
    for (const [k, e] of Object.entries(cfg.estaciones || {})) if (dentro(e, md)) return { tipo: 'estacion', id: k, ...e };
    return null;
  }
  // Una campaña sin colores o animación propios hereda los de la estación de ese día
  function heredar(cfg, c, hoy) {
    const e = estacionDe(cfg, hoy) || {};
    return { tipo: 'campana', ...c, id: c.id, paleta: c.paleta || e.paleta || 'invierno', animacion: c.animacion || e.animacion || 'invierno' };
  }
  // Qué toca un día concreto: primero una campaña con esas fechas, si no, la estación
  function activa(cfg, hoy) {
    const f = hoy.toISOString().slice(0, 10);
    const c = (cfg.campanas || []).find(c => c.desde && c.hasta && c.desde <= f && f <= c.hasta);
    if (c) return heredar(cfg, c, hoy);
    return estacionDe(cfg, hoy);
  }
  // Estación «natural» de un día (calendario de siempre, no el del panel): para avisar de cosas raras
  function natural(fecha) { const md = fecha.toISOString().slice(5, 10); return Object.keys(ESTACIONES).find(k => dentro(ESTACIONES[k], md)); }
  return { SERVICIOS, ESTACIONES, FOTOS, contenido, porDefecto, activa, estacionDe, heredar, natural };
})();
