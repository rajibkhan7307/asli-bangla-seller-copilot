# Validation — measured results (28 Nov 2026)

All tests run with @xenova/transformers 2.17.2 (Node 24), models from Hugging Face.

## CLIP ViT-B/32 (image-feature-extraction, 512-dim, L2-normalized cosine)

| Comparison | Similarity |
|---|---|
| Identical image vs itself | 1.000 |
| Shifted copy vs original (stripes) | 0.989 |
| Rotated same design vs original (floral) | 0.945 |
| Recolored same layout vs original (stripes) | 0.873 |
| Max pairwise between distinct reference motifs | 0.853 (polka-blue vs triangles-green) |
| Unrelated photo, best match in library | 0.542 |

Verdict bands used in the app (calibrated from the above):
- ≥ 0.97 → near-duplicate (red)
- 0.90–0.97 → same design, possibly edited (orange)
- 0.85–0.90 → same family / common motif (yellow)
- < 0.85 → looks original (green)

## Whisper-tiny (Bengali ASR)

Sample: Lingua Libre Bengali recording "আমড়া কাঠের ঢেঁকি" (Wikimedia Commons, CC).
- whisper-tiny → "Ambera Kathirad" (+ spurious "Thank you" hallucination on the 2s clip).
  Romanized but phonetically correct — the app transliterates it back to Bengali script and
  the user confirms/edits.
- whisper-base → Arabic-script output ("امرا قطر دیکی") — rejected, worse than tiny.

## Listing engine (pure-logic test, `node` harness)

- Bengali-script input "লাল সুতি থ্রি-পিস, হাতের কাজ, দাম ৬৫০ টাকা" →
  product থ্রি-পিস, color লাল, fabric সুতি, work হাতের কাজ, price 650 (Bengali digits handled).
- Romanized input "neel georgette sharee block print 1200 taka" →
  product শাড়ি, color নীল, fabric জর্জেট, work ব্লক প্রিন্ট, price 1200.
- Price advice: ৳650 inside the verified three-piece band (৳518–1500) → "ব্যান্ডের ভেতরে আছে".

## Text generation (BLOOMZ-560m) — tested, NOT used in the app

- Qwen2.5-0.5B-Instruct: tokenizer gated (401) — not usable without auth, rejected.
- BLOOMZ-560m: loads and runs, but Bengali generation is too weak for a demo:
  - Plain prompt → "দক্ষিণ" (single meaningless word).
  - Few-shot prompt → "নীল শিকে থেকে শুরু..." (nonsense fragment).
  Decision: taglines use a curated Bengali bank matched to the product's colour (deterministic,
  always good). The two real AI engines in the app are Whisper-tiny and CLIP.
