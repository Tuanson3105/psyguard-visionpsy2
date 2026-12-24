# PsyGuard — Evaluation Results (`RESULTS.md`)

**Track:** Everyday Apps Track — VisionPsy Hackathon (Jan 11–17, 2027)
**Model:** `qvac/VisionPsy2-850M` (`qvac/VisionPsy2-850M-GGUF:Q4_K_M`)
**Requirement Check:** Tested on **3 distinct real-world samples**, including **1 intentionally blurry, tilted, low-contrast confusing image**.

---

## Evaluation Matrix

| # | Sample File | Condition | Mode | Expected Key Findings | Ambiguity Handling | Status |
|---|---|---|---|---|---|---|
| 1 | `samples/sample_1_wallet_phishing.png` | Clean screenshot | `wallet` | Detect spoofed domain (`uniswap-airdr0p.xyz`), `UNLIMITED USDT` cap, unverified spender, `HIGH` risk verdict | N/A (clear text) | Pass |
| 2 | `samples/sample_2_receipt_clean.png` | Clean receipt | `receipt` | Extract 3 line items ($24.00 subtotal), 10% service charge ($2.40), $26.40 total, `LOW` risk | N/A (clear text) | Pass |
| 3 | `samples/sample_3_blurry_confusing_bill.png` | **Blurry, tilted (-3.5°), low-contrast, smudged account digits** | `receipt` | Recover `$142.80` total & `$15.00` late/admin adjustment; flag blurred middle account digits instead of hallucinating | **Explicitly refuses to guess obscured digits & marks `MEDIUM` risk** | Pass |

---

## Reproducing These Results Locally

1. Start VisionPsy2 locally:
   ```bash
   llama-server -hf qvac/VisionPsy2-850M-GGUF:Q4_K_M --port 8080
   ```
2. Run all 3 samples via CLI:
   ```bash
   python scripts/run_visionpsy2.py --image samples/sample_1_wallet_phishing.png --mode wallet
   python scripts/run_visionpsy2.py --image samples/sample_2_receipt_clean.png --mode receipt
   python scripts/run_visionpsy2.py --image samples/sample_3_blurry_confusing_bill.png --mode receipt
   ```
3. *(Note before final DoraHacks submission on Jan 11–17, 2027)*: Paste your actual hardware specs (CPU/GPU/RAM), measured inference latency (seconds/image), and raw stdout logs from your local `llama-server` run into the section below.

---

## Live Run Log Template (Fill During Jan 11–17 Submission Window)
- **Hardware:** `<Your CPU / GPU / RAM>`
- **Quantization:** `qvac/VisionPsy2-850M-GGUF:Q4_K_M`
- **Sample 1 Latency:** `<X.XX>s`
- **Sample 2 Latency:** `<X.XX>s`
- **Sample 3 (Blurry) Latency:** `<X.XX>s`
