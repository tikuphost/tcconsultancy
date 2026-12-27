# Deploying TC Consultancy to Hostinger Business Shared Hosting

This project is fully configured and optimized for **Hostinger Business Shared Hosting** (LiteSpeed / Apache Web Server with hPanel).

---

## What We Have Configured for Hostinger
1. **`public/.htaccess`**: Automatically included in the `dist` build with:
   - Client-side Single Page Application (SPA) routing (prevents 404 on page reload/direct links).
   - LiteSpeed ES module MIME type definitions (`application/javascript` for `.js` and `.mjs`) preventing module script execution blockages.
   - Gzip / Deflate compression for ultra-fast asset loading.
   - Browser caching: 1-year immutable caching on hashed assets (`/assets/*`), and `no-cache` on `index.html` to prevent visitors getting stuck on older cached versions.
   - Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
2. **Anti-Freeze Watchdog in `index.html`**:
   - A resilient pre-hydration script that prevents the browser from staying frozen on the splash screen if a network hiccup or stale browser cache occurs, offering instant "Reload" and "Clear Cache & Reset" options.
3. **SEO Assets**:
   - Branded SVG favicon (`favicon.svg`).
   - `robots.txt` and `sitemap.xml` ready for Google search indexing.
4. **Base Path Configuration (`vite.config.ts`)**:
   - Configured with clean root base `/` suitable for `public_html` deployment.
5. **Node.js Server (`server.js`)**:
   - Ready to run if you choose Hostinger's Node.js Web App feature in hPanel.

---

## Method 1: Static SPA Deployment (Recommended & Fastest)

Hostinger Business Shared Hosting runs **LiteSpeed Web Server**, which serves static Single Page Applications with maximum speed and automated LiteSpeed Caching.

### Step 1: Build the production bundle
On your local machine or terminal, run:
```bash
npm run build
```
This generates the optimized `dist/` directory containing:
```
dist/
├── .htaccess       <-- Crucial for routing & LiteSpeed MIME types
├── index.html      <-- Main HTML entry point
├── favicon.svg     <-- Site favicon
├── robots.txt      <-- SEO crawl rules
├── sitemap.xml     <-- Sitemap
└── assets/         <-- Compiled JS & CSS bundles
```

### Step 2: Upload to Hostinger
1. Log in to your **Hostinger hPanel** (`hpanel.hostinger.com`).
2. Go to **Websites** > click **Manage** next to your domain (`tcconsultancy.net`).
3. In the sidebar or dashboard, click **File Manager** (or connect via FTP using FileZilla).
4. Navigate to the **`public_html`** directory:
   - If there is a default Hostinger `default.php` file, delete or rename it.
   - **Tip:** In Hostinger File Manager top-right menu, ensure **Show Hidden Files** (dotfiles) is enabled so that `.htaccess` is visible.
5. Upload the **contents** of your local `dist/` folder directly into `public_html/`.
   *(Make sure `index.html` and `.htaccess` sit directly inside `public_html/`, not inside a subfolder named `dist`)*.

### Step 3: Verify File Permissions
Hostinger requires standard Linux permissions:
- Folders (`public_html`, `assets`): **755**
- Files (`index.html`, `.htaccess`, `.js`, `.css`): **644**
*(Hostinger File Manager sets these automatically on upload)*.

### Step 4: Test Your Website
Open `https://yourdomain.com` in your browser.
- Verify the home page loads smoothly.
- Test direct links, quotation calculator, and admin portal.

---

## Method 2: Hostinger Git Deployment (Continuous Deployment)

If your code is hosted on GitHub or GitLab:
1. In Hostinger hPanel, search for **Git** under the **Advanced** section.
2. Select your repository URL and branch (`main` or `master`).
3. Set the **Install Directory** to `public_html` or a build staging folder.
4. If building directly on Hostinger, ensure Node.js is enabled in SSH or use GitHub Actions to push the compiled `dist/` to your server via FTP.

---

## Method 3: Deploying with Hostinger Node.js Application Manager

Hostinger Business Shared Hosting includes Node.js application hosting via Passenger/LiteSpeed:

1. In Hostinger hPanel, go to **Advanced** > **Node.js**.
2. Click **Create Application**:
   - **Node.js version**: Choose `20.x` or `22.x`.
   - **Application root**: `tcconsultancy` (or your chosen directory).
   - **Application URL**: Select your domain.
   - **Application startup file**: `server.js`
3. Upload project files, run `npm install --production` and `npm run build`.
4. Click **Start Application** or **Restart**.
5. Test the health endpoint: `https://yourdomain.com/api/health`.

---

## Troubleshooting Common Hostinger Shared Hosting Questions

| Issue | Cause | Fix |
|---|---|---|
| **White screen or stuck on splash screen** | Browser cached old JS bundle hash or stale service worker | Click the "Clear Cache & Reset" button on the screen, or open Chrome DevTools > Application > Storage > Clear Site Data. Verify `.htaccess` has `no-cache` on `index.html`. |
| **404 Not Found when clicking reload on a subpage** | Missing `.htaccess` file in `public_html` | Ensure `.htaccess` is uploaded into `public_html`. Enable "Show Hidden Files" in Hostinger File Manager. |
| **MIME type error: Expected JavaScript got text/plain** | Server not recognizing `.js` / `.mjs` | Our `.htaccess` explicitly registers `AddType application/javascript .js .mjs`. |
| **Changes not showing after upload** | Hostinger LiteSpeed Cache active | In Hostinger hPanel, go to **Advanced** > **LiteSpeed** and click **Flush Cache**. |
| **Mixed Content warning** | SSL Certificate not active | In hPanel, go to **Security** > **SSL** and click **Install SSL** (free Let's Encrypt). |
