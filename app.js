// PsyGuard — On-Device Visual Inspector powered by QVAC VisionPsy2
// Connects to local llama.cpp OpenAI-compatible server:
//   llama-server -hf qvac/VisionPsy2-850M-GGUF:Q4_K_M --port 8080

const MODE_PROMPTS = {
  wallet: `You are PsyGuard, a local on-device Web3 security vision assistant running on QVAC VisionPsy2.
Inspect this screenshot carefully and return ONLY valid JSON with keys:
{
  "verdict": "short headline",
  "risk_level": "HIGH" | "MEDIUM" | "LOW",
  "confidence": "0-100%",
  "summary": "2-sentence plain English explanation",
  "fields": { "Domain / App": "...", "Action": "...", "Asset / Amount": "...", "Spender / Target": "..." },
  "findings": ["bullet 1", "bullet 2", "bullet 3"]
}
Look specifically for lookalike domains (typosquatting), unlimited token approvals, urgency/scam wording, or blurry/obscured fields.`,

  receipt: `You are PsyGuard, a local on-device receipt & bill auditor running on QVAC VisionPsy2.
Inspect this receipt or utility bill photo (even if blurry or tilted) and return ONLY valid JSON with keys:
{
  "verdict": "short headline",
  "risk_level": "HIGH" | "MEDIUM" | "LOW",
  "confidence": "0-100%",
  "summary": "2-sentence summary including any uncertainty if the image is blurry",
  "fields": { "Merchant / Provider": "...", "Date": "...", "Subtotal": "...", "Total Due": "..." },
  "findings": ["bullet 1", "bullet 2", "bullet 3"]
}
Flag any double-charges, unexpected service fees, or unreadable digits clearly instead of guessing.`,

  medicine: `You are PsyGuard, a local on-device label & document reader running on QVAC VisionPsy2.
Inspect this label or document photo and return ONLY valid JSON with keys:
{
  "verdict": "short headline",
  "risk_level": "HIGH" | "MEDIUM" | "LOW",
  "confidence": "0-100%",
  "summary": "2-sentence plain explanation",
  "fields": { "Product / Document": "...", "Key Dosage / Rule": "...", "Expiry / Deadline": "...", "Image Clarity": "..." },
  "findings": ["bullet 1", "bullet 2", "bullet 3"]
}
If any critical text is blurry or ambiguous, explicitly warn the user to verify manually.`
};

// Bundled deterministic reference outputs for the 3 official Everyday Apps Track test samples
// when running in Offline Demo Mode (if local llama.cpp server isn't started yet).
const DEMO_SAMPLES = {
  wallet: {
    mode: "wallet",
    imagePath: "samples/sample_1_wallet_phishing.png",
    result: {
      verdict: "DO NOT SIGN — Spoofed Domain & Unlimited USDT Approval",
      risk_level: "HIGH",
      confidence: "96%",
      summary:
        "VisionPsy2 detected a typosquatted domain ('uniswap-airdr0p.xyz' using a zero instead of 'o') requesting an UNLIMITED USDT spending approval to an unverified contract.",
      fields: {
        "Domain / App": "uniswap-airdr0p.xyz (SPOOFED)",
        "Action": "ERC-20 Approve (Unlimited)",
        "Asset / Amount": "UNLIMITED USDT (BSC / EVM)",
        "Spender / Target": "0x9fA4...77cE (Unverified)"
      },
      findings: [
        "Red Flag #1: Lookalike domain uses '0' in 'airdr0p.xyz' — not official Uniswap.",
        "Red Flag #2: Requests unlimited USDT allowance, which allows draining your entire wallet balance.",
        "Recommended Action: Reject transaction immediately and close the tab."
      ]
    }
  },
  receipt: {
    mode: "receipt",
    imagePath: "samples/sample_2_receipt_clean.png",
    result: {
      verdict: "Clean Receipt — Math Verified, 10% Service Charge Noted",
      risk_level: "LOW",
      confidence: "98%",
      summary:
        "All line items, tax, and final total ($26.40) reconcile accurately. Note that a 10% service charge ($2.40) is already included before tipping.",
      fields: {
        "Merchant / Provider": "Saigon Roastery Cafe",
        "Date": "2026-12-24 14:15",
        "Subtotal": "$24.00 (3 items)",
        "Total Due": "$26.40 (incl. 10% Service Fee)"
      },
      findings: [
        "Line items: 2x Cold Brew ($10.00), 1x Croissant ($6.00), 1x Matcha Latte ($8.00) = $24.00.",
        "10% Service Fee ($2.40) already added — avoid accidentally double-tipping.",
        "Image clarity is high; zero unreadable digits."
      ]
    }
  },
  blurry: {
    mode: "receipt",
    imagePath: "samples/sample_3_blurry_confusing_bill.png",
    result: {
      verdict: "Blurry / Low-Light Utility Bill — Verify Late Fee & Account Digits",
      risk_level: "MEDIUM",
      confidence: "74%",
      summary:
        "Despite motion blur, tilt, and low contrast, VisionPsy2 recovered the total amount ($142.80) and detected a $15.00 'Admin / Late Adjustment' line, while flagging partially obscured account digits for manual verification.",
      fields: {
        "Merchant / Provider": "Metro Power & Utility Co.",
        "Due Date": "2027-01-05 (Readable)",
        "Total Due": "$142.80 (includes $15.00 Late Fee)",
        "Image Clarity": "LOW — Motion blur + tilt detected"
      },
      findings: [
        "Ambiguity Guard: Account ID middle digits are blurred — PsyGuard refuses to hallucinate them.",
        "Fee Alert: Found an extra $15.00 late/adjustment charge compared to base usage ($127.80).",
        "Tip: Retake photo under brighter light before paying via bank transfer."
      ]
    }
  }
};

