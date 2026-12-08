<?php
// API del panel de trabajos realizados. Guarda en ../datos/trabajos.json y ../datos/medios/
declare(strict_types=1);
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS'])]);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$cfg = require __DIR__ . '/config.php';
$DATOS = __DIR__ . '/../datos';
$JSON = $DATOS . '/trabajos.json';
$MEDIOS = $DATOS . '/medios';
if (!is_dir($MEDIOS)) { @mkdir($MEDIOS, 0755, true); }

function out(array $d, int $c = 200): void {
    http_response_code($c);
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function leer(string $f): array {
    if (!is_file($f)) return [];
    $d = json_decode((string)file_get_contents($f), true);
    return is_array($d) ? $d : [];
}
function escribir(string $f, array $d): void {
    $tmp = $f . '.tmp';
    if (file_put_contents($tmp, json_encode(array_values($d), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX) === false) {
        out(['ok' => false, 'error' => 'No se pudo guardar. Revisa los permisos de la carpeta datos.'], 500);
    }
    rename($tmp, $f);
}
function borrarMedio(string $src, string $MEDIOS): void {
    $f = $MEDIOS . '/' . basename($src);
    if (str_starts_with($src, 'datos/medios/') && is_file($f)) { @unlink($f); }
}
function texto(string $k, int $max): string {
    $v = trim((string)($_POST[$k] ?? ''));
    return mb_substr(strip_tags($v), 0, $max);
}

$acc = (string)($_GET['accion'] ?? $_POST['accion'] ?? '');

if ($acc === 'estado') {
    out(['ok' => true, 'dentro' => !empty($_SESSION['gip']), 'csrf' => $_SESSION['csrf'] ?? null, 'configurado' => $cfg['clave_hash'] !== '']);
}
if ($acc === 'entrar') {
    if ($cfg['clave_hash'] === '') out(['ok' => false, 'error' => 'Falta poner la contraseña en admin/config.php'], 500);
    $_SESSION['intentos'] = ($_SESSION['intentos'] ?? 0) + 1;
    if ($_SESSION['intentos'] > 10) out(['ok' => false, 'error' => 'Demasiados intentos. Cierra el navegador y vuelve a probar más tarde.'], 429);
    usleep(500000);
    if (password_verify((string)($_POST['clave'] ?? ''), $cfg['clave_hash'])) {
        session_regenerate_id(true);
        $_SESSION['gip'] = true;
        $_SESSION['intentos'] = 0;
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
        out(['ok' => true, 'csrf' => $_SESSION['csrf']]);
    }
    out(['ok' => false, 'error' => 'Contraseña incorrecta'], 401);
}
if (empty($_SESSION['gip'])) out(['ok' => false, 'error' => 'Tienes que entrar otra vez.'], 401);
if ($acc === 'salir') { $_SESSION = []; session_destroy(); out(['ok' => true]); }
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals((string)($_SESSION['csrf'] ?? ''), (string)($_POST['csrf'] ?? ''))) {
    out(['ok' => false, 'error' => 'Petición no válida. Recarga la página.'], 400);
}

$lista = leer($JSON);

if ($acc === 'borrar') {
    $id = (string)($_POST['id'] ?? '');
    foreach ($lista as $i => $t) {
        if (($t['id'] ?? '') === $id) {
            foreach ($t['medios'] ?? [] as $m) borrarMedio((string)$m['src'], $MEDIOS);
            array_splice($lista, $i, 1);
            break;
        }
    }
    escribir($JSON, $lista);
    out(['ok' => true]);
}

if ($acc === 'guardar') {
    $id = preg_replace('/[^a-z0-9-]/', '', (string)($_POST['id'] ?? '')) ?: date('Ymd') . '-' . bin2hex(random_bytes(3));
    $fecha = (string)($_POST['fecha'] ?? '');
    $t = [
        'id' => $id,
        'titulo' => texto('titulo', 120) ?: 'Trabajo sin título',
        'fecha' => preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha) ? $fecha : date('Y-m-d'),
        'lugar' => texto('lugar', 80),
        'texto' => texto('texto', 3000),
        'medios' => [],
    ];
    $prev = null;
    foreach ($lista as $i => $x) if (($x['id'] ?? '') === $id) $prev = $i;

    $permitidos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp',
                   'video/mp4' => 'mp4', 'video/webm' => 'webm', 'video/quicktime' => 'mov'];
    $subidos = [];
    if (!empty($_FILES['archivos']['name']) && is_array($_FILES['archivos']['name'])) {
        $fi = new finfo(FILEINFO_MIME_TYPE);
        foreach ($_FILES['archivos']['name'] as $n => $nombre) {
            $err = $_FILES['archivos']['error'][$n];
            if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) out(['ok' => false, 'error' => "El archivo «{$nombre}» es demasiado grande para el servidor."], 413);
            if ($err !== UPLOAD_ERR_OK) out(['ok' => false, 'error' => "No se pudo subir «{$nombre}»."], 400);
            $tmp = $_FILES['archivos']['tmp_name'][$n];
            $mime = (string)$fi->file($tmp);
            if (!isset($permitidos[$mime])) out(['ok' => false, 'error' => "«{$nombre}» no es una foto o un vídeo válido."], 415);
            $esVideo = str_starts_with($mime, 'video/');
            $max = ($esVideo ? $cfg['max_mb_video'] : $cfg['max_mb_foto']) * 1024 * 1024;
            if (filesize($tmp) > $max) out(['ok' => false, 'error' => "«{$nombre}» pasa del tamaño máximo."], 413);
            $dest = $id . '-' . bin2hex(random_bytes(4)) . '.' . $permitidos[$mime];
            if (!move_uploaded_file($tmp, $MEDIOS . '/' . $dest)) out(['ok' => false, 'error' => 'No se pudo guardar el archivo. Revisa los permisos de datos/medios.'], 500);
            $subidos[(int)$n] = ['tipo' => $esVideo ? 'video' : 'foto', 'src' => 'datos/medios/' . $dest];
        }
    }
    $existentes = [];
    if ($prev !== null) foreach ($lista[$prev]['medios'] ?? [] as $m) $existentes[$m['src']] = $m;
    $orden = json_decode((string)($_POST['orden'] ?? '[]'), true);
    if (!is_array($orden)) $orden = [];
    foreach ($orden as $o) {
        if (($o['tipo'] ?? '') === 'existente' && isset($existentes[$o['src'] ?? ''])) {
            $t['medios'][] = $existentes[$o['src']];
            unset($existentes[$o['src']]);
        } elseif (($o['tipo'] ?? '') === 'nuevo' && isset($subidos[(int)($o['n'] ?? -1)])) {
            $t['medios'][] = $subidos[(int)$o['n']];
            unset($subidos[(int)$o['n']]);
        }
    }
    foreach ($subidos as $m) $t['medios'][] = $m;
    foreach ($existentes as $m) borrarMedio((string)$m['src'], $MEDIOS);
    if ($prev !== null) $lista[$prev] = $t; else $lista[] = $t;
    escribir($JSON, $lista);
    out(['ok' => true, 'trabajo' => $t]);
}

out(['ok' => false, 'error' => 'Acción desconocida'], 400);
