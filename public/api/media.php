<?php
/**
 * TC Consultancy FZC — 100% SQL Media Upload & Serving API
 * Hostinger Shared Business Hosting (PHP 8.x + MySQL/MariaDB LONGBLOB)
 * Stores uploaded images directly inside the MySQL `media` table and streams them via /api/media.php?id=<id>
 */

require_once __DIR__ . '/config.php';

$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0755, true);
}

/**
 * Ensure `file_data` LONGBLOB column exists when upgrading an older database
 */
function ensure_media_blob_column($pdo) {
    if (!$pdo) return false;
    try {
        $chk = $pdo->query("SHOW COLUMNS FROM media LIKE 'file_data'");
        if (!$chk || !$chk->fetch()) {
            $pdo->exec("ALTER TABLE media ADD COLUMN file_data LONGBLOB NULL AFTER file_path");
        }
        return true;
    } catch (Exception $e) {
        return false;
    }
}

$method = $_SERVER['REQUEST_METHOD'];

// ------------------------------------------------------------------------------
// GET /api/media.php?id=<id>  -> Public image streaming directly from MySQL
// GET /api/media.php          -> Admin media library listing (metadata only)
// ------------------------------------------------------------------------------
if ($method === 'GET') {
    if (isset($_GET['id']) && is_numeric($_GET['id'])) {
        $id = (int)$_GET['id'];
        if (!$pdo) {
            http_response_code(404);
            exit;
        }
        try {
            ensure_media_blob_column($pdo);
            $stmt = $pdo->prepare("SELECT filename, mime_type, file_path, file_data FROM media WHERE id = ? LIMIT 1");
            $stmt->execute([$id]);
            $row = $stmt->fetch();

            if (!$row) {
                http_response_code(404);
                exit;
            }

            $mime = $row['mime_type'] ?: 'application/octet-stream';
            $allowedServeMimes = [
                'image/jpeg',
                'image/png',
                'image/webp',
                'image/svg+xml',
                'image/gif',
                'image/x-icon',
                'image/vnd.microsoft.icon',
                'application/pdf'
            ];
            if (!in_array($mime, $allowedServeMimes, true)) {
                $mime = 'application/octet-stream';
            }

            $binary = $row['file_data'];
            if ($binary === null && !empty($row['filename'])) {
                $diskPath = $uploadDir . basename($row['filename']);
                if (is_file($diskPath)) {
                    $binary = file_get_contents($diskPath);
                }
            }

            if ($binary === null) {
                http_response_code(404);
                exit;
            }

            if (ob_get_length()) ob_clean();
            header('Content-Type: ' . $mime);
            header('Content-Length: ' . strlen($binary));
            header('Cache-Control: public, max-age=31536000, immutable');
            header('X-Content-Type-Options: nosniff');
            if ($mime === 'image/svg+xml') {
                header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'");
            }
            echo $binary;
            exit;
        } catch (Exception $e) {
            http_response_code(500);
            exit;
        }
    }

    require_admin_auth();
    if (!$pdo) json_response(['success' => false, 'data' => []]);
    $stmt = $pdo->query("SELECT id, filename, original_name, mime_type, file_size, file_path, uploaded_by, created_at FROM media ORDER BY created_at DESC");
    $media = $stmt->fetchAll();
    json_response(['success' => true, 'data' => $media]);
}