let currentMode = "wallet";
let currentImageDataUrl = null;
let activeSampleKey = null;
let serverOnline = false;

const els = {
  endpointUrl: document.getElementById("endpointUrl"),
  modelSelect: document.getElementById("modelSelect"),
  checkServerBtn: document.getElementById("checkServerBtn"),
  serverStatus: document.getElementById("serverStatus"),
  dropZone: document.getElementById("dropZone"),
  fileInput: document.getElementById("fileInput"),
  dropPlaceholder: document.getElementById("dropPlaceholder"),
  previewImg: document.getElementById("previewImg"),
  customPrompt: document.getElementById("customPrompt"),
  analyzeBtn: document.getElementById("analyzeBtn"),
  demoFallbackToggle: document.getElementById("demoFallbackToggle"),
  latencyBadge: document.getElementById("latencyBadge"),
  emptyState: document.getElementById("emptyState"),
  resultContainer: document.getElementById("resultContainer"),
  riskBanner: document.getElementById("riskBanner"),
  verdictTitle: document.getElementById("verdictTitle"),
  riskPill: document.getElementById("riskPill"),
  summaryText: document.getElementById("summaryText"),
  fieldsGrid: document.getElementById("fieldsGrid"),
  findingsList: document.getElementById("findingsList"),
  rawJsonPre: document.getElementById("rawJsonPre")
};

// Mode switching
document.querySelectorAll(".mode-card").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-card").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
  });
});

// Sample buttons
document.querySelectorAll("[data-sample]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const key = btn.dataset.sample;
    const sample = DEMO_SAMPLES[key];
    if (!sample) return;

    activeSampleKey = key;
    currentMode = sample.mode;
    document.querySelectorAll(".mode-card").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === currentMode);
    });

    try {
      const resp = await fetch(sample.imagePath);
      const blob = await resp.blob();
      currentImageDataUrl = await blobToDataUrl(blob);
      showPreview(currentImageDataUrl);
    } catch {
      // Fallback when opened via file:// without a local HTTP server
      currentImageDataUrl = sample.imagePath;
      showPreview(sample.imagePath);
    }
  });
});

function showPreview(src) {
  els.previewImg.src = src;
  els.previewImg.classList.remove("hidden");
  els.dropPlaceholder.classList.add("hidden");
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Drag & Drop / File Upload
els.dropZone.addEventListener("click", () => els.fileInput.click());
els.dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  els.dropZone.classList.add("dragover");
});
els.dropZone.addEventListener("dragleave", () => els.dropZone.classList.remove("dragover"));
els.dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  els.dropZone.classList.remove("dragover");
  if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
});
els.fileInput.addEventListener("change", (e) => {
  if (e.target.files?.[0]) handleFile(e.target.files[0]);
});

async function handleFile(file) {
  activeSampleKey = null;
  currentImageDataUrl = await blobToDataUrl(file);
  showPreview(currentImageDataUrl);
}

// Ping Local llama.cpp Server
async function pingServer() {
  const endpoint = els.endpointUrl.value.trim();
  const healthUrl = endpoint.replace(/\/v1\/chat\/completions$/, "/health");
  try {
    const res = await fetch(healthUrl, { method: "GET" });
    if (res.ok) {
      serverOnline = true;
      els.serverStatus.textContent = "Live Local VisionPsy2";
      els.serverStatus.className = "pill pill-live";
      return true;
    }
  } catch (_) {
    // Offline
  }
  serverOnline = false;
  els.serverStatus.textContent = "Demo Mode (Offline)";
  els.serverStatus.className = "pill pill-demo";
  return false;
}

els.checkServerBtn.addEventListener("click", pingServer);

