# আসলি (Asli) — AI Copilot for Bangladeshi Small Sellers

**SLAY HACKS 2026 submission** · Global AI Hackathon · [Devpost](https://slayy-hacks.devpost.com/)

> *আসল ডিজাইন, আসল বিক্রি — Real design, real sales.*

Millions of small sellers in Bangladesh sell clothes on Facebook and WhatsApp. Most of them
describe products by voice note, cannot write a good listing, cannot tell whether a design is
already copied everywhere, and guess their prices. **Asli** is their AI copilot — in Bengali,
on their phone, with no account, no server and no cost.

## What it does

1. **Describe by voice or text (Bengali).** Speak or type, e.g. “লাল সুতি থ্রি-পিস, হাতের কাজ,
   দাম ৬৫০ টাকা”. Whisper-tiny transcribes the voice on-device; a commerce transliteration
   dictionary turns romanized Bengali into Bengali script.
2. **Originality check.** Upload the design photo. CLIP (ViT-B/32) embeds it and compares it
   against a library of common stock motifs and the seller's own past designs. Verdict with a
   similarity score: original / common motif / same design / near-duplicate.
3. **Listing, price & poster.** A structured generator writes a Bengali + English listing,
   hashtags, a price suggestion from real Bangladeshi marketplace price bands (with a profit
   estimate after bKash fees and delivery), and a downloadable 1080×1350 poster. A creative
   Bengali tagline is picked from a curated bank matched to the product's colour.

## AI — 100% on-device, zero keys

| Feature | Model | Where it runs |
|---|---|---|
| Bengali voice → text | Whisper-tiny (ONNX) | Browser, via Transformers.js |
| Design originality | CLIP ViT-B/32, 512-dim embeddings | Browser, via Transformers.js |
| Creative tagline | Curated Bengali bank matched to colour/product | Local code |
| Listing & price | Entity extraction + structured generator + real BD price bands | Local code + `price-data.json` |

BLOOMZ-560m was tested for the tagline (loads and runs) but its Bengali generation was too
weak for a demo (see `validation/VALIDATION.md`), so taglines use the curated bank instead.

No audio, image or text ever leaves the device. No API key, no account, no payment.

## Measured validation (see `validation/`)

- **CLIP:** identical image = 1.000 similarity; shifted copy = 0.989; rotated same design = 0.945;
  recolored same layout = 0.873; distinct reference motifs max 0.853; unrelated photo best match 0.542.
  Verdict bands calibrated from these numbers (≥0.97 near-duplicate, 0.90–0.97 same design,
  0.85–0.90 common motif, <0.85 looks original).
- **Whisper-tiny:** Bengali phrase “আমড়া কাঠের ঢেঁকি” transcribed as “Ambera Kathirad”
  (romanized — phonetically correct; the app transliterates it back to Bengali script and the
  user confirms/edits). Whisper-base was tested and rejected (it output Arabic script).
- **Listing engine:** tested on Bengali-script and romanized inputs — product, colour, fabric,
  work and price (including Bengali digits ৬৫০) all extracted correctly.

## Run it

Static site — no build step, no server needed:

```bash
# any static server, e.g.
python3 -m http.server 8000
# open http://localhost:8000
```

Or deploy free on GitHub Pages (Settings → Pages → deploy from branch).
First use downloads the AI models from Hugging Face (Whisper ~40 MB, CLIP ~350 MB) —
after that everything works offline from cache.

## Project structure

```
index.html                 App UI (Bengali-first)
asli.css                   Styling
app.js                     All logic: voice, CLIP check, listing, price, poster, tagline
price-data.json            BD marketplace price bands (BDT) + fees
reference-embeddings.json  Precomputed CLIP embeddings of the common-motif library
reference-images/          The 8 common-motif images (generated, programmatic)
validation/                Test scripts + measured results
demo-script.md             2–4 min demo video plan
```

## Honest limits

- The originality check compares against a library of common stock motifs and the seller's own
  past designs — **not** the whole internet. That scope is stated in the app.
- Voice transcription of Bengali by the tiny model is romanized and sometimes imperfect; the
  user always confirms/edits the text before the listing is built.
- Price bands marked “indicative” are typical market ranges; the one marked “verified” was
  checked against a real listing range (Nov 2026).

## Built by

MD Rajib Hossen's team — built by Muse (AI assistant) under Rajib's direction, for
SLAY HACKS 2026. Original work; all models are open weights used under their licenses
(Whisper-tiny, CLIP ViT-B/32, via Transformers.js).
