<?php
/**
 * TC Consultancy FZC — System Health & Diagnostics API
 * Hostinger Business Shared Hosting
 * Protected Diagnostics: Minimal public status, detailed telemetry restricted to authenticated admins
 */

require_once __DIR__ . '/config.php';

// If not authenticated admin, return minimal public operational status
if (!is_admin_logged_in()) {
    json_response([
        'status'    => 'ok',
        'service'   => 'TC Consultancy API',
        'timestamp' => date('Y-m-d H:i:s T')
    ]);
}

// Authenticated Admin Diagnostics
$uploadDir = __DIR__ . '/../uploads/';
$isUploadsWritable = is_writable($uploadDir) || @is_writable(__DIR__ . '/../');

$dbStatus = 'disconnected';
$dbMessage = 'Database not configured';
$dbStats = [];

if ($pdo) {
    try {
        $stmt = $pdo->query("SELECT 
            (SELECT COUNT(*) FROM projects) as total_projects,
            (SELECT COUNT(*) FROM blog_posts) as total_blogs,
            (SELECT COUNT(*) FROM quotations) as total_quotations,
            (SELECT COUNT(*) FROM chat_sessions) as total_sessions,
            (SELECT COUNT(*) FROM contact_messages) as total_messages");
        $counts = $stmt->fetch();
        $dbStatus = 'connected';
        $dbMessage = 'MySQL connection active and operational';
        $dbStats = $counts;
    } catch (Exception $e) {
        $dbStatus = 'error';
        $dbMessage = $e->getMessage();
    }
}

json_response([
    'status'     => ($dbStatus === 'connected' && $isUploadsWritable) ? 'healthy' : 'warning',
    'timestamp'  => date('Y-m-d H:i:s T'),
    'domain'     => 'https://tcconsultancy.in/',
    'php'        => [
        'version'    => phpversion(),
        'compatible' => version_compare(phpversion(), '8.0.0', '>='),
        'pdo_mysql'  => extension_loaded('pdo_mysql'),
        'mbstring'   => extension_loaded('mbstring'),
        'memory_use' => round(memory_get_usage(true) / 1024 / 1024, 2) . ' MB',
        'memory_lim' => ini_get('memory_limit')
    ],
    'server'     => [
        'software' => $_SERVER['SERVER_SOFTWARE'] ?? 'Apache / LiteSpeed',
        'https'    => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    ],
    'database'   => [
        'status'  => $dbStatus,
        'message' => $dbMessage,
        'stats'   => $dbStats
    ],
    'storage'    => [
        'uploads_writable' => $isUploadsWritable
    ]
]);
