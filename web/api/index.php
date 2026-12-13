<?php
// API de la web: trabajos, ajustes («Mira la diferencia»), subida de fotos y vídeos, y sesión del panel.
// Los datos van en archivos JSON FUERA de la carpeta pública (../../gip-datos), las fotos en ../datos/subidas.
declare(strict_types=1);

const DOMINIO = 'gestionintegraldeparcelas.es';
const MAX_SUBIDA = 60 * 1024 * 1024;

$RAIZ_WEB = dirname(__DIR__);
$DATOS = getenv('GIP_DATOS') ?: dirname($RAIZ_WEB) . '/gip-datos';
$SUBIDAS = $RAIZ_WEB . '/datos/subidas';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function responde($datos, int $codigo = 200): void {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function falla(string $mensaje, int $codigo = 400): void { responde(['error' => ['message' => $mensaje]], $codigo); }

function leer(string $archivo, $vacio = []) {
    if (!is_file($archivo)) return $vacio;
    $f = fopen($archivo, 'r'); flock($f, LOCK_SH);
    $t = stream_get_contents($f); flock($f, LOCK_UN); fclose($f);
    $d = json_decode((string) $t, true);
    return is_array($d) ? $d : $vacio;
}
function escribir(string $archivo, $datos): void {
    $dir = dirname($archivo);
    if (!is_dir($dir)) mkdir($dir, 0700, true);
    if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "Require all denied\n");
    $tmp = $archivo . '.' . bin2hex(random_bytes(4)) . '.tmp';
    file_put_contents($tmp, json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT), LOCK_EX);
    rename($tmp, $archivo);
}
// Un cambio a la vez sobre trabajos.json
function conCandado(string $archivo, callable $fn) {
    $c = fopen($archivo . '.lock', 'c'); flock($c, LOCK_EX);
    try { return $fn(); } finally { flock($c, LOCK_UN); fclose($c); }
}

// Sesión del panel
session_name('gip_panel');
session_set_cookie_params(['lifetime' => 60 * 60 * 24 * 30, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']) || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https', 'httponly' => true, 'samesite' => 'Strict']);
ini_set('session.gc_maxlifetime', (string) (60 * 60 * 24 * 30));
if (!is_dir($DATOS . '/sesiones')) @mkdir($DATOS . '/sesiones', 0700, true);
session_save_path($DATOS . '/sesiones');
session_start();
$usuario = $_SESSION['usuario'] ?? null;

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$r = (string) ($_GET['r'] ?? '');

// Los cambios solo desde nuestra web (y con sesión)
function exigeSesion(?string $usuario): void {
    if (!$usuario) falla('Tienes que entrar con tu correo y contraseña.', 401);
    $origen = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
    $host = $origen ? (string) parse_url($origen, PHP_URL_HOST) : '';
    $propio = (string) parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if ($host !== $propio && $host !== DOMINIO) falla('Petición no permitida.', 403);
}
function cuerpo(): array {
    $d = json_decode((string) file_get_contents('php://input'), true);
    return is_array($d) ? $d : [];
}
function texto($v, int $max): string { return mb_substr(trim(str_replace("\0", '', (string) $v)), 0, $max); }

// Solo se guardan rutas de nuestra web o enlaces https
function limpiaMedios($lista): array {
    $fuera = [];
    foreach (is_array($lista) ? $lista : [] as $m) {
        if (!is_array($m) || empty($m['src'])) continue;
        $ok = fn($s) => is_string($s) && (preg_match('#^/(datos|assets)/[A-Za-z0-9._/\-]+$#', $s) || preg_match('#^https://#', $s));
        if (!$ok($m['src'])) continue;
        $x = ['tipo' => ($m['tipo'] ?? '') === 'video' ? 'video' : 'foto', 'src' => $m['src']];
        if (!empty($m['poster']) && $ok($m['poster'])) $x['poster'] = $m['poster'];
        $fuera[] = $x;
    }
    return $fuera;
}
function ordenar(array $t): array {
    usort($t, fn($a, $b) => [($b['orden'] ?? 0), ($b['creado'] ?? '')] <=> [($a['orden'] ?? 0), ($a['creado'] ?? '')]);
    return array_values($t);
}


