<?php
// Sirve las páginas .html de la web con lo del panel YA ESCRITO dentro (opiniones, textos de las páginas de servicio
// y lista de pueblos), para que los buscadores y los bots de IA (ChatGPT, Perplexity…), que no ejecutan JavaScript,
// lo lean. Se ve igual que antes: el JavaScript de siempre sigue funcionando encima.
// Lo llama el .htaccess del servidor (bloque GIP-EXTRA). Si algo falla, devuelve el HTML tal cual.
declare(strict_types=1);

$f = (string) ($_GET['f'] ?? '');
if ($f === '') $f = 'index.html';
$ruta = __DIR__ . '/' . $f;
if (!preg_match('/^[a-z0-9-]{1,80}\.html$/', $f) || !is_file($ruta)) {
    http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><meta charset="utf-8"><title>No encontrada</title><p>Esta página no existe. <a href="/">Ir a la portada</a></p>';
    exit;
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: max-age=300, must-revalidate');
$html = (string) file_get_contents($ruta);

// borradores (propuesta-…, previa-…): tal cual, sin tocar
if (str_starts_with($f, 'propuesta-') || str_starts_with($f, 'previa-')) { readfile($ruta); exit; }
try {
    $DATOS = getenv('GIP_DATOS') ?: dirname(__DIR__) . '/gip-datos';
    $a = is_file("$DATOS/ajustes.json") ? (json_decode((string) file_get_contents("$DATOS/ajustes.json"), true) ?: []) : [];
    $html = pintaPueblos($html, $a);
    $html = pintaResenas($html, $a);
    $html = pintaServicio($html, $a);
} catch (Throwable $err) {
    $html = (string) file_get_contents($ruta);
}
echo $html;

function e($t): string { return htmlspecialchars((string) $t, ENT_QUOTES, 'UTF-8'); }

// Cambia lo que hay entre la etiqueta que abre (la primera que case con $abre) y la primera $cierra que la sigue
function cambiaDentro(string $html, string $abre, string $cierra, callable $nuevo): string {
    if (!preg_match($abre, $html, $m, PREG_OFFSET_CAPTURE)) return $html;
    $ini = $m[0][1] + strlen($m[0][0]);
    $fin = strpos($html, $cierra, $ini);
    if ($fin === false) return $html;
    return substr($html, 0, $ini) . $nuevo(substr($html, $ini, $fin - $ini), $m[0][0]) . substr($html, $fin);
}

function pintaPueblos(string $html, array $a): string {
    if (!isset($a['pueblos']) || !is_array($a['pueblos'])) return $html;   // nunca tocada: ya está bien en el HTML
    $l = array_values(array_filter(array_map('strval', $a['pueblos'])));
    if (!$l) return preg_replace('/<p class="pie-pueblos"/', '<p class="pie-pueblos" hidden', $html, 1) ?? $html;
    return cambiaDentro($html, '/<span data-pueblos>/', '</span>', fn() => e(implode(', ', $l)));
}

// Opiniones de clientes (las del panel), igual que las pinta efectos.js
function pintaResenas(string $html, array $a): string {
    if (strpos($html, '<div class="resenas" data-resenas hidden></div>') === false) return $html;
    $v = $a['resenas'] ?? [];
    $lista = array_slice(array_values(array_filter((array) ($v['lista'] ?? []), fn($x) => !empty($x['visible']) && !empty($x['texto']))), 0, 3);
    if (!$lista) return $html;
    $PART = ['de', 'del', 'la', 'las', 'los', 'y', 'e', 'i'];
    $iniciales = function (string $n) use ($PART): string {
        $w = array_filter(preg_split('/[\s.]+/u', $n) ?: [], fn($x) => $x !== '' && !in_array(mb_strtolower($x), $PART, true));
        return implode('.', array_map(fn($x) => mb_strtoupper(mb_substr($x, 0, 1)), $w));
    };
    $corta = function (string $t): string {
        $w = preg_split('/\s+/u', trim($t)) ?: [];
        return count($w) <= 35 ? trim($t) : preg_replace('/[,;:.!?…]+$/u', '', implode(' ', array_slice($w, 0, 30))) . '…';
    };
    $comillas = fn(string $t) => '“' . trim(preg_replace('/^["“”«»\']+|["“”«»\']+$/u', '', trim($t))) . '”';
    $out = '';
    foreach ($lista as $x) {
        $n = max(1, min(5, round(((float) ($x['estrellas'] ?? 5)) * 2) / 2));
        $llenas = (int) floor($n); $media = fmod($n, 1.0) ? 1 : 0;
        $txt = str_replace('.', ',', (string) $n);
        $est = str_repeat('★', $llenas) . ($media ? '<span class="media">★</span>' : '') . str_repeat('☆', 5 - $llenas - $media);
        $nombre = ($x['iniciales'] ?? true) === false ? trim((string) ($x['nombre'] ?? '')) : $iniciales((string) ($x['nombre'] ?? ''));
        $cap = $nombre . (!empty($x['pueblo']) ? ' · ' . $x['pueblo'] : '');
        $out .= '<figure class="resena"><div class="fila-estrellas"><span class="estrellas" role="img" aria-label="' . e($txt) . ' de 5 estrellas">' . $est
              . '</span><span class="puntos" aria-hidden="true">' . e($txt) . '/5</span></div><blockquote>' . e($comillas($corta((string) (($x['corto'] ?? '') ?: $x['texto']))))
              . '</blockquote><figcaption>' . e($cap) . '</figcaption></figure>';
    }
    if (!empty($v['enlace'])) $out .= '<a class="btn btn-linea" href="' . e($v['enlace']) . '" rel="noopener">Ver opiniones en Google</a>';
    $html = str_replace('<div class="resenas" data-resenas hidden></div>', '<div class="resenas" data-resenas data-pintado>' . $out . '</div>', $html);
    return preg_replace('/<section class="sec confianza"/', '<section class="sec confianza con-resenas"', $html, 1) ?? $html;
}

// Textos de una página de servicio cambiados en el panel, igual que los pone servicios.js
function pintaServicio(string $html, array $a): string {
    if (!preg_match('/<html[^>]*data-servicio="([a-z0-9-]+)"/', $html, $m)) return $html;
    $s = $a['servicios'][$m[1]] ?? null;
    if (!is_array($s)) return $html;
    if (!empty($s['h1'])) $html = cambiaDentro($html, '/<h1 data-s="h1">/', '</h1>', fn() => e($s['h1']));
    if (!empty($s['lead'])) $html = cambiaDentro($html, '/<p class="lead" data-s="lead">/', '</p>', fn() => e($s['lead']));
    if (!empty($s['foto'])) {
        $html = cambiaDentro($html, '/<figure class="serv-foto" data-s="foto">/', '</figure>', function ($img) use ($s) {
            if (strpos($img, ltrim($s['foto'], '/')) !== false) return $img;
            return '<img src="' . e($s['foto']) . '" alt="' . e(($s['alt'] ?? '') ?: '') . '" decoding="async" fetchpriority="high">';
        });
    }
    $bloques = array_values(array_filter((array) ($s['bloques'] ?? []), fn($b) => !empty($b['titulo']) || !empty($b['texto'])));
    if ($bloques) {
        $html = cambiaDentro($html, '/<div data-s="bloques">/', '</div>', function () use ($bloques) {
            $o = '';
            foreach ($bloques as $b) {
                if (!empty($b['titulo'])) $o .= '<h2>' . e($b['titulo']) . '</h2>';
                $l = array_values(array_filter(array_map('trim', explode("\n", (string) ($b['texto'] ?? '')))));
                if (!empty($b['lista'])) $o .= '<ul>' . implode('', array_map(fn($x) => '<li>' . e($x) . '</li>', $l)) . '</ul>';
                else $o .= implode('', array_map(fn($x) => '<p>' . e($x) . '</p>', $l));
            }
            return $o;
        });
    }
    $faq = array_values(array_filter((array) ($s['faq'] ?? []), fn($f) => !empty($f['p']) && !empty($f['r'])));
    if ($faq) {
        $html = cambiaDentro($html, '/<div class="faq" data-s="faq">/', '</div>',
            fn() => implode('', array_map(fn($f) => '<details open><summary>' . e($f['p']) . '</summary><p>' . e($f['r']) . '</p></details>', $faq)));
        // los datos para Google de las preguntas, iguales a lo que se ve
        $ld = json_encode(['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array_map(fn($f) => ['@type' => 'Question', 'name' => $f['p'], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['r']]], $faq)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG);
        $html = preg_replace_callback('#<script type="application/ld\+json">(\s*\{[^<]*?"@type":\s*"FAQPage".*?)</script>#s', fn() => '<script type="application/ld+json">' . $ld . '</script>', $html, 1) ?? $html;
    }
    if (!empty($s['tema'])) {
        $t = 'Hola, Mario. Quiero pedir presupuesto sobre ' . $s['tema'] . ' para que me aconsejes. Muchas gracias.';
        $html = preg_replace('#href="https://wa\.me/[^"]*"#', 'href="' . e('https://wa.me/34695191696?text=' . rawurlencode($t)) . '"', $html) ?? $html;
        $html = preg_replace('#(href="mailto:[^"]*?)&(?:amp;)?body=[^"]*"#', '$1&amp;body=' . e(rawurlencode($t)) . '"', $html) ?? $html;
    }
    return $html;
}
