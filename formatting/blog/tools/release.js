'use strict';
// Satu perintah rilis: isi tanggal artikel yang baru terbit, build live dan pratinjau dua kali, check.js, lalu salin ke blog/ dan preview/blog/.
// Pakai: node tools/release.js [--out <akar repo>] [--report <berkas>] [--check]
//   --out     akar repo tujuan (bawaan ../../ dari formatting/blog, menimpa blog/ dan preview/blog/)
//   --report  daftar berkas baru/berubah/terhapus (bawaan release-report.txt di folder saat ini)
//   --check   jalankan semuanya tanpa menulis apa pun (data, blog/, preview/blog/, laporan)
// Tanpa dependensi npm.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? path.resolve(process.argv[i + 1]) : d; };
const CHECK = process.argv.includes('--check');
const TARGET = arg('--out', path.resolve(ROOT, '..', '..'));
const REPORT = arg('--report', path.resolve('release-report.txt'));
const DATA = path.join(ROOT, 'data');
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const fail = (m) => { console.error('GAGAL: ' + m); process.exit(1); };

// tanggal hari ini di WIB (UTC+7)
const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

// 1. artikel terbit yang tanggalnya masih kosong atau masih perkiraan (dateLabel) mendapat tanggal hari ini; tanggal yang sudah final tidak diubah
function fillDates(dataDir) {
  const changed = [];
  for (const slug of fs.readdirSync(path.join(dataDir, 'contents')).sort()) {
    const f = path.join(dataDir, 'contents', slug, 'meta.json');
    const m = readJson(f);
    if (m.status !== 'published' || (m.date && !m.dateLabel)) continue;
    m.date = today;
    m.seo = Object.assign({}, m.seo, { dateModified: today });
    delete m.dateLabel;
    if (m.sc) delete m.sc.date;
    fs.writeFileSync(f, JSON.stringify(m, null, 2) + '\n');
    changed.push(slug);
  }
  return changed;
}

const files = (dir, base = dir, out = []) => {
  for (const n of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, n);
    if (fs.statSync(p).isDirectory()) files(p, base, out); else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
};
const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
const manifest = (dir) => Object.fromEntries(files(dir).map((f) => [f, md5(path.join(dir, f))]));
const run = (script, args) => spawnSync(process.execPath, [path.join(__dirname, script)].concat(args), { encoding: 'utf8' });
const same = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'release-'));
const tmpData = path.join(tmp, 'data');
fs.cpSync(DATA, tmpData, { recursive: true });
const filled = fillDates(tmpData);
console.log('1. tanggal diisi (' + today + ' WIB): ' + (filled.length ? filled.join(', ') : 'tidak ada'));

// 2. build dua kali per mode, md5 harus sama
const built = {};
for (const [mode, flags] of [['live', []], ['preview', ['--preview']]]) {
  const dirs = [1, 2].map((n) => path.join(tmp, mode + n));
  const ms = dirs.map((d) => {
    const r = run('build.js', flags.concat(['--data', tmpData, '--out', d]));
    if (r.status !== 0) fail('build ' + mode + '\n' + r.stderr + r.stdout);
    (r.stdout.match(/^PERINGATAN.*$/gm) || []).forEach((w) => console.log('   ' + w));
    return manifest(d);
  });
  if (!same(ms[0], ms[1])) fail('build ' + mode + ' dua kali berbeda');
  built[mode] = { dir: dirs[0], m: ms[0] };
  console.log('2. build ' + mode + ' dua kali sama: ' + Object.keys(ms[0]).length + ' berkas');
}

// 3. check.js atas hasil
for (const [mode, flags] of [['live', ['--live']], ['preview', []]]) {
  const r = run('check.js', [built[mode].dir].concat(flags));
  if (r.status !== 0) fail('check.js ' + mode + '\n' + r.stdout + r.stderr);
  console.log('3. check.js ' + mode + ' lolos');
}

// 4. bandingkan dengan isi sebelumnya, lalu salin
const dest = { live: path.join(TARGET, 'blog'), preview: path.join(TARGET, 'preview', 'blog') };
const lines = [];
for (const mode of ['live', 'preview']) {
  const prefix = path.relative(TARGET, dest[mode]).split(path.sep).join('/') + '/';
  const old = fs.existsSync(dest[mode]) ? manifest(dest[mode]) : {};
  const now = built[mode].m;
  for (const f of Object.keys(now)) if (!(f in old)) lines.push('BARU ' + prefix + f); else if (old[f] !== now[f]) lines.push('UBAH ' + prefix + f);
  for (const f of Object.keys(old)) if (!(f in now)) lines.push('HAPUS ' + prefix + f);
  if (!CHECK) {
    fs.rmSync(dest[mode], { recursive: true, force: true });
    fs.cpSync(built[mode].dir, dest[mode], { recursive: true });
  }
}
if (!CHECK) {
  for (const slug of filled) fs.copyFileSync(path.join(tmpData, 'contents', slug, 'meta.json'), path.join(DATA, 'contents', slug, 'meta.json'));
  fs.writeFileSync(REPORT, lines.join('\n') + (lines.length ? '\n' : ''));
}
const count = (p) => lines.filter((l) => l.startsWith(p)).length;
console.log('4. ' + (CHECK ? '(--check, tidak ada yang ditulis) ' : '') + 'baru ' + count('BARU') + ', berubah ' + count('UBAH') + ', terhapus ' + count('HAPUS'));
lines.slice(0, 40).forEach((l) => console.log('   ' + l));
if (lines.length > 40) console.log('   ... ' + (lines.length - 40) + ' baris lagi' + (CHECK ? '' : ' (lihat ' + REPORT + ')'));

// ringkasan: artikel terbit per seri, jumlah istilah
const status = (s) => readJson(path.join(tmpData, 'contents', s, 'meta.json')).status;
const parts = fs.readdirSync(path.join(tmpData, 'series')).sort().map((l) => {
  const s = readJson(path.join(tmpData, 'series', l, 'series.json'));
  const pub = s.articles.filter((a) => status(a) === 'published').length;
  return pub ? l + ' ' + pub + '/' + (s.total || s.articles.length) : null;
}).filter(Boolean);
const total = fs.readdirSync(path.join(tmpData, 'contents')).filter((s) => status(s) === 'published').length;
console.log('Ringkasan: ' + total + ' artikel terbit; per seri (terbit/bagian): ' + parts.join(', ') + '; istilah glosarium: ' + readJson(path.join(tmpData, 'glosarium.json')).terms.id.length);
fs.rmSync(tmp, { recursive: true, force: true });
