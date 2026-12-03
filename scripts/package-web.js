// Membuat paket ZIP website untuk dipasang di server internal:
//   web-package/avows-jobpost-website-<versi>.zip  →  site/ (isi jobpost/) + README-INSTALL.txt
// Hanya file statis; tidak ada token atau file proyek lain yang ikut.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const outDir = path.join(root, 'web-package');
const zip = path.join(outDir, 'avows-jobpost-website-' + version + '.zip');

const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'jobpost-webzip-'));
try {
  fs.cpSync(path.join(root, 'jobpost'), path.join(stage, 'site'), { recursive: true });
  fs.writeFileSync(path.join(stage, 'site', 'version.txt'), version + '\n');
  fs.copyFileSync(path.join(outDir, 'README-INSTALL.txt'), path.join(stage, 'README-INSTALL.txt'));
  if (fs.existsSync(zip)) fs.rmSync(zip);
  const ps = `Compress-Archive -Path '${stage.replace(/'/g, "''")}\\*' -DestinationPath '${zip.replace(/'/g, "''")}'`;
  const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
  if (r.status !== 0 || !fs.existsSync(zip)) throw new Error('Could not create the ZIP file.');
  // Simpan hanya paket terbaru supaya tidak tertukar.
  for (const f of fs.readdirSync(outDir)) if (/^avows-jobpost-website-.*\.zip$/.test(f) && path.join(outDir, f) !== zip) fs.rmSync(path.join(outDir, f));
  console.log('Website package ready: ' + zip + ' (' + (fs.statSync(zip).size / 1048576).toFixed(1) + ' MB)');
} catch (e) {
  console.error(e.message); process.exitCode = 1;
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
