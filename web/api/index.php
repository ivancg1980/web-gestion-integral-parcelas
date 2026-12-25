<?php
// API de la web: trabajos, ajustes («Mira la diferencia»), subida de fotos y vídeos, y sesión del panel.
// Los datos van en archivos JSON FUERA de la carpeta pública (../../gip-datos), las fotos en ../datos/subidas.
declare(strict_types=1);
require_once __DIR__ . '/webp.php';

const DOMINIO = 'gestionintegraldeparcelas.es';
const MAX_SUBIDA = 60 * 1024 * 1024;

$RAIZ_WEB = dirname(__DIR__);
$DATOS = getenv('GIP_DATOS') ?: dirname($RAIZ_WEB) . '/gip-datos';
$SUBIDAS = $RAIZ_WEB . '/datos/subidas';
$DESCARGAS = $DATOS . '/paquetes';   // fuera de la carpeta pública y fuera del repo (el repo es público)
$ENVIOS = $DATOS . '/envios';
const PUEBLOS_SIEMPRE = ['Albacete', 'Hellín', 'Villarrobledo', 'Almansa', 'La Roda', 'Caudete', 'Tobarra', 'Chinchilla de Montearagón', 'Madrigueras', 'Tarazona de la Mancha', 'Casas-Ibáñez', 'Quintanar del Rey', 'Villamalea', 'La Gineta', 'Mahora', 'Balazote', 'Pozo Cañada', 'Munera', 'Yecla', 'San Clemente', 'Motilla del Palancar', 'Iniesta'];
const LIMITE_PARTE = 20 * 1024 * 1024;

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
$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$r = (string) ($_GET['r'] ?? '');
// La sesión solo se abre para quien entra al panel: a los visitantes de la web no se les pone ninguna cookie
if (isset($_COOKIE['gip_panel']) || $r === 'entrar') session_start();
$usuario = $_SESSION['usuario'] ?? null;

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



