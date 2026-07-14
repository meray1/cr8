<?php
// The SQLite shim (class LocalSqliteMysqli) is always safe to load — it no longer
// redeclares the built-in `mysqli` class. We only USE it when running under PHP's
// built-in dev server locally; on the school's Apache server we use real MySQL.
require_once __DIR__ . '/mysqli_polyfill.php';
define('USE_SQLITE', strpos($_SERVER['SERVER_SOFTWARE'] ?? '', 'Development Server') !== false);
// Handle CORS for development and production
$allowed_origins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://cr8appdev.dcism.org',
    'https://cr8adminappdev.dcism.org'
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowed_origins)) {
    header('Access-Control-Allow-Origin: ' . $origin);
}

header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database configuration for cr8appdev.dcism.org
// If 'localhost' fails to connect on the server, change it to 'dbadmin.dcism.org'.
define('DB_HOST', 'localhost');
define('DB_USER', 's24103795_cr8appdev');
define('DB_PASS', 'Asd1234123'); // <-- set the password for s24103795_cr8appdev
define('DB_NAME', 's24103795_cr8appdev');

// Email (Gmail SMTP) — used by the forgot-password feature.
// MAIL_PASSWORD must be a Google "App password" (16 characters, no spaces),
// NOT the normal Gmail login password. Create one at:
// https://myaccount.google.com/apppasswords (requires 2-Step Verification).
define('MAIL_USERNAME', 'paulsagarino1@gmail.com');
define('MAIL_PASSWORD', 'xbkhuonpfvhwuoid');
define('MAIL_FROM_NAME', 'CR8 Cebu');

function getDbConnection() {
    $conn = USE_SQLITE
        ? new LocalSqliteMysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME)
        : new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed']);
        exit();
    }
    $conn->set_charset("utf8mb4");
    return $conn;
}

function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}

function sendError($message, $statusCode = 400) {
    http_response_code($statusCode);
    echo json_encode(['error' => $message]);
    exit();
}
