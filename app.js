// Asli (আসলি) — on-device AI copilot for Bangladeshi small sellers.
// All AI runs in the browser via Transformers.js (Whisper-tiny, CLIP ViT-B/32).
// No account, no server, no cost. Built for SLAY HACKS 2026.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';
env.allowLocalModels = false;

const $ = id => document.getElementById(id);
const BN_DIGIT = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
const toBnDigits = s => String(s).replace(/[0-9]/g, d => BN_DIGIT[d]);

// ---------- Romanized Bengali -> Bengali script (commerce vocabulary) ----------
const ROMAN_BN = {
  lal: 'লাল', holud: 'হলুদ', neel: 'নীল', nil: 'নীল', sobuj: 'সবুজ', kalo: 'কালো', shada: 'সাদা', sada: 'সাদা',
  golapi: 'গোলাপি', beguni: 'বেগুনি', komola: 'কমলা', badami: 'বাদামি', sonali: 'সোনালি', akashi: 'আকাশি',
  merun: 'মেরুন', shobuj: 'সবুজ', lalche: 'লালচে',
  suti: 'সুতি', cotton: 'সুতি', silk: 'সিল্ক', georgette: 'জর্জেট', linen: 'লিনেন', velvet: 'ভেলভেট',
  muslin: 'মসলিন', jamdani: 'জামদানি', khadi: 'খাদি', lawn: 'লন', chiffon: 'শিফন', organza: 'অরগানজা',
  'three-piece': 'থ্রি-পিস', threepiece: 'থ্রি-পিস', 'three piece': 'থ্রি-পিস', sharee: 'শাড়ি', sari: 'শাড়ি',
  't-shirt': 'টি-শার্ট', tshirt: 'টি-শার্ট', panjabi: 'পাঞ্জাবি', kurti: 'কুর্তি', hoodie: 'হুডি',
  frock: 'ফ্রক', orna: 'ওড়না', kamiz: 'কামিজ', salwar: 'সালোয়ার', dress: 'ড্রেস', shirt: 'শার্ট',
  'baby dress': 'বেবি ড্রেস', borka: 'বোরকা', hijab: 'হিজাব',
  haater: 'হাতের', kaj: 'কাজ', 'haater kaj': 'হাতের কাজ', embroidery: 'এমব্রয়ডারি', block: 'ব্লক',
  batik: 'বাটিক', print: 'প্রিন্ট', zari: 'জরি', chumki: 'চুমকি', applique: 'অ্যাপলিক',
  taka: 'টাকা', dam: 'দাম', damm: 'দাম', price: 'দাম',
  notun: 'নতুন', sundor: 'সুন্দর', bhalo: 'ভালো', aramdayok: 'আরামদায়ক', premium: 'প্রিমিয়াম',
  hate: 'হাতে', bunan: 'বুনন', noksha: 'নকশা', ful: 'ফুল', pata: 'পাতা',
};
function transliterate(text) {
  // longest-phrase first
  let out = ' ' + text.toLowerCase() + ' ';
  const phrases = Object.keys(ROMAN_BN).filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);
  for (const p of phrases) out = out.split(p).join(' ' + ROMAN_BN[p] + ' ');
  out = out.split(/\s+/).map(w => ROMAN_BN[w] || w).join(' ');
  return out.replace(/\s+/g, ' ').trim();
}

