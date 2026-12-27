<?php
/**
 * TC Consultancy FZC — Database Connection Handler
 * Hostinger Business Shared Hosting
 */

// Define secure access token
if (!defined('TC_API_EXEC')) {
    define('TC_API_EXEC', true);
}

$db_config_file = __DIR__ . '/db_config.php';

if (!file_exists($db_config_file)) {
    // If not configured, set global flag
    $GLOBALS['TC_DB_CONNECTED'] = false;
    $GLOBALS['TC_DB_ERROR'] = 'Database not configured. Please run /install.php';
    return null;
}

require_once $db_config_file;

try {
    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . (defined('DB_CHARSET') ? DB_CHARSET : 'utf8mb4');
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES " . (defined('DB_CHARSET') ? DB_CHARSET : 'utf8mb4') . " COLLATE utf8mb4_unicode_ci"
    ];

    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    $GLOBALS['TC_DB_CONNECTED'] = true;
    $GLOBALS['TC_PDO'] = $pdo;
    return $pdo;
} catch (PDOException $e) {
    $GLOBALS['TC_DB_CONNECTED'] = false;
    $GLOBALS['TC_DB_ERROR'] = 'Database connection failed: ' . $e->getMessage();
    error_log('TC Consultancy DB Error: ' . $e->getMessage());
    return null;
}
