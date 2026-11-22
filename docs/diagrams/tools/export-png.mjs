// Exports every diagram SVG to PNG at 2x scale using a locally installed
// Chrome or Microsoft Edge in headless mode. No npm dependencies.
//
//   node export-png.mjs              # all diagrams
//   BROWSER="/path/to/chrome" node export-png.mjs
//
// source/*.svg        -> png/*.png            (2x the SVG size)
// presentation/*.svg  -> presentation/*.png   (1920x1080 -> 3840x2160)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const SCALE = 2;

const candidates = [
  process.env.BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error('No Chrome/Edge found. Set the BROWSER environment variable to the browser executable.');
  process.exit(1);
}

function pngSize(file) {
  const b = readFileSync(file);
  if (b.readUInt32BE(0) !== 0x89504e47) throw new Error(`${file} is not a PNG`);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

function exportOne(svgPath, pngPath) {
  const svg = readFileSync(svgPath, 'utf8');
  const m = svg.match(/<svg[^>]*\swidth="(\d+)"[^>]*\sheight="(\d+)"/);
  if (!m) throw new Error(`No width/height on root <svg> in ${svgPath}`);
  const [w, h] = [Number(m[1]), Number(m[2])];
  const tmp = mkdtempSync(join(tmpdir(), 'diagram-'));
  const html = join(tmp, 'page.html');
  const body = svg.replace(/<\?xml[^>]*\?>\s*/, '');
  writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff;overflow:hidden}svg{display:block}</style></head><body>${body}</body></html>`);
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${join(tmp, 'profile')}`,
    `--force-device-scale-factor=${SCALE}`, `--window-size=${w},${h}`,
    '--default-background-color=ffffffff', `--screenshot=${pngPath}`, pathToFileURL(html).href,
  ], { stdio: 'ignore' });
  rmSync(tmp, { recursive: true, force: true });
  const [pw, ph] = pngSize(pngPath);
  const ok = pw === w * SCALE && ph === h * SCALE;
  console.log(`${ok ? 'OK ' : 'BAD'} ${basename(pngPath)}  ${pw}x${ph}${ok ? '' : `  (expected ${w * SCALE}x${h * SCALE})`}`);
  if (!ok) process.exitCode = 1;
}

const jobs = [
  [join(root, 'source'), join(root, 'png'), ''],
  [join(root, 'presentation'), join(root, 'presentation'), ''],
];
for (const [inDir, outDir] of jobs) {
  if (!existsSync(inDir)) continue;
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(inDir).filter((f) => f.endsWith('.svg')).sort()) {
    exportOne(join(inDir, f), join(outDir, f.replace(/\.svg$/, '.png')));
  }
}
