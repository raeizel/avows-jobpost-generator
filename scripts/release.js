// Menerbitkan versi di package.json:
//  1) build installer (+ latest.yml untuk auto-update) tanpa publish bawaan electron-builder,
//  2) pastikan rilis GitHub vX.Y.Z ada (atau pakai yang sudah ada, mis. rilis yang tertunda),
//  3) unggah installer, blockmap, dan latest.yml sendiri lewat GitHub API (dengan coba ulang),
//  4) perbarui website (GitHub Pages).
// Token dibaca dari github-token.txt (tidak pernah ikut ke installer / dicetak).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const { owner, repo } = pkg.build.publish[0];
const version = pkg.version;
const tag = 'v' + version;
const tokenFile = path.join(root, 'github-token.txt');
if (!fs.existsSync(tokenFile)) { console.error('github-token.txt not found.'); process.exit(1); }
const token = fs.readFileSync(tokenFile, 'utf8').trim();
const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'avows-jobpost-release' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Panggilan API dengan coba ulang (koneksi yang lama menganggur bisa terputus).
async function call(url, opts = {}, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { ...opts, headers: { ...headers, ...(opts.headers || {}) } });
      const text = await res.text();
      return { status: res.status, data: text ? JSON.parse(text) : null };
    } catch (e) { if (i >= tries) throw e; await sleep(3000 * i); }
  }
}
const api = (method, p, body) => call('https://api.github.com' + p, { method, body: body ? JSON.stringify(body) : undefined });

(async () => {
  // 1) Build
  console.log('[1/4] Building the installer ' + version + ' ...');
  const bin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'electron-builder.cmd' : 'electron-builder');
  const b = spawnSync('"' + bin + '"', ['--win', 'nsis', '--publish', 'never'], { cwd: root, stdio: 'inherit', shell: true });
  if (b.status !== 0) { console.error('Build failed.'); process.exit(1); }
  const dist = path.join(root, 'dist');
  const exe = 'AvowsJobPost-Setup-' + version + '.exe';
  const files = [exe, exe + '.blockmap', 'latest.yml'].map(n => path.join(dist, n));
  for (const f of files) if (!fs.existsSync(f)) { console.error('Missing build file: ' + f); process.exit(1); }
  if (!fs.readFileSync(files[2], 'utf8').includes('version: ' + version)) { console.error('latest.yml does not match version ' + version); process.exit(1); }

  // 2) Release
  console.log('[2/4] Preparing GitHub release ' + tag + ' ...');
  let r = await api('GET', `/repos/${owner}/${repo}/releases/tags/${tag}`);
  if (r.status === 404) {
    r = await api('POST', `/repos/${owner}/${repo}/releases`, {
      tag_name: tag, name: 'Avows Job Post Generator ' + version,
      body: 'Installer: ' + exe + '. Installed apps update automatically.', draft: false, prerelease: false,
    });
    if (r.status !== 201) { console.error('Could not create the release (HTTP ' + r.status + '): ' + JSON.stringify(r.data)); process.exit(1); }
  } else if (r.status !== 200) { console.error('GitHub error (HTTP ' + r.status + '). Check the token in github-token.txt.'); process.exit(1); }
  const release = r.data;

  // 3) Upload (installer terakhir: latest.yml baru diunggah setelah installer ada)
  console.log('[3/4] Uploading files (this can take a few minutes) ...');
  const order = [files[1], files[0], files[2]];
  for (const f of order) {
    const name = path.basename(f);
    const old = (release.assets || []).find(a => a.name === name);
    if (old) await api('DELETE', `/repos/${owner}/${repo}/releases/assets/${old.id}`);
    const data = fs.readFileSync(f);
    const url = `https://uploads.github.com/repos/${owner}/${repo}/releases/${release.id}/assets?name=${encodeURIComponent(name)}`;
    let up = null;
    for (let i = 1; i <= 3; i++) {
      try { up = await call(url, { method: 'POST', body: data, headers: { 'Content-Type': 'application/octet-stream' } }, 1); }
      catch (e) { up = { status: 0, data: String(e.message) }; }
      if (up.status === 201) break;
      // upload gagal di tengah → hapus sisa aset setengah jadi, lalu coba lagi
      const cur = await api('GET', `/repos/${owner}/${repo}/releases/${release.id}`);
      const half = (cur.data.assets || []).find(a => a.name === name);
      if (half) await api('DELETE', `/repos/${owner}/${repo}/releases/assets/${half.id}`);
      if (i < 3) { console.log('  upload of ' + name + ' interrupted, retrying (' + (i + 1) + '/3)...'); await sleep(3000); }
    }
    if (!up || up.status !== 201) { console.error('Upload failed for ' + name + '. Check the internet connection and run it again.'); process.exit(1); }
    console.log('  uploaded ' + name);
  }

  r = await api('GET', `/repos/${owner}/${repo}/releases/${release.id}`);
  const names = (r.data.assets || []).filter(a => a.state === 'uploaded').map(a => a.name);
  console.log('Files on GitHub: ' + names.join(', '));
  if (!(names.includes('latest.yml') && names.includes(exe))) { console.error('Release is incomplete (latest.yml or installer missing).'); process.exit(1); }
  console.log('Published ' + tag + ' successfully.');

  // 4) Website: TIDAK lagi diunggah ke GitHub Pages (harus internal).
  //    Dibuat paket ZIP untuk diserahkan ke pengelola website internal.
  console.log('[4/4] Making the website package ...');
  const web = spawnSync(process.execPath, [path.join(__dirname, 'package-web.js')], { cwd: root, stdio: 'inherit' });
  if (web.status !== 0) { console.error('Desktop update is published, but the website package failed.'); process.exit(1); }
})();