// ------------------------------------------------------------------------------
// POST /api/media.php -> Store uploaded image binary inside MySQL LONGBLOB
// Supports multipart/form-data AND JSON base64 dataUrl payloads
// ------------------------------------------------------------------------------
if ($method === 'POST') {
    require_admin_auth();

    $maxSize = 10 * 1024 * 1024; // 10MB limit (compatible with Hostinger MySQL max_allowed_packet)
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif', 'pdf', 'ico'];
    $forbidden = ['php', 'phtml', 'php3', 'php4', 'php5', 'php7', 'phps', 'phar', 'cgi', 'pl', 'exe', 'sh', 'py', 'bash', 'js', 'html', 'htm'];
    $allowedMimes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/svg+xml',
        'image/gif',
        'application/pdf',
        'image/x-icon',
        'image/vnd.microsoft.icon',
        'image/ico'
    ];

    $binaryData = null;
    $originalName = '';
    $extension = '';
    $mimeType = '';

    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (!empty($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES['file'];
        if ($file['size'] > $maxSize) {
            json_response(['success' => false, 'error' => 'File size exceeds 10MB limit'], 400);
        }

        $originalName = basename($file['name']);
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        if (in_array($extension, $forbidden, true)) {
            log_audit_event('SECURITY_BLOCKED_UPLOAD', "Attempted upload of dangerous extension: $extension");
            json_response(['success' => false, 'error' => 'Executable or scripted file types are strictly prohibited.'], 403);
        }

        if (!in_array($extension, $allowedExtensions, true)) {
            json_response(['success' => false, 'error' => 'Only images (JPG, PNG, WEBP, SVG, GIF, ICO) and PDF documents are permitted.'], 400);
        }

        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if ($extension === 'ico' && in_array($mimeType, ['application/octet-stream', 'image/x-icon', 'image/vnd.microsoft.icon'], true)) {
            $mimeType = 'image/x-icon';
        } elseif (!in_array($mimeType, $allowedMimes, true)) {
            json_response(['success' => false, 'error' => "Disallowed MIME type: $mimeType"], 400);
        }

        $binaryData = file_get_contents($file['tmp_name']);
    } elseif (stripos($contentType, 'application/json') !== false) {
        $in = get_json_input();
        $dataUrl = $in['dataUrl'] ?? ($in['base64'] ?? '');
        if (!is_string($dataUrl) || !preg_match('/^data:([a-zA-Z0-9\/+.-]+);base64,(.+)$/s', $dataUrl, $m)) {
            json_response(['success' => false, 'error' => 'Invalid base64 media upload payload.'], 400);
        }
        $mimeType = strtolower($m[1]);
        if (!in_array($mimeType, $allowedMimes, true)) {
            json_response(['success' => false, 'error' => "Disallowed MIME type: $mimeType"], 400);
        }
        $binaryData = base64_decode($m[2], true);
        if ($binaryData === false || strlen($binaryData) > $maxSize) {
            json_response(['success' => false, 'error' => 'Invalid or oversized file data (max 10MB).'], 400);
        }
        $extMap = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/svg+xml' => 'svg',
            'image/gif' => 'gif',
            'application/pdf' => 'pdf',
            'image/x-icon' => 'ico',
            'image/vnd.microsoft.icon' => 'ico'
        ];
        $extension = $extMap[$mimeType] ?? 'png';
        $originalName = basename($in['originalName'] ?? ('upload_' . time() . '.' . $extension));
    } else {
        $errorCode = $_FILES['file']['error'] ?? 'NO_FILE';
        json_response(['success' => false, 'error' => "Upload error (Code: $errorCode)"], 400);
    }

    if ($binaryData === false || $binaryData === null || strlen($binaryData) === 0) {
        json_response(['success' => false, 'error' => 'Uploaded file is empty.'], 400);
    }

    // Strict SVG sanitization against embedded XSS / scripts
    if ($extension === 'svg' || $mimeType === 'image/svg+xml') {
        if (preg_match('/<script|javascript:|on[a-z]+\s*=|xlink:href\s*=\s*["\']javascript:/i', $binaryData)) {
            log_audit_event('SECURITY_BLOCKED_SVG', "Malicious SVG payload rejected");
            json_response(['success' => false, 'error' => 'SVG file contains prohibited active scripts or events.'], 400);
        }
    }

    $safeName = 'tc_' . time() . '_' . bin2hex(random_bytes(6)) . '.' . $extension;
    $fileSize = strlen($binaryData);

    // Optional disk cache inside /uploads/ if writable
    $destination = $uploadDir . $safeName;
    if (@file_put_contents($destination, $binaryData) !== false) {
        @chmod($destination, 0644);
    }

    $publicUrl = '/uploads/' . $safeName;
    $mediaId = null;

    if ($pdo) {
        try {
            ensure_media_blob_column($pdo);
            $stmt = $pdo->prepare("INSERT INTO media (filename, original_name, mime_type, file_size, file_path, file_data, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $safeName,
                $originalName,
                $mimeType,
                $fileSize,
                $publicUrl,
                $binaryData,
                $_SESSION['tc_admin_username'] ?? 'admin'
            ]);
            $mediaId = (int)$pdo->lastInsertId();
            if ($mediaId > 0) {
                $publicUrl = '/api/media.php?id=' . $mediaId;
                $upd = $pdo->prepare("UPDATE media SET file_path = ? WHERE id = ?");
                $upd->execute([$publicUrl, $mediaId]);
            }
        } catch (Exception $e) {
            error_log('Media DB Insert error: ' . $e->getMessage());
            json_response(['success' => false, 'error' => 'Database error while storing media asset.'], 500);
        }
    }

    log_audit_event('MEDIA_UPLOADED', "Uploaded $safeName ($originalName) to SQL storage");

    json_response([
        'success'      => true,
        'id'           => $mediaId,
        'url'          => $publicUrl,
        'filename'     => $safeName,
        'originalName' => $originalName,
        'mimeType'     => $mimeType,
        'fileSize'     => $fileSize
    ]);
}

// ------------------------------------------------------------------------------
// DELETE /api/media.php?id=<id> -> Delete SQL media record & cached disk copy
// ------------------------------------------------------------------------------
if ($method === 'DELETE') {
    require_admin_auth();
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    if ($id <= 0 || !$pdo) {
        json_response(['success' => false, 'error' => 'Missing valid media ID'], 400);
    }

    $stmt = $pdo->prepare("SELECT filename FROM media WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $row = $stmt->fetch();

    if ($row && !empty($row['filename'])) {
        $diskPath = $uploadDir . basename($row['filename']);
        if (is_file($diskPath)) {
            @unlink($diskPath);
        }
    }

    $del = $pdo->prepare("DELETE FROM media WHERE id = ?");
    $del->execute([$id]);

    log_audit_event('MEDIA_DELETED', "Deleted media asset ID $id");
    json_response(['success' => true, 'message' => 'Media asset deleted from SQL storage']);
}

json_response(['success' => false, 'error' => 'Method not allowed'], 405);