// ---------- Entity extraction (Bengali script + romanized) ----------
const ENT = {
  product: [
    [/থ্রি-পিস|three[ -]?piece/i, 'থ্রি-পিস', 'Three-piece'],
    [/শাড়ি|sharee|sari/i, 'শাড়ি', 'Sharee'],
    [/টি-শার্ট|t-?shirt/i, 'টি-শার্ট', 'T-shirt'],
    [/পাঞ্জাবি|panjabi/i, 'পাঞ্জাবি', 'Panjabi'],
    [/কুর্তি|kurti/i, 'কুর্তি', 'Kurti'],
    [/হুডি|hoodie/i, 'হুডি', 'Hoodie'],
    [/ফ্রক|frock/i, 'ফ্রক', 'Frock'],
    [/বেবি ড্রেস|baby dress/i, 'বেবি ড্রেস', 'Baby dress'],
    [/বোরকা|borka/i, 'বোরকা', 'Borka'],
    [/ওড়না|orna/i, 'ওড়না', 'Orna'],
    [/হিজাব|hijab/i, 'হিজাব', 'Hijab'],
  ],
  color: [
    [/লাল|lal\b|red/i, 'লাল', 'Red'], [/নীল|neel|nil\b|blue/i, 'নীল', 'Blue'],
    [/সবুজ|sobuj|shobuj|green/i, 'সবুজ', 'Green'], [/হলুদ|holud|yellow/i, 'হলুদ', 'Yellow'],
    [/কালো|kalo|black/i, 'কালো', 'Black'], [/সাদা|shada|sada|white/i, 'সাদা', 'White'],
    [/গোলাপি|golapi|pink/i, 'গোলাপি', 'Pink'], [/বেগুনি|beguni|purple/i, 'বেগুনি', 'Purple'],
    [/কমলা|komola|orange/i, 'কমলা', 'Orange'], [/বাদামি|badami|brown/i, 'বাদামি', 'Brown'],
    [/সোনালি|sonali|golden/i, 'সোনালি', 'Golden'], [/মেরুন|merun|maroon/i, 'মেরুন', 'Maroon'],
    [/আকাশি|akashi|sky/i, 'আকাশি', 'Sky blue'],
  ],
  fabric: [
    [/সুতি|suti|cotton/i, 'সুতি', 'Cotton'], [/সিল্ক|silk/i, 'সিল্ক', 'Silk'],
    [/জর্জেট|georgette/i, 'জর্জেট', 'Georgette'], [/লিনেন|linen/i, 'লিনেন', 'Linen'],
    [/ভেলভেট|velvet/i, 'ভেলভেট', 'Velvet'], [/মসলিন|muslin/i, 'মসলিন', 'Muslin'],
    [/জামদানি|jamdani/i, 'জামদানি', 'Jamdani'], [/খাদি|khadi/i, 'খাদি', 'Khadi'],
    [/লন|lawn/i, 'লন', 'Lawn'], [/শিফন|chiffon/i, 'শিফন', 'Chiffon'],
  ],
  work: [
    [/হাতের কাজ|haater kaj|hand ?work/i, 'হাতের কাজ', 'Hand work'],
    [/এমব্রয়ডারি|embroidery/i, 'এমব্রয়ডারি', 'Embroidery'],
    [/ব্লক|block/i, 'ব্লক প্রিন্ট', 'Block print'], [/বাটিক|batik/i, 'বাটিক', 'Batik'],
    [/প্রিন্ট|print/i, 'প্রিন্ট', 'Print'], [/জরি|zari/i, 'জরি', 'Zari work'],
  ],
};
function extractEntities(text) {
  const e = { product: null, color: null, fabric: null, work: null, price: null };
  for (const [key, list] of Object.entries(ENT)) {
    for (const [re, bn, en] of list) {
      if (re.test(text)) { e[key] = { bn, en }; break; }
    }
  }
  // Bengali digits -> ASCII before price extraction
  const BN_TO_ASCII = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  const ascii = text.replace(/[০-৯]/g, d => BN_TO_ASCII[d]);
  const m = ascii.match(/(\d[\d,]*)\s*(?:টাকা|taka|৳)?/);
  if (m) { const n = parseInt(m[1].replace(/,/g, ''), 10); if (n >= 100 && n <= 20000) e.price = n; }
  return e;
}

