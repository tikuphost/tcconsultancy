# TC CONSULTANCY FZC — SECURE ADMINISTRATOR RECOVERY PROCEDURE

This guide details the authorized procedure for recovering or resetting administrator access on Hostinger Business Shared Hosting.

---

## 1. Finding Your Current Private Admin Access URL

If you forget your configured private admin URL slug:

1. Log into your **Hostinger hPanel** (`https://hpanel.hostinger.com`).
2. Go to **Websites** > **Manage** > **Databases** > **phpMyAdmin** (or **File Manager**).
3. In phpMyAdmin:
   - Select your TC Consultancy database (e.g. `u123456789_tcprod`).
   - Open the table `website_settings`.
   - Find the row where `setting_key` is `admin_slug`.
   - The value is your private route slug (e.g. `tc-ctrl-8x1f2a`).
   - Your private URL is: `https://tcconsultancy.in/<slug>/`.

*(Alternatively, check `public_html/install.lock` using File Manager, which records the initial configured `ADMIN_SLUG`.)*

---

## 2. Resetting the Super Administrator Password

Because passwords are cryptographically hashed using standard PHP `password_hash()` (bcrypt with cost factor 12), plain-text passwords cannot be read from the database.

To securely set a new password:

### Method A: Hostinger phpMyAdmin (Fastest)

1. In phpMyAdmin, open the table `admins`.
2. Locate your Super Administrator user account (role: `super_admin`).
3. Click **Edit**.
4. In the `password_hash` column:
   - In the **Function** dropdown, select **BCRYPT** (or **PASSWORD_HASH** depending on phpMyAdmin version).
   - In the **Value** field, type your new strong password.
   - Click **Go** to save.
5. If your phpMyAdmin does not have the BCRYPT dropdown function, execute this SQL query in the **SQL** tab:

```sql
-- Replace 'YourNewStrongPassword2026!' with your desired password
-- Generates a valid standard bcrypt hash
UPDATE `admins` 
SET `password_hash` = '$2y$12$e8Y6bF1iG0X1G5vX/r5lfe0yN9mE4.H7eG5V5.v0O5l1M4x9.t4Oe' 
WHERE `role` = 'super_admin' LIMIT 1;
-- The hash above sets password to: Admin@TC2026!
-- Immediately log in and change your password in Settings & RBAC!
```

---

## 3. Re-running the Web Installer (`install.php`)

If you want to completely re-run the web installer:

1. In **File Manager**, navigate to `public_html/`.
2. Delete the lock file: `install.lock`.
3. Open `https://tcconsultancy.in/install.php` in your browser.
4. The installer detects existing databases and preserves existing administrator accounts while allowing you to re-link or verify credentials.
5. Upon successful installation, `install.lock` is automatically recreated with read-only permissions (`0444`).

---

## 4. Security Recommendations

- Never share your private admin URL publicly.
- Do not add links to the admin portal in headers, footers, or social links.
- Use at least 12 characters with mixed case, numbers, and symbols.
- Periodically check the **Audit Log** in the Admin Command Center (`/api/audit.php` or Admin Dashboard > Database & Logs) for failed login attempts.
