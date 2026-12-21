<?php
// Generado por servicios/generar.py: no editar a mano.
declare(strict_types=1);
$DATOS = getenv('GIP_DATOS') ?: dirname(__DIR__) . '/gip-datos';
$a = is_file("$DATOS/ajustes.json") ? (json_decode((string) file_get_contents("$DATOS/ajustes.json"), true) ?: []) : [];
$slug = (string) ($_GET['s'] ?? '');
$s = $a['servicios'][$slug] ?? null;
if (!preg_match('/^[a-z0-9-]{3,60}$/', $slug) || !is_array($s) || empty($s['nuevo']) || empty($s['visible'])) { http_response_code(404); $s = null; }
header('Content-Type: text/html; charset=utf-8');
$e = fn($t) => htmlspecialchars((string) $t, ENT_QUOTES, 'UTF-8');
$DOM = 'https://gestionintegraldeparcelas.es/';
$pueblos = (array) ($a['pueblos'] ?? ['Albacete', 'Hellín', 'Villarrobledo', 'Almansa', 'La Roda', 'Caudete', 'Tobarra', 'Chinchilla de Montearagón', 'Madrigueras', 'Tarazona de la Mancha', 'Casas-Ibáñez', 'Quintanar del Rey', 'Villamalea', 'La Gineta', 'Mahora', 'Balazote', 'Pozo Cañada', 'Munera', 'Yecla', 'San Clemente', 'Motilla del Palancar', 'Iniesta']);
$pueblosTxt = implode(', ', $pueblos);
$nombre = $s['nombre'] ?? 'Servicio no encontrado';
$h1 = $s ? (($s['h1'] ?? '') ?: $nombre) : 'Este servicio ya no está';
$lead = $s['lead'] ?? 'Puede que lo hayamos quitado. Mira todos nuestros servicios en la portada.';
$url = $DOM . 'servicio.php?s=' . $slug;
$desc = mb_substr(preg_replace('/\s+/', ' ', $lead), 0, 155);
$foto = (string) (($s['foto'] ?? '') ?: '/assets/img/real/foto-15.jpg');
$fotoAbs = str_starts_with($foto, 'https://') ? $foto : rtrim($DOM, '/') . $foto;
$tema = ($s['tema'] ?? '') ?: mb_strtolower($nombre);
$wa = 'https://wa.me/34695191696?text=' . rawurlencode("Hola, Mario. Quiero pedir presupuesto sobre $tema para que me aconsejes. Muchas gracias.");
$faq = array_values(array_filter($s['faq'] ?? [], fn($f) => !empty($f['p']) && !empty($f['r'])));
$ld = [
  ['@context' => 'https://schema.org', '@type' => 'Service', 'name' => $nombre, 'serviceType' => $nombre, 'url' => $url, 'description' => $desc, 'provider' => ['@id' => $DOM . '#empresa'],
   'areaServed' => [['@type' => 'City', 'name' => 'Albacete'], ['@type' => 'AdministrativeArea', 'name' => 'Castilla-La Mancha'], ['@type' => 'AdministrativeArea', 'name' => 'Región de Murcia'], ['@type' => 'AdministrativeArea', 'name' => 'Provincia de Alicante']]],
  ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => [['@type' => 'ListItem', 'position' => 1, 'name' => 'Inicio', 'item' => $DOM], ['@type' => 'ListItem', 'position' => 2, 'name' => $nombre, 'item' => $url]]],
];
if ($faq) $ld[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array_map(fn($f) => ['@type' => 'Question', 'name' => $f['p'], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['r']]], $faq)];
$mail = 'mailto:gestionintegraldeparcelas@gmail.com?subject=' . rawurlencode("Presupuesto: $nombre") . '&body=' . rawurlencode("Hola, Mario. Quiero pedir presupuesto sobre $tema para que me aconsejes. Muchas gracias.");
$botones = fn($prim) => '<div class="serv-btns"><a class="btn ' . $prim . '" href="' . $e($wa) . '">Pide presupuesto por WhatsApp</a><a class="btn btn-sec" href="tel:+34695191696">Llamar al 695 191 696</a><a class="btn btn-sec" href="' . $e($mail) . '">Escríbenos un correo</a></div>';
?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $e($h1) ?> | Mario Sotos</title>
<link rel="canonical" href="<?= $e($url) ?>">
<?php if (!$s): ?><meta name="robots" content="noindex, follow">
<?php endif; ?><meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="Gestión Integral de Parcelas">
<meta property="og:url" content="<?= $e($url) ?>">
<meta name="description" content="<?= $e($desc) ?>">
<meta name="theme-color" content="#F4F8EC">
<meta property="og:title" content="<?= $e($h1) ?> | Mario Sotos">
<meta property="og:description" content="<?= $e($desc) ?>">
<meta property="og:image" content="<?= $e($fotoAbs) ?>">
<meta property="og:type" content="website">
<link rel="icon" href="assets/img/simbolo-ms.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/icono-180.png?v=3n">
<link rel="preload" href="assets/fonts/bricolage-grotesque-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/estilo.css?v=s1">
<link rel="stylesheet" href="assets/css/taste.css?v=3">
<link rel="stylesheet" href="assets/css/hallmark.css?v=4">
<link rel="stylesheet" href="assets/css/frontend.css?v=2">
<link rel="stylesheet" href="assets/css/vectorlab.css?v=7">
<link rel="stylesheet" href="assets/css/estaciones.css?v=8">
<link rel="stylesheet" href="assets/css/mejoras.css?v=13">
<link rel="stylesheet" href="assets/css/servicios.css?v=2">
<script src="api/?r=entrada"></script>


