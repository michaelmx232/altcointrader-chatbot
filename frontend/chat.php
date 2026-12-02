
<?php

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

// Validate CSRF token
$csrf = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

if (
    !is_string($csrf) ||
    !isset($_SESSION['csrf']) ||
    !hash_equals($_SESSION['csrf'], $csrf)
) {
    jsonResponse(['error' => 'Invalid request'], 403);
}

// Read request body
$raw = file_get_contents('php://input');

if ($raw === false || strlen($raw) > 4096) {
    jsonResponse(['error' => 'Invalid request'], 400);
}

$input = json_decode($raw, true);

if (!is_array($input)) {
    jsonResponse(['error' => 'Invalid request'], 400);
}

// Handle a new conversation request
$action = $input['action'] ?? 'message';

if (!is_string($action)) {
    jsonResponse(['error' => 'Invalid action'], 400);
}

if ($action === 'new_chat') {
    unset($_SESSION['chat_history']);

    jsonResponse([
        'ok' => true,
        'message' => 'New conversation started'
    ]);
}

if ($action !== 'message') {
    jsonResponse(['error' => 'Invalid action'], 400);
}

// Validate normal chat message
if (
    !isset($input['message']) ||
    !is_string($input['message'])
) {
    jsonResponse(['error' => 'Invalid message'], 400);
}

$message = trim($input['message']);

if (
    $message === '' ||
    strlen($message) > 2000
) {
    jsonResponse(['error' => 'Invalid message'], 400);
}

// Retrieve server-controlled conversation history
$history = $_SESSION['chat_history'] ?? [];

if (!is_array($history)) {
    $history = [];
}

$goPayload = [
    'message' => $message,
    'history' => $history
];

// Retrieve backend configuration
$goURL = rtrim(envValue('GO_API_URL'), '/');
$sharedSecret = envValue('GO_SHARED_SECRET');

if (
    $goURL === '' ||
    $sharedSecret === ''
) {
    error_log('Chatbot backend configuration missing');

    jsonResponse([
        'error' => 'Support is temporarily unavailable'
    ], 503);
}

// Connect to Go backend
$ch = curl_init($goURL . '/chat');

if ($ch === false) {
    error_log('Unable to initialise chatbot cURL connection');

    jsonResponse([
        'error' => 'Support is temporarily unavailable'
    ], 503);
}

curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT => 75,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'X-Chat-Secret: ' . $sharedSecret
    ],
    CURLOPT_POSTFIELDS => json_encode($goPayload),
]);

$response = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);

curl_close($ch);

// Handle backend errors
if (
    $response === false ||
    $status !== 200
) {
    error_log(
        'Chatbot backend error. HTTP status: ' .
        $status .
        '; cURL error: ' .
        $error
    );

    jsonResponse([
        'error' => 'We could not process your request. Please try again.'
    ], 502);
}

// Validate backend response
$result = json_decode($response, true);

if (
    !is_array($result) ||
    !isset($result['reply']) ||
    !is_string($result['reply'])
) {
    error_log('Invalid chatbot backend response');

    jsonResponse([
        'error' => 'Invalid support response'
    ], 502);
}

$reply = $result['reply'];

// Update conversation history
$history[] = [
    'role' => 'user',
    'text' => $message
];

$history[] = [
    'role' => 'model',
    'text' => $reply
];

// Keep only the latest eight messages
$_SESSION['chat_history'] = array_slice($history, -8);

// Return response
jsonResponse([
    'reply' => $reply
]);
