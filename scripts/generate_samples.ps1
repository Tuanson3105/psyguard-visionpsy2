Add-Type -AssemblyName System.Drawing

$sampleDir = "C:\Users\Admin\.gemini\antigravity\scratch\psyguard-visionpsy2\samples"
New-Item -ItemType Directory -Force -Path $sampleDir | Out-Null

# ==========================================================
# Sample 1: Web3 Phishing Wallet Approval Prompt (Clean)
# ==========================================================
$b1 = New-Object System.Drawing.Bitmap(760, 520)
$g1 = [System.Drawing.Graphics]::FromImage($b1)
$g1.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g1.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g1.Clear([System.Drawing.Color]::FromArgb(18, 22, 30))

$fH = New-Object System.Drawing.Font("Segoe UI", 18, [System.Drawing.FontStyle]::Bold)
$fM = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Regular)
$fMB = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold)
$fS = New-Object System.Drawing.Font("Consolas", 12, [System.Drawing.FontStyle]::Regular)

# Fake wallet modal card
$g1.FillRectangle((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(28, 34, 46))), 80, 35, 600, 450)
$g1.DrawRectangle((New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(70, 90, 120), 2)), 80, 35, 600, 450)

$g1.DrawString("Signature Request - Spending Cap", $fH, [System.Drawing.Brushes]::White, 115, 62)
$g1.DrawString("Requesting Site:  https://uniswap-airdr0p.xyz/claim", $fMB, (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 160, 160))), 115, 112)
$g1.DrawLine((New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(55, 68, 90), 1)), 115, 148, 645, 148)

$g1.DrawString("Action:", $fM, [System.Drawing.Brushes]::LightGray, 115, 170)
$g1.DrawString("ERC-20 Approve (USDT)", $fMB, [System.Drawing.Brushes]::White, 280, 170)

$g1.DrawString("Spending Cap:", $fM, [System.Drawing.Brushes]::LightGray, 115, 210)
$g1.DrawString("UNLIMITED USDT (MaxUint256)", $fMB, (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 210, 80))), 280, 210)

$g1.DrawString("Spender Contract:", $fM, [System.Drawing.Brushes]::LightGray, 115, 250)
$g1.DrawString("0x9fA4d38B2190cE11489F0012c77cE (Unverified)", $fS, [System.Drawing.Brushes]::White, 280, 252)

$g1.DrawString("Network:", $fM, [System.Drawing.Brushes]::LightGray, 115, 290)
$g1.DrawString("BNB Smart Chain (BSC)", $fMB, [System.Drawing.Brushes]::White, 280, 290)

$g1.DrawString("URGENT: Claim expires in 02:14! Approve now to receive 450 UNI.", $fM, (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 120, 120))), 115, 345)

# Buttons
$g1.FillRectangle((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(60, 70, 88))), 140, 405, 210, 46)
$g1.DrawString("Reject", $fMB, [System.Drawing.Brushes]::White, 218, 417)
$g1.FillRectangle((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(37, 99, 235))), 390, 405, 210, 46)
$g1.DrawString("Confirm Approve", $fMB, [System.Drawing.Brushes]::White, 425, 417)

