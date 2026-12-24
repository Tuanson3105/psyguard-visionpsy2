# PsyGuard — Private On-Device Visual Inspector (QVAC VisionPsy2)

> **VisionPsy Hackathon (Jan 11–17, 2027) — Everyday Apps Track**
> Powered by **Tether QVAC `VisionPsy2-850M` / `VisionPsy2-490M`** • 100% Local • Zero Cloud Uploads • MIT License

## Why PsyGuard?
Every day, people take screenshots of **sensitive crypto wallet approvals, utility bills, receipts, and medicine labels**—and paste them into cloud AI chatbots, exposing private addresses, balances, and personal documents.

**PsyGuard** runs **QVAC VisionPsy2** completely locally on your own device via `llama.cpp` or Hugging Face `transformers`, turning VisionPsy2 into a **3-in-1 private everyday safety inspector**:
1. **Wallet & Phishing Guard**: Detects typosquatted URLs, unlimited token approvals (`MaxUint256`), and urgency scams from wallet screenshots without leaking your wallet data to the cloud.
2. **Receipt & Bill Auditor**: Extracts totals, line items, and hidden service/late fees—and explicitly flags blurred or unreadable digits instead of hallucinating.
3. **Label & Medicine Reader**: Reads dense product/medicine labels and surfaces dosage & expiry warnings privately.

---

## Architecture

```
[Photo / Screenshot]
        │
        ▼
[PsyGuard Local Web UI (index.html / app.js)]   <── Zero dependencies, runs locally
        │  HTTP POST (localhost only)
        ▼
[llama-server -hf qvac/VisionPsy2-850M-GGUF:Q4_K_M --port 8080]
   (or scripts/run_visionpsy2.py with Hugging Face Transformers)
        │
        ▼
[Structured JSON Verdict: risk_level, fields, findings, ambiguity flags]
```

---

## Quickstart (Reproducible in 2 Minutes)

### Option A: Local Web App + `llama.cpp` Server (Recommended)
1. Start **QVAC VisionPsy2-850M** locally using `llama.cpp`:
   ```bash
   llama-server -hf qvac/VisionPsy2-850M-GGUF:Q4_K_M --port 8080
   ```
   *(Or use the ultra-compact 490M variant: `llama-server -hf qvac/VisionPsy2-490M-GGUF:Q4_K_M --port 8080`)*

2. Serve the PsyGuard folder locally (any static server works, or open `index.html`):
   ```bash
   npx serve . -l 3000
   # or: python -m http.server 3000
   ```

3. Open `http://localhost:3000`, click **Ping Server** (turns green: `Live Local VisionPsy2`), and test with any of the **3 bundled samples** or your own screenshots.
   *(If the local server is not running, PsyGuard automatically supports Offline Demo Mode for the 3 bundled samples so reviewers can inspect the UI immediately.)*

### Option B: Python CLI (`llama.cpp` or Native Hugging Face Transformers)
```bash
# Using local llama.cpp server
python scripts/run_visionpsy2.py \
  --image samples/sample_1_wallet_phishing.png \
  --mode wallet \
  --backend llamacpp

# Using native Hugging Face Transformers (qvac/VisionPsy2-850M)
# Requires: python>=3.10, torch>=2.4, transformers>=5.9, torchvision
python scripts/run_visionpsy2.py \
  --image samples/sample_3_blurry_confusing_bill.png \
  --mode receipt \
  --backend transformers \
  --model qvac/VisionPsy2-850M
```

---

## Official Track Evaluation (`RESULTS.md`)
Per the **Everyday Apps Track** guidelines, PsyGuard is evaluated on **3 bundled test samples**, including **1 intentionally blurry, tilted, low-contrast utility bill** (`samples/sample_3_blurry_confusing_bill.png`).
See [`RESULTS.md`](./RESULTS.md) for the full test matrix, outputs, and failure-mode handling.

---

## Repository Structure
- `index.html`, `styles.css`, `app.js` — Zero-dependency local web interface
- `scripts/run_visionpsy2.py` — Reproducible CLI for `llama.cpp` & Hugging Face `transformers`
- `scripts/generate_samples.ps1` — Script that deterministically generates all 3 test images
- `samples/` — 3 test images (`wallet_phishing`, `receipt_clean`, `blurry_confusing_bill`)
- `RESULTS.md` — Structured evaluation results on all 3 required test samples
- `DEMO_SCRIPT.md` — 90-second demo video script + X launch thread

## License
MIT License — see [`LICENSE`](./LICENSE).
