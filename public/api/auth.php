<?php
/**
 * TC Consultancy FZC — Admin Authentication API
 * Hostinger Business Shared Hosting
 * Session + password_hash() / password_verify()
 */

require_once __DIR__ . '/config.php';

$action = isset($_GET['action']) ? $_GET['action'] : (isset($_POST['action']) ? $_POST['action'] : 'check');

// Check DB readiness
if (!$pdo) {
    // If database is not configured yet, return status
    json_response([
        'success'       => false,
        'authenticated' => false,
        'db_configured' => false,
        'message'       => 'Database not configured. Please complete /install.php.'
    ]);
}

switch ($action) {
    case 'check':
        if (is_admin_logged_in()) {
            json_response([
                'success'       => true,
                'authenticated' => true,
                'needsSetup'    => false,
                'user'          => [
                    'id'       => $_SESSION['tc_admin_id'],
                    'username' => $_SESSION['tc_admin_username'],
                    'name'     => $_SESSION['tc_admin_name'],
                    'email'    => $_SESSION['tc_admin_email'],
                    'role'     => $_SESSION['tc_admin_role']
                ]
            ]);
        } else {
            $adminCount = 0;
            try {
                $cntStmt = $pdo->query("SELECT COUNT(*) FROM admins");
                $adminCount = (int)$cntStmt->fetchColumn();
            } catch (Exception $e) {
                $adminCount = 0;
            }
            json_response([
                'success'       => true,
                'authenticated' => false,
                'needsSetup'    => ($adminCount === 0)
            ]);
        }
        break;

    case 'setup':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            json_response(['success' => false, 'error' => 'Method not allowed'], 405);
        }

        // Only allow initial setup when zero admin accounts exist
        $cntStmt = $pdo->query("SELECT COUNT(*) FROM admins");
        if ((int)$cntStmt->fetchColumn() > 0) {
            json_response(['success' => false, 'error' => 'An administrator account already exists. Please sign in.'], 403);
        }

        $input = get_json_input();
        $username = trim($input['username'] ?? '');
        $email = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
        $name = sanitize_string($input['name'] ?? 'Managing Director');
        $password = (string)($input['password'] ?? '');

        if (!preg_match('/^[a-zA-Z0-9_.-]{3,64}$/', $username)) {
            json_response(['success' => false, 'error' => 'Username must be 3-64 characters (letters, numbers, _, ., -).'], 400);
        }
        if (!$email) {
            json_response(['success' => false, 'error' => 'Please enter a valid administrator email address.'], 400);
        }
        if (strlen($password) < 8) {
            json_response(['success' => false, 'error' => 'Password must be at least 8 characters long.'], 400);
        }

        $passwordHash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
        $ins = $pdo->prepare("INSERT INTO admins (username, email, name, password_hash, role, created_at, last_login_at) VALUES (?, ?, ?, ?, 'super_admin', NOW(), NOW())");
        $ins->execute([$username, $email, $name ?: 'TC Administrator', $passwordHash]);
        $newId = (int)$pdo->lastInsertId();

        session_regenerate_id(true);
        $_SESSION['tc_admin_logged_in'] = true;
        $_SESSION['tc_admin_id']        = $newId;
        $_SESSION['tc_admin_username']  = $username;
        $_SESSION['tc_admin_name']      = $name ?: 'TC Administrator';
        $_SESSION['tc_admin_email']     = $email;
        $_SESSION['tc_admin_role']      = 'super_admin';

        log_audit_event('ADMIN_INITIAL_SETUP', "Initial Super Admin created: $username");

        json_response([
            'success'       => true,
            'authenticated' => true,
            'needsSetup'    => false,
            'message'       => 'Administrator account created and signed in.',
            'user'          => [
                'id'       => $newId,
                'username' => $username,
                'name'     => $_SESSION['tc_admin_name'],
                'email'    => $email,
                'role'     => 'super_admin'
            ]
        ]);
        break;

    case 'login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            json_response(['success' => false, 'error' => 'Method not allowed'], 405);
        }

        $input = get_json_input();
        $username = isset($input['username']) ? trim($input['username']) : (isset($_POST['username']) ? trim($_POST['username']) : '');
        $password = isset($input['password']) ? trim($input['password']) : (isset($_POST['password']) ? trim($_POST['password']) : '');

        if (empty($username) || empty($password)) {
            json_response(['success' => false, 'error' => 'Username and password are required'], 400);
        }

        $stmt = $pdo->prepare("SELECT * FROM admins WHERE username = ? OR email = ? LIMIT 1");
        $stmt->execute([$username, $username]);
        $admin = $stmt->fetch();

        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            log_audit_event('FAILED_LOGIN_ATTEMPT', "Username: $username");
            json_response(['success' => false, 'error' => 'Invalid credentials provided'], 401);
        }

        // Regenerate session id to protect against session fixation
        session_regenerate_id(true);

        $_SESSION['tc_admin_logged_in'] = true;
        $_SESSION['tc_admin_id']        = $admin['id'];
        $_SESSION['tc_admin_username']  = $admin['username'];
        $_SESSION['tc_admin_name']      = $admin['name'];
        $_SESSION['tc_admin_email']     = $admin['email'];
        $_SESSION['tc_admin_role']      = $admin['role'];

        // Update last login timestamp
        $upd = $pdo->prepare("UPDATE admins SET last_login_at = NOW() WHERE id = ?");
        $upd->execute([$admin['id']]);

        log_audit_event('ADMIN_LOGIN_SUCCESS', "User {$admin['username']} logged in");

        json_response([
            'success'       => true,
            'authenticated' => true,
            'message'       => 'Authentication successful',
            'user'          => [
                'id'       => $admin['id'],
                'username' => $admin['username'],
                'name'     => $admin['name'],
                'email'    => $admin['email'],
                'role'     => $admin['role']
            ]
        ]);
        break;

    case 'logout':
        $user = isset($_SESSION['tc_admin_username']) ? $_SESSION['tc_admin_username'] : 'admin';
        log_audit_event('ADMIN_LOGOUT', "User $user signed out");

        $_SESSION = [];
        if (ini_get("session.use_cookies")) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000,
                $params["path"], $params["domain"],
                $params["secure"], $params["httponly"]
            );
        }
        session_destroy();

        json_response([
            'success'       => true,
            'authenticated' => false,
            'message'       => 'Session terminated'
        ]);
        break;

    case 'change_password':
        require_admin_auth();

        $input = get_json_input();
        $currentPass = isset($input['current_password']) ? $input['current_password'] : '';
        $newPass = isset($input['new_password']) ? $input['new_password'] : '';

        if (strlen($newPass) < 8) {
            json_response(['success' => false, 'error' => 'New password must be at least 8 characters'], 400);
        }

        $stmt = $pdo->prepare("SELECT password_hash FROM admins WHERE id = ?");
        $stmt->execute([$_SESSION['tc_admin_id']]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($currentPass, $row['password_hash'])) {
            json_response(['success' => false, 'error' => 'Current password incorrect'], 400);
        }

        $newHash = password_hash($newPass, PASSWORD_BCRYPT, ['cost' => 12]);
        $upd = $pdo->prepare("UPDATE admins SET password_hash = ? WHERE id = ?");
        $upd->execute([$newHash, $_SESSION['tc_admin_id']]);

        log_audit_event('ADMIN_PASSWORD_CHANGED', "User {$_SESSION['tc_admin_username']} updated password");

        json_response(['success' => true, 'message' => 'Password changed successfully']);
        break;

    // --------------------------------------------------------------------------
    // PRIVATE ADMIN URL SLUG VERIFICATION & MANAGEMENT
    // --------------------------------------------------------------------------
    case 'verify_slug':
        // Rate limiting: protect against brute forcing admin URLs
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $ipKey = 'slug_rate_' . md5($ip);
        if (!isset($_SESSION[$ipKey])) {
            $_SESSION[$ipKey] = ['count' => 0, 'first_attempt' => time()];
        }
        if (time() - $_SESSION[$ipKey]['first_attempt'] > 60) {
            $_SESSION[$ipKey] = ['count' => 0, 'first_attempt' => time()];
        }
        $_SESSION[$ipKey]['count']++;
        if ($_SESSION[$ipKey]['count'] > 25) {
            json_response(['success' => false, 'error' => 'Too many requests. Please wait a minute.'], 429);
        }

        $input = get_json_input();
        $candidate = trim($input['slug'] ?? ($_GET['slug'] ?? ($_POST['slug'] ?? '')));
        // Strip leading/trailing slashes
        $candidate = trim($candidate, '/');

        if (empty($candidate)) {
            json_response(['success' => false, 'valid' => false, 'error' => 'Not Found'], 404);
        }

        $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'admin_slug' LIMIT 1");
        $stmt->execute();
        $row = $stmt->fetch();
        $configuredSlug = !empty($row['setting_value']) ? trim($row['setting_value'], '/') : 'tcdashboard';

        if (hash_equals($configuredSlug, $candidate)) {
            json_response(['success' => true, 'valid' => true]);
        } else {
            // Mitigate timing side-channels
            usleep(50000);
            json_response(['success' => false, 'valid' => false, 'error' => 'Not Found'], 404);
        }
        break;

    case 'get_admin_slug':
        require_admin_auth();
        $stmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'admin_slug' LIMIT 1");
        $stmt->execute();
        $row = $stmt->fetch();
        $slug = !empty($row['setting_value']) ? trim($row['setting_value'], '/') : 'tcdashboard';
        json_response([
            'success'    => true,
            'admin_slug' => $slug
        ]);
        break;

    case 'update_admin_slug':
        require_admin_auth();

        // Enforce Super Admin authorization
        if (empty($_SESSION['tc_admin_role']) || $_SESSION['tc_admin_role'] !== 'super_admin') {
            json_response(['success' => false, 'error' => 'Only Super Admin can change the admin portal URL slug.'], 403);
        }

        $input = get_json_input();
        $newSlug = trim($input['new_slug'] ?? '');
        $newSlug = trim($newSlug, '/');
        $currentPassword = $input['current_password'] ?? '';

        // Re-authenticate with current password
        if (empty($currentPassword)) {
            json_response(['success' => false, 'error' => 'Current administrator password is required to change security URL.'], 400);
        }

        $stmt = $pdo->prepare("SELECT password_hash FROM admins WHERE id = ?");
        $stmt->execute([$_SESSION['tc_admin_id']]);
        $adminRow = $stmt->fetch();

        if (!$adminRow || !password_verify($currentPassword, $adminRow['password_hash'])) {
            log_audit_event('SECURITY_SLUG_CHANGE_FAILED', "Failed reauthentication by {$_SESSION['tc_admin_username']}");
            json_response(['success' => false, 'error' => 'Current administrator password verification failed.'], 401);
        }

        // Strict allowlist validation: ^[a-zA-Z0-9_-]{6,64}$
        if (!preg_match('/^[a-zA-Z0-9_-]{6,64}$/', $newSlug)) {
            json_response(['success' => false, 'error' => 'Slug must be 6 to 64 characters long and contain only letters, numbers, hyphens, and underscores.'], 400);
        }

        // Reject reserved paths and conflicting routes
        $reserved = [
            'admin', 'administrator', 'company-control', 'control', 'api', 'uploads',
            'assets', 'services', 'projects', 'blog', 'contact', 'about', 'careers',
            'clients', 'install', 'install.php', 'index.html', 'login', 'logout',
            'dashboard', 'public_html', 'robots.txt', 'sitemap.xml', 'favicon.ico',
            'health', 'quote', 'quotation', 'chat', 'feed', 'home', 'wp-admin'
        ];

        if (in_array(strtolower($newSlug), $reserved, true)) {
            json_response(['success' => false, 'error' => "The slug '$newSlug' is a reserved system keyword. Please choose a different private path."], 400);
        }

        // Fetch old slug for audit log
        $oldStmt = $pdo->prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'admin_slug' LIMIT 1");
        $oldStmt->execute();
        $oldRow = $oldStmt->fetch();
        $oldSlug = $oldRow['setting_value'] ?? 'default';

        // Update in database
        $upd = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES ('admin_slug', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
        $upd->execute([$newSlug]);

        log_audit_event('ADMIN_SLUG_CHANGED', "Super Admin {$_SESSION['tc_admin_username']} updated admin access URL from '$oldSlug' to '$newSlug'");

        json_response([
            'success'    => true,
            'message'    => 'Admin access URL updated successfully.',
            'admin_slug' => $newSlug
        ]);
        break;

    default:
        json_response(['success' => false, 'error' => 'Unknown action'], 400);
}
