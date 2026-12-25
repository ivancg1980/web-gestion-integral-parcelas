<?php
// Copias ligeras (WebP) de las fotos que se suben desde el panel: «foto.jpg» → «foto.jpg.webp» al lado.
// El .htaccess manda la WebP a los navegadores que la entienden; la dirección de la foto no cambia.
declare(strict_types=1);

function creaWebp(string $jpg): bool {
    if (!function_exists('imagewebp')) return false;
    $m = @getimagesize($jpg);
    if (!$m || $m[2] !== IMAGETYPE_JPEG || $m[0] * $m[1] > 12000000) return false;   // más grande no cabe en la memoria del hosting
    $im = @imagecreatefromjpeg($jpg);
    if (!$im) return false;
    // Si la foto venía girada del móvil, se endereza (la WebP no lleva ese dato)
    $giro = function_exists('exif_read_data') ? ((@exif_read_data($jpg) ?: [])['Orientation'] ?? 1) : 1;
    $grados = [3 => 180, 6 => -90, 8 => 90][$giro] ?? 0;
    if ($grados) $im = imagerotate($im, $grados, 0);
    elseif ($giro !== 1) return false;
    // Norma de la marca: ni negro ni blanco puros (se comprime el tono un pelín: 0-255 → 8-247)
    imagefilter($im, IMG_FILTER_CONTRAST, 3);
    $tmp = $jpg . '.' . bin2hex(random_bytes(4)) . '.tmp';
    $ok = imagewebp($im, $tmp, 78) && filesize($tmp) > 0 && filesize($tmp) < filesize($jpg);
    if (!$ok) { @unlink($tmp); return false; }
    @chmod($tmp, 0644);
    return rename($tmp, $jpg . '.webp');
}

// La Action lo llama al subir la web para completar las fotos que aún no tienen copia (10 como mucho cada vez).
// Abierto a cualquiera sin riesgo: solo crea las copias que faltan, y como mucho trabaja una vez cada 5 minutos.
if (realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-store');
    if (!isset($_GET['pendientes'])) { http_response_code(404); exit; }
    $marca = (getenv('GIP_DATOS') ?: dirname(__DIR__, 2) . '/gip-datos') . '/webp-ultima';
    if (is_file($marca) && filemtime($marca) > time() - 300) exit("Hecho hace menos de 5 minutos\n");
    if (!@touch($marca)) { http_response_code(500); exit("No se puede escribir en gip-datos\n"); }
    $faltan = array_filter(glob(dirname(__DIR__) . '/datos/subidas/*/*.jpg') ?: [], fn($f) => !is_file("$f.webp"));
    $hechas = 0;
    foreach (array_slice($faltan, 0, 10) as $f) if (creaWebp($f)) $hechas++;
    echo count($faltan) . " sin copia ligera, $hechas creadas\n";
}
