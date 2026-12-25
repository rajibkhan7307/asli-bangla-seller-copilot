# Asli — Demo Video Plan (2–4 minutes)

Target length: ~3 minutes. No voiceover needed in the app itself, but the demo video has a
short Bengali narration (recorded by Rajib/Muse) explaining each step. Screen-record the live
app at https://rajibkhan7307.github.io/asli-bangla-seller-copilot/ (once deployed) or localhost.

## Shot list

| Time | What to show | Narration (Bengali) |
|---|---|---|
| 0:00–0:20 | Hero screen. The problem in one line: “লাখো ছোট দোকানদার ফেসবুকে বিক্রি করেন — কিন্তু লিস্টিং লিখতে পারেন না, ডিজাইন আসল কিনা জানেন না।” | Problem statement |
| 0:20–0:50 | Step 1: tap 🎤, speak “লাল সুতি থ্রি-পিস, হাতের কাজ, দাম ৬৫০ টাকা” → transcript appears → “লিস্টিং বানান”. | Voice input demo (real Whisper running in browser) |
| 0:50–1:30 | Step 2: upload a design photo → CLIP check → verdict “🟢 আসল মনে হচ্ছে, ৫৪% মিল”. Then upload a near-copy of a motif → “🟠 একই ডিজাইন মনে হচ্ছে”. | Originality check, both outcomes |
| 1:30–2:20 | Step 3: the Bengali + English listing, hashtags, price advice (“দাম ব্যান্ডের ভেতরে আছে”), poster generated + downloaded. | Listing, price, poster |
| 2:20–2:50 | Optional: AI tagline button (BLOOMZ) → tagline appears. Privacy slide: “সব AI আপনার ফোনেই চলে — কিছু আপলোড হয় না।” | Tagline + privacy |
| 2:50–3:00 | End card: আসলি (Asli) · SLAY HACKS 2026 · GitHub link. | Call to action |

## Recording notes

- Record at 1080×1920 (vertical) or 1920×1080 — Devpost accepts either; keep the app readable.
- Use a real design photo for the upload step (one of the reference motifs rotated, to show the
  orange verdict honestly, plus a genuinely different photo for the green verdict).
- If the model download is slow on first load, pre-load the models before recording (open the
  app once, click through once) so the video shows inference, not downloading.
- Keep the narration short and in Bengali — the audience is Bangladeshi sellers first.