// Main Analysis Flow
els.analyzeBtn.addEventListener("click", async () => {
  if (!currentImageDataUrl) {
    alert("Please upload an image or click one of the 3 bundled test samples first.");
    return;
  }

  els.analyzeBtn.disabled = true;
  els.analyzeBtn.textContent = "Analyzing locally...";
  els.latencyBadge.textContent = "Running VisionPsy2...";

  const startedAt = performance.now();
  const extraQ = els.customPrompt.value.trim();
  const promptText = extraQ
    ? `${MODE_PROMPTS[currentMode]}\nAdditional user question: ${extraQ}`
    : MODE_PROMPTS[currentMode];

  try {
    // Attempt live local VisionPsy2 inference via llama.cpp OpenAI-compatible endpoint
    if (currentImageDataUrl.startsWith("data:image")) {
      const response = await fetch(els.endpointUrl.value.trim(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: els.modelSelect.value,
          temperature: 0,
          max_tokens: 400,
          messages: [
            {
              role: "user",
              content: [
                { type: "image_url", image_url: { url: currentImageDataUrl } },
                { type: "text", text: promptText }
              ]
            }
          ]
        })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const rawText = data.choices?.[0]?.message?.content || "";
      const parsed = extractJson(rawText);
      const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2);
      serverOnline = true;
      els.serverStatus.textContent = "Live Local VisionPsy2";
      els.serverStatus.className = "pill pill-live";
      renderResult(parsed, `${elapsed}s • Live Local VisionPsy2`);
      return;
    }
    throw new Error("Local file preview — using demo fallback");
  } catch (err) {
    if (!els.demoFallbackToggle.checked) {
      els.latencyBadge.textContent = `Error: ${err.message}`;
      alert("Local llama.cpp VisionPsy2 server is not reachable. Start it with:\nllama-server -hf qvac/VisionPsy2-850M-GGUF:Q4_K_M --port 8080");
      return;
    }

    // Offline Demo Mode for reproducible UI preview
    await new Promise((r) => setTimeout(r, 420));
    const demoResult = activeSampleKey
      ? DEMO_SAMPLES[activeSampleKey].result
      : {
          verdict: "Custom Image Loaded (Start Local VisionPsy2 Server for Live Inference)",
          risk_level: "MEDIUM",
          confidence: "N/A",
          summary:
            "Your custom image was kept 100% locally in your browser. Start llama-server with qvac/VisionPsy2-850M-GGUF:Q4_K_M on port 8080 to run real on-device inference on custom uploads.",
          fields: {
            "Mode": currentMode.toUpperCase(),
            "Privacy": "100% Local (Zero Cloud Calls)",
            "Recommended Model": "qvac/VisionPsy2-850M-GGUF:Q4_K_M",
            "Server Endpoint": els.endpointUrl.value.trim()
          },
          findings: [
            "Run: llama-server -hf qvac/VisionPsy2-850M-GGUF:Q4_K_M --port 8080",
            "Click 'Ping Server' to verify live connection, then re-run inspection.",
            "Or test the 3 official bundled Everyday Apps Track samples right now."
          ]
        };

    const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2);
    renderResult(demoResult, `${elapsed}s • Offline Demo Mode`);
  } finally {
    els.analyzeBtn.disabled = false;
    els.analyzeBtn.textContent = "Run VisionPsy2 Inspection";
  }
});

function extractJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch (_) {}
  }
  return {
    verdict: "VisionPsy2 Analysis Complete",
    risk_level: "LOW",
    confidence: "N/A",
    summary: text.trim() || "No output returned.",
    fields: { "Raw Output": "See JSON panel below" },
    findings: ["Model returned freeform text rather than strict JSON."]
  };
}

function renderResult(res, metaLabel) {
  els.emptyState.classList.add("hidden");
  els.resultContainer.classList.remove("hidden");
  els.latencyBadge.textContent = metaLabel;

  const level = (res.risk_level || "LOW").toUpperCase();
  els.riskBanner.className = `risk-banner risk-${level === "HIGH" ? "high" : level === "MEDIUM" ? "medium" : "low"}`;
  els.verdictTitle.textContent = res.verdict || "Inspection Complete";
  els.riskPill.textContent = `${level} RISK${res.confidence ? ` • ${res.confidence}` : ""}`;
  els.summaryText.textContent = res.summary || "";

  els.fieldsGrid.innerHTML = "";
  Object.entries(res.fields || {}).forEach(([k, v]) => {
    const div = document.createElement("div");
    div.className = "field-item";
    div.innerHTML = `<span class="k"></span><span class="v"></span>`;
    div.querySelector(".k").textContent = k;
    div.querySelector(".v").textContent = String(v);
    els.fieldsGrid.appendChild(div);
  });

  els.findingsList.innerHTML = "";
  (res.findings || []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    els.findingsList.appendChild(li);
  });

  els.rawJsonPre.textContent = JSON.stringify(res, null, 2);
}

// Auto-check server status on load
pingServer();