// ---------- Paquetes de marca ----------
function manifiesto(string $dir): array {
    $m = json_decode((string) @file_get_contents("$dir/sueltos/manifiesto.json"), true) ?: ['bloques' => [], 'generado' => null];
    foreach ($m['bloques'] as &$b) {
        foreach ($b['archivos'] as &$a) {
            $f = "$dir/sueltos/{$a['archivo']}";
            $a['hay'] = is_file($f);
            if ($a['hay']) { $a['bytes'] = filesize($f); $a['fecha'] = gmdate('c', filemtime($f)); }
        }
        unset($a);
        $b['bytes'] = array_sum(array_map(fn($a) => $a['hay'] ? $a['bytes'] : 0, $b['archivos']));
    }
    unset($b);
    return $m;
}
function rutaSegura(string $dir, string $rel): ?string {
    if ($rel === '' || str_contains($rel, '..') || str_contains($rel, "\0") || $rel[0] === '/') return null;
    $base = realpath("$dir/sueltos");
    $f = $base ? realpath("$base/$rel") : false;
    return ($f && str_starts_with($f, $base . '/') && is_file($f) && basename($f) !== 'manifiesto.json') ? $f : null;
}
function sirveArchivo(string $f, string $nombre): void {
    if (!is_file($f)) falla('No existe.', 404);
    if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
    @set_time_limit(0);
    while (ob_get_level()) ob_end_clean();
    $tipo = (new finfo(FILEINFO_MIME_TYPE))->file($f) ?: 'application/octet-stream';
    header('Content-Type: ' . $tipo);
    header('Content-Disposition: attachment; filename="' . str_replace('"', '', $nombre) . '"; filename*=UTF-8\'\'' . rawurlencode($nombre));
    header('Content-Length: ' . filesize($f));
    header('X-Robots-Tag: noindex, nofollow');
    readfile($f);
    exit;
}
function borraCarpeta(string $d): void {
    foreach (glob("$d/*") ?: [] as $f) is_dir($f) ? borraCarpeta($f) : unlink($f);
    @rmdir($d);
}
function limpiaEnvios(string $dir): void {
    if (!is_dir($dir)) { @mkdir($dir, 0700, true); return; }
    foreach (glob("$dir/*/meta.json") ?: [] as $mf) {
        $e = json_decode((string) file_get_contents($mf), true);
        if (!$e || strtotime($e['caduca'] ?? '') < time()) borraCarpeta(dirname($mf));
    }
}
function mb(int $b): string { return $b < 1048576 ? max(1, round($b / 1024)) . ' KB' : number_format($b / 1048576, 1, ',', '.') . ' MB'; }
function paginaEnvio(?array $meta, string $t): void {
    header('Content-Type: text/html; charset=utf-8');
    header('X-Robots-Tag: noindex, nofollow');
    header('Referrer-Policy: no-referrer');
    if (!$meta) http_response_code(404);
    $h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
    $titulo = $meta ? $h($meta['nombre']) : 'Este enlace ya no funciona';
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">';
    echo "<title>$titulo · Gestión Integral de Parcelas</title><link rel=\"icon\" href=\"/assets/img/simbolo-ms.svg\">";
    echo '<style>@font-face{font-family:B;src:url(/assets/fonts/bricolage-grotesque-latin-400-normal.woff2) format("woff2");font-weight:400}@font-face{font-family:B;src:url(/assets/fonts/bricolage-grotesque-latin-800-normal.woff2) format("woff2");font-weight:800}';
    echo ':root{--verde:#0E3B1F;--verde-2:#1F5A33;--lima:#C5EA6B;--lima-2:#E3F4B8;--crema:#F4F8EC;--crema-2:#FCFEF7;--tinta:#0E1A10;--suave:#4A5A4C;--linea:#D5E0C6}';
    echo '*{box-sizing:border-box}html,body{overflow-x:clip}body{margin:0;background:var(--crema);color:var(--tinta);font:400 17px/1.55 B,system-ui,sans-serif}';
    echo 'header{background:var(--verde);padding:20px}header img{height:44px;width:auto;display:block;margin:0 auto}main{max-width:720px;margin:0 auto;padding:40px 20px 64px}';
    echo 'h1{font-weight:800;color:var(--verde);font-size:clamp(28px,5vw,40px);line-height:1.1;margin:0 0 8px;overflow-wrap:break-word}p{color:var(--suave);margin:0 0 24px}';
    echo 'ul{list-style:none;padding:0;margin:0;display:grid;gap:12px}li{background:var(--crema-2);border:1px solid var(--linea);border-radius:16px;padding:16px 18px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}';
    echo 'li strong{display:block}li small{color:var(--suave);font-size:15px}a.b{display:inline-flex;align-items:center;min-height:48px;padding:10px 22px;border-radius:999px;background:var(--verde);color:var(--lima);font-weight:800;text-decoration:none}a.b:hover{background:var(--verde-2)}';
    echo 'a.b:focus-visible{outline:3px solid var(--verde-2);outline-offset:3px}.pie{margin-top:32px;font-size:15px}.pie a{color:var(--verde)}</style></head><body>';
    echo '<header><img src="/assets/img/logo-horizontal-blanco.svg" alt="Gestión Integral de Parcelas" width="236" height="44"></header><main>';
    if (!$meta) {
        echo "<h1>$titulo</h1><p>El enlace ha caducado o se ha anulado. Pídenos uno nuevo por WhatsApp o en el 695 191 696.</p>";
    } else {
        $total = array_sum(array_column($meta['partes'], 'bytes'));
        $cad = date('j/n/Y', strtotime($meta['caduca']));
        echo "<h1>$titulo</h1><p>Archivos de Gestión Integral de Parcelas para descargar. " . (count($meta['partes']) > 1 ? 'Van en ' . count($meta['partes']) . ' zips para que no pesen demasiado. ' : '') . 'En total ' . mb($total) . ". El enlace funciona hasta el $cad.</p><ul>";
        foreach ($meta['partes'] as $i => $p) {
            echo '<li><div><strong>' . $h($p['archivo']) . '</strong><small>' . $h(implode(', ', $p['bloques'])) . '. ' . $p['num'] . ' archivo' . ($p['num'] === 1 ? '' : 's') . ', ' . mb($p['bytes']) . '</small></div>';
            echo '<a class="b" href="?r=envio&amp;t=' . $h($t) . '&amp;p=' . $i . '" download>Descargar</a></li>';
        }
        echo '</ul>';
    }
    echo '<p class="pie">Gestión Integral de Parcelas. <a href="https://' . DOMINIO . '/">' . DOMINIO . '</a></p></main></body></html>';
    exit;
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
        if (session_status() === PHP_SESSION_ACTIVE) session_destroy();
        setcookie('gip_panel', '', ['expires' => 1, 'path' => '/']);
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
                $nuevo = array_merge(['id' => bin2hex(random_bytes(8)), 'titulo' => '', 'fecha' => null, 'lugar' => '', 'texto' => '', 'medios' => [], 'orden' => 0, 'visible' => true, 'eliminado' => null, 'creado' => gmdate('c'), 'editado' => gmdate('c')], $campos, ['editado_por' => $usuario]);
                $t[] = $nuevo; escribir($ARCH_T, $t); return $nuevo;
            }
            if ($pos === null) return ['Ese trabajo ya no existe.', 404];
            // «editado» = último cambio de contenido (no cuenta mover el orden), para ordenar en el panel
            $cambio = array_diff_key($campos, ['orden' => 1]) ? ['editado' => gmdate('c')] : [];
            if ($metodo === 'PATCH') { $t[$pos] = array_merge($t[$pos], $campos, $cambio, ['editado_por' => $usuario]); escribir($ARCH_T, $t); return $t[$pos]; }
            if ($metodo === 'DELETE') { array_splice($t, $pos, 1); escribir($ARCH_T, $t); return ['ok' => true]; }
            return ['Método no permitido.', 405];
        });
        if (isset($res[0], $res[1]) && is_string($res[0])) falla($res[0], $res[1]);
        responde($res);

    case 'entrada':
        // Script pequeño y síncrono para la web: dice si la animación de entrada está encendida (panel)
        $a = leer($ARCH_A);
        $on = !isset($a['temporadas']['entrada']) || !empty($a['temporadas']['entrada']);
        header('Content-Type: application/javascript; charset=utf-8');
        header('Cache-Control: no-cache');
        echo 'document.documentElement.dataset.entrada=' . ($on ? '"si"' : '"no"') . ';';
        $fe = $a['temporadas']['fotoEntrada'] ?? '';
        if (is_string($fe) && $fe !== '') echo 'window.GIP_FOTO_ENTRADA=' . json_encode($fe, JSON_UNESCAPED_SLASHES) . ';';
        // Colores de hoy desde el primer instante (antes se pintaba la paleta por defecto y medio segundo después la buena)
        $tv = $a['temporadas'] ?? null;
        $hoy = gmdate('Y-m-d'); $md = substr($hoy, 5);
        $est = [];
        foreach (['invierno' => ['12-01', '02-29'], 'primavera' => ['03-01', '05-31'], 'verano' => ['06-01', '08-31'], 'otono' => ['09-01', '11-30']] as $k => [$i, $f]) {
            $e = (is_array($tv) && isset($tv['estaciones'][$k]) && is_array($tv['estaciones'][$k])) ? $tv['estaciones'][$k] : [];
            $est[$k] = ['inicio' => $e['inicio'] ?? $i, 'fin' => $e['fin'] ?? $f, 'paleta' => ($e['paleta'] ?? '') ?: $k];
        }
        $dentro = fn($e) => $e['inicio'] <= $e['fin'] ? ($md >= $e['inicio'] && $md <= $e['fin']) : ($md >= $e['inicio'] || $md <= $e['fin']);
        $pal = '';
        foreach ($est as $e) if ($dentro($e)) { $pal = $e['paleta']; break; }
        foreach ((is_array($tv) ? ($tv['campanas'] ?? []) : []) as $c) {
            if (!empty($c['desde']) && !empty($c['hasta']) && $c['desde'] <= $hoy && $hoy <= $c['hasta']) { $pal = ($c['paleta'] ?? '') ?: $pal; break; }
        }
        if (!in_array($pal, ['invierno', 'primavera', 'verano', 'otono'], true)) $pal = 'invierno';
        echo 'document.documentElement.dataset.estacion=' . json_encode($pal) . ';';
        // La configuración entera, para que la web no tenga que pedirla otra vez
        echo 'window.GIP_TEMPORADAS_GUARDADAS=' . json_encode($tv, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) . ';';
        exit;

    case 'temporadas':
        // Calendario de estaciones y campañas («Prepárate para…»), con su paleta, animación y mensajes
        if ($metodo === 'GET') {
            $a = leer($ARCH_A);
            header('Cache-Control: no-cache');
            responde(['valor' => $a['temporadas'] ?? null]);
        }
        exigeSesion($usuario);
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $d = cuerpo()['valor'] ?? [];
        $EST = ['invierno', 'primavera', 'verano', 'otono'];
        $SERV = ['poda', 'lena', 'desbroce', 'cesped', 'incendios', 'piscinas', 'antimosquitos', 'setos', 'hojas', 'obras', 'venta'];
        $foto = fn($v) => is_string($v) && preg_match('#^/(assets/img/[a-z0-9/_-]+\.(jpe?g|png|webp)|datos/subidas/\d{4}-\d{2}/[a-z0-9.\-]+)$#', $v) ? $v : '';
        // $hereda: en las campañas '' = la de la estación en la que caen
        $comun = function ($e, $hereda = false) use ($EST, $SERV, $foto) {
            $def = $hereda ? '' : 'invierno';
            return [
                'paleta' => in_array($e['paleta'] ?? '', $EST, true) ? $e['paleta'] : $def,
                // las 4 de siempre o una de las animaciones nuevas (id corto en minúsculas)
                'animacion' => is_string($e['animacion'] ?? null) && preg_match('/^[a-z][a-z0-9-]{1,30}$/', $e['animacion']) ? $e['animacion'] : $def,
                'mostrar' => !empty($e['mostrar']),
                'potenciar' => in_array($e['potenciar'] ?? '', $SERV, true) ? $e['potenciar'] : 'poda',
                'titulo' => texto($e['titulo'] ?? '', 90), 'texto' => texto($e['texto'] ?? '', 320),
                'foto' => $foto($e['foto'] ?? ''), 'mensaje' => texto($e['mensaje'] ?? '', 400),
            ];
        };
        // Foto de entrada ('' = la de siempre) y las que se han subido, para poder volver a ellas
        $subidas = array_values(array_unique(array_filter(array_map($foto, array_slice((array) ($d['fotosEntrada'] ?? []), 0, 40)), fn($x) => str_starts_with($x, '/datos/subidas/'))));
        $v = ['entrada' => !array_key_exists('entrada', $d) || !empty($d['entrada']), 'fotoEntrada' => $foto($d['fotoEntrada'] ?? ''), 'fotosEntrada' => $subidas, 'estaciones' => [], 'campanas' => []];
        foreach ($EST as $k) {
            $e = (array) ($d['estaciones'][$k] ?? []);
            $md = fn($x, $def) => is_string($x) && preg_match('/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/', $x) ? $x : $def;
            $v['estaciones'][$k] = ['inicio' => $md($e['inicio'] ?? '', '01-01'), 'fin' => $md($e['fin'] ?? '', '12-31')] + $comun($e);
        }
        foreach (array_slice((array) ($d['campanas'] ?? []), 0, 30) as $c) {
            $c = (array) $c;
            $fecha = fn($x) => is_string($x) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $x) ? $x : '';
            $v['campanas'][] = ['id' => preg_match('/^[a-z0-9]{4,16}$/', (string) ($c['id'] ?? '')) ? $c['id'] : bin2hex(random_bytes(4)),
                'nombre' => texto($c['nombre'] ?? 'Campaña', 60), 'desde' => $fecha($c['desde'] ?? ''), 'hasta' => $fecha($c['hasta'] ?? '')] + $comun($c, true);
        }
        conCandado($ARCH_A, function () use ($ARCH_A, $v) { $a = leer($ARCH_A); $a['temporadas'] = $v; escribir($ARCH_A, $a); });
        responde(['valor' => $v]);

    case 'resenas':
        // Opiniones de clientes que se ponen A MANO desde el panel (no se leen solas de Google): texto, estrellas, nombre y pueblo
        $a = leer($ARCH_A);
        $guardado = $a['resenas'] ?? ['enlace' => '', 'lista' => []];
        if ($metodo === 'GET') {
            header('Cache-Control: no-cache');
            if (!$usuario) $guardado['lista'] = array_values(array_filter($guardado['lista'] ?? [], fn($x) => !empty($x['visible'])));
            responde(['valor' => $guardado]);
        }
        exigeSesion($usuario);
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $d = cuerpo()['valor'] ?? [];
        $enlace = texto($d['enlace'] ?? '', 400);
        if ($enlace !== '' && !preg_match('#^https://(www\.)?(google\.[a-z.]+|g\.page|maps\.app\.goo\.gl|goo\.gl)/#', $enlace)) falla('El enlace tiene que ser de Google (empieza por https://g.page, https://maps.app.goo.gl o https://www.google.…).');
        $v = ['enlace' => $enlace, 'lista' => []];
        foreach (array_slice((array) ($d['lista'] ?? []), 0, 30) as $x) {
            $x = (array) $x;
            $t = texto($x['texto'] ?? '', 800);
            if ($t === '') continue;
            $v['lista'][] = [
                'id' => preg_match('/^[a-z0-9]{4,16}$/', (string) ($x['id'] ?? '')) ? $x['id'] : bin2hex(random_bytes(4)),
                'texto' => $t, 'nombre' => texto($x['nombre'] ?? '', 60), 'pueblo' => texto($x['pueblo'] ?? '', 60),
                'estrellas' => max(1, min(5, round(((float) ($x['estrellas'] ?? 5)) * 2) / 2)),  /* de media en media */ 'visible' => !empty($x['visible']),
                // texto corto para la web (lo importante, unas 25-35 palabras) y si el nombre sale en iniciales o tal cual
                'corto' => texto($x['corto'] ?? '', 400), 'iniciales' => !array_key_exists('iniciales', $x) || !empty($x['iniciales']),
            ];
        }
        conCandado($ARCH_A, function () use ($ARCH_A, $v) { $a = leer($ARCH_A); $a['resenas'] = $v; escribir($ARCH_A, $a); });
        responde(['valor' => $v]);

    case 'servicios':
        // Textos de las páginas de servicio que María cambia desde el panel. Solo se guardan las páginas tocadas;
        // si una no está aquí, la web enseña los textos de siempre (los del HTML).
        $a = leer($ARCH_A);
        if ($metodo === 'GET') { header('Cache-Control: no-cache'); responde(['valor' => (object) ($a['servicios'] ?? [])]); }
        exigeSesion($usuario);
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $d = (array) (cuerpo()['valor'] ?? []);
        $v = [];
        foreach (array_slice($d, 0, 30, true) as $slug => $x) {
            if (!is_string($slug) || !preg_match('/^[a-z0-9-]{3,60}$/', $slug) || !is_array($x)) continue;
            $foto = texto($x['foto'] ?? '', 400);
            if ($foto !== '' && !limpiaMedios([['src' => $foto]])) $foto = '';
            $s = ['h1' => texto($x['h1'] ?? '', 120), 'lead' => texto($x['lead'] ?? '', 400), 'tema' => texto($x['tema'] ?? '', 120),
                  'foto' => $foto, 'alt' => texto($x['alt'] ?? '', 160), 'clave' => texto($x['clave'] ?? '', 80), 'bloques' => [], 'faq' => []];
            // Servicios NUEVOS creados en el panel: su nombre, en qué banda de la portada salen y si se enseñan
            if (!empty($x['nuevo'])) {
                $s += ['nuevo' => true, 'nombre' => texto($x['nombre'] ?? '', 60) ?: 'Servicio nuevo', 'visible' => !empty($x['visible']),
                       'portada' => !array_key_exists('portada', $x) || !empty($x['portada']),
                       'banda' => in_array($x['banda'] ?? '', ['adecuacion', 'mantenimiento', 'obras'], true) ? $x['banda'] : 'mantenimiento',
                       'creado' => texto($x['creado'] ?? '', 30) ?: gmdate('c')];
            }
            foreach (array_slice((array) ($x['bloques'] ?? []), 0, 12) as $b) {
                $b = (array) $b;
                $s['bloques'][] = ['titulo' => texto($b['titulo'] ?? '', 120), 'texto' => texto($b['texto'] ?? '', 2000), 'lista' => !empty($b['lista'])];
            }
            foreach (array_slice((array) ($x['faq'] ?? []), 0, 12) as $f) {
                $f = (array) $f;
                $s['faq'][] = ['p' => texto($f['p'] ?? '', 200), 'r' => texto($f['r'] ?? '', 800)];
            }
            $v[$slug] = $s;
        }
        conCandado($ARCH_A, function () use ($ARCH_A, $v) { $a = leer($ARCH_A); $a['servicios'] = $v; escribir($ARCH_A, $a); });
        responde(['valor' => (object) $v]);

    case 'apartados':
        // Apartados (bandas) de la portada y qué páginas de servicio salen en cada uno, en qué orden y si se ven.
        // Si nunca se han tocado, devuelve null y la portada se queda como está en el HTML.
        $a = leer($ARCH_A);
        if ($metodo === 'GET') { header('Cache-Control: no-cache'); responde(['valor' => $a['apartados'] ?? null]); }
        exigeSesion($usuario);
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $d = cuerpo()['valor'] ?? null;
        $v = null;
        if (is_array($d)) {
            $v = []; $ids = []; $vistos = [];
            foreach (array_slice($d, 0, 12) as $x) {
                if (!is_array($x)) continue;
                $id = (string) ($x['id'] ?? '');
                if (!preg_match('/^[a-z0-9-]{2,40}$/', $id) || isset($ids[$id])) continue;
                $ids[$id] = true;
                $foto = texto($x['foto'] ?? '', 400);
                if ($foto !== '' && !limpiaMedios([['src' => $foto]])) $foto = '';
                $ap = ['id' => $id, 'titulo' => texto($x['titulo'] ?? '', 60) ?: 'Apartado', 'texto' => texto($x['texto'] ?? '', 200),
                       'foto' => $foto, 'alt' => texto($x['alt'] ?? '', 160), 'visible' => !empty($x['visible']), 'servicios' => []];
                foreach (array_slice((array) ($x['servicios'] ?? []), 0, 40) as $sv) {
                    $sv = (array) $sv; $slug = (string) ($sv['slug'] ?? '');
                    if (!preg_match('/^[a-z0-9-]{3,60}$/', $slug) || isset($vistos[$slug])) continue;
                    $vistos[$slug] = true;
                    $ap['servicios'][] = ['slug' => $slug, 'nombre' => texto($sv['nombre'] ?? '', 80), 'visible' => !empty($sv['visible'])];
                }
                $v[] = $ap;
            }
        }
        conCandado($ARCH_A, function () use ($ARCH_A, $v) { $a = leer($ARCH_A); $a['apartados'] = $v; escribir($ARCH_A, $a); });
        responde(['valor' => $v]);

    case 'pueblos':
        // «Lista de pueblos para SEO»: sale en una línea del pie de todas las páginas («Trabajamos en…»)
        // y en los datos para Google. Se cambia en el panel. Si nunca se ha tocado, la lista de siempre.
        $a = leer($ARCH_A);
        if ($metodo === 'GET') { header('Cache-Control: no-cache'); responde(['valor' => $a['pueblos'] ?? PUEBLOS_SIEMPRE]); }
        exigeSesion($usuario);
        if ($metodo !== 'PUT') falla('Método no permitido.', 405);
        $v = [];
        foreach (array_slice((array) (cuerpo()['valor'] ?? []), 0, 80) as $x) {
            $t = texto(is_string($x) ? $x : '', 40);
            if ($t !== '' && !in_array(mb_strtolower($t), array_map('mb_strtolower', $v), true)) $v[] = $t;
        }
        conCandado($ARCH_A, function () use ($ARCH_A, $v) { $a = leer($ARCH_A); $a['pueblos'] = $v; escribir($ARCH_A, $a); });
        responde(['valor' => $v]);

    case 'sugerencias':
        // Búsquedas reales de Google (las que salen al escribir en el buscador) para elegir las palabras de una página.
        // Solo para el panel. Se guardan 7 días para no preguntar a Google cada vez.
        exigeSesion($usuario);
        $q = mb_strtolower(texto($_GET['q'] ?? '', 60));
        if (mb_strlen($q) < 3) falla('Escribe al menos 3 letras.');
        $cache = $DATOS . '/sugerencias/' . md5($q) . '.json';
        $hay = leer($cache);
        if ($hay && ($hay['t'] ?? 0) > time() - 7 * 86400) responde(['lista' => $hay['lista'], 'google' => $hay['google']]);
        $lista = []; $google = false;
        $ctx = stream_context_create(['http' => ['timeout' => 4, 'header' => "User-Agent: Mozilla/5.0\r\n"]]);
        foreach ([$q, "$q albacete", "$q precio", "$q murcia", "$q alicante", "empresa $q"] as $consulta) {
            $r = @file_get_contents('https://suggestqueries.google.com/complete/search?client=firefox&hl=es&gl=es&q=' . rawurlencode($consulta), false, $ctx);
            $j = $r ? json_decode(mb_convert_encoding($r, 'UTF-8', 'UTF-8, ISO-8859-1'), true) : null;
            if (is_array($j) && isset($j[1]) && is_array($j[1])) { $google = true; foreach ($j[1] as $x) if (is_string($x)) $lista[] = mb_strtolower(trim($x)); }
        }
        // Si Google no contesta, al menos las combinaciones de siempre para un negocio local
        foreach (["$q albacete", "$q en albacete", "$q albacete precio", "empresa de $q albacete", "$q murcia", "$q alicante"] as $x) $lista[] = $x;
        $lista = array_slice(array_values(array_unique(array_filter($lista, fn($x) => $x !== $q))), 0, 30);
        escribir($cache, ['t' => time(), 'lista' => $lista, 'google' => $google]);
        responde(['lista' => $lista, 'google' => $google]);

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
            if ($ext === 'jpg') creaWebp("$SUBIDAS/$ruta");   // copia ligera; si no se puede, se sirve el JPG
            responde(['src' => '/datos/subidas/' . $ruta, 'tipo' => str_starts_with($tipo, 'video/') ? 'video' : 'foto']);
        }
        if ($metodo === 'DELETE') {
            $borrados = 0;
            foreach ((array) (cuerpo()['rutas'] ?? []) as $src) {
                if (!is_string($src) || !preg_match('#^/datos/subidas/(\d{4}-\d{2}/[a-z0-9.\-]+)$#', $src, $m)) continue;
                if (is_file("$SUBIDAS/{$m[1]}") && unlink("$SUBIDAS/{$m[1]}")) { $borrados++; if (is_file("$SUBIDAS/{$m[1]}.webp")) @unlink("$SUBIDAS/{$m[1]}.webp"); }
            }
            responde(['borrados' => $borrados]);
        }
        falla('Método no permitido.', 405);


    // ---------- Paquetes de marca: solo con sesión; «enviar» crea un enlace secreto con caducidad ----------
    case 'descargas':
        if (!$usuario) falla('Tienes que entrar con tu correo y contraseña.', 401);
        $m = manifiesto($DESCARGAS);
        limpiaEnvios($ENVIOS);
        $envios = [];
        foreach (glob("$ENVIOS/*/meta.json") ?: [] as $mf) {
            $e = json_decode((string) file_get_contents($mf), true);
            if (!$e) continue;
            $envios[] = ['token' => basename(dirname($mf)), 'nombre' => $e['nombre'], 'creado' => $e['creado'], 'caduca' => $e['caduca'],
                'bytes' => array_sum(array_column($e['partes'], 'bytes')), 'partes' => count($e['partes']), 'por' => $e['por'] ?? ''];
        }
        usort($envios, fn($a, $b) => strcmp($b['creado'], $a['creado']));
        responde(['bloques' => $m['bloques'], 'generado' => $m['generado'], 'envios' => $envios, 'limite' => LIMITE_PARTE]);

    case 'descarga':
        if (!$usuario) { header('Content-Type: text/html; charset=utf-8'); header('Location: /panel/', true, 302); exit; }
        $ruta = rutaSegura($DESCARGAS, (string) ($_GET['f'] ?? ''));
        if (!$ruta) falla('Ese archivo no está.', 404);
        sirveArchivo($ruta, basename($ruta));

    case 'paquete':
        exigeSesion($usuario);
        if ($metodo === 'DELETE') {
            $t = (string) ($_GET['t'] ?? '');
            if (preg_match('/^[a-f0-9]{40}$/', $t) && is_dir("$ENVIOS/$t")) borraCarpeta("$ENVIOS/$t");
            responde(['ok' => true]);
        }
        if ($metodo !== 'POST') falla('Método no permitido.', 405);
        if (!class_exists('ZipArchive')) falla('El servidor no puede hacer zips.', 500);
        @set_time_limit(300);
        $d = cuerpo();
        $m = manifiesto($DESCARGAS);
        $pedidas = array_flip(array_map('strval', (array) ($d['archivos'] ?? [])));
        // Agrupar por bloques, en el orden del manifiesto, sin pasar de LIMITE_PARTE por zip
        $partes = []; $actual = ['archivos' => [], 'bytes' => 0, 'bloques' => []];
        foreach ($m['bloques'] as $b) {
            $sel = array_values(array_filter($b['archivos'], fn($a) => isset($pedidas[$a['archivo']]) && $a['hay']));
            if (!$sel) continue;
            $tam = array_sum(array_column($sel, 'bytes'));
            if ($actual['archivos'] && $actual['bytes'] + $tam > LIMITE_PARTE) { $partes[] = $actual; $actual = ['archivos' => [], 'bytes' => 0, 'bloques' => []]; }
            foreach ($sel as $a) {
                if ($actual['archivos'] && $actual['bytes'] + $a['bytes'] > LIMITE_PARTE) { $partes[] = $actual; $actual = ['archivos' => [], 'bytes' => 0, 'bloques' => []]; }
                $actual['archivos'][] = $a['archivo']; $actual['bytes'] += $a['bytes'];
                if (!in_array($b['titulo'], $actual['bloques'], true)) $actual['bloques'][] = $b['titulo'];
            }
        }
        if ($actual['archivos']) $partes[] = $actual;
        if (!$partes) falla('Elige al menos un archivo.', 400);
        $nombre = texto($d['nombre'] ?? 'Archivos de Gestión Integral de Parcelas', 80) ?: 'Archivos de Gestión Integral de Parcelas';
        $base = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(iconv('UTF-8', 'ASCII//TRANSLIT', $nombre) ?: 'archivos')), '-') ?: 'archivos';
        $dias = in_array((int) ($d['dias'] ?? 30), [1, 7, 30, 90], true) ? (int) $d['dias'] : 30;
        limpiaEnvios($ENVIOS);
        $token = bin2hex(random_bytes(20));
        $dir = "$ENVIOS/$token";
        mkdir($dir, 0700, true);
        $meta = ['nombre' => $nombre, 'creado' => gmdate('c'), 'caduca' => gmdate('c', time() + $dias * 86400), 'por' => $usuario, 'partes' => []];
        $n = count($partes);
        foreach ($partes as $i => $p) {
            $archivo = 'GIP-' . substr($base, 0, 50) . ($n > 1 ? '-parte-' . ($i + 1) . '-de-' . $n : '') . '.zip';
            $z = new ZipArchive();
            if ($z->open("$dir/$archivo", ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) { borraCarpeta($dir); falla('No se pudo preparar el zip.', 500); }
            foreach ($p['archivos'] as $a) {
                $z->addFile("$DESCARGAS/sueltos/$a", $a);
                if (preg_match('/\.(jpe?g|png|zip|mp4|pdf)$/i', $a)) $z->setCompressionName($a, ZipArchive::CM_STORE);
            }
            if (!$z->close()) { borraCarpeta($dir); falla('No se pudo preparar el zip.', 500); }
            $meta['partes'][] = ['archivo' => $archivo, 'bytes' => filesize("$dir/$archivo"), 'bloques' => $p['bloques'], 'num' => count($p['archivos'])];
        }
        file_put_contents("$dir/meta.json", json_encode($meta, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        responde(['token' => $token, 'enlace' => 'https://' . DOMINIO . '/api/?r=envio&t=' . $token, 'partes' => $meta['partes'], 'caduca' => $meta['caduca']]);

    case 'paquetes-subir':
        // Actualizar todos los archivos de golpe con un zip (el que preparamos con manifiesto.json dentro)
        exigeSesion($usuario);
        if ($metodo !== 'POST') falla('Método no permitido.', 405);
        if (!class_exists('ZipArchive')) falla('El servidor no puede abrir zips.', 500);
        @set_time_limit(300);
        $f = $_FILES['archivo'] ?? null;
        if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK) falla('No ha llegado el zip. Si pesa más de 60 MB, avísanos.', 400);
        $z = new ZipArchive();
        if ($z->open($f['tmp_name']) !== true) falla('Ese archivo no es un zip válido.', 415);
        $pref = null;
        for ($i = 0; $i < $z->numFiles; $i++) {
            $n = $z->getNameIndex($i);
            if (preg_match('#^(?:(.*/))?manifiesto\.json$#', $n, $m) && ($pref === null || strlen($m[1] ?? '') < strlen($pref))) $pref = $m[1] ?? '';
        }
        if ($pref === null) falla('Al zip le falta el manifiesto.json. Usa el zip de archivos sueltos que te pasamos.', 400);
        $tmp = "$DESCARGAS/nuevo-" . bin2hex(random_bytes(4));
        mkdir("$tmp/sueltos", 0700, true);
        $n = 0;
        for ($i = 0; $i < $z->numFiles; $i++) {
            $nom = $z->getNameIndex($i);
            if (!str_starts_with($nom, $pref) || str_ends_with($nom, '/')) continue;
            $rel = substr($nom, strlen($pref));
            if ($rel === '' || str_contains($rel, '..') || str_contains($rel, "\0") || $rel[0] === '/' || str_contains($rel, '\\')
                || preg_match('#(^|/)\.|\.(php\d?|phtml|phar|cgi|pl|sh)$#i', $rel)) continue;
            $dest = "$tmp/sueltos/$rel";
            if (!is_dir(dirname($dest))) mkdir(dirname($dest), 0700, true);
            $in = $z->getStream($nom);
            if (!$in) continue;
            $out = fopen($dest, 'wb'); stream_copy_to_stream($in, $out); fclose($out); fclose($in);
            $n++;
        }
        $z->close();
        if (!is_file("$tmp/sueltos/manifiesto.json")) { borraCarpeta($tmp); falla('No se pudo leer el manifiesto.', 400); }
        if (is_dir("$DESCARGAS/sueltos")) rename("$DESCARGAS/sueltos", "$tmp/viejo");
        rename("$tmp/sueltos", "$DESCARGAS/sueltos");
        borraCarpeta($tmp);
        responde(['ok' => true, 'archivos' => $n]);

    case 'envio':
        // Página pública del enlace secreto (sin sesión): la imprenta o el publicista bajan lo que se les mandó
        $t = (string) ($_GET['t'] ?? '');
        $meta = preg_match('/^[a-f0-9]{40}$/', $t) && is_file("$ENVIOS/$t/meta.json") ? json_decode((string) file_get_contents("$ENVIOS/$t/meta.json"), true) : null;
        if (!$meta || strtotime($meta['caduca']) < time()) paginaEnvio(null, $t);
        if (isset($_GET['p'])) {
            $p = $meta['partes'][(int) $_GET['p']] ?? null;
            if (!$p) falla('No existe.', 404);
            sirveArchivo("$ENVIOS/$t/{$p['archivo']}", $p['archivo']);
        }
        paginaEnvio($meta, $t);

    default:
        falla('No existe.', 404);
}
