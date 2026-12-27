<?php
/**
 * TC Consultancy FZC — Email Dispatch & Settings API
 * Hostinger Business Shared Hosting
 */

require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    require_admin_auth();

    $input = get_json_input();
    $action = $input['action'] ?? 'test';

    if ($action === 'test') {
        $recipient = filter_var($input['recipient'] ?? '', FILTER_VALIDATE_EMAIL);
        if (!$recipient) {
            json_response(['success' => false, 'error' => 'Please provide a valid test email address.'], 400);
        }

        $subject = 'TC Consultancy — Hostinger Mail Delivery Test';
        $body = "This is a verification email from TC Consultancy FZC.\n\n"
              . "Server: Hostinger Business Shared Hosting\n"
              . "Time: " . date('Y-m-d H:i:s T') . "\n"
              . "Domain: https://tcconsultancy.in/\n\n"
              . "If you are reading this, mail dispatch is properly configured!";

        $headers = "From: noreply@tcconsultancy.in\r\n"
                 . "Reply-To: info@tcconsultancy.net\r\n"
                 . "X-Mailer: PHP/" . phpversion();

        $sent = @mail($recipient, $subject, $body, $headers);

        if ($sent) {
            log_audit_event('TEST_EMAIL_SENT', "Test email transmitted to $recipient");
            json_response(['success' => true, 'message' => "Test email successfully dispatched to $recipient"]);
        } else {
            json_response(['success' => false, 'error' => 'PHP mail() dispatch failed. Check Hostinger mail configuration.'], 500);
        }
    }
}

json_response(['success' => false, 'error' => 'Method not allowed'], 405);
