<?php
/**
 * TC Consultancy FZC — Enquiries & RFQ Quotations API
 * Hostinger Business Shared Hosting
 * Processes instant proposals and RFQ pipeline in MySQL
 */

require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    require_admin_auth();
    if (!$pdo) json_response(['success' => false, 'data' => []]);

    $stmt = $pdo->query("SELECT * FROM quotations ORDER BY created_at DESC");
    $rows = $stmt->fetchAll();

    $quotations = array_map(function($r) {
        return [
            'id'              => $r['id'],
            'rfqNumber'       => $r['rfq_number'],
            'customerName'    => $r['customer_name'],
            'companyName'     => $r['company_name'],
            'email'           => $r['email'],
            'phone'           => $r['phone'],
            'projectTitle'    => $r['project_title'],
            'projectLocation' => $r['project_location'],
            'sector'          => $r['sector'],
            'status'          => $r['status'],
            'dateIssued'      => $r['date_issued'],
            'validUntil'      => $r['valid_until'],
            'items'           => !empty($r['items_json']) ? json_decode($r['items_json'], true) : [],
            'subtotalAED'     => (float)$r['subtotal_aed'],
            'discountPercent' => (float)$r['discount_percent'],
            'vatPercent'      => (float)$r['vat_percent'],
            'totalAED'        => (float)$r['total_aed'],
            'notes'           => $r['notes']
        ];
    }, $rows);

    json_response(['success' => true, 'data' => $quotations]);
}

if ($method === 'POST') {
    $input = get_json_input();
    if (empty($input)) $input = $_POST;

    $action = $input['action'] ?? ($_GET['action'] ?? '');
    if ($action === 'update_quote') {
        require_admin_auth();
        $id = $input['id'] ?? '';
        if (empty($id)) {
            json_response(['success' => false, 'error' => 'Missing Quote ID'], 400);
        }
        if ($pdo) {
            $stmt = $pdo->prepare("UPDATE quotations SET 
                items_json = ?, 
                subtotal_aed = ?, 
                discount_percent = ?, 
                vat_percent = ?, 
                total_aed = ?, 
                status = COALESCE(?, status), 
                notes = COALESCE(?, notes) 
                WHERE id = ?");
            $stmt->execute([
                isset($input['items']) ? json_encode($input['items']) : null,
                floatval($input['subtotalAED'] ?? 0),
                floatval($input['discountPercent'] ?? 0),
                floatval($input['vatPercent'] ?? 5),
                floatval($input['totalAED'] ?? 0),
                $input['status'] ?? null,
                $input['adminPricingNotes'] ?? ($input['notes'] ?? null),
                $id
            ]);
            log_audit_event('QUOTE_PRICED', "Quotation $id custom pricing updated by admin");
        }
        json_response(['success' => true, 'message' => 'Quotation updated successfully']);
    }

    $customerName    = sanitize_string($input['customerName'] ?? '');
    $email           = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
    $companyName     = sanitize_string($input['companyName'] ?? 'Independent Client');
    $phone           = sanitize_string($input['phone'] ?? '+971 50 000 0000');
    $projectTitle    = sanitize_string($input['projectTitle'] ?? '');
    $projectLocation = sanitize_string($input['projectLocation'] ?? 'Dubai, UAE');
    $sector          = sanitize_string($input['sector'] ?? 'Real Estate & Development');
    $notes           = sanitize_string($input['notes'] ?? 'Prepared under ISO 9001:2015 engineering standards.');
    $items           = is_array($input['items'] ?? null) ? $input['items'] : [];
    $subtotalAED     = floatval($input['subtotalAED'] ?? 0);
    $discountPercent = floatval($input['discountPercent'] ?? 0);
    $vatPercent      = floatval($input['vatPercent'] ?? 5);
    $totalAED        = floatval($input['totalAED'] ?? 0);

    if (empty($customerName) || !$email || empty($projectTitle)) {
        json_response([
            'success' => false,
            'error'   => 'Please provide required fields (Name, valid Email, and Project Title).'
        ], 422);
    }

    $id = !empty($input['id']) ? $input['id'] : 'rfq-' . time();
    $rfqNumber = !empty($input['rfqNumber']) ? $input['rfqNumber'] : ('TCC-RFQ-' . date('Y') . '-' . rand(100, 999));
    $dateIssued = date('Y-m-d');
    $validUntil = date('Y-m-d', strtotime('+30 days'));

    if ($pdo) {
        $stmt = $pdo->prepare("INSERT INTO quotations (id, rfq_number, customer_name, company_name, email, phone, project_title, project_location, sector, status, date_issued, valid_until, items_json, subtotal_aed, discount_percent, vat_percent, total_aed, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE status=VALUES(status), notes=VALUES(notes)");
        $stmt->execute([
            $id,
            $rfqNumber,
            $customerName,
            $companyName,
            $email,
            $phone,
            $projectTitle,
            $projectLocation,
            $sector,
            $dateIssued,
            $validUntil,
            json_encode($items),
            $subtotalAED,
            $discountPercent,
            $vatPercent,
            $totalAED,
            $notes
        ]);
        log_audit_event('RFQ_SUBMITTED', "Quotation $rfqNumber from $customerName ($companyName)");
    }

    json_response([
        'success'   => true,
        'id'        => $id,
        'rfqNumber' => $rfqNumber,
        'message'   => "RFQ {$rfqNumber} registered successfully! Our Sharjah commercial team will contact you shortly."
    ]);
}

if ($method === 'PUT') {
    require_admin_auth();
    $input = get_json_input();
    $id = $input['id'] ?? '';
    $status = $input['status'] ?? '';

    if (empty($id) || empty($status)) {
        json_response(['success' => false, 'error' => 'Missing ID or Status'], 400);
    }

    $stmt = $pdo->prepare("UPDATE quotations SET status = ? WHERE id = ?");
    $stmt->execute([$status, $id]);
    log_audit_event('RFQ_STATUS_UPDATED', "Quotation $id updated to $status");

    json_response(['success' => true, 'message' => "Quotation status updated to $status"]);
}

json_response(['success' => false, 'error' => 'Method not allowed'], 405);
