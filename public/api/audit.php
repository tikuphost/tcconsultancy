<?php
/**
 * TC Consultancy FZC — System Audit Logs API
 * Hostinger Business Shared Hosting
 */

require_once __DIR__ . '/config.php';

require_admin_auth();

if (!$pdo) {
    json_response(['success' => false, 'data' => []]);
}

$limit = isset($_GET['limit']) ? min((int)$_GET['limit'], 100) : 50;

$stmt = $pdo->prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?");
$stmt->bindValue(1, $limit, PDO::PARAM_INT);
$stmt->execute();
$logs = $stmt->fetchAll();

json_response([
    'success' => true,
    'data'    => $logs
]);
