<?php
// Configuración del panel de trabajos.
// clave_hash: hash de la contraseña del panel. Se pone al instalar la web en el servidor
// (php -r 'echo password_hash("LA-CLAVE", PASSWORD_DEFAULT);'). Mientras esté vacío, el panel no deja entrar.
return [
  'clave_hash' => '',
  'max_mb_foto' => 20,
  'max_mb_video' => 200,
];
