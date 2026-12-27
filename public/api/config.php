<?php
/**
 * TC Consultancy FZC — API Central Configuration
 * Hostinger Business Shared Hosting
 */

if (!defined('TC_API_EXEC')) {
    define('TC_API_EXEC', true);
}

// Ensure clean buffer
if (ob_get_level() == 0) ob_start();

// Standard JSON and Security Headers
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('X-XSS-Protection: 1; mode=block');

// Whitelist verified production and development origins
$allowedOrigins = [
    'https://tcconsultancy.in',
    'http://tcconsultancy.in',
    'https://www.tcconsultancy.in',
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
];

$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
if (!empty($origin)) {
    if (in_array(rtrim($origin, '/'), $allowedOrigins) || preg_match('/^https?:\/\/(.+\.)?tcconsultancy\.in$/i', $origin)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    }
}

// Respond to preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Secure Session Initialization
if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443);
    
    session_set_cookie_params([
        'lifetime' => 86400 * 7, // 7 days
        'path'     => '/',
        'domain'   => '',
        'secure'   => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    
    session_start();
}

// Database initialisation
$pdo = require_once __DIR__ . '/db.php';

/**
 * Standard JSON response emitter
 */
function json_response($data, $statusCode = 200) {
    if (ob_get_length()) ob_clean();
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Read JSON request payload
 */
function get_json_input() {
    $raw = file_get_contents('php://input');
    if (empty($raw)) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/**
 * Sanitize string input
 */
function sanitize_string($str) {
    if ($str === null) return '';
    return htmlspecialchars(trim((string)$str), ENT_QUOTES, 'UTF-8');
}

/**
 * Check if current session is authenticated admin
 */
function is_admin_logged_in() {
    return !empty($_SESSION['tc_admin_logged_in']) && $_SESSION['tc_admin_logged_in'] === true;
}

/**
 * Guard endpoint requiring admin authorization
 */
function require_admin_auth() {
    if (!is_admin_logged_in()) {
        json_response([
            'success' => false,
            'error'   => 'Unauthorized. Admin session required.'
        ], 401);
    }
}

/**
 * Write to audit log
 */
function log_audit_event($action, $details = '') {
    global $pdo;
    if (!$pdo) return;
    try {
        $username = isset($_SESSION['tc_admin_username']) ? $_SESSION['tc_admin_username'] : 'system';
        $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '127.0.0.1';
        $stmt = $pdo->prepare("INSERT INTO audit_logs (action, details, username, ip_address) VALUES (?, ?, ?, ?)");
        $stmt->execute([$action, is_string($details) ? $details : json_encode($details), $username, $ip]);
    } catch (Exception $e) {
        // Silently skip if audit logging fails
    }
}
