// LinkedIn: login (OAuth 2.0, 3-legged) + posting carousel PDF ke profil pribadi recruiter.
// Berjalan di main process Electron (bukan di halaman), jadi kunci & token tidak bisa dibaca halaman.
// Kunci aplikasi: linkedin.json (dibuat saat build dari linkedin-app.txt) atau linkedin-app.txt saat uji.
// Token login disimpan terenkripsi (Windows DPAPI via safeStorage) di folder data aplikasi.
const { app, shell, safeStorage } = require('electron');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = 53682;
const REDIRECT = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = 'openid profile w_member_social';
const API_VERSION = '202609'; // header LinkedIn-Version (YYYYMM)

function creds() {
  const json = path.join(__dirname, 'linkedin.json');
  if (fs.existsSync(json)) return JSON.parse(fs.readFileSync(json, 'utf8'));
  const txt = path.join(__dirname, 'linkedin-app.txt');
  if (fs.existsSync(txt)) {
    const [clientId, clientSecret] = fs.readFileSync(txt, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return { clientId, clientSecret };
  }
  return null;
}

// ---------- penyimpanan sesi (terenkripsi) ----------
const sessionFile = () => path.join(app.getPath('userData'), 'linkedin-session.bin');
function saveSession(s) {
  const raw = Buffer.from(JSON.stringify(s), 'utf8');
  fs.writeFileSync(sessionFile(), safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(raw.toString('utf8')) : raw);
}
function loadSession() {
  try {
    const buf = fs.readFileSync(sessionFile());
    const txt = safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(buf) : buf.toString('utf8');
    const s = JSON.parse(txt);
    if (!s.token || Date.now() > s.expiresAt - 60 * 1000) return null;
    return s;
  } catch (e) { return null; }
}
function clearSession() { try { fs.rmSync(sessionFile()); } catch (e) {} }

// Catatan diagnosa (tanpa token/kunci) di folder data aplikasi: linkedin-log.txt
function logLine(msg) {
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'linkedin-log.txt'), new Date().toISOString() + ' ' + String(msg).slice(0, 2000) + '\n'); } catch (e) {}
}

function status() {
  const c = creds();
  if (!c) return { available: false };
  const s = loadSession();
  return s ? { available: true, loggedIn: true, name: s.name, picture: s.picture, expiresAt: s.expiresAt }
           : { available: true, loggedIn: false };
}

// ---------- login ----------
let pendingLogin = null;
function page(title, msg) {
  return `<!doctype html><meta charset="utf-8"><title>${title}</title>
<body style="font-family:Segoe UI,Arial,sans-serif;background:#f5f6f8;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
<div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:32px 40px;text-align:center;max-width:420px">
<div style="font-weight:700;color:#EF1C39;letter-spacing:.08em;font-size:12px">AVOWS JOB POST GENERATOR</div>
<h2 style="margin:10px 0 8px">${title}</h2><p style="color:#6b7280;margin:0">${msg}</p></div></body>`;
}

function login() {
  const c = creds();
  if (!c) return Promise.reject(new Error('LinkedIn is not set up in this version of the app.'));
  if (pendingLogin) return pendingLogin;
  const state = crypto.randomBytes(16).toString('hex');
  pendingLogin = new Promise((resolve, reject) => {
    let done = false, exchanging = false;
    const finish = (err, val) => { if (done) return; done = true; clearTimeout(timer); server.close(); pendingLogin = null; err ? reject(err) : resolve(val); };
    const server = http.createServer(async (req, res) => {
      const u = new URL(req.url, REDIRECT);
      if (u.pathname !== '/callback') { res.writeHead(404); res.end(); return; }
      const send = (t, m) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(page(t, m)); };
      const err = u.searchParams.get('error');
      if (err) {
        // LinkedIn mengirim alasan gagal (mis. unauthorized_scope_error) → tampilkan apa adanya.
        const desc = (u.searchParams.get('error_description') || '').replace(/[<>&]/g, '');
        const cancelled = err === 'user_cancelled_login' || err === 'user_cancelled_authorize';
        send(cancelled ? 'Sign-in cancelled' : 'Sign-in failed', cancelled ? 'You can close this tab and return to the app.' : 'LinkedIn said: <b>' + err + '</b><br>' + desc);
        return finish(new Error(cancelled ? 'Sign-in was cancelled.' : 'LinkedIn sign-in failed: ' + err + (desc ? ' – ' + desc : '')));
      }
      // Permintaan tanpa kode keamanan yang cocok (mis. browser memuat ulang / tab lama) diabaikan:
      // jangan gagalkan login, tetap tunggu permintaan yang asli.
      if (u.searchParams.get('state') !== state) { logLine('ignored callback with non-matching state'); send('Please wait', 'Finishing sign-in… You can close this tab and return to the app.'); return; }
      if (exchanging) { send('Please wait', 'Finishing sign-in… You can close this tab and return to the app.'); return; }
      exchanging = true;
      try {
        const tr = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
          method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ grant_type: 'authorization_code', code: u.searchParams.get('code'), redirect_uri: REDIRECT, client_id: c.clientId, client_secret: c.clientSecret }).toString(),
        });
        const tok = await tr.json().catch(() => ({}));
        if (!tok.access_token) { logLine('token exchange HTTP ' + tr.status + ' ' + (tok.error || '') + ' ' + (tok.error_description || '')); throw new Error('Token step: ' + (tok.error_description || tok.error || ('HTTP ' + tr.status))); }
        logLine('token ok, scope=' + (tok.scope || '?') + ' expires_in=' + tok.expires_in);
        const ur = await fetch('https://api.linkedin.com/v2/userinfo', { headers: { Authorization: 'Bearer ' + tok.access_token } });
        const me = await ur.json().catch(() => ({}));
        if (!me.sub) { logLine('userinfo HTTP ' + ur.status + ' ' + JSON.stringify(me).slice(0, 300)); throw new Error('Profile step: ' + (me.message || ('HTTP ' + ur.status))); }
        const s = { token: tok.access_token, expiresAt: Date.now() + (tok.expires_in || 5184000) * 1000, sub: me.sub, name: me.name || [me.given_name, me.family_name].filter(Boolean).join(' '), picture: me.picture || '' };
        saveSession(s);
        send('You are signed in', 'Signed in as <b>' + String(s.name).replace(/[<>&]/g, '') + '</b>. You can close this tab and return to the app.');
        finish(null, { name: s.name, picture: s.picture });
      } catch (e) { logLine('login error: ' + (e && e.message)); send('Sign-in failed', 'Reason: ' + String(e && e.message || e).replace(/[<>&]/g, '') + '<br><br>Go back to the app and try again.'); finish(e); }
    });
    server.on('error', e => finish(new Error(e.code === 'EADDRINUSE' ? 'Another sign-in is already open. Close it and try again.' : e.message)));
    const timer = setTimeout(() => finish(new Error('Sign-in timed out. Please try again.')), 5 * 60 * 1000);
    server.listen(PORT, '127.0.0.1', () => {
      const auth = 'https://www.linkedin.com/oauth/v2/authorization?' + new URLSearchParams({ response_type: 'code', client_id: c.clientId, redirect_uri: REDIRECT, state, scope: SCOPES });
      shell.openExternal(auth);
    });
  });
  return pendingLogin;
}