<?php foreach ($s ? $ld : [] as $x): ?><script type="application/ld+json"><?= json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?></script>
<?php endforeach; ?>
</head>
<body>
<a class="salto" href="#contenido">Saltar al contenido</a>
<header class="cab compacta" data-fija="si"><div class="wrap">
  <a class="logo" href="index.html" aria-label="Gestión Integral de Parcelas, inicio"><span class="logo-tinta logo-h"></span></a>
  <nav id="menu" aria-label="Principal"><ul>
    <li><a href="index.html#como-trabajamos">Servicios</a></li><li><a href="index.html#trabajos">Trabajos</a></li><li><a href="index.html#vender">Vender tu terreno</a></li><li><a href="index.html#preguntas">Preguntas</a></li><li><a href="index.html#contacto">Presupuesto gratis</a></li>
  </ul></nav>
  <a class="cab-tel" href="tel:+34695191696"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>695 191 696</a>
  <a class="btn btn-prim btn-cab" href="<?= $e($s ? $wa : "https://wa.me/34695191696?text=Hola%2C%20quer%C3%ADa%20pedir%20una%20visita%20para%20mi%20parcela.") ?>"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>WhatsApp</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
</div></header>
<main id="contenido">
<nav class="wrap migas" aria-label="Estás en"><a href="index.html">Inicio</a> <span aria-hidden="true">/</span> <span aria-current="page"><?= $e($nombre) ?></span></nav>
<section class="wrap serv-cab">
  <div class="serv-txt"><h1><?= $e($h1) ?></h1><p class="lead"><?= $e($lead) ?></p><?php if ($s): ?><?= $botones('btn-prim') ?><p class="serv-vcard"><a class="enlace-contacto" href="contacto.vcf" download="Mario Sotos - Gestion Integral de Parcelas.vcf"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 8v6M16 11h6"/></svg>Añádeme a tus contactos y me tendrás siempre a una llamada</a></p><p class="serv-nota">Visita y presupuesto gratis · Seguro de responsabilidad civil · Más de 10 años de oficio</p><?php else: ?><div class="serv-btns"><a class="btn btn-prim" href="index.html#como-trabajamos">Ver todos los servicios</a></div><?php endif; ?></div>
  <?php if ($s): ?><figure class="serv-foto"><img src="<?= $e($foto) ?>" alt="<?= $e($s['alt'] ?? '') ?>" decoding="async" fetchpriority="high"></figure><?php endif; ?>
