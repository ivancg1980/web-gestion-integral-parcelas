<?php
// Pasa los trabajos y «Mira la diferencia» de Supabase al hosting (una sola vez).
// Uso en el servidor:  php migrar.php /ruta/a/htdocs/wordpress /ruta/a/htdocs/gip-datos
declare(strict_types=1);
[$_, $web, $datos] = $argv + [null, null, null];
if (!$web || !$datos || !is_dir($web)) { fwrite(STDERR, "Uso: php migrar.php CARPETA_WEB CARPETA_DATOS\n"); exit(1); }
$SB = 'https://luujsiowgrkroabiccml.supabase.co';
$KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1dWpzaW93Z3Jrcm9hYmljY21sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5Nzk2OTYsImV4cCI6MjExMjU1NTY5Nn0.zJex0TSe1xkWLHMulR5L_MvxLLH3nOETwZ8jyyvHr7Y';
$ctx = stream_context_create(['http' => ['header' => "apikey: $KEY\r\nAuthorization: Bearer $KEY\r\n", 'timeout' => 60]]);
$get = function (string $url) use ($ctx) { $t = @file_get_contents($url, false, $ctx); if ($t === false) { fwrite(STDERR, "No se pudo leer $url\n"); exit(2); } return $t; };

$trabajos = json_decode($get("$SB/rest/v1/trabajos?select=*&order=orden.desc"), true);
$ajustes = json_decode($get("$SB/rest/v1/ajustes?select=clave,valor"), true);
if (!is_array($trabajos)) { fwrite(STDERR, "Respuesta rara de Supabase\n"); exit(3); }

$GH = 'https://ivancg1980.github.io/web-gestion-integral-parcelas/web/';
$DOM = 'https://gestionintegraldeparcelas.es/';
$bajados = 0;
$local = function (?string $src) use ($GH, $DOM, $SB, $web, &$bajados, $get): ?string {
    if (!$src) return $src;
    foreach ([$GH, $DOM] as $pre) if (str_starts_with($src, $pre)) return '/' . substr($src, strlen($pre));
    $pub = "$SB/storage/v1/object/public/medios/";
    if (str_starts_with($src, $pub)) {
        $nombre = strtolower(preg_replace('/[^A-Za-z0-9.]+/', '-', basename(rawurldecode(substr($src, strlen($pub))))));
        $dir = "$web/datos/subidas/migrado";
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $dest = "$dir/" . substr(md5($src), 0, 6) . "-$nombre";
        if (!is_file($dest)) { file_put_contents($dest, $get($src)); $bajados++; }
        return '/datos/subidas/migrado/' . basename($dest);
    }
    return $src;
};
$salida = [];
foreach ($trabajos as $t) {
    $medios = [];
    foreach (($t['medios'] ?? []) as $m) {
        $x = ['tipo' => ($m['tipo'] ?? '') === 'video' ? 'video' : 'foto', 'src' => $local($m['src'] ?? '')];
        if (!empty($m['poster'])) $x['poster'] = $local($m['poster']);
        $medios[] = $x;
    }
    $salida[] = ['id' => str_replace('-', '', (string) $t['id']), 'titulo' => $t['titulo'], 'fecha' => $t['fecha'] ?? null, 'lugar' => $t['lugar'] ?? '', 'texto' => $t['texto'] ?? '',
        'medios' => $medios, 'orden' => (int) ($t['orden'] ?? 0), 'visible' => ($t['visible'] ?? true) !== false, 'eliminado' => $t['eliminado'] ?? null,
        'creado' => $t['creado'] ?? gmdate('c'), 'editado_por' => $t['editado_por'] ?? null];
}
$aj = [];
foreach (($ajustes ?: []) as $a) {
    $v = $a['valor'] ?? [];
    foreach (['antes', 'despues'] as $k) if (!empty($v[$k])) $v[$k] = $local($v[$k]);
    $aj[$a['clave']] = $v;
}
if (!is_dir($datos)) mkdir($datos, 0700, true);
file_put_contents("$datos/.htaccess", "Require all denied\n");
$J = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT;
foreach (['trabajos.json' => $salida, 'ajustes.json' => $aj] as $n => $d) {
    if (is_file("$datos/$n")) copy("$datos/$n", "$datos/$n.antes-" . date('Ymd-His'));
    file_put_contents("$datos/$n", json_encode($d, $J));
}
echo "Trabajos: " . count($salida) . " (Supabase solo deja leer los visibles)\nAjustes: " . implode(', ', array_keys($aj)) . "\nArchivos bajados de Supabase: $bajados\n";
