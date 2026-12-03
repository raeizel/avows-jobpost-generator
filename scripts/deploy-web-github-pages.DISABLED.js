// Mengunggah website (isi folder jobpost/) ke branch gh-pages → GitHub Pages.
// Alamat: https://<owner>.github.io/<repo>/
// Token dibaca dari github-token.txt dan hanya dikirim sebagai header, tidak dicetak.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const { owner, repo } = pkg.build.publish[0];
const token = fs.readFileSync(path.join(root, 'github-token.txt'), 'utf8').trim();
const site = path.join(root, 'jobpost');

// Salin website ke folder sementara (repo git baru, 1 commit, di-push paksa ke gh-pages).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jobpost-web-'));
fs.cpSync(site, tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, '.nojekyll'), ''); // file apa adanya, tanpa proses Jekyll
fs.writeFileSync(path.join(tmp, 'version.txt'), pkg.version + '\n');

const auth = 'AUTHORIZATION: basic ' + Buffer.from('x-access-token:' + token).toString('base64');
const git = (args, opts = {}) => {
  const r = spawnSync('git', ['-c', 'user.name=Avows Job Post Generator', '-c', 'user.email=' + owner + '@users.noreply.github.com', ...args],
    { cwd: tmp, encoding: 'utf8', ...opts });
  if (r.status !== 0) {
    const msg = String(r.stderr || r.stdout || '').split(token).join('***');
    throw new Error('git ' + args[0] + ' failed: ' + msg.trim());
  }
  return r.stdout;
};

try {
  console.log('Publishing website version ' + pkg.version + ' ...');
  git(['init', '-q', '-b', 'gh-pages']);
  git(['add', '-A']);
  git(['commit', '-q', '-m', 'Website ' + pkg.version + '\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>']);
  let ok = false;
  for (let i = 1; i <= 3 && !ok; i++) {
    try { git(['-c', 'http.extraheader=' + auth, 'push', '-q', '--force', 'https://github.com/' + owner + '/' + repo + '.git', 'gh-pages:gh-pages']); ok = true; }
    catch (e) { if (i === 3) throw e; console.log('Upload interrupted, retrying (' + (i + 1) + '/3)...'); }
  }
  console.log('Website uploaded: https://' + owner + '.github.io/' + repo + '/ (live within 1-2 minutes)');
} catch (e) {
  console.error(e.message); process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
