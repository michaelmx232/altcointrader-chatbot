<?php

// Session security settings
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');

$isHttps = (
    isset($_SERVER['HTTPS']) &&
    $_SERVER['HTTPS'] !== 'off'
);

if (
    isset($_SERVER['HTTP_X_FORWARDED_PROTO']) &&
    strtolower(trim(explode(',', $_SERVER['HTTP_X_FORWARDED_PROTO'])[0])) === 'https'
) {
    $isHttps = true;
}

$secure = $isHttps;

// Configure session
session_name('ACTCHAT');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $secure,
    'httponly' => true,
    'samesite' => 'Strict'
]);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

// Standard JSON response
function jsonResponse(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');

    echo json_encode($data);
    exit;
}

// Environment variable helper
function envValue(string $name): string
{
    $value = getenv($name);

    return $value === false ? '' : $value;
}

// CSRF protection token
if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}