// ---------- Listing generator ----------
let priceData = null;
async function loadPriceData() {
  if (!priceData) priceData = await (await fetch('price-data.json')).json();
  return priceData;
}
function buildListing(e, shop) {
  const prod = e.product ? e.product.bn : 'পণ্য';
  const prodEn = e.product ? e.product.en : 'Product';
  const color = e.color ? e.color.bn + ' ' : '';
  const colorEn = e.color ? e.color.en + ' ' : '';
  const fabric = e.fabric ? e.fabric.bn + ' ' : '';
  const fabricEn = e.fabric ? e.fabric.en + ' ' : '';
  const work = e.work ? ' — ' + e.work.bn : '';
  const workEn = e.work ? ' — ' + e.work.en : '';
  const priceBn = e.price ? `দাম: ৳${toBnDigits(e.price)}` : '';
  const priceEn = e.price ? `Price: ৳${e.price}` : '';

  const bn = `${color}${fabric}${prod}${work}\n\n✨ ${color}${fabric}${prod} — ${e.work ? e.work.bn + ' করা, ' : ''}আরামদায়ক ও মানসম্মত।\n🎨 রঙ ও ডিজাইন ছবির মতোই হবে।\n📦 সারা দেশে হোম ডেলিভারি।\n${priceBn ? '💰 ' + priceBn + '\n' : ''}📩 অর্ডার করতে ইনবক্স করুন।\n🏪 ${shop}`;
  const en = `${colorEn}${fabricEn}${prodEn}${workEn}\n\n✨ ${colorEn}${fabricEn}${prodEn} — ${e.work ? e.work.en + ', ' : ''}comfortable and premium quality.\n🎨 Colour and design exactly as shown in the picture.\n📦 Home delivery all over Bangladesh.\n${priceEn ? '💰 ' + priceEn + '\n' : ''}📩 Inbox to order.\n🏪 ${shop}`;

  const tags = [];
  if (e.product) tags.push('#' + e.product.bn.replace(/[ -]/g, ''));
  if (e.color) tags.push('#' + e.color.bn);
  if (e.fabric) tags.push('#' + e.fabric.bn);
  if (e.work) tags.push('#' + e.work.bn.replace(/ /g, ''));
  tags.push('#বাংলাদেশ', '#অনলাইনশপিং', '#হাতেরকাজ', '#অনলাইনশপ');
  if (e.product) tags.push('#' + prodEn.replace(/[^A-Za-z]/g, ''), '#Bangladesh', '#OnlineShopping');
  return { bn, en, tags: [...new Set(tags)].join(' ') };
}
async function priceAdvice(e) {
  const data = await loadPriceData();
  const cat = e.product ? data.categories.find(c => c.key === e.product.en.toLowerCase().replace(/[^a-z]/g, '').replace('threepiece', 'three-piece')) : null;
  const catByBn = e.product ? data.categories.find(c => c.bn === e.product.bn) : null;
  const c = catByBn || cat;
  let lines = [];
  if (c) {
    lines.push(`📊 ${c.bn} (${c.en}) — বাজারের দামের ব্যান্ড: ৳${toBnDigits(c.min)} – ৳${toBnDigits(c.max)} (সাধারণ: ৳${toBnDigits(c.typical)})${c.source === 'verified' ? ' [যাচাই করা]' : ' [আনুমানিক]'}`);
    if (e.price) {
      if (e.price < c.min) lines.push(`⚠️ আপনার দাম ৳${toBnDigits(e.price)} বাজারের নিচে — লাভ কম হতে পারে।`);
      else if (e.price > c.max) lines.push(`⚠️ আপনার দাম ৳${toBnDigits(e.price)} বাজারের উপরে — বিক্রি কমতে পারে।`);
      else lines.push(`✅ আপনার দাম ৳${toBnDigits(e.price)} বাজারের ব্যান্ডের ভেতরে আছে।`);
      const cost = parseInt(($('input-cost') && $('input-cost').value) || '0', 10) || 0;
      if (cost > 0) {
        const fee = Math.round(e.price * data.fees.bkash_percent / 100);
        const profitDhaka = e.price - cost - fee - data.fees.delivery_inside_dhaka - data.fees.packaging;
        const profitOutside = e.price - cost - fee - data.fees.delivery_outside - data.fees.packaging;
        lines.push(`💵 খরচ ৳${toBnDigits(cost)} ধরলে লাভ: ঢাকায় ৳${toBnDigits(profitDhaka)}, ঢাকার বাইরে ৳${toBnDigits(profitOutside)} (বিকাশ ফি ৳${toBnDigits(fee)} + ডেলিভারি + প্যাকেজিং বাদে)।`);
      } else {
        lines.push(`💵 লাভ হিসাব করতে নিচে পণ্যের খরচ (কেনা দাম) লিখুন।`);
      }
    } else {
      lines.push(`💡 পরামর্শ: দাম ৳${toBnDigits(c.typical)}-এর আশেপাশে রাখুন।`);
    }
  } else {
    lines.push('এই পণ্যের দামের ব্যান্ড আমাদের ডেটায় নেই — দাম নিজে যাচাই করে লিখুন।');
  }
  return lines.join('\n');
}