// ---- Instagram: las 3 últimas publicaciones, guardadas en el hosting ----
function igPedir(string $url): ?array {
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_FOLLOWLOCATION => true]);
        $t = curl_exec($c); curl_close($c);
    } else {
        $t = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 20, 'ignore_errors' => true]]));
    }
    $d = is_string($t) ? json_decode($t, true) : null;
    return is_array($d) ? $d : null;
}
function igBajar(string $url): ?string {
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 30, CURLOPT_FOLLOWLOCATION => true]);
        $t = curl_exec($c); $ok = curl_getinfo($c, CURLINFO_HTTP_CODE) === 200; curl_close($c);
        return $ok && is_string($t) ? $t : null;
    }
    $t = @file_get_contents($url);
    return $t === false ? null : $t;
}
// Foto reducida a 720 px y sin negro ni blanco puros (norma de la marca)
function igGuardarFoto(string $binario, string $destino): bool {
    if (!function_exists('imagecreatefromstring')) return (bool) file_put_contents($destino, $binario);
    $im = @imagecreatefromstring($binario); if (!$im) return false;
    $w = imagesx($im); $h = imagesy($im); $e = min(1, 720 / max($w, $h));
    $nw = (int) round($w * $e); $nh = (int) round($h * $e);
    $out = imagecreatetruecolor($nw, $nh);
    imagecopyresampled($out, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
    $lo = [0x1A, 0x26, 0x1C]; $hi = [0xF0, 0xF2, 0xEB];
    $lut = [];
    for ($k = 0; $k < 3; $k++) for ($v = 0; $v < 256; $v++) $lut[$k][$v] = (int) round($lo[$k] + ($hi[$k] - $lo[$k]) * $v / 255);
    for ($y = 0; $y < $nh; $y++) for ($x = 0; $x < $nw; $x++) {
        $c = imagecolorat($out, $x, $y);
        imagesetpixel($out, $x, $y, ($lut[0][($c >> 16) & 255] << 16) | ($lut[1][($c >> 8) & 255] << 8) | $lut[2][$c & 255]);
    }
    $ok = imagejpeg($out, $destino, 82);
    imagedestroy($im); imagedestroy($out);
    return $ok;
}
function instagramPublico(string $DATOS, string $RAIZ_WEB, bool $forzar): array {
    $A = $DATOS . '/instagram.json';
    $c = leer($A);
    $cache = $c['publicaciones'] ?? [];
    $fresco = !empty($c['actualizado']) && strtotime($c['actualizado']) > time() - 3600;
    if (empty($c['token']) && empty($c['behold'])) {
        if (!$forzar) header('Cache-Control: public, max-age=60');
        return ['usuario' => null, 'publicaciones' => array_slice(leer($DATOS . '/instagram-manual.json'), 0, 3)];
    }
    if ($fresco && !$forzar) {
        if (!$forzar) header('Cache-Control: public, max-age=300');
        return ['usuario' => $c['usuario'] ?? null, 'publicaciones' => $cache];
    }
    return conCandado($A, function () use ($A, $RAIZ_WEB, $cache) {
        $c = leer($A);
        if (!empty($c['behold'])) {
            $f = igPedir($c['behold']);
            $r = ['data' => []];
            foreach (($f['posts'] ?? []) as $m) {
                $img = $m['sizes']['medium']['mediaUrl'] ?? ($m['mediaType'] === 'VIDEO' ? ($m['thumbnailUrl'] ?? null) : ($m['mediaUrl'] ?? null));
                $r['data'][] = ['id' => (string) ($m['id'] ?? ''), 'media_type' => 'IMAGE', 'media_url' => $img, 'es_video' => ($m['mediaType'] ?? '') === 'VIDEO',
                    'permalink' => $m['permalink'] ?? '', 'caption' => $m['caption'] ?? '', 'timestamp' => $m['timestamp'] ?? ''];
            }
            if (!$r['data']) $r = ['error' => ['message' => 'Behold no ha devuelto publicaciones.']];
            if (!empty($f['username'])) $c['usuario'] = $f['username'];
        } else {
        $token = $c['token'];
        // La clave dura 60 días: se renueva sola cada semana
        if (empty($c['renovado']) || strtotime($c['renovado']) < time() - 7 * 86400) {
            $n = igPedir('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' . urlencode($token));
            if (!empty($n['access_token'])) { $c['token'] = $token = $n['access_token']; $c['renovado'] = gmdate('c'); }
        }
        $r = igPedir('https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=6&access_token=' . urlencode($token));
        }
        $c['actualizado'] = gmdate('c');
        if (empty($r['data'])) {
            $c['error'] = $r['error']['message'] ?? 'Instagram no ha devuelto publicaciones.';
            escribir($A, $c);
            return ['usuario' => $c['usuario'] ?? null, 'publicaciones' => $cache];
        }
        $dir = $RAIZ_WEB . '/datos/instagram';
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $pubs = [];
        foreach ($r['data'] as $m) {
            if (count($pubs) === 3) break;
            $id = preg_replace('/\D/', '', (string) $m['id']);
            $img = ($m['media_type'] ?? '') === 'VIDEO' ? ($m['thumbnail_url'] ?? null) : ($m['media_url'] ?? null);
            if (!$id || !$img || !preg_match('#^https://www\.instagram\.com/#', (string) ($m['permalink'] ?? ''))) continue;
            $archivo = "$dir/$id.jpg";
            if (!is_file($archivo)) { $b = igBajar($img); if (!$b || !igGuardarFoto($b, $archivo)) continue; }
            $pubs[] = ['id' => $id, 'foto' => "/datos/instagram/$id.jpg", 'enlace' => $m['permalink'], 'texto' => mb_substr(trim((string) ($m['caption'] ?? '')), 0, 220), 'video' => !empty($m['es_video']) || ($m['media_type'] ?? '') === 'VIDEO', 'fecha' => substr((string) ($m['timestamp'] ?? ''), 0, 10)];
        }
        // Se borran las fotos que ya no salen
        $quedan = array_column($pubs, 'id');
        foreach (glob("$dir/*.jpg") ?: [] as $f) if (!in_array(basename($f, '.jpg'), $quedan, true)) @unlink($f);
        $c['publicaciones'] = $pubs; unset($c['error']);
        escribir($A, $c);
        return ['usuario' => $c['usuario'] ?? null, 'publicaciones' => $pubs];
    });
}

// Lee una publicación pública de Instagram a partir de su enlace (página de inserción o etiquetas og:)
function igLeerEnlace(string $enlace): array {
    if (!preg_match('#^https://(?:www\.)?instagram\.com/(?:[A-Za-z0-9_.]+/)?(p|reel|reels|tv)/([A-Za-z0-9_-]+)#', $enlace, $m)) return ['error' => 'Ese enlace no es de una publicación de Instagram.'];
    $tipo = $m[1] === 'p' ? 'p' : 'reel'; $codigo = $m[2];
    $limpio = "https://www.instagram.com/$tipo/$codigo/";
    $pedir = function (string $url, string $ua) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_FOLLOWLOCATION => true, CURLOPT_USERAGENT => $ua, CURLOPT_HTTPHEADER => ['Accept-Language: es-ES,es;q=0.9']]);
        $t = curl_exec($c); curl_close($c);
        return is_string($t) ? $t : '';
    };
    $dec = fn($t) => trim(html_entity_decode(strip_tags(preg_replace('#<br\s*/?>#i', "\n", (string) $t)), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    $foto = null; $texto = ''; $video = $tipo === 'reel';
    // 1) Página de inserción (no pide iniciar sesión)
    $h = $pedir("https://www.instagram.com/p/$codigo/embed/captioned/", 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
    if ($h) {
        if (preg_match('#class="EmbeddedMediaImage"[^>]*src="([^"]+)"#', $h, $x) || preg_match('#<img[^>]+class="[^"]*EmbeddedMediaImage[^"]*"[^>]+src="([^"]+)"#', $h, $x)) $foto = html_entity_decode($x[1]);
        if (preg_match('#<div class="Caption">(.*?)<div class="CaptionComments">#s', $h, $x)) {
            $cap = preg_replace('#^\s*<a[^>]*class="CaptionUsername"[^>]*>.*?</a>#s', '', $x[1]);
            $texto = $dec($cap);
        }
        if (strpos($h, '"is_video":true') !== false || strpos($h, 'VideoPlayer') !== false) $video = true;
    }
    // 2) Etiquetas og: de la página normal
    if (!$foto) {
        $h2 = $pedir($limpio, 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)');
        if (preg_match('#<meta[^>]+property="og:image"[^>]+content="([^"]+)"#', $h2, $x)) $foto = html_entity_decode($x[1]);
        if (!$texto && preg_match('#<meta[^>]+property="og:description"[^>]+content="([^"]*)"#', $h2, $x)) {
            $d = $dec($x[1]);
            // «123 likes, 4 comments - cuenta on 1 de diciembre: "texto"»
            if (preg_match('#:\s*["“](.*)["”]\s*\.?$#su', $d, $y)) $d = $y[1];
            $texto = $d;
        }
        if (preg_match('#og:video#', $h2)) $video = true;
    }
    if (!$foto) return ['error' => 'No he podido leer esa publicación. Comprueba que la cuenta es pública y que el enlace está completo.'];
    return ['enlace' => $limpio, 'foto_remota' => $foto, 'texto' => mb_substr($texto, 0, 2000), 'video' => $video, 'codigo' => $codigo];
}

$ARCH_T = $DATOS . '/trabajos.json';
$ARCH_A = $DATOS . '/ajustes.json';
$ARCH_U = $DATOS . '/usuarios.json';

switch ($r) {
    case 'sesion':
        responde(['usuario' => $usuario ? ['email' => $usuario] : null]);

    case 'entrar':
        if ($metodo !== 'POST') falla('Método no permitido.', 405);
        // Freno: 8 intentos fallidos cada 15 minutos por visitante
        $marca = $DATOS . '/intentos-' . md5($_SERVER['REMOTE_ADDR'] ?? 'x') . '.json';
        $intentos = array_filter(leer($marca), fn($t) => $t > time() - 900);
        if (count($intentos) >= 8) falla('Demasiados intentos. Espera un cuarto de hora y vuelve a probar.', 429);
        $d = cuerpo();
        $email = mb_strtolower(texto($d['email'] ?? '', 200));
        $clave = (string) ($d['password'] ?? '');
        $usuarios = leer($ARCH_U);
        $hash = $usuarios[$email] ?? null;
        if (!$hash || !password_verify($clave, $hash)) {
            $intentos[] = time(); escribir($marca, array_values($intentos));
            usleep(400000);
            falla('Invalid login credentials', 401);
        }
        session_regenerate_id(true);
        $_SESSION['usuario'] = $email;
        @unlink($marca);
        responde(['usuario' => ['email' => $email]]);

    case 'salir':
        $_SESSION = [];
        session_destroy();
        responde(['ok' => true]);

    case 'trabajos':
        if ($metodo === 'GET') {
            $t = ordenar(leer($ARCH_T));
            if (!($usuario && !empty($_GET['todos']))) {
                $t = array_values(array_filter($t, fn($x) => ($x['visible'] ?? true) !== false && empty($x['eliminado'])));
                $t = array_map(fn($x) => array_diff_key($x, ['editado_por' => 1]), $t);
                header('Cache-Control: public, max-age=60');
            }
            responde($t);
        }
        exigeSesion($usuario);
        $d = cuerpo();
        $id = texto($_GET['id'] ?? '', 64);
        $res = conCandado($ARCH_T, function () use ($metodo, $d, $id, $ARCH_T, $usuario) {
            $t = leer($ARCH_T);
            $pos = null;
            foreach ($t as $i => $x) if (($x['id'] ?? '') === $id) $pos = $i;
            $campos = [];
            foreach (['titulo' => 200, 'lugar' => 200, 'texto' => 4000] as $k => $max) if (array_key_exists($k, $d)) $campos[$k] = texto($d[$k], $max);
            if (array_key_exists('fecha', $d)) $campos['fecha'] = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $d['fecha']) ? $d['fecha'] : null;
            if (array_key_exists('medios', $d)) $campos['medios'] = limpiaMedios($d['medios']);
            if (array_key_exists('orden', $d)) $campos['orden'] = (int) $d['orden'];
            if (array_key_exists('visible', $d)) $campos['visible'] = (bool) $d['visible'];
            if (array_key_exists('eliminado', $d)) $campos['eliminado'] = $d['eliminado'] ? gmdate('c') : null;
            if ($metodo === 'POST') {
                if (empty($campos['titulo'])) return ['Falta el título.', 400];
                $nuevo = array_merge(['id' => bin2hex(random_bytes(8)), 'titulo' => '', 'fecha' => null, 'lugar' => '', 'texto' => '', 'medios' => [], 'orden' => 0, 'visible' => true, 'eliminado' => null, 'creado' => gmdate('c')], $campos, ['editado_por' => $usuario]);
                $t[] = $nuevo; escribir($ARCH_T, $t); return $nuevo;
            }
            if ($pos === null) return ['Ese trabajo ya no existe.', 404];
            if ($metodo === 'PATCH') { $t[$pos] = array_merge($t[$pos], $campos, ['editado_por' => $usuario]); escribir($ARCH_T, $t); return $t[$pos]; }
            if ($metodo === 'DELETE') { array_splice($t, $pos, 1); escribir($ARCH_T, $t); return ['ok' => true]; }
            return ['Método no permitido.', 405];
        });
        if (isset($res[0], $res[1]) && is_string($res[0])) falla($res[0], $res[1]);
        responde($res);

    case 'ajustes':
        $clave = texto($_GET['clave'] ?? '', 40);
        if (!preg_match('/^[a-z0-9_-]+$/', $clave)) falla('Falta la clave.');
        if ($metodo === 'GET') {
            $a = leer($ARCH_A);
            header('Cache-Control: public, max-age=60');
            responde(['valor' => $a[$clave] ?? null]);
        }
        exigeSesion($usuario);
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $d = cuerpo();
        $v = [];
        foreach (['antes', 'despues', 'nota', 'alt_antes', 'alt_despues'] as $k) if (isset($d['valor'][$k]) && is_string($d['valor'][$k])) $v[$k] = texto($d['valor'][$k], 600);
        foreach (['antes', 'despues'] as $k) if (isset($v[$k]) && !limpiaMedios([['src' => $v[$k]]])) unset($v[$k]);
        conCandado($ARCH_A, function () use ($ARCH_A, $clave, $v) { $a = leer($ARCH_A); $a[$clave] = $v; escribir($ARCH_A, $a); });
        responde(['valor' => $v]);

    case 'subir':
        exigeSesion($usuario);
        if ($metodo === 'POST') {
            $f = $_FILES['archivo'] ?? null;
            if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK) {
                $e = $f['error'] ?? -1;
                falla(in_array($e, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) ? 'File too large' : 'No ha llegado el archivo.', 400);
            }
            if ($f['size'] > MAX_SUBIDA) falla('File too large', 413);
            $tipo = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']) ?: '';
            $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif', 'video/mp4' => 'mp4', 'video/quicktime' => 'mov', 'video/webm' => 'webm', 'video/3gpp' => '3gp'][$tipo] ?? null;
            if (!$ext) falla('Ese tipo de archivo no vale. Sube fotos (JPG, PNG) o vídeos (MP4, MOV).', 415);
            $nombre = strtolower(preg_replace('/[^A-Za-z0-9]+/', '-', pathinfo((string) ($_POST['nombre'] ?? $f['name']), PATHINFO_FILENAME)));
            $nombre = trim(substr($nombre, 0, 50), '-') ?: 'archivo';
            $carpeta = gmdate('Y-m');
            if (!is_dir("$SUBIDAS/$carpeta")) mkdir("$SUBIDAS/$carpeta", 0755, true);
            $ruta = "$carpeta/" . gmdate('d') . '-' . bin2hex(random_bytes(4)) . "-$nombre.$ext";
            if (!move_uploaded_file($f['tmp_name'], "$SUBIDAS/$ruta")) falla('No se pudo guardar el archivo en el servidor.', 500);
            @chmod("$SUBIDAS/$ruta", 0644);
            responde(['src' => '/datos/subidas/' . $ruta, 'tipo' => str_starts_with($tipo, 'video/') ? 'video' : 'foto']);
        }
        if ($metodo === 'DELETE') {
            $borrados = 0;
            foreach ((array) (cuerpo()['rutas'] ?? []) as $src) {
                if (!is_string($src) || !preg_match('#^/datos/subidas/(\d{4}-\d{2}/[a-z0-9.\-]+)$#', $src, $m)) continue;
                if (is_file("$SUBIDAS/{$m[1]}") && unlink("$SUBIDAS/{$m[1]}")) $borrados++;
            }
            responde(['borrados' => $borrados]);
        }
        falla('Método no permitido.', 405);


    case 'instagram':
        responde(instagramPublico($DATOS, $RAIZ_WEB, false));

    case 'instagram-previa':
        exigeSesion($usuario);
        $d = igLeerEnlace(texto($_GET['url'] ?? '', 400));
        if (!empty($d['error'])) falla($d['error'], 422);
        $bin = igBajar($d['foto_remota']);
        if (!$bin) falla('He leído la publicación pero no he podido bajar la foto. Inténtalo otra vez.', 502);
        $carpeta = gmdate('Y-m');
        if (!is_dir("$SUBIDAS/$carpeta")) mkdir("$SUBIDAS/$carpeta", 0755, true);
        $ruta = "$carpeta/ig-" . preg_replace('/[^A-Za-z0-9_-]/', '', $d['codigo']) . '-' . bin2hex(random_bytes(3)) . '.jpg';
        if (!igGuardarFoto($bin, "$SUBIDAS/$ruta")) falla('La foto de Instagram no se ha podido guardar.', 500);
        responde(['enlace' => $d['enlace'], 'foto' => "/datos/subidas/$ruta", 'texto' => $d['texto'], 'video' => $d['video']]);

    case 'instagram-manual':
        $M = $DATOS . '/instagram-manual.json';
        if ($metodo === 'GET') { exigeSesion($usuario); responde(leer($M)); }
        exigeSesion($usuario);
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $lista = [];
        foreach ((array) (cuerpo()['publicaciones'] ?? []) as $p) {
            if (!is_array($p) || count($lista) === 3) continue;
            $enlace = texto($p['enlace'] ?? '', 300);
            $foto = texto($p['foto'] ?? '', 300);
            if (!preg_match('#^https://(www\.)?instagram\.com/[A-Za-z0-9_./?=&-]+$#', $enlace)) falla('El enlace tiene que ser de una publicación de Instagram (empieza por https://www.instagram.com/).');
            if (!preg_match('#^/datos/subidas/[A-Za-z0-9._/\-]+$#', $foto)) falla('Falta la foto de la publicación.');
            $lista[] = ['id' => substr(md5($enlace), 0, 10), 'foto' => $foto, 'enlace' => $enlace, 'texto' => texto($p['texto'] ?? '', 220), 'video' => !empty($p['video']), 'fecha' => preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) ($p['fecha'] ?? '')) ? $p['fecha'] : gmdate('Y-m-d')];
        }
        conCandado($M, fn() => escribir($M, $lista));
        responde($lista);

    case 'instagram-clave':
        exigeSesion($usuario);
        $A = $DATOS . '/instagram.json';
        if ($metodo === 'GET') {
            $c = leer($A);
            responde(['conectado' => !empty($c['token']) || !empty($c['behold']), 'usuario' => $c['usuario'] ?? null, 'renovado' => $c['renovado'] ?? null, 'actualizado' => $c['actualizado'] ?? null, 'error' => $c['error'] ?? null]);
        }
        if ($metodo === 'DELETE') { conCandado($A, fn() => escribir($A, [])); responde(['ok' => true]); }
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $token = preg_replace('/\s+/', '', (string) (cuerpo()['token'] ?? ''));
        // Enlace de Behold (behold.so): solo hace falta la cuenta de Instagram
        if (preg_match('#^https://feeds\.behold\.so/[A-Za-z0-9_-]+/?$#', $token)) {
            $f = igPedir($token);
            if (!$f || !isset($f['posts'])) falla('Behold no responde con ese enlace. Cópialo otra vez desde tu feed en behold.so (botón «Embed» > JSON feed URL).');
            conCandado($A, fn() => escribir($A, ['behold' => $token, 'usuario' => $f['username'] ?? null]));
            $p = instagramPublico($DATOS, $RAIZ_WEB, true);
            responde(['conectado' => true, 'usuario' => $f['username'] ?? 'tu cuenta', 'publicaciones' => count($p['publicaciones'])]);
        }
        if (strlen($token) < 40) falla('Eso no parece ni un enlace de Behold ni una clave de Meta. Cópialo entero.');
        $yo = igPedir('https://graph.instagram.com/me?fields=user_id,username&access_token=' . urlencode($token));
        if (!$yo || empty($yo['username'])) falla('Instagram no acepta esa clave. Vuelve a generarla en Meta y pégala entera.');
        conCandado($A, fn() => escribir($A, ['token' => $token, 'usuario' => $yo['username'], 'renovado' => gmdate('c')]));
        $p = instagramPublico($DATOS, $RAIZ_WEB, true);
        responde(['conectado' => true, 'usuario' => $yo['username'], 'publicaciones' => count($p['publicaciones'])]);

    default:
        falla('No existe.', 404);
}
