<?php
// API de la web: trabajos, ajustes («Mira la diferencia»), subida de fotos y vídeos, y sesión del panel.
// Los datos van en archivos JSON FUERA de la carpeta pública (../../gip-datos), las fotos en ../datos/subidas.
declare(strict_types=1);

const DOMINIO = 'gestionintegraldeparcelas.es';
const MAX_SUBIDA = 60 * 1024 * 1024;

$RAIZ_WEB = dirname(__DIR__);
$DATOS = getenv('GIP_DATOS') ?: dirname($RAIZ_WEB) . '/gip-datos';
$SUBIDAS = $RAIZ_WEB . '/datos/subidas';
$DESCARGAS = $DATOS . '/paquetes';   // fuera de la carpeta pública y fuera del repo (el repo es público)
// Paquetes de marca que se bajan desde el panel (solo con sesión)
const PAQUETES = [
    'imprenta'   => ['archivo' => 'GIP-para-imprenta.zip',   'titulo' => 'Paquete para la imprenta'],
    'publicista' => ['archivo' => 'GIP-para-publicista.zip', 'titulo' => 'Paquete para el publicista'],
];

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


    case 'descargas':
        if (!$usuario) falla('Tienes que entrar con tu correo y contraseña.', 401);
        $lista = [];
        foreach (PAQUETES as $id => $p) {
            $f = "$DESCARGAS/{$p['archivo']}";
            $lista[] = ['id' => $id, 'titulo' => $p['titulo'], 'archivo' => $p['archivo'],
                'hay' => is_file($f), 'bytes' => is_file($f) ? filesize($f) : 0,
                'fecha' => is_file($f) ? gmdate('c', filemtime($f)) : null];
        }
        responde(['paquetes' => $lista]);

    case 'descarga':
        $id = (string) ($_GET['f'] ?? '');
        if (!$usuario) { header('Content-Type: text/html; charset=utf-8'); header('Location: /panel/?descarga=' . rawurlencode($id), true, 302); exit; }
        $p = PAQUETES[$id] ?? null;
        $f = $p ? "$DESCARGAS/{$p['archivo']}" : '';
        if (!$p || !is_file($f)) falla('Ese paquete todavía no está subido.', 404);
        session_write_close();
        while (ob_get_level()) ob_end_clean();
        header('Content-Type: application/zip');
        header('Content-Disposition: attachment; filename="' . $p['archivo'] . '"');
        header('Content-Length: ' . filesize($f));
        header('X-Robots-Tag: noindex, nofollow');
        readfile($f);
        exit;

    default:
        falla('No existe.', 404);
}