// ---------- Voice (Whisper-tiny) ----------
let whisper = null, mediaRecorder = null, audioChunks = [];
async function loadWhisper(statusEl) {
  if (!whisper) {
    statusEl.textContent = '⏳ Whisper মডেল লোড হচ্ছে (প্রথমবার ~৪০MB)…';
    whisper = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny');
  }
  return whisper;
}
function resampleTo16k(audioBuffer) {
  const srcRate = audioBuffer.sampleRate;
  const data = audioBuffer.getChannelData(0);
  if (srcRate === 16000) return new Float32Array(data);
  const ratio = srcRate / 16000;
  const len = Math.floor(data.length / ratio);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) out[i] = data[Math.floor(i * ratio)];
  return out;
}
$('btn-voice').addEventListener('click', async () => {
  const status = $('voice-status');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = ev => audioChunks.push(ev.data);
    mediaRecorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      status.textContent = '⏳ শুনছি… লেখায় রূপান্তর হচ্ছে…';
      try {
        const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        const ab = await blob.arrayBuffer();
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const audioBuffer = await ctx.decodeAudioData(ab);
        const samples = resampleTo16k(audioBuffer);
        const model = await loadWhisper(status);
        const out = await model(samples, { language: 'bengali', task: 'transcribe' });
        const raw = (out.text || '').trim();
        const bn = transliterate(raw);
        $('transcript-box').classList.remove('hidden');
        $('transcript-text').textContent = raw + (bn !== raw ? '  →  ' + bn : '');
        $('input-desc').value = bn;
        status.textContent = '✅ শোনা শেষ — লেখাটা দেখে ঠিক করে নিন।';
      } catch (err) {
        status.textContent = '❌ ভয়েস প্রসেস হয়নি: ' + err.message;
      }
      $('btn-voice').disabled = false; $('btn-stop-voice').disabled = true;
    };
    mediaRecorder.start();
    $('btn-voice').disabled = true; $('btn-stop-voice').disabled = false;
    status.textContent = '🎙️ শুনছি… পণ্যের বর্ণনা বলুন, তারপর থামান চাপুন।';
  } catch (err) {
    status.textContent = '❌ মাইক্রোফোন পাওয়া যায়নি: ' + err.message;
  }
});
$('btn-stop-voice').addEventListener('click', () => { if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop(); });
document.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', () => { $('input-desc').value = ch.dataset.ex; }));

