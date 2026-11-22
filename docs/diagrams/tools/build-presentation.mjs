// Builds 16:9 presentation versions (1920x1080) of selected diagrams.
// Each presentation SVG embeds the editable source SVG content, scaled to fit,
// under a title band. No dependencies: run with `node build-presentation.mjs`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, '..', 'source');
const outDir = join(here, '..', 'presentation');
mkdirSync(outDir, { recursive: true });

const W = 1920, H = 1080, HEADER = 150, FOOTER = 50, PAD = 40;
const FONT = "'Segoe UI', Helvetica, Arial, sans-serif";

const slides = [
  ['01-system-architecture', 'Smart Sentinel: System Architecture', 'Five programs coordinated through the Firebase Realtime Database'],
  ['02-hardware-block-diagram', 'Smart Bin: Hardware Block Diagram', 'ESP8266 pin assignments as defined in the firmware'],
  ['04-weight-measurement-workflow', 'Weight Measurement Workflow', 'Waste = weight after lid closes minus weight after lid opens'],
  ['06-face-recognition-pipeline', 'Face Recognition Pipeline', 'face-api.js in the browser: detect, align, describe, match'],
  ['08-data-model', 'Data Model', 'MongoDB collections and the Firebase Realtime Database tree'],
  ['09-fine-generation', 'Student Identification and Fine Generation', 'Active path: fine calculated on the ESP8266 per disposal'],
  ['10a-sequence-identification', 'End-to-End Session (1/2): Identification', 'Hand detected, face recognised, login sync, lid opens'],
  ['10b-sequence-measurement-sync', 'End-to-End Session (2/2): Measurement and Sync', 'Logout, weighing, fine, logout sync to MongoDB, portal'],
];

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

for (const [name, title, subtitle] of slides) {
  const src = readFileSync(join(srcDir, `${name}.svg`), 'utf8');
  const m = src.match(/<svg[^>]*viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"[^>]*>([\s\S]*)<\/svg>\s*$/);
  if (!m) throw new Error(`Cannot parse ${name}.svg`);
  const [, sw, sh, inner] = m;
  const areaW = W - 2 * PAD, areaH = H - HEADER - FOOTER - PAD;
  const out = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">
  <rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>
  <rect x="0" y="0" width="${W}" height="10" fill="#15803D"/>
  <text x="${PAD}" y="78" font-size="48" font-weight="700" fill="#111827">${esc(title)}</text>
  <text x="${PAD}" y="122" font-size="26" fill="#4B5563">${esc(subtitle)}</text>
  <line x1="${PAD}" y1="${HEADER - 6}" x2="${W - PAD}" y2="${HEADER - 6}" stroke="#E5E7EB" stroke-width="2"/>
  <svg x="${PAD}" y="${HEADER}" width="${areaW}" height="${areaH}" viewBox="0 0 ${sw} ${sh}" preserveAspectRatio="xMidYMid meet" font-family="${FONT}">
${inner}
  </svg>
  <text x="${PAD}" y="${H - 20}" font-size="18" fill="#6B7280">Smart Sentinel · IoT-Based Food Wastage Monitoring and Fine System in Hostel Mess</text>
  <text x="${W - PAD}" y="${H - 20}" font-size="18" fill="#6B7280" text-anchor="end">${name}</text>
</svg>
`;
  writeFileSync(join(outDir, `${name}-16x9.svg`), out, 'utf8');
  console.log(`presentation/${name}-16x9.svg`);
}
