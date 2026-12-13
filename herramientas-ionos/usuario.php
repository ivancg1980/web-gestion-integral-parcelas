<?php
// Crea o cambia la contraseña de un usuario del panel. La contraseña se escribe en la consola y no se ve.
// Uso en el servidor:  php usuario.php /ruta/a/htdocs/gip-datos correo@ejemplo.com
declare(strict_types=1);
[$_, $datos, $email] = $argv + [null, null, null];
if (!$datos || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) { fwrite(STDERR, "Uso: php usuario.php CARPETA_DATOS correo\n"); exit(1); }
$email = strtolower($email);
$pide = function (string $txt): string { fwrite(STDOUT, $txt); @system('stty -echo'); $c = rtrim((string) fgets(STDIN), "\r\n"); @system('stty echo'); fwrite(STDOUT, "\n"); return $c; };
$c1 = $pide("Contraseña nueva para $email: ");
$c2 = $pide("Repítela: ");
if ($c1 !== $c2) { fwrite(STDERR, "No coinciden. No se ha cambiado nada.\n"); exit(2); }
if (mb_strlen($c1) < 8) { fwrite(STDERR, "Tiene que tener al menos 8 caracteres.\n"); exit(3); }
if (!is_dir($datos)) mkdir($datos, 0700, true);
file_put_contents("$datos/.htaccess", "Require all denied\n");
$f = "$datos/usuarios.json";
$u = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
$u[$email] = password_hash($c1, PASSWORD_DEFAULT);
file_put_contents($f, json_encode($u, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
chmod($f, 0600);
echo "Listo: $email ya puede entrar en el panel.\n";
