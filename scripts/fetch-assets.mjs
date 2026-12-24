import fs from 'node:fs';
import path from 'node:path';

const IMAGES_DIR = path.resolve(process.cwd(), 'public', 'images');
const BASE_URL =
  'https://raw.githubusercontent.com/drkrishaai-cyber/dr-mathais-dental-centre/main/public/images';

const FILES = [
  'before-after-fracture.jpg',
  'before-after-smile.jpg',
  'clinic-logo.jpg',
  'consultation-office.jpg',
  'dr-cp-mathai.jpg',
  'dr-paul-mathai.jpg',
  'dr-shraddha-agrawal.jpg',
  'implant-arch.jpg',
  'implant-bridge-2.jpg',
  'operatory-care.jpg',
  'sterilization-room.jpg',
  'team-patients-2.jpg',
];

fs.mkdirSync(IMAGES_DIR, { recursive: true });

for (const file of FILES) {
  const dest = path.join(IMAGES_DIR, file);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    continue;
  }
  const url = `${BASE_URL}/${file}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`Fetched ${file} (${buf.length} bytes)`);
}
