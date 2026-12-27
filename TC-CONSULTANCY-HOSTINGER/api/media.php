<?php
/**
 * TC Consultancy FZC — Media Upload & Storage API
 * Hostinger Business Shared Hosting
 * Secure Uploads to /uploads/ with Whitelist Validation
 */

require_once __DIR__ . '/config.php';

$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0755, true);
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    require_admin_auth();
    if (!$pdo) json_response(['success' => false, 'data' => []]);
    $stmt = $pdo->query("SELECT * FROM media ORDER BY created_at DESC");
    $media = $stmt->fetchAll();
    json_response(['success' => true, 'data' => $media]);
}

if ($method === 'POST') {
    require_admin_auth();

    if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
        $errorCode = $_FILES['file']['error'] ?? 'NO_FILE';
        json_response(['success' => false, 'error' => "Upload error (Code: $errorCode)"], 400);
    }

    $file = $_FILES['file'];
    $maxSize = 10 * 1024 * 1024; // 10MB limit

    if ($file['size'] > $maxSize) {
        json_response(['success' => false, 'error' => 'File size exceeds 10MB limit'], 400);
    }

    $originalName = basename($file['name']);
    $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

    // Strict extension blacklist
    $forbidden = ['php', 'phtml', 'php3', 'php4', 'php5', 'php7', 'phps', 'phar', 'cgi', 'pl', 'exe', 'sh', 'py', 'bash', 'js', 'html', 'htm'];
    if (in_array($extension, $forbidden)) {
        log_audit_event('SECURITY_BLOCKED_UPLOAD', "Attempted upload of dangerous extension: $extension");
        json_response(['success' => false, 'error' => 'Executable or scripted file types are strictly prohibited.'], 403);
    }

    // Whitelist image & document extensions
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif', 'pdf', 'ico'];
    if (!in_array($extension, $allowedExtensions)) {
        json_response(['success' => false, 'error' => 'Only images (JPG, PNG, WEBP, SVG, GIF, ICO) and PDF documents are permitted.'], 400);
    }

    // Verify MIME type using finfo
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);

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

    // For ICO files finfo occasionally reports application/octet-stream or image/x-icon
    if ($extension === 'ico' && ($mimeType === 'application/octet-stream' || $mimeType === 'image/x-icon' || $mimeType === 'image/vnd.microsoft.icon')) {
        $mimeType = 'image/x-icon';
    } elseif (!in_array($mimeType, $allowedMimes)) {
        json_response(['success' => false, 'error' => "Disallowed MIME type: $mimeType"], 400);
    }

    // Strict SVG sanitization against embedded XSS / scripts
    if ($extension === 'svg') {
        $svgContent = file_get_contents($file['tmp_name']);
        if (preg_match('/<script|javascript:|on[a-z]+\s*=|xlink:href\s*=\s*["\']javascript:/i', $svgContent)) {
            log_audit_event('SECURITY_BLOCKED_SVG', "Malicious SVG payload rejected");
            json_response(['success' => false, 'error' => 'SVG file contains prohibited active scripts or events.'], 400);
        }
    }

    // Generate collision-free sanitized filename
    $safeName = 'tc_' . time() . '_' . bin2hex(random_bytes(6)) . '.' . $extension;
    $destination = $uploadDir . $safeName;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        json_response(['success' => false, 'error' => 'Failed to store file in uploads directory.'], 500);
    }

    // Set safe permissions
    @chmod($destination, 0644);

    $publicUrl = '/uploads/' . $safeName;

    if ($pdo) {
        try {
            $stmt = $pdo->prepare("INSERT INTO media (filename, original_name, mime_type, file_size, file_path, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $safeName,
                $originalName,
                $mimeType,
                $file['size'],
                $publicUrl,
                $_SESSION['tc_admin_username'] ?? 'admin'
            ]);
        } catch (Exception $e) {
            error_log('Media DB Insert error: ' . $e->getMessage());
        }
    }

    log_audit_event('MEDIA_UPLOADED', "Uploaded $safeName ($originalName)");

    json_response([
        'success'      => true,
        'url'          => $publicUrl,
        'filename'     => $safeName,
        'originalName' => $originalName,
        'mimeType'     => $mimeType,
        'fileSize'     => $file['size']
    ]);
}

json_response(['success' => false, 'error' => 'Method not allowed'], 405);
