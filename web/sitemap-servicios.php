<?php
// Mapa para Google de los servicios NUEVOS creados desde el panel (los de siempre están en sitemap.xml).
declare(strict_types=1);
$DATOS = getenv('GIP_DATOS') ?: dirname(__DIR__) . '/gip-datos';
$a = is_file("$DATOS/ajustes.json") ? (json_decode((string) file_get_contents("$DATOS/ajustes.json"), true) ?: []) : [];
header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach (($a['servicios'] ?? []) as $slug => $s) {
    if (empty($s['nuevo']) || empty($s['visible']) || !preg_match('/^[a-z0-9-]{3,60}$/', (string) $slug)) continue;
    echo '  <url><loc>https://gestionintegraldeparcelas.es/servicio.php?s=' . $slug . "</loc></url>\n";
}
echo "</urlset>\n";
