import { pipeline } from '@xenova/transformers';
import fs from 'node:fs';
const extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch32');
const files = fs.readdirSync('reference-images').filter(f => f.endsWith('.png')).sort();
const norm = a => { const n = Math.hypot(...a); return a.map(v => v / n); };
const cos = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const lib = [];
for (const f of files) {
  const e = await extractor(`reference-images/${f}`, { pooling: 'mean', normalize: false });
  lib.push({ name: f.replace('.png',''), vector: norm(Array.from(e.data)) });
  console.log('embedded', f);
}
// calibration: pairwise similarities among references
let maxPair = 0, maxPairNames = '';
for (let i = 0; i < lib.length; i++) for (let j = i+1; j < lib.length; j++) {
  const s = cos(lib[i].vector, lib[j].vector);
  if (s > maxPair) { maxPair = s; maxPairNames = `${lib[i].name} vs ${lib[j].name}`; }
}
console.log('max pairwise sim among distinct references:', maxPair.toFixed(3), `(${maxPairNames})`);
// near-duplicate check: stripes vs itself with slight shift (use same file twice = identical)
const eSame = await extractor('reference-images/stripes-red.png', { pooling: 'mean', normalize: false });
console.log('identical image sim:', cos(lib.find(x=>x.name==='stripes-red').vector, norm(Array.from(eSame.data))).toFixed(3));
// unrelated photo check
const ePhoto = await extractor('https://picsum.photos/seed/river-mountain/224/224', { pooling: 'mean', normalize: false });
const pv = norm(Array.from(ePhoto.data));
let best = { s: -1, n: '' };
for (const r of lib) { const s = cos(pv, r.vector); if (s > best.s) best = { s, n: r.name }; }
console.log('unrelated photo best match:', best.n, best.s.toFixed(3));
fs.writeFileSync('reference-embeddings.json', JSON.stringify({ dim: 512, items: lib }));
console.log('wrote reference-embeddings.json, bytes:', fs.statSync('reference-embeddings.json').size);
