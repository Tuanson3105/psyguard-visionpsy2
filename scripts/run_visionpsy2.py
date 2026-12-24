#!/usr/bin/env python3
"""
PsyGuard CLI — Reproducible QVAC VisionPsy2-850M Runner
Supports both:
  1. llama.cpp OpenAI-compatible local server (--backend llamacpp)
  2. Hugging Face Transformers native PyTorch inference (--backend transformers)

Usage:
  # Option A: With llama.cpp server (fastest on CPU/laptop)
  #   llama-server -hf qvac/VisionPsy2-850M-GGUF:Q4_K_M --port 8080
  python scripts/run_visionpsy2.py --image samples/sample_1_wallet_phishing.png --mode wallet --backend llamacpp

  # Option B: Directly with Hugging Face Transformers
  python scripts/run_visionpsy2.py --image samples/sample_3_blurry_confusing_bill.png --mode receipt --backend transformers
"""

import argparse
import base64
import json
import mimetypes
import sys
import time
import urllib.request
from pathlib import Path

PROMPTS = {
    "wallet": (
        "Inspect this Web3 wallet or dApp screenshot carefully. Return ONLY valid JSON with keys: "
        "verdict, risk_level (HIGH/MEDIUM/LOW), confidence, summary, fields (dict), findings (list). "
        "Flag spoofed domains, unlimited token approvals, or suspicious addresses."
    ),
    "receipt": (
        "Inspect this receipt or utility bill photo (even if blurry or tilted). Return ONLY valid JSON with keys: "
        "verdict, risk_level (HIGH/MEDIUM/LOW), confidence, summary, fields (dict), findings (list). "
        "Extract merchant, date, subtotal, total, and flag hidden fees or unreadable digits without guessing."
    ),
    "medicine": (
        "Inspect this medicine or product label photo. Return ONLY valid JSON with keys: "
        "verdict, risk_level (HIGH/MEDIUM/LOW), confidence, summary, fields (dict), findings (list). "
        "Extract product name, dosage, expiry, and warn if critical text is blurry."
    ),
}


def run_llamacpp(image_path: Path, prompt: str, endpoint: str, model: str) -> str:
    mime, _ = mimetypes.guess_type(str(image_path))
    mime = mime or "image/png"
    b64 = base64.b64encode(image_path.read_bytes()).decode("utf-8")
    payload = {
        "model": model,
        "temperature": 0,
        "max_tokens": 400,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{b64}"}},
                    {"type": "text", "text": prompt},
                ],
            }
        ],
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    return data["choices"][0]["message"]["content"]


def run_transformers(image_path: Path, prompt: str, model_id: str) -> str:
    import torch
    from transformers import AutoModelForImageTextToText, AutoProcessor

    processor = AutoProcessor.from_pretrained(model_id)
    model = AutoModelForImageTextToText.from_pretrained(
        model_id, dtype=torch.bfloat16, device_map="auto"
    )
    messages = [
        {
            "role": "user",
            "content": [
                {"type": "image", "url": str(image_path.resolve())},
                {"type": "text", "text": prompt},
            ],
        }
    ]
    inputs = processor.apply_chat_template(
        messages,
        add_generation_prompt=True,
        tokenize=True,
        return_dict=True,
        return_tensors="pt",
        enable_thinking=False,
    ).to(model.device)
    out = model.generate(**inputs, max_new_tokens=350, do_sample=False)
    return processor.decode(out[0, inputs["input_ids"].shape[1] :], skip_special_tokens=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Run PsyGuard with QVAC VisionPsy2")
    parser.add_argument("--image", required=True, help="Path to input image")
    parser.add_argument("--mode", choices=["wallet", "receipt", "medicine"], default="wallet")
    parser.add_argument("--backend", choices=["llamacpp", "transformers"], default="llamacpp")
    parser.add_argument("--endpoint", default="http://localhost:8080/v1/chat/completions")
    parser.add_argument("--model", default="qvac/VisionPsy2-850M")
    args = parser.parse_args()

    img = Path(args.image)
    if not img.exists():
        print(f"Error: Image not found: {img}", file=sys.stderr)
        return 1

    prompt = PROMPTS[args.mode]
    t0 = time.perf_counter()
    if args.backend == "llamacpp":
        output = run_llamacpp(img, prompt, args.endpoint, args.model)
    else:
        output = run_transformers(img, prompt, args.model)
    elapsed = time.perf_counter() - t0

    print(f"--- PsyGuard ({args.backend} | {args.model} | {elapsed:.2f}s) ---")
    print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