// ---------- Originality check (CLIP) ----------
let clip = null, refLib = null;
const VERDICTS = [
  { min: 0.97, cls: 'red', label: '🔴 প্রায় হুবহু মিল আছে', note: 'ডিজাইনটা লাইব্রেরির কোনো মোটিফের প্রায় হুবহু কপি মনে হচ্ছে — ব্যবহারের আগে ভালো করে যাচাই করুন।' },
  { min: 0.90, cls: 'orange', label: '🟠 একই ডিজাইন মনে হচ্ছে', note: 'কোনো পরিচিত ডিজাইনের সঙ্গে খুব মিল — সামান্য বদলানো কপি হতে পারে। নিজের মতো করে বদলে নিন।' },
  { min: 0.85, cls: 'yellow', label: '🟡 একই ধাঁচের সাধারণ মোটিফ', note: 'সাধারণ একটি মোটিফের ধাঁচে আছে — পুরোপুরি কপি নয়, তবে খুব চেনা ধরন। নিজস্ব ছোঁয়া যোগ করুন।' },
  { min: -1, cls: 'green', label: '🟢 আসল মনে হচ্ছে', note: 'লাইব্রেরির কোনো সাধারণ মোটিফের সঙ্গে মিল পাওয়া যায়নি — ডিজাইনটা আসল মনে হচ্ছে।' },
];
const normVec = a => { const n = Math.hypot(...a); return a.map(v => v / n); };
const cosSim = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
function loadMyDesigns() { try { return JSON.parse(localStorage.getItem('asli-my-designs') || '[]'); } catch { return []; } }
function saveMyDesign(name, vector) {
  const list = loadMyDesigns();
  list.unshift({ name, vector: Array.from(vector).map(v => +v.toFixed(4)), date: new Date().toISOString().slice(0, 10) });
  localStorage.setItem('asli-my-designs', JSON.stringify(list.slice(0, 20)));
  renderMyDesigns();
}
function renderMyDesigns() {
  const list = loadMyDesigns();
  if (!list.length) { $('my-designs').classList.add('hidden'); return; }
  $('my-designs').classList.remove('hidden');
  $('my-designs-list').innerHTML = list.map(d => `<li>${d.name} — ${d.date}</li>`).join('');
}
renderMyDesigns();
$('input-image').addEventListener('change', async ev => {
  const file = ev.target.files[0];
  if (!file) return;
  const status = $('image-status');
  const url = URL.createObjectURL(file);
  $('img-preview').src = url; $('img-preview').classList.remove('hidden');
  const verdict = $('verdict'); verdict.classList.add('hidden');
  try {
    status.textContent = '⏳ CLIP মডেল লোড হচ্ছে (প্রথমবার ~৩৫০MB)…';
    if (!clip) clip = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch32');
    if (!refLib) refLib = (await (await fetch('reference-embeddings.json')).json()).items;
    status.textContent = '⏳ ছবি বিশ্লেষণ হচ্ছে…';
    const out = await clip(url, { pooling: 'mean', normalize: false });
    const vec = normVec(Array.from(out.data));
    let best = { s: -1, name: '' };
    for (const r of refLib) { const s = cosSim(vec, r.vector); if (s > best.s) best = { s, name: r.name }; }
    let bestMine = { s: -1, name: '' };
    for (const d of loadMyDesigns()) { const s = cosSim(vec, d.vector); if (s > bestMine.s) bestMine = { s, name: d.name }; }
    const top = bestMine.s > best.s ? { ...bestMine, mine: true } : { ...best, mine: false };
    const v = VERDICTS.find(x => top.s >= x.min);
    verdict.className = 'verdict ' + v.cls;
    verdict.innerHTML = `<div class="score">${(top.s * 100).toFixed(0)}% মিল</div>
      <b>${v.label}</b><p>${v.note}</p>
      <div class="meter"><div style="width:${Math.round(top.s * 100)}%"></div></div>
      <p>সবচেয়ে কাছের মিল: <b>${top.mine ? 'আপনার আগের ডিজাইন — ' : ''}${top.name}</b> (${top.s.toFixed(3)})</p>
      <p style="font-size:13px;color:#555">নোট: এই যাচাই সাধারণ মোটিফের লাইব্রেরি + আপনার নিজের ডিজাইনের সঙ্গে মেলে — পুরো ইন্টারনেটের সঙ্গে নয়।</p>`;
    verdict.classList.remove('hidden');
    saveMyDesign(file.name, vec);
    status.textContent = '✅ যাচাই শেষ।';
  } catch (err) {
    status.textContent = '❌ যাচাই হয়নি: ' + err.message;
  }
});

// ---------- Build listing ----------
$('btn-analyze').addEventListener('click', async () => {
  const text = $('input-desc').value.trim();
  if (!text) { alert('আগে পণ্যের বর্ণনা লিখুন বা ভয়েসে বলুন।'); return; }
  const e = extractEntities(text);
  const shop = $('input-shop').value.trim() || 'আমার দোকান';
  const listing = buildListing(e, shop);
  $('entities').innerHTML = [
    e.product && `<span class="ent">পণ্য: ${e.product.bn}</span>`,
    e.color && `<span class="ent">রঙ: ${e.color.bn}</span>`,
    e.fabric && `<span class="ent">কাপড়: ${e.fabric.bn}</span>`,
    e.work && `<span class="ent">কাজ: ${e.work.bn}</span>`,
    e.price && `<span class="ent">দাম: ৳${toBnDigits(e.price)}</span>`,
  ].filter(Boolean).join('') || '<span class="ent">কোনো তথ্য ধরা পড়েনি — বর্ণনায় পণ্য/রঙ/দাম যোগ করুন</span>';
  $('out-bn').textContent = listing.bn;
  $('out-en').textContent = listing.en;
  $('out-tags').textContent = listing.tags;
  // cost input (insert once)
  if (!$('input-cost')) {
    const wrap = document.createElement('div');
    wrap.className = 'row';
    wrap.innerHTML = `<input type="number" id="input-cost" placeholder="পণ্যের খরচ (কেনা দাম, ৳) — লাভ হিসাবের জন্য" style="max-width:340px">`;
    $('out-price').before(wrap);
  }
  $('out-price').textContent = await priceAdvice(e);
  $('step3').classList.remove('hidden');
  $('step3').scrollIntoView({ behavior: 'smooth' });
  window.__asliEntities = e; window.__asliListing = listing;
});
document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  const el = $(btn.dataset.copy);
  try { await navigator.clipboard.writeText(el.textContent); btn.textContent = '✅ কপি হয়েছে'; setTimeout(() => { btn.textContent = btn.dataset.copy === 'out-en' ? '📋 Copy' : '📋 কপি করুন'; }, 1500); }
  catch { btn.textContent = '❌ কপি হয়নি — লেখাটা সিলেক্ট করে কপি করুন'; }
}));

