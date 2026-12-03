AVOWS JOB POST GENERATOR - WEBSITE PACKAGE
==========================================

WHAT THIS IS
  A static website (HTML + CSS + plain JavaScript + images + fonts).
  No server-side code, no database, no build step, no external CDN or API calls.
  Everything (slide drawing, PDF and JPG/ZIP export) runs in the visitor's browser;
  nothing the user types is sent to the server.

HOW TO INSTALL
  1. Unzip this package.
  2. Upload the contents of the "site" folder to any folder on your web server,
     for example  https://intranet.example.com/jobpost/
  3. Open that address in a browser. "index.html" is the start page.
  That's it. It works in a sub-folder; all paths are relative.

REQUIREMENTS
  - Serve it over http(s) from a web server. Do NOT open index.html directly from
    disk (file://): browsers then block the PDF/JPG export.
  - Standard MIME types: .html .css .js .png .jpg .woff2 (all common servers already do this).
  - Recommended: put it behind your company login (e.g. Microsoft Entra ID / SSO
    or IP restriction), because it is an internal tool with Avows brand templates.
  - Supported browsers: current Microsoft Edge, Google Chrome, Firefox.

UPDATING
  When a new version is sent, replace the whole folder with the new "site" folder.
  Ask users to refresh with Ctrl + F5 if they still see the old version.
  The current version number is in "site/version.txt".

CONTENTS OF "site"
  index.html        start page (the tool)
  handbook.html     recruiter handbook (opened from the "Handbook" button)
  css/style.css     styles
  js/app.js         all application logic (vanilla JavaScript)
  covers/ closings/ template.png   approved Avows slide templates
  handbook/         screenshots used in the handbook
  fonts/            Poppins font files (self-hosted, OFL licence included)
  favicon.png       browser tab icon
