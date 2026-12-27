import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.env.GITHUB_ACTIONS === 'true') {
  console.log('GitHub Actions environment detected — skipping Hostinger zip packaging.');
  process.exit(0);
}

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const hostingerDir = path.join(rootDir, 'TC-CONSULTANCY-HOSTINGER');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    // Skip .nojekyll in Hostinger package as it's only for GitHub Pages
    if (entry.name === '.nojekyll') continue;

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('Packaging TC-CONSULTANCY-HOSTINGER production distribution...');

if (!fs.existsSync(distDir)) {
  console.error('Error: dist/ directory does not exist. Run "npm run build" first.');
  process.exit(1);
}

// Clean and recreate target folder
if (fs.existsSync(hostingerDir)) {
  fs.rmSync(hostingerDir, { recursive: true, force: true });
}
fs.mkdirSync(hostingerDir, { recursive: true });

// Copy compiled distribution
copyDirRecursive(distDir, hostingerDir);

// Write deployment guide directly inside folder
const guideContent = `================================================================================
TC CONSULTANCY FZC — HOSTINGER BUSINESS SHARED HOSTING DEPLOYMENT
Production Domain: https://tcconsultancy.in/
================================================================================

HOW TO DEPLOY TO HOSTINGER:

1. Log into your Hostinger hPanel (https://hpanel.hostinger.com).
2. Go to: Websites -> Manage -> Databases -> Management.
   - Create a new MySQL Database (e.g. u123456789_tcprod) and User (e.g. u123456789_tcuser).
   - Save the Database Name, Username, and Password.

3. Open File Manager:
   - Go to: Websites -> Manage -> File Manager.
   - Navigate into: public_html/
   - Note: Enable "Show Hidden Files" in File Manager settings to ensure .htaccess is visible.

4. Upload the CONTENTS of this "TC-CONSULTANCY-HOSTINGER" folder directly into public_html/:
   - Select all files and folders INSIDE this directory:
     * index.html
     * .htaccess
     * install.php
     * database.sql
     * robots.txt
     * sitemap.xml
     * favicon.svg
     * assets/
     * api/
     * uploads/
   - Upload them directly into public_html/ (NOT inside a subfolder).

5. Complete the 1-minute Web Setup:
   - Open your browser and visit:
     https://tcconsultancy.in/install.php
   - Enter your Hostinger MySQL Database Name, Username, and Password.
   - Enter your Super Administrator username, email, and strong password with confirmation.
   - Choose or accept the generated private Admin URL Slug (e.g. tc-ctrl-xxxx).
   - Click "Install TC Consultancy & Secure Portal".

6. Security & Admin Access:
   - Website is live at: https://tcconsultancy.in/
   - Access the hidden Admin Portal at your configured private URL:
     https://tcconsultancy.in/<your-private-slug>/
   - The public website does NOT display any visible links to the admin portal.
   - You can manage website logos, favicons, and update the private access slug in the "Branding & Identity" tab.
   - For password recovery on existing installs, refer to ADMIN_RECOVERY_GUIDE.md.
   - Test system health at: https://tcconsultancy.in/api/health.php

================================================================================
`;

fs.writeFileSync(path.join(hostingerDir, 'HOSTINGER_DEPLOYMENT_INSTRUCTIONS.txt'), guideContent);

console.log('✓ Successfully created TC-CONSULTANCY-HOSTINGER/ with all production files!');

// Generate TC-CONSULTANCY-HOSTINGER.zip automatically
try {
  const { execSync } = await import('child_process');
  const zipCmd = `python3 -c "import zipfile, os; z = zipfile.ZipFile('TC-CONSULTANCY-HOSTINGER.zip', 'w', zipfile.ZIP_DEFLATED); [z.write(os.path.join(r, f), os.path.relpath(os.path.join(r, f), 'TC-CONSULTANCY-HOSTINGER')) for r, d, files in os.walk('TC-CONSULTANCY-HOSTINGER') for f in files]; z.close(); print('✓ Generated TC-CONSULTANCY-HOSTINGER.zip successfully')"` ;
  execSync(zipCmd, { cwd: rootDir, stdio: 'inherit' });
} catch (e) {
  console.log('Note: Zip generation skipped or tool unavailable:', e.message);
}
