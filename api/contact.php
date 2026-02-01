<?php
header('Content-Type: application/json; charset=utf-8');

function fail($msg, $code=400){
  http_response_code($code);
  echo json_encode(["ok"=>false, "error"=>$msg], JSON_UNESCAPED_UNICODE);
  exit;
}

function ok(){
  echo json_encode(["ok"=>true], JSON_UNESCAPED_UNICODE);
  exit;
}

// ===== Anti-bot checks =====
$hp = trim($_POST['_dz_company'] ?? '');     // honeypot
$token = trim($_POST['_dz_token'] ?? '');
$ts = trim($_POST['_dz_ts'] ?? '');

if ($hp !== '') fail('Spam detectado', 429);
if ($token === '' || strlen($token) < 12) fail('Token inválido', 400);
if ($ts === '' || !ctype_digit($ts)) fail('Tiempo inválido', 400);

// tiempo mínimo: 3s, máximo: 2h
$sentAt = (int)$ts;
$nowMs = (int) round(microtime(true) * 1000);
$delta = $nowMs - $sentAt;

if ($delta < 3000) fail('Envío demasiado rápido (anti-spam)', 429);
if ($delta > 2 * 60 * 60 * 1000) fail('Formulario expirado, recarga la página', 400);

// (Opcional) limitación simple por IP (muy útil en producción)
$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$key = sys_get_temp_dir() . '/dz_rate_' . md5($ip);
$hits = 0;
if (file_exists($key)) { $hits = (int)file_get_contents($key); }
$hits++;
file_put_contents($key, (string)$hits);
if ($hits > 10) fail('Demasiados envíos, intenta más tarde', 429);

// ===== Validación de campos =====
$nombre   = trim($_POST['nombre'] ?? '');
$email    = trim($_POST['email'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$tipo     = trim($_POST['tipo'] ?? '');
$mensaje  = trim($_POST['mensaje'] ?? '');

if($nombre === '') fail('Nombre requerido');
if($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Email inválido');
if($tipo === '') fail('Tipo de proyecto requerido');
if($mensaje === '') fail('Mensaje requerido');

// ===== Acción (correo o DB) =====
// Recomendación: guarda en DB y/o envía email.
// En hosting, mail() a veces falla. Mejor PHPMailer o SMTP del hosting.

$to = "contacto@devzamora.com";
$subject = "Nuevo contacto - devzamora tech";
$body =
"Nombre: $nombre\n".
"Email: $email\n".
"Teléfono: $telefono\n".
"Tipo: $tipo\n\n".
"Mensaje:\n$mensaje\n";

$headers = "From: devzamora tech <no-reply@devzamora.com>\r\n";
$headers .= "Reply-To: $email\r\n";

@mail($to, $subject, $body, $headers);

ok();