// ---------- posting ----------
async function api(s, method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { Authorization: 'Bearer ' + s.token, 'LinkedIn-Version': API_VERSION, 'X-Restli-Protocol-Version': '2.0.0', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) { clearSession(); throw new Error('Your LinkedIn sign-in has expired. Please sign in again.'); }
  return res;
}
async function errText(res) { try { const j = await res.json(); return j.message || JSON.stringify(j); } catch (e) { return 'HTTP ' + res.status; } }

// Teks posting LinkedIn memakai format "little text": karakter | { } @ [ ] ( ) < > # \ * _ ~
// adalah kode khusus dan harus diberi garis miring terbalik, kalau tidak teks terpotong.
// #Kata tetap dijadikan hashtag yang bisa diklik.
function toLittleText(text) {
  const esc = s => s.replace(/[\\|{}@\[\]()<>#*_~]/g, '\\$&');
  let out = '', last = 0;
  const re = /#([\p{L}\p{N}_]+)/gu; let m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(last, m.index)) + '{hashtag|\\#|' + esc(m[1]) + '}';
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

async function post({ pdf, title, commentary, visibility }, onStep) {
  const s = loadSession();
  if (!s) throw new Error('Please sign in with LinkedIn first.');
  const owner = 'urn:li:person:' + s.sub;
  const step = m => { try { onStep && onStep(m); } catch (e) {} };

  step('Uploading the PDF to LinkedIn…');
  let res = await api(s, 'POST', 'https://api.linkedin.com/rest/documents?action=initializeUpload', { initializeUploadRequest: { owner } });
  if (!res.ok) throw new Error('LinkedIn refused the upload: ' + await errText(res));
  const { value } = await res.json();
  const up = await fetch(value.uploadUrl, { method: 'PUT', headers: { Authorization: 'Bearer ' + s.token, 'Content-Type': 'application/octet-stream' }, body: Buffer.from(pdf) });
  if (!up.ok) throw new Error('Uploading the PDF failed (HTTP ' + up.status + ').');

  step('LinkedIn is processing the document…');
  for (let i = 0; i < 40; i++) {
    res = await api(s, 'GET', 'https://api.linkedin.com/rest/documents/' + encodeURIComponent(value.document));
    if (res.ok) { const d = await res.json(); if (d.status === 'AVAILABLE') break; if (d.status === 'PROCESSING_FAILED') throw new Error('LinkedIn could not process the PDF.'); }
    await new Promise(r => setTimeout(r, 2000));
  }

  step('Publishing the post…');
  res = await api(s, 'POST', 'https://api.linkedin.com/rest/posts', {
    author: owner,
    commentary: toLittleText(String(commentary || '').slice(0, 3000)),
    visibility: visibility === 'CONNECTIONS' ? 'CONNECTIONS' : 'PUBLIC',
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
    content: { media: { title: String(title || 'We are hiring').slice(0, 200), id: value.document } },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  });
  if (res.status !== 201) throw new Error('LinkedIn refused the post: ' + await errText(res));
  const id = res.headers.get('x-restli-id') || '';
  return { id, url: id ? 'https://www.linkedin.com/feed/update/' + id + '/' : 'https://www.linkedin.com/in/me/recent-activity/all/' };
}

module.exports = { status, login, logout: clearSession, post };
