# Avows Job Post Generator

Internal tool for Avows recruiters to create on-brand job post carousels:
**cover → one info slide per role → closing**, downloaded as **PDF** or **JPG**, or posted straight to the recruiter's own LinkedIn profile (desktop app).

Installers are published under **Releases**; installed apps update themselves automatically.

## Project structure

| Path | What it is |
|---|---|
| `jobpost/` | The app itself (also works as a static website): `index.html`, `css/style.css`, `js/app.js` (plain JavaScript), `handbook.html`, slide templates in `covers/`, `closings/`, `template.png`, fonts in `fonts/` |
| `main.js`, `preload.js` | Windows desktop app (Electron): window, save dialogs, auto-update |
| `linkedin.js` | LinkedIn sign-in (OAuth 2.0) and posting the carousel PDF to the member's profile |
| `scripts/` | `release.js` (build + publish a GitHub release), `package-web.js` (website ZIP for internal hosting) |
| `build/` | App icon |
| `preview-revisi/` | Preview images of cover revisions |
| `*.bat` | One-click helpers: run without installing, rebuild, publish an update |
| `BACA-SAYA.txt` | Full how-to (install, publish updates, change designs) |

## Run locally

```bash
npm install
npm start          # or double-click JALANKAN-TANPA-INSTALL.bat
```

## Secret files (not in this repository)

These live only on the publishing laptop and are listed in `.gitignore`:

- `github-token.txt`: GitHub token used to publish releases
- `linkedin-app.txt`: LinkedIn app Client ID (line 1) and Client Secret (line 2), needed for the "Post to LinkedIn" feature