$b1.Save((Join-Path $sampleDir "sample_1_wallet_phishing.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g1.Dispose(); $b1.Dispose()

# ==========================================================
# Sample 2: Clean Cafe Receipt
# ==========================================================
$b2 = New-Object System.Drawing.Bitmap(620, 680)
$g2 = [System.Drawing.Graphics]::FromImage($b2)
$g2.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g2.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g2.Clear([System.Drawing.Color]::FromArgb(245, 243, 236))

$fRTitle = New-Object System.Drawing.Font("Consolas", 20, [System.Drawing.FontStyle]::Bold)
$fR = New-Object System.Drawing.Font("Consolas", 14, [System.Drawing.FontStyle]::Regular)
$fRB = New-Object System.Drawing.Font("Consolas", 15, [System.Drawing.FontStyle]::Bold)

$g2.DrawString("SAIGON ROASTERY CAFE", $fRTitle, [System.Drawing.Brushes]::Black, 135, 40)
$g2.DrawString("District 1, Ho Chi Minh City", $fR, [System.Drawing.Brushes]::DimGray, 155, 78)
$g2.DrawString("Date: 2026-12-24   Time: 14:15", $fR, [System.Drawing.Brushes]::Black, 110, 120)
$g2.DrawString("----------------------------------------", $fR, [System.Drawing.Brushes]::Gray, 60, 155)

$g2.DrawString("2x Cold Brew Coffee             `$10.00", $fR, [System.Drawing.Brushes]::Black, 60, 195)
$g2.DrawString("1x Almond Croissant              `$6.00", $fR, [System.Drawing.Brushes]::Black, 60, 235)
$g2.DrawString("1x Iced Matcha Latte             `$8.00", $fR, [System.Drawing.Brushes]::Black, 60, 275)

$g2.DrawString("----------------------------------------", $fR, [System.Drawing.Brushes]::Gray, 60, 325)
$g2.DrawString("Subtotal:                       `$24.00", $fR, [System.Drawing.Brushes]::Black, 60, 365)
$g2.DrawString("Service Charge (10%):            `$2.40", $fR, [System.Drawing.Brushes]::Black, 60, 405)
$g2.DrawString("========================================", $fR, [System.Drawing.Brushes]::Black, 60, 450)
$g2.DrawString("TOTAL DUE:                      `$26.40", $fRB, [System.Drawing.Brushes]::Black, 60, 490)
$g2.DrawString("Thank you! Service fee already included.", $fR, [System.Drawing.Brushes]::DimGray, 75, 575)

$b2.Save((Join-Path $sampleDir "sample_2_receipt_clean.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g2.Dispose(); $b2.Dispose()

# ==========================================================
# Sample 3: Intentionally Blurry, Tilted, Low-Contrast Utility Bill
# (Fulfills Everyday Apps Track requirement: >= 1 blurry/confusing image)
# ==========================================================
$b3Raw = New-Object System.Drawing.Bitmap(700, 520)
$g3 = [System.Drawing.Graphics]::FromImage($b3Raw)
$g3.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g3.Clear([System.Drawing.Color]::FromArgb(175, 178, 172))

# Slight camera tilt
$g3.TranslateTransform(350, 260)
$g3.RotateTransform(-3.5)
$g3.TranslateTransform(-350, -260)

# Paper background with dim lighting
$g3.FillRectangle((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(205, 206, 198))), 70, 45, 560, 430)

$lowContrast = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(145, 65, 68, 64))
$lowContrastDark = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(175, 42, 46, 44))
$g3.DrawString("METRO POWER & UTILITY CO.", $fRTitle, $lowContrastDark, 120, 75)
$g3.DrawString("Statement Period: Dec 2026", $fR, $lowContrast, 120, 120)
$g3.DrawString("Account ID: 8842-####-9104", $fR, $lowContrast, 120, 155)
$g3.DrawString("Due Date:   2027-01-05", $fR, $lowContrastDark, 120, 190)
$g3.DrawString("------------------------------------", $fR, $lowContrast, 120, 225)
$g3.DrawString("Electricity Usage:         `$127.80", $fR, $lowContrast, 120, 260)
$g3.DrawString("Admin / Late Adjustment:    `$15.00", $fR, $lowContrastDark, 120, 295)
$g3.DrawString("------------------------------------", $fR, $lowContrast, 120, 330)
$g3.DrawString("TOTAL AMOUNT DUE:          `$142.80", $fRB, $lowContrastDark, 120, 368)

# Simulate heavy thumb/shadow smear over middle digits of Account ID
$g3.FillEllipse((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(180, 170, 172, 165))), 275, 148, 95, 34)
$g3.Dispose()

# Downscale & upscale to simulate real phone camera blur / out-of-focus shot
$small = New-Object System.Drawing.Bitmap(260, 193)
$gs = [System.Drawing.Graphics]::FromImage($small)
$gs.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::Bilinear
$gs.DrawImage($b3Raw, 0, 0, 260, 193)
$gs.Dispose()

$b3Blur = New-Object System.Drawing.Bitmap(700, 520)
$gb = [System.Drawing.Graphics]::FromImage($b3Blur)
$gb.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBilinear
$gb.DrawImage($small, 0, 0, 700, 520)
$gb.Dispose()

$b3Blur.Save((Join-Path $sampleDir "sample_3_blurry_confusing_bill.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$small.Dispose(); $b3Raw.Dispose(); $b3Blur.Dispose()

Write-Output "SAMPLES_GENERATED_OK"
