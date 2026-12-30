# REKAN& PREVIEW PORTAL

**A better way to present our work.**

Private client-preview pages for REKAN& Studio. The portal uses Google Drive for document hosting, Netlify Functions for server-side APIs, and Netlify Blobs for persistent project records.

Production domain: `preview.rekanand.id`

## Repository layout

The application source currently lives in `rekan-preview-portal/`. Root-level Netlify and npm configuration files point to that folder so Netlify can build the repository from its root without moving or deleting the existing files.

- Frontend: `rekan-preview-portal/public/`
- Netlify Functions: `rekan-preview-portal/netlify/functions/`
- Persistent storage: Netlify Blobs store `rekan-previews`

## Local development

Requirements: Node.js 20 or newer and npm.

1. Install dependencies:
   ```bash
   npm install
   npm install --global netlify-cli
   ```
2. Create local environment variables:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env` and set:
   - `ADMIN_PASSWORD`: a long, unique admin password.
   - `SESSION_SECRET`: a cryptographically random secret with at least 32 bytes.
4. Start the local Netlify environment:
   ```bash
   npm run dev
   ```
5. Open:
   - Admin: http://localhost:8888/admin
   - Client preview: http://localhost:8888/<slug>

Generate a suitable session secret with:
```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Netlify Blobs local development may require linking the local project to a Netlify site. Follow the Netlify CLI prompt and use a development site; do not use production data for local testing.

## Netlify deployment

1. Create a **new Netlify site** and connect this repository. Do not attach it to the existing `rekanand.id` website.
2. Keep the Base directory empty (repository root). The root `netlify.toml` already sets the correct publish and Functions directories.
3. In Site configuration → Environment variables, add:
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
4. Use unique production values. Never use the example values from `.env.example`.
5. Deploy the site.
6. In Domain management, add `preview.rekanand.id` as a custom domain.
7. At the DNS provider for `rekanand.id`, create the CNAME record Netlify specifies for the new site. Do not guess the target; copy the value shown by Netlify.

## Before production use

- Confirm the Netlify deploy succeeds and all four Functions are deployed.
- Test admin login, session persistence, logout, project create/edit/delete, public preview, password-protected preview, and expiry behavior.
- Confirm Netlify Blobs is available to the deployed Functions.
- Keep Google Drive sharing permissions restricted to the intended audience where possible. A portal password does not secure a Drive file if its original sharing link is independently accessible.
- Hiding the portal download button does not guarantee that Google Drive's own download controls are disabled.

This repository does not include production credentials. Configure secrets only in Netlify environment variables (and local `.env`, which is ignored by Git).