// ---------- Poster ----------
$('btn-poster').addEventListener('click', () => {
  const e = window.__asliEntities, listing = window.__asliListing;
  if (!e || !listing) { alert('আগে “লিস্টিং বানান” চাপুন।'); return; }
  const c = $('poster-canvas'), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 1350);
  g.addColorStop(0, '#0d7a5f'); g.addColorStop(1, '#083f31');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = 'bold 64px sans-serif';
  const title = `${e.color ? e.color.bn + ' ' : ''}${e.fabric ? e.fabric.bn + ' ' : ''}${e.product ? e.product.bn : 'পণ্য'}`;
  ctx.fillText(title, 540, 130);
  const img = $('img-preview');
  if (img && img.src && !img.classList.contains('hidden')) {
    const iw = 760, ih = 760;
    ctx.drawImage(img, (1080 - iw) / 2, 190, iw, ih);
  } else {
    ctx.font = '200px sans-serif'; ctx.fillText('🛍️', 540, 700);
  }
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText(e.price ? `৳${toBnDigits(e.price)}` : 'দাম ইনবক্সে', 540, 1060);
  ctx.font = '44px sans-serif';
  ctx.fillText('অর্ডার করতে ইনবক্স করুন', 540, 1150);
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText($('input-shop').value.trim() || 'আমার দোকান', 540, 1250);
  c.classList.remove('hidden');
  const link = $('link-poster');
  link.href = c.toDataURL('image/png');
  link.classList.remove('hidden');
});

// ---------- Creative tagline (curated Bengali bank, matched to the product) ----------
// Note: BLOOMZ-560m was tested for this (loads and runs) but its Bengali generation was
// too weak for a demo ("নীল শিকে থেকে শুরু..."). Taglines below are curated lines matched
// to the product's colour — deterministic, always good. See validation/VALIDATION.md.
const TAGLINES = {
  'লাল': ['লালের উষ্ণতায় সাজুন প্রতিদিন।', 'লাল মানেই উৎসবের রঙ।', 'চোখে পড়ার মতো লাল — পরলেই নজর কাড়বে।'],
  'নীল': ['নীলের জাদুতে সাজুন প্রতিদিন।', 'নীল — শান্তির রঙ, স্টাইলের ছোঁয়া।'],
  'সবুজ': ['সবুজের সতেজতায় ভরে উঠুক দিন।', 'প্রকৃতির রঙে সাজুন নিজেকে।'],
  'হলুদ': ['হলুদের রোদে ঝলমলে দিন।', 'হলুদ মানেই রোদের হাসি।'],
  'কালো': ['কালো — চিরকালের ক্লাসিক।', 'কালো মানেই এলিগ্যান্স।'],
  'সাদা': ['সাদার শুভ্রতায় নির্মল সাজ।', 'সাদা — সরলতার সৌন্দর্য।'],
  'গোলাপি': ['গোলাপির মিষ্টি ছোঁয়ায় সাজুন।', 'গোলাপি মানেই মিষ্টি সাজ।'],
  'বেগুনি': ['বেগুনির রাজকীয় ছোঁয়া।'],
  'default': ['আসল মান, আসল দাম — আজই অর্ডার করুন।', 'মানসম্মত পণ্য, সাধ্যের দামে।', 'পরলেই বুঝবেন পার্থক্যটা।'],
};
let taglineIdx = 0;
$('btn-polish').addEventListener('click', () => {
  const e = window.__asliEntities;
  if (!e) { alert('আগে “লিস্টিং বানান” চাপুন।'); return; }
  const pool = (e.color && TAGLINES[e.color.bn]) || TAGLINES['default'];
  const tag = pool[taglineIdx % pool.length];
  taglineIdx++;
  const out = $('out-polish');
  out.textContent = `✨ ${tag}`;
  out.classList.remove('hidden');
  $('polish-status').textContent = 'আরেকটা দেখতে আবার চাপুন।';
});
