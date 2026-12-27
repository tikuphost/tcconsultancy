<?php
/**
 * TC Consultancy FZC — Contact Message Submission API
 * Hostinger Business Shared Hosting
 * PDO Prepared Statements with Anti-XSS and Anti-Spam
 */

require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    require_admin_auth();
    if (!$pdo) json_response(['success' => false, 'data' => []]);
    $stmt = $pdo->query("SELECT * FROM contact_messages ORDER BY created_at DESC");
    $messages = $stmt->fetchAll();
    json_response(['success' => true, 'data' => $messages]);
}

if ($method !== 'POST') {
    json_response(['success' => false, 'error' => 'Method not allowed'], 405);
}

$input = get_json_input();
if (empty($input)) {
    $input = $_POST;
}

// Honeypot spam trap
if (!empty($input['website_hp'])) {
    // Silently pretend success to bots
    json_response(['success' => true, 'message' => 'Your inquiry has been received.']);
}

$fullName = sanitize_string($input['fullName'] ?? ($input['name'] ?? ''));
$email    = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$company  = sanitize_string($input['company'] ?? '');
$phone    = sanitize_string($input['phone'] ?? '');
$subject  = sanitize_string($input['subject'] ?? 'General Engineering Inquiry');
$message  = sanitize_string($input['message'] ?? '');

if (empty($fullName)) {
    json_response(['success' => false, 'error' => 'Please provide your full name.'], 422);
}

if (!$email) {
    json_response(['success' => false, 'error' => 'Please provide a valid email address.'], 422);
}

if (empty($message) || strlen($message) < 5) {
    json_response(['success' => false, 'error' => 'Please provide a detailed inquiry message.'], 422);
}

$ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '127.0.0.1';
$ua = isset($_SERVER['HTTP_USER_AGENT']) ? substr($_SERVER['HTTP_USER_AGENT'], 0, 255) : '';

if ($pdo) {
    try {
        $stmt = $pdo->prepare("INSERT INTO contact_messages (full_name, email, company, phone, subject, message, ip_address, user_agent, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'unread')");
        $stmt->execute([$fullName, $email, $company, $phone, $subject, $message, $ip, $ua]);
        $messageId = $pdo->lastInsertId();
    } catch (PDOException $e) {
        error_log('TC Contact DB Error: ' . $e->getMessage());
    }
}

// Optional Email Dispatch via PHP mail()
$toEmail = 'info@tcconsultancy.net';
$mailSubject = "New Inquiry from $fullName — TC Consultancy";
$mailBody = "You have received a new website inquiry on https://tcconsultancy.in/:\n\n"
          . "Name: $fullName\n"
          . "Email: $email\n"
          . "Company: " . ($company ?: 'N/A') . "\n"
          . "Phone: " . ($phone ?: 'N/A') . "\n"
          . "Subject: $subject\n"
          . "IP Address: $ip\n\n"
          . "Message:\n$message\n\n"
          . "--\nTC Consultancy FZC Automated Notification System";

$headers = "From: noreply@tcconsultancy.in\r\n"
         . "Reply-To: $email\r\n"
         . "X-Mailer: PHP/" . phpversion();

@mail($toEmail, $mailSubject, $mailBody, $headers);

json_response([
    'success' => true,
    'message' => 'Your message has been received by TC Consultancy FZC. Our team will respond shortly.',
    'id'      => isset($messageId) ? $messageId : null
]);
