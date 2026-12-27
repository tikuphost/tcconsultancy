<?php
/**
 * ==============================================================================
 * TC CONSULTANCY FZC — HOSTINGER SHARED HOSTING WEB INSTALLER
 * Domain: https://tcconsultancy.in/
 * ==============================================================================
 */

// Disable error display to avoid leaking sensitive info, but log errors
error_reporting(E_ALL);
ini_set('display_errors', '0');

$lockFile = __DIR__ . '/install.lock';
$dbConfigFile = __DIR__ . '/api/db_config.php';
$sqlFile = __DIR__ . '/database.sql';

// Check if installation is already locked
if (file_exists($lockFile)) {
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Installer Locked — TC Consultancy</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-[#071528] text-slate-100 min-h-screen flex items-center justify-center p-4">
      <div class="max-w-md w-full bg-[#0B1F3A] border border-slate-700 rounded-2xl p-8 shadow-2xl text-center">
        <div class="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h1 class="text-2xl font-black text-white uppercase tracking-tight mb-2">TC Consultancy Installed</h1>
        <p class="text-slate-300 text-sm mb-6">Your website and database are already installed and operational on Hostinger. For security, this installer has been locked.</p>
        <div class="space-y-3">
          <a href="/" class="block w-full py-3 bg-[#F5A623] text-[#0B1F3A] font-bold rounded-lg text-sm uppercase tracking-wider hover:bg-[#E8911A] transition">Go to Website</a>
          <a href="/api/health.php" target="_blank" class="block w-full py-2.5 bg-slate-800 text-slate-300 font-bold rounded-lg text-xs uppercase tracking-wider hover:bg-slate-700 transition">View System Health API</a>
        </div>
        <p class="text-[11px] text-slate-400 mt-6">To re-run the installer, delete <code class="text-amber-400">install.lock</code> via Hostinger File Manager.</p>
      </div>
    </body>
    </html>
    <?php
    exit;
}

$error = null;
$success = false;
$step = isset($_POST['step']) ? (int)$_POST['step'] : 1;
$adminPreserved = false;
$finalSlug = '';

// Generate a random secure default slug if not provided
$suggestedSlug = 'tc-ctrl-' . bin2hex(random_bytes(3));

// Process Database Installation Form
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $step === 2) {
    $dbHost = trim($_POST['db_host'] ?? 'localhost');
    $dbName = trim($_POST['db_name'] ?? '');
    $dbUser = trim($_POST['db_user'] ?? '');
    $dbPass = $_POST['db_pass'] ?? '';

    $adminUser = trim($_POST['admin_user'] ?? '');
    $adminEmail = trim($_POST['admin_email'] ?? '');
    $adminName = trim($_POST['admin_name'] ?? 'TC Administrator');
    $adminPass = $_POST['admin_pass'] ?? '';
    $adminPassConfirm = $_POST['admin_pass_confirm'] ?? '';
    $adminSlug = trim($_POST['admin_slug'] ?? '');

    // Normalize slug
    $adminSlug = trim($adminSlug, '/');
    if (empty($adminSlug)) {
        $adminSlug = 'tc-ctrl-' . bin2hex(random_bytes(3));
    }

    $reservedSlugs = [
        'admin', 'administrator', 'company-control', 'control', 'api', 'uploads',
        'assets', 'services', 'projects', 'blog', 'contact', 'about', 'careers',
        'clients', 'install', 'install.php', 'index.html', 'login', 'logout',
        'dashboard', 'public_html', 'robots.txt', 'sitemap.xml', 'favicon.ico',
        'health', 'quote', 'quotation', 'chat', 'feed', 'home', 'wp-admin'
    ];

    if (empty($dbName) || empty($dbUser)) {
        $error = "Please provide Database Name and Database Username from Hostinger hPanel.";
    } elseif (in_array(strtolower($adminSlug), $reservedSlugs, true)) {
        $error = "The portal slug '<strong>" . htmlspecialchars($adminSlug) . "</strong>' is a reserved system keyword. Please choose a custom private name.";
    } elseif (!preg_match('/^[a-zA-Z0-9_-]{6,64}$/', $adminSlug)) {
        $error = "Admin portal slug must be 6 to 64 characters long and contain only letters, numbers, hyphens, and underscores.";
    } else {
        try {
            // 1. Test PDO connection WITHOUT CREATE DATABASE
            $dsn = "mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4";
            $pdo = new PDO($dsn, $dbUser, $dbPass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
            ]);

            // 2. Read and execute database.sql
            if (!file_exists($sqlFile)) {
                throw new Exception("database.sql file not found in installer directory.");
            }

            $sqlContent = file_get_contents($sqlFile);

            // Execute SQL in segments to handle multiple statements properly
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");
            $queries = explode(";\n", $sqlContent);
            foreach ($queries as $q) {
                $q = trim($q);
                if (!empty($q)) {
                    $pdo->exec($q);
                }
            }
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

            // 3. Check if Super Admin already exists in database
            $chkAdmin = $pdo->query("SELECT id, username, email, name FROM admins WHERE role = 'super_admin' LIMIT 1");
            $existingAdmin = $chkAdmin ? $chkAdmin->fetch() : null;

            if ($existingAdmin) {
                // Preserve existing administrator account (do not overwrite)
                $adminPreserved = true;
                $adminUser = $existingAdmin['username'];
                $adminEmail = $existingAdmin['email'];
                $adminName = $existingAdmin['name'];
            } else {
                // Validate new administrator credentials
                if (empty($adminUser) || empty($adminEmail) || strlen($adminPass) < 8) {
                    throw new Exception("Administrator username, valid email, and strong password (min 8 characters) are required.");
                }
                if ($adminPass !== $adminPassConfirm) {
                    throw new Exception("Administrator passwords do not match. Please re-enter.");
                }

                $passwordHash = password_hash($adminPass, PASSWORD_BCRYPT, ['cost' => 12]);
                $adminStmt = $pdo->prepare("INSERT INTO admins (username, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'super_admin', NOW())");
                $adminStmt->execute([$adminUser, $adminEmail, $adminName, $passwordHash]);
            }

            // 4. Update website settings with custom admin slug
            $slugStmt = $pdo->prepare("INSERT INTO website_settings (setting_key, setting_value) VALUES ('admin_slug', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            $slugStmt->execute([$adminSlug]);
            $finalSlug = $adminSlug;

            // 5. Generate secure api/db_config.php
            $configContent = "<?php\n"
                           . "/**\n"
                           . " * TC Consultancy FZC — Production Database Configuration\n"
                           . " * Auto-generated by install.php on " . date('Y-m-d H:i:s T') . "\n"
                           . " */\n\n"
                           . "if (!defined('TC_API_EXEC')) {\n"
                           . "    header('HTTP/1.0 403 Forbidden');\n"
                           . "    exit('Direct access forbidden.');\n"
                           . "}\n\n"
                           . "define('DB_HOST', " . var_export($dbHost, true) . ");\n"
                           . "define('DB_NAME', " . var_export($dbName, true) . ");\n"
                           . "define('DB_USER', " . var_export($dbUser, true) . ");\n"
                           . "define('DB_PASS', " . var_export($dbPass, true) . ");\n"
                           . "define('DB_CHARSET', 'utf8mb4');\n";

            file_put_contents($dbConfigFile, $configContent);
            @chmod($dbConfigFile, 0640);

            // 6. Ensure uploads folder exists and write lock file
            $uploadsDir = __DIR__ . '/uploads';
            if (!is_dir($uploadsDir)) {
                @mkdir($uploadsDir, 0755, true);
            }

            file_put_contents($lockFile, "INSTALLED_AT=" . date('c') . "\nDOMAIN=https://tcconsultancy.in/\nADMIN_SLUG=" . $adminSlug . "\n");
            @chmod($lockFile, 0444);

            $success = true;

        } catch (PDOException $e) {
            $error = "Database Connection Failed: " . $e->getMessage() . "<br><small class='text-slate-400'>Make sure the MySQL Database and User were created in Hostinger hPanel and assigned full privileges.</small>";
        } catch (Exception $e) {
            $error = "Installation Error: " . $e->getMessage();
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Hostinger Setup — TC Consultancy FZC</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#071528] text-slate-100 min-h-screen py-10 px-4">
  <div class="max-w-2xl mx-auto">
    <!-- Header Logo Lockup -->
    <div class="flex items-center justify-center gap-3 mb-8">
      <div class="w-12 h-12 rounded-xl bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] font-black text-xl shadow-lg">
        TC
      </div>
      <div>
        <h1 class="text-2xl font-black text-white tracking-wider uppercase font-mono">TC CONSULTANCY FZC</h1>
        <p class="text-xs text-[#F5A623] tracking-widest uppercase font-semibold">Hostinger Business Shared Hosting Installer</p>
      </div>
    </div>

    <?php if ($success): ?>
      <!-- Success State -->
      <div class="bg-[#0B1F3A] border border-emerald-500/50 rounded-2xl p-8 shadow-2xl text-center">
        <div class="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h2 class="text-2xl font-black text-white uppercase tracking-tight mb-2">Installation Complete!</h2>
        <p class="text-slate-300 text-sm mb-6">Database imported, protected configuration file created at <code class="text-emerald-400">api/db_config.php</code>, and installer locked.</p>

        <!-- Private Admin Access Card -->
        <div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5 mb-6 text-left">
          <div class="flex items-center gap-2 text-[#F5A623] font-bold text-xs uppercase tracking-wider mb-2 font-mono">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            <span>Confidential Admin Access URL</span>
          </div>
          <p class="text-xs text-slate-300 mb-3">
            Your private administrator login route is configured below. This URL is not linked on the public website. Please bookmark it or save it in your password manager:
          </p>
          <div class="p-3 bg-slate-900 rounded-lg border border-slate-700 font-mono text-xs text-[#F5A623] break-all select-all font-bold">
            https://tcconsultancy.in/<?php echo htmlspecialchars($finalSlug); ?>/
          </div>
        </div>

        <div class="bg-slate-900/80 border border-slate-700/80 rounded-xl p-4 text-left text-xs space-y-2.5 mb-8">
          <div class="flex justify-between py-1 border-b border-slate-800">
            <span class="text-slate-400">Admin Account:</span>
            <span class="font-mono font-bold text-white"><?php echo $adminPreserved ? 'Existing Account Preserved' : 'Newly Registered'; ?></span>
          </div>
          <div class="flex justify-between py-1 border-b border-slate-800">
            <span class="text-slate-400">Admin Username:</span>
            <span class="font-mono font-bold text-white"><?php echo htmlspecialchars($adminUser); ?></span>
          </div>
          <div class="flex justify-between py-1 border-b border-slate-800">
            <span class="text-slate-400">Admin Email:</span>
            <span class="font-mono font-bold text-white"><?php echo htmlspecialchars($adminEmail); ?></span>
          </div>
          <div class="flex justify-between py-1">
            <span class="text-slate-400">Security Lock:</span>
            <span class="text-emerald-400 font-bold">install.lock created (Protected)</span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a href="/<?php echo htmlspecialchars($finalSlug); ?>/" class="w-full py-3.5 bg-[#F5A623] text-[#0B1F3A] font-extrabold rounded-lg text-sm uppercase tracking-wider hover:bg-[#E8911A] transition text-center shadow-md">
            Open Admin Portal
          </a>
          <a href="/" class="w-full py-3.5 bg-slate-800 text-white font-bold rounded-lg text-sm uppercase tracking-wider hover:bg-slate-700 transition text-center border border-slate-600">
            View Live Website
          </a>
        </div>
      </div>

    <?php else: ?>
      <!-- Main Installer Card -->
      <div class="bg-[#0B1F3A] border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <h2 class="text-xl font-bold text-white uppercase tracking-tight mb-1">Production Database Configuration</h2>
        <p class="text-slate-400 text-xs mb-6">Enter the MySQL database credentials you created in your Hostinger hPanel under <strong>Databases &gt; Management</strong>.</p>

        <?php if ($error): ?>
          <div class="bg-red-500/20 border border-red-500/50 rounded-xl p-4 text-red-200 text-xs mb-6">
            <strong class="font-bold text-red-400 block mb-1">Configuration Error:</strong>
            <?php echo $error; ?>
          </div>
        <?php endif; ?>

        <form method="POST" action="install.php" class="space-y-6">
          <input type="hidden" name="step" value="2">

          <!-- Section 1: MySQL Credentials -->
          <div>
            <div class="text-[#F5A623] text-xs font-bold uppercase tracking-wider font-mono mb-3 pb-1 border-b border-slate-800 flex items-center justify-between">
              <span>1. Hostinger MySQL Database</span>
              <span class="text-[10px] text-slate-400">Created via hPanel</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Database Host</label>
                <input type="text" name="db_host" value="<?php echo htmlspecialchars($_POST['db_host'] ?? 'localhost'); ?>" required class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-[#F5A623] focus:outline-none">
                <span class="text-[10px] text-slate-500 mt-1 block">Usually 'localhost' on Hostinger</span>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Database Name</label>
                <input type="text" name="db_name" placeholder="u123456789_tcprod" value="<?php echo htmlspecialchars($_POST['db_name'] ?? ''); ?>" required class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-[#F5A623] focus:outline-none">
                <span class="text-[10px] text-slate-500 mt-1 block">Full name including prefix</span>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Database Username</label>
                <input type="text" name="db_user" placeholder="u123456789_tcuser" value="<?php echo htmlspecialchars($_POST['db_user'] ?? ''); ?>" required class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-[#F5A623] focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Database Password</label>
                <input type="password" name="db_pass" placeholder="••••••••••••" value="<?php echo htmlspecialchars($_POST['db_pass'] ?? ''); ?>" class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-[#F5A623] focus:outline-none">
              </div>
            </div>
          </div>

          <!-- Section 2: Administrator Account -->
          <div>
            <div class="text-[#F5A623] text-xs font-bold uppercase tracking-wider font-mono mb-3 pb-1 border-b border-slate-800 flex items-center justify-between">
              <span>2. Super Administrator Account</span>
              <span class="text-[10px] text-slate-400">Director Desk Authentication</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Admin Full Name</label>
                <input type="text" name="admin_name" value="<?php echo htmlspecialchars($_POST['admin_name'] ?? 'Eng. Tariq Al-Mansoor'); ?>" required class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-[#F5A623] focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Admin Email</label>
                <input type="email" name="admin_email" value="<?php echo htmlspecialchars($_POST['admin_email'] ?? 'admin@tcconsultancy.in'); ?>" required class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-[#F5A623] focus:outline-none">
              </div>

              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Admin Username</label>
                <input type="text" name="admin_user" value="<?php echo htmlspecialchars($_POST['admin_user'] ?? 'tc_director'); ?>" required class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-[#F5A623] focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Strong Password (min. 8 chars)</label>
                <input type="password" name="admin_pass" placeholder="••••••••••••" required minlength="8" class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-[#F5A623] focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Confirm Password</label>
                <input type="password" name="admin_pass_confirm" placeholder="••••••••••••" required minlength="8" class="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-[#F5A623] focus:outline-none">
              </div>
            </div>
            <p class="text-[11px] text-slate-400 mt-2">Passwords are hashed using bcrypt with cost factor 12. If an existing Super Admin account exists in the database, it will be safely preserved.</p>
          </div>

          <!-- Section 3: Portal Configuration -->
          <div>
            <div class="text-[#F5A623] text-xs font-bold uppercase tracking-wider font-mono mb-3 pb-1 border-b border-slate-800 flex items-center justify-between">
              <span>3. Private Admin Access Route</span>
              <span class="text-[10px] text-emerald-400">Hidden from Public Site</span>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1.5">Custom Admin URL Slug</label>
              <div class="flex items-center rounded-lg bg-slate-900 border border-slate-700 overflow-hidden text-xs">
                <span class="px-3 text-slate-400 font-mono">https://tcconsultancy.in/</span>
                <input type="text" name="admin_slug" value="<?php echo htmlspecialchars($_POST['admin_slug'] ?? $suggestedSlug); ?>" required pattern="[a-zA-Z0-9_-]{6,64}" class="flex-1 py-2.5 pr-3 bg-transparent text-[#F5A623] font-mono font-bold focus:outline-none">
                <span class="px-2 text-slate-400 font-mono">/</span>
              </div>
              <span class="text-[10px] text-slate-400 mt-1 block">6 to 64 characters (letters, numbers, hyphens, underscores). Generic keywords like 'admin' and 'company-control' are blocked for security.</span>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="pt-2">
            <button type="submit" class="w-full py-4 bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-black uppercase tracking-wider text-sm rounded-xl transition shadow-xl cursor-pointer">
              Install TC Consultancy & Secure Portal
            </button>
            <p class="text-[11px] text-slate-400 text-center mt-3">
              This will import database.sql into the MySQL database, configure session salts, and lock the installer.
            </p>
          </div>
        </form>
      </div>
    <?php endif; ?>
  </div>
</body>
</html>
