<?php
// Copia por correo de los avisos de la web (formulario de presupuesto y botones de WhatsApp).
// Lo envía el propio hosting de IONOS con mail(). No guarda nada.
declare(strict_types=1);

const DESTINO   = 'gestionintegraldeparcelas@gmail.com';
const REMITENTE = 'contacto@gestionintegraldeparcelas.es';
const DOMINIO   = 'gestionintegraldeparcelas.es';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function salir(int $codigo, bool $ok, string $motivo = ''): void {
    http_response_code($codigo);
    echo json_encode(['ok' => $ok, 'motivo' => $motivo], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') salir(405, false, 'metodo');

// Solo desde nuestra propia web
$origen = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$host = $origen ? (string) parse_url($origen, PHP_URL_HOST) : '';
if ($host !== DOMINIO && $host !== 'www.' . DOMINIO) salir(403, false, 'origen');

$crudo = file_get_contents('php://input', false, null, 0, 20000);
$datos = json_decode((string) $crudo, true);
if (!is_array($datos) || !$datos) salir(400, false, 'datos');

// Trampa para robots: el formulario manda este campo vacío
if (!empty($datos['_web'])) salir(200, true);

// Freno sencillo: como mucho 10 avisos cada 10 minutos por visitante
$ip = $_SERVER['REMOTE_ADDR'] ?? 'x';
$marca = sys_get_temp_dir() . '/gip-envios-' . md5($ip);
$ahora = time();
$veces = [];
if (is_file($marca)) {
    $veces = array_filter(array_map('intval', explode(',', (string) file_get_contents($marca))), fn($t) => $t > $ahora - 600);
}
if (count($veces) >= 10) salir(429, false, 'demasiados');
$veces[] = $ahora;
@file_put_contents($marca, implode(',', $veces), LOCK_EX);

$limpia = fn($v, int $max) => mb_substr(trim(str_replace(["\r", "\0"], '', (string) $v)), 0, $max);

$asunto = $limpia($datos['_subject'] ?? 'Aviso desde la web', 160);
$asunto = str_replace("\n", ' ', $asunto);

$filas = '';
foreach ($datos as $clave => $valor) {
    if (!is_string($clave) || $clave === '' || $clave[0] === '_' || is_array($valor)) continue;
    $filas .= '<tr><th style="text-align:left;vertical-align:top;padding:6px 12px;background:#E3F4B8;color:#0E3B1F">'
        . htmlspecialchars($limpia($clave, 60), ENT_QUOTES, 'UTF-8') . '</th><td style="padding:6px 12px;color:#0E1A10">'
        . nl2br(htmlspecialchars($limpia($valor, 3000), ENT_QUOTES, 'UTF-8')) . '</td></tr>';
}
if ($filas === '') salir(400, false, 'vacio');

$cuerpo = '<!DOCTYPE html><html lang="es"><body style="font-family:Arial,sans-serif;background:#F4F8EC;padding:16px">'
    . '<h2 style="color:#0E3B1F;margin:0 0 12px">' . htmlspecialchars($asunto, ENT_QUOTES, 'UTF-8') . '</h2>'
    . '<table style="border-collapse:collapse;background:#FCFEF7;border:1px solid #D5E0C6">' . $filas . '</table>'
    . '<p style="color:#4A5A4C;font-size:12px">Enviado desde ' . DOMINIO . '</p></body></html>';

$cabeceras = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: =?UTF-8?B?' . base64_encode('Web Gestión Integral de Parcelas') . '?= <' . REMITENTE . '>',
    'Reply-To: ' . REMITENTE,
    'X-Mailer: web-gip',
]);

$asuntoCod = '=?UTF-8?B?' . base64_encode($asunto) . '?=';
// En algunos hostings el parámetro -f no se permite desde la web: se prueba con él y, si falla, sin él.
$ok = @mail(DESTINO, $asuntoCod, $cuerpo, $cabeceras, '-f' . REMITENTE);
if (!$ok) $ok = @mail(DESTINO, $asuntoCod, $cuerpo, $cabeceras);
if ($ok) salir(200, true);
$e = error_get_last();
salir(500, false, 'mail' . ($e ? ': ' . mb_substr((string) $e['message'], 0, 200) : ''));