</section>
<?php if ($s): ?>
<article class="wrap legal-txt serv-cuerpo">
<?php foreach ($s['bloques'] ?? [] as $b): $lineas = array_values(array_filter(array_map('trim', explode("\n", (string) ($b['texto'] ?? ''))))); if (empty($b['titulo']) && !$lineas) continue; ?>
<?php if (!empty($b['titulo'])): ?><h2><?= $e($b['titulo']) ?></h2><?php endif; ?>
<?php if (!empty($b['lista'])): ?><ul><?php foreach ($lineas as $l): ?><li><?= $e($l) ?></li><?php endforeach; ?></ul><?php else: foreach ($lineas as $l): ?><p><?= $e($l) ?></p><?php endforeach; endif; ?>
<?php endforeach; ?>
<h2>Dónde trabajamos</h2><p>En Albacete capital y toda la provincia, el resto de Castilla-La Mancha, la Región de Murcia y la provincia de Alicante. Si estás en otra zona, llámanos y lo hablamos.</p>
<?php if ($faq): ?><h2>Preguntas frecuentes</h2><div class="faq"><?php foreach ($faq as $f): ?><details open><summary><?= $e($f['p']) ?></summary><p><?= $e($f['r']) ?></p></details><?php endforeach; ?></div><?php endif; ?>
<div class="serv-cierre"><h2>Pide tu presupuesto gratis</h2><p>Vamos a ver tu parcela, te decimos qué haríamos y cuánto cuesta. Tú decides.</p><?= $botones('btn-lima') ?><p><a href="index.html#contacto">O déjanos tus datos en el formulario</a></p></div>
<h2>Otros servicios</h2><ul class="serv-rel"><li><a href="desbroces-y-limpieza-de-parcelas.html">Desbroces</a></li><li><a href="poda-y-tala-en-altura.html">Poda y tala en altura</a></li><li><a href="mantenimiento-de-jardines.html">Mantenimiento de jardines</a></li><li><a href="index.html#como-trabajamos">Todos los servicios</a></li></ul>
</article>
<?php endif; ?>
</main>
<footer class="pie"><div class="wrap">
  <p class="pie-pueblos"><b>Trabajamos en</b> <span data-pueblos><?= $e($pueblosTxt) ?></span> y alrededores.</p>
  <div><span class="logo-tinta logo-c" role="img" aria-label="Gestión Integral de Parcelas, Mario Sotos. Jardinería, albañilería y pintura"></span><p>Mario Sotos. Albacete, Castilla-La Mancha, Murcia y Alicante.</p></div>
  <ul><li><a href="tel:+34695191696">695 191 696</a></li><li><a href="mailto:gestionintegraldeparcelas@gmail.com?subject=Presupuesto&body=Hola%20Mario%2C%20quer%C3%ADa%20pedir%20presupuesto%20para%20" data-correo>gestionintegraldeparcelas@gmail.com</a></li><li><a href="contacto.vcf" download="Mario Sotos - Gestion Integral de Parcelas.vcf">Guardar contacto</a></li><li><a href="https://www.instagram.com/gestionintegraldeparcelas_ms/">Instagram</a></li><li><a href="https://www.facebook.com/share/1F9PcRMspE/">Facebook</a></li></ul>
  <ul><li><a href="quienes-somos.html">Quiénes somos</a></li><li><a href="aviso-legal.html">Aviso legal</a></li><li><a href="privacidad.html">Privacidad</a></li><li><a href="cookies.html">Cookies</a></li></ul>
</div></footer>
<a class="wa-flota" href="<?= $e($s ? $wa : "https://wa.me/34695191696?text=Hola%2C%20quer%C3%ADa%20pedir%20una%20visita%20para%20mi%20parcela.") ?>" aria-label="Escríbenos por WhatsApp"><svg aria-hidden="true" viewBox="0 0 24 24" width="30" height="30"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg></a>
<nav class="barra-movil" aria-label="Contacto rápido"><a class="btn btn-sec" href="tel:+34695191696"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>Llamar</a><a class="btn btn-prim" href="<?= $e($s ? $wa : "https://wa.me/34695191696?text=Hola%2C%20quer%C3%ADa%20pedir%20una%20visita%20para%20mi%20parcela.") ?>"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>WhatsApp</a></nav>
<script src="assets/js/efectos.js?v=p2" defer></script>
<script src="assets/js/temporadas-base.js?v=2" defer></script>
<script src="assets/js/estaciones.js?v=12" defer></script>
<script src="/assets/js/pueblos.js?v=1" defer></script>
</body>
</html>
