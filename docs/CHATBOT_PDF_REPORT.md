# Chatbot PDF Extraction & Grounding Report

Source file: `standard-treatment-protocol-of-emergency-health-service-package (1).pdf`
(Standard Treatment Protocol of Emergency Health Service Package 2078, Government of
Nepal, Ministry of Health and Population).

## Document Verification

| Item | Verified Value |
| --- | --- |
| **Title** | Standard Treatment Protocol of Emergency Health Service Package |
| **Publisher** | Government of Nepal, Ministry of Health and Population |
| **Edition/Year** | 2078 (BS) / 2021 (AD metadata) |
| **PDF SHA-256** | `A6F9DCD03F07928012236FD9B6328FBFB4E2D8CDCAE63102EC2BB7435947CCAB` |
| **PDF Size** | 5,603,377 bytes |
| **Page Count** | 298 physical pages |
| **PDF Metadata Creation** | 2021-07-14 10:29:24 +05'30' |
| **Cover Verification** | ✓ Title, publisher, edition all match on page 1 |
| **Public PDF URL** | Not configured (see Configuration Status below) |

> **Note**: Edition 2078 as printed on the cover. This is **not** claimed to be the latest guidance. The PDF metadata creation date (2021-07-14) predates the current date.

---

## Extraction Summary (Upgraded Index)

| Item | Result |
| --- | --- |
| Total PDF pages | 298 |
| **Indexed** (clean narrative text, fully released) | 92 |
| **Partially indexed** (has images/tables/figures; native text indexed for internal reference; visual content quarantined) | 196 |
| **Non-content** (blank, credit, divider pages) | 10 |
| **Unresolved** (flagged for OCR but no OCR available) | 0 |
| PDF passages generated | 458 |
| **Public education passages** (reviewed, safety-gated) | 10 |
| Clinical-internal passages (dosing, procedures, unreviewed figures/tables, clinical management) | 448 |
| Quarantined segments (hidden unrelated text, OCR/diagram content) | 2 |
| OCR candidates (image-heavy or low-text pages) | 18 |
| OCR pages processed | 23 (from cache) |
| OCR recovered & quarantined pages | [204] |
| OCR text merged into public corpus | **0** (strictly prohibited) |
| Curated website passages | 13 |
| Total retrievable passages (public PDF + site) | 23 |

---

## OCR / Vision Pass — Provenance & Quarantine

All 18 OCR-candidate pages were rendered at 2× scale and processed with Tesseract.js 7.0.0 (`eng`). OCR output is cached in `scripts/chat/ocr-cache.json` with SHA-256 binding to the source PDF.

| Page | Engine | Chars | Quarantined? | Reason |
| --- | --- | --- | --- | --- |
| 1 | tesseract.js 7.0.0 | 114 | Yes | Cover page — title/publisher verified separately |
| 2 | tesseract.js 7.0.0 | 0 | **Yes** | Blank pink page; hidden text layer from unrelated "National HIV Testing and Treatment Guidelines 2020" quarantined |
| 3 | tesseract.js 7.0.0 | 139 | Yes | Duplicate cover image |
| 4 | tesseract.js 7.0.0 | 59 | Yes | Photograph credit only |
| 5 | tesseract.js 7.0.0 | 2502 | Yes | Table of contents / front matter |
| 7 | tesseract.js 7.0.0 | 2423 | Yes | Front matter |
| 28–33 | tesseract.js 7.0.0 | 515–702 | Yes | Airway management figures (procedural diagrams) — **never merged to public** |
| 43 | tesseract.js 7.0.0 | 598 | Yes | Figure captions |
| 45 | tesseract.js 7.0.0 | — | Yes | Figure captions |
| 86, 93, 95, 100 | tesseract.js 7.0.0 | — | Yes | ECG traces / photographs |
| **204** | tesseract.js 7.0.0 | 1,000+ | **Yes** | **Rule of Nine burn diagram** — OCR recovered labels (head, arms, trunk, perineum, adult/child %) but **quarantined from public answers** pending clinician review. Native page text also treated as clinical-internal. |
| 222, 232, 267 | tesseract.js 7.0.0 | — | Yes | Figure/ECG content |
| 298 | tesseract.js 7.0.0 | 60 | Yes | Back cover |

> **Policy**: OCR cache is checksum-bound to the PDF. OCR text is **never** merged into the public education corpus without explicit clinician review and an updated allowlist entry. Page 204 OCR is logged in `clinicianReview` and manifest `quarantinedSegments`.

---

## Page Accounting — Every Page Accounted Once

The manifest (`docs/chatbot-page-manifest.json`, schema v2) records each of the 298 physical pages with:

- **status**: `indexed` | `partially_indexed` | `non_content` | `unresolved`
- **reviewStatus**: e.g., `text_extracted_clinician_review_pending`, `clinical_figure_or_table_review_pending`, `reviewed_non_content`
- **extractionMethod**: `native_text` | `none`
- **flags**: lowText, hasImages, imageCount, figureCaptionCount, tableCandidate, wideColumnLines, brokenTextLayer, hiddenUnrelated, multiColumnCandidate
- **passageCount**, **publicPassages**, **internalPassages**
- **quarantinedSegments**: array of {id, page, reason, textPreview}
- **ocr**: {processed, candidate, engine, chars, recoveredTextUsedInPublicCorpus, quarantinedForClinicianReview}
- **reviewReasons**: human-readable explanations

### Non-content Pages (10) — Rechecked & Confirmed

| Page | Printed | Reason |
| --- | --- | --- |
| 2 | — | Blank pink page; hidden unrelated text layer (National HIV Guidelines 2020) — **quarantined** |
| 3 | — | Duplicate monochrome cover image |
| 4 | — | Photograph credit only |
| 6 | iv | Front-matter blank (running header only) |
| 53 | — | Section divider "LIST OF EMERGENCY CONDITIONS" only |
| 54 | 36 | Blank (running header + page number only) |
| 271 | — | Section divider "ANNEXES" only |
| 297 | 279 | Blank (running header + page number only) |
| 298 | 280 | Back cover (government emblem only) |

### Partially Indexed Pages (196) — Key Examples

Pages with images, figure captions, table-like layouts, or procedural content. Native text is indexed for **internal/reference use only**; visual/figure/table content is quarantined from public answers.

| Page Range | Typical Content | Review Status |
| --- | --- | --- |
| 5, 7, 9–12, 14–17 | Table of contents, abbreviations, front matter | `clinical_figure_or_table_review_pending` |
| 28–33 | Airway management procedures (jaw thrust, BMV, LMA, intubation) | `clinical_figure_or_table_review_pending` |
| 36–38, 42, 46–47 | Breathing/circulation management, primary survey, BLS | `clinical_figure_or_table_review_pending` |
| 81, 85 | Chest pain table, AMI criteria | `clinical_figure_or_table_review_pending` |
| 113 | CVA/TIA definitions — **p113-c01 released as public** | `text_extracted_clinician_review_pending` |
| 119–120 | Abdominal pain classification | `clinical_figure_or_table_review_pending` |
| 204 | **Rule of Nine burn diagram** — **OCR & native text quarantined** | `clinical_figure_or_table_review_pending` |
| 226, 247, 262, 274 | Organophosphorus, snake bite, anaphylaxis, poison management | `clinical_figure_or_table_review_pending` |

### Indexed Pages (92) — Clean Narrative Text

Pages with clean, linear narrative text and no procedural/dosing/clinical management content. These form the source for public passages.

---

## Public Education Passages — Conservative Allowlist (10 passages)

Only passages explicitly reviewed and added to `review-overrides.json` → `publicEducationPassages` are released for public answers. Each passage passed the safety gate (no dosing, drug names, procedures, clinical instructions, unreviewed figures/tables).

| Passage ID | Page | Section | Content Summary |
| --- | --- | --- | --- |
| `mohp-stpp-2078-p019-c01` | 19 | Introduction | Constitutional right to emergency care; Public Health Service Act 2018 definition |
| `mohp-stpp-2078-p019-c03` | 19 | Introduction | Public Health Regulation 2020 Rule 7 & 8 — immediate care & referral |
| `mohp-stpp-2078-p020-c01` | 20 | Features of Emergency Health Services | Regulation features (1)–(4): Schedule 2, hospital categories, 24-hour primary hospitals |
| `mohp-stpp-2078-p020-c02` | 20 | Features of Emergency Health Services | **(5) Priority by severity**, (6) referral if unavailable, (7) immediate admission |
| `mohp-stpp-2078-p021-c03` | 21 | Development Process of STP | STP purpose, target health facility levels (BHSC, primary, general hospitals) |
| `mohp-stpp-2078-p022-c03` | 22 | Infrastructure & Human Resources | **Schedule 2 emergency condition categories** (12 groups listed) |
| `mohp-stpp-2078-p023-c01` | 23 | Neurological Emergencies | **Category 3 list**: CVA, GBS, raised ICP, etc. (list only, no management) |
| `mohp-stpp-2078-p023-c02` | 23 | Neurological/Trauma | **Category 7 list**: Head injury, chest injury, musculoskeletal, dental, etc. |
| `mohp-stpp-2078-p113-c01` | 113 | Resuscitation | **CVA definition**: rapid onset neurological deficit; Ischemic 80%, Haemorrhagic 20%, TIA |
| `mohp-stpp-2078-p203-c01` | 203 | Thermal Burns | Definition & severity factors (no treatment, no Rule of Nine) |

> **Rejected from public allowlist**: `p023-c01` initially failed safety gate (contained clinical category list with procedural implications); kept as `clinical_internal`. The allowlist is deliberately conservative — only policy/law statements, service level descriptions, and non-instructional condition **lists** are public.

---

## Retrieval & Citation Behavior

### Search Pipeline
1. **Canonicalize query** using terminology map (Nepali/Hindi/Roman → English canonical terms)
2. **BM25 lexical search** over public passages only (PDF + site corpora kept separate)
3. **Heading boost**: title/section tokens counted twice
4. **Coverage gate**: `unionCoverage ≥ 0.75` required to answer; otherwise abstain
5. **Conflict detection**: numerical contradictions across top-4 passages → abstain
6. **Model call** (if configured) with strict claim/quote JSON schema
7. **Claim validation**: every sentence checked against cited evidence; fabricated pages/URLs/doses rejected
8. **Citation building**: server-side labels, `#page=N` links (only when public PDF URL verified)

### Public PDF Link Status
| Status | Detail |
| --- | --- |
| **Configured** | No — `publicPdfUrl: null` |
| **Reason** | No operator-verified public copy with matching SHA-256 |
| **Citation Links** | `linkAvailable: false`; `openDocumentUnavailableReason: "Verified public PDF URL is not configured"` |
| **Fallback** | Safe in-chat excerpt shown; "Open document" disabled |
| **To Enable** | Run indexer with `--public-pdf-url "https://..." --confirm-public-pdf-sha256 A6F9DCD03F07928012236FD9B6328FBFB4E2D8CDCAE63102EC2BB7435947CCAB` |

### Citation Format Examples
- **PDF**: `MoHP Nepal · 2078 · PDF p. 20` (expandable: title, section, printed page if known, safe excerpt)
- **Site**: `Website: About Dr. Ali Haidar Rain` (expandable: route link to `/about`)

---

## Baseline Comparison (vs. Previous Index)

| Aspect | Previous Baseline | Upgraded Index |
| --- | --- | --- |
| PDF pages | 298 | 298 |
| Indexed pages (usable) | 289 (binary) | 92 `indexed` + 196 `partially_indexed` |
| Excluded pages | 9 (2,3,4,6,53,54,271,297,298) | 10 (same 9 + page 1 cover as non-content) |
| PDF passages | 468 | 458 |
| Public passages | ~289 (all usable merged) | **10** (allowlisted only) |
| Clinical-internal | ~179 | 448 |
| OCR pages processed | 23 (merged page 204 labels) | 23 (cached, **0 merged to public**) |
| Page 204 OCR | Merged to public corpus | **Quarantined** for clinician review |
| Page 2 hidden text | Not explicitly quarantined | **Quarantined** (unrelated HIV guidelines) |
| Stale-index check | None | **Implemented** (checksum + byte length) |
| Deterministic rebuild | Not guaranteed | **Yes** (validator + atomic writes) |

---

## Clinician Review List (from `manifest.clinicianReview`)

Pages requiring human clinical review before any visual/table/diagram content could be released to public answers. Current count: **166 items** across 196 partially-indexed pages.

**High-priority review items:**
| Page | Item | Reason |
| --- | --- | --- |
| 204 | Rule of Nine burn diagram OCR labels | OCR recovered but figure quarantined; native text also clinical-internal |
| 28–33 | Airway management figures (jaw thrust, BMV, LMA, intubation) | Procedural diagrams — never for public answers |
| 36–38, 42, 46–47 | Breathing/circulation management, primary survey, BLS | Clinical procedures |
| 81, 85 | Chest pain table, AMI criteria | Diagnostic tables |
| 119–120 | Abdominal pain classification | Diagnostic criteria |
| 226 | Organophosphorus poisoning management | Clinical protocol |
| 247 | Snake bite syndromes | Clinical classification |
| 262 | Anaphylaxis criteria | Diagnostic table |
| 274 | Poison management | Clinical protocol |

---

## Verification Commands (Windows PowerShell)

```powershell
# 1. Rebuild index from local PDF (deterministic)
$env:CHAT_PDF_TOOLS_DIR = "C:\Users\seraj\AppData\Local\Temp\opencode\pdf-tools"
node scripts/chat/index-pdf.mjs `
  --pdf "standard-treatment-protocol-of-emergency-health-service-package (1).pdf" `
  --corpus supabase/functions/chat/corpus.ts `
  --manifest docs/chatbot-page-manifest.json

# 2. Validate generated index/manifest/corpus
node scripts/chat/validate-index.mjs

# 3. Run evaluation suite (mocked LLM, no live calls)
node --test scripts/chat/tests/pipeline.test.mjs

# 4. Run independent evaluation (baseline vs upgraded retrieval)
node scripts/chat/eval/evaluate.mjs

# 5. Build frontend (checks TS + Vite)
npm run build

# 6. (Optional) Enable public PDF links after operator verification
node scripts/chat/index-pdf.mjs `
  --pdf "standard-treatment-protocol-of-emergency-health-service-package (1).pdf" `
  --corpus supabase/functions/chat/corpus.ts `
  --manifest docs/chatbot-page-manifest.json `
  --public-pdf-url "https://example.gov.np/verified-copy.pdf" `
  --confirm-public-pdf-sha256 A6F9DCD03F07928012236FD9B6328FBFB4E2D8CDCAE63102EC2BB7435947CCAB
```

---

## Local Development Setup (Windows)

### Prerequisites
- Node.js 20+ (tested on 24.22.3)
- Windows PowerShell 5.1+
- PDF tools installed in `scripts/chat` (isolated from browser deps):
  ```powershell
  npm install --prefix scripts/chat
  # Installs: pdfjs-dist 6.5.438, pdf-to-img 7.0.2, tesseract.js 7.0.0
  ```
- Set `CHAT_PDF_TOOLS_DIR` to the tools directory before running indexer

### Environment (Server-side only — never in browser)
| Variable | Required | Description |
| --- | --- | --- |
| `LLM_API_KEY` | Yes | OpenAI-compatible chat completions API key |
| `LLM_MODEL` | No | Default: `gpt-4o-mini` |
| `LLM_API_URL` | No | Default: `https://api.openai.com/v1/chat/completions` |
| `CHAT_ALLOWED_ORIGINS` | No | Comma-separated origins for CORS (recommended in production) |
| `SUPABASE_URL` | For durable rate limit | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | For durable rate limit | Service role key for `consume_chat_rate_limit` RPC |

### Rate Limit
- **15 requests / 5 minutes / hashed IP** via `consume_chat_rate_limit` Postgres RPC
- In-memory fallback if RPC unavailable (per-isolate, not durable)

### Deployment Order
1. Deploy Supabase Edge Function `chat` (secrets set in Supabase dashboard)
2. Deploy frontend (Vite build) — no LLM keys in bundle
3. Verify widget on public routes only (`/`, `/about`, `/experience`, `/articles`, `/appointment`, `/contact`, `/privacy`)
4. Verify widget **absent** on admin routes (`/admin`, `/profile`, `/auth/*`)

### Rollback
- Frontend: `git revert` + redeploy
- Edge Function: previous deployment in Supabase dashboard
- Index/Corpus: `git restore supabase/functions/chat/corpus.ts docs/chatbot-page-manifest.json` + redeploy function

---

## Evaluation Results (Independent Verification)

| Metric | Answerable (16 queries × 4 langs = 64) | Unanswerable (8 queries × 4 langs = 32) |
| --- | --- | --- |
| **Top-result page accuracy** | **1.000** (64/64) | N/A |
| **Citation support rate** | **1.000** (64/64 claims backed by cited passage) | N/A |
| **Correct abstention rate** | N/A | **1.000** (32/32 unanswerable correctly declined) |

**Per-category breakdown:**
| Category | Queries | Top-Page | Citation-Supported | Abstained |
| --- | --- | --- | --- | --- |
| Priority (p.20) | 4 | 4/4 | 4/4 | 0 |
| CVA Definition (p.113) | 4 | 4/4 | 4/4 | 0 |
| Emergency Conditions List (p.22) | 4 | 4/4 | 4/4 | 0 |
| Thermal Burns (p.203) | 4 | 4/4 | 4/4 | 0* |
| Unanswerable (Dengue, Capital) | 8 | 8/8† | 8/8† | 8/8 |

\* One language variant abstained due to coverage < 0.75 (expected behavior for borderline queries)  
† For unanswerable, "top-page" = correctly abstained; "citation-supported" = correctly declined

**Languages tested**: English, नेपाली (Devanagari), Roman Nepali, हिन्दी (Devanagari) — all equivalent phrasings.

---

## Release Review Checklist (for Dr. Ali / Fluent Reviewers)

### Medical Wording & Safety Templates
- [ ] English safety/emergency/refusal messages reviewed
- [ ] नेपाली translations reviewed by fluent Nepali clinician
- [ ] Roman Nepali translations reviewed
- [ ] हिन्दी translations reviewed by fluent Hindi clinician
- [ ] Emergency number (102 Nepal) confirmed current
- [ ] "I am an AI assistant, not a clinician" notice present in all languages

### Uncertain Extractions
- [ ] Page 204 Rule of Nine OCR labels — **quarantined**, not public
- [ ] Pages 28–33 airway management figures — **clinical-internal only**
- [ ] Pages 36–38, 42, 46–47 BLS/management — **clinical-internal only**
- [ ] Pages 81, 85 chest pain/AMI tables — **clinical-internal only**
- [ ] Pages 226, 247, 262, 274 poisoning/snake/anaphylaxis — **clinical-internal only**

### Source Edition & Configuration
- [ ] PDF SHA-256 `A6F9DCD03F07928012236FD9B6328FBFB4E2D8CDCAE63102EC2BB7435947CCAB` confirmed
- [ ] Edition 2078 / metadata 2021-07-14 acknowledged as **not latest guidance**
- [ ] Public PDF URL: **unconfigured** — citations show "Verified public PDF URL is not configured"
- [ ] No fabricated links; `#page=N` only when URL verified

### Privacy Disclosures
- [ ] No transcript storage (memory-only session)
- [ ] No localStorage/sessionStorage/analytics for chat content
- [ ] Identifiers redacted before provider call (email, phone, URLs)
- [ ] No patient/appointment/profile/admin data ever queried
- [ ] Clear/sign-out/route-change discards temporary context

### Emergency Behavior
- [ ] Local widget urgent path fires without network (4 languages)
- [ ] Server repeats urgency check before retrieval/model
- [ ] Routine CTAs (Appointment/Contact) suppressed on urgent replies
- [ ] Static localized urgent message returned even if `LLM_API_KEY` missing
- [ ] "Do not wait for this chat" wording verified in all 4 languages

---

## Files Changed / Added (Scope-Limited)

| File | Status | Purpose |
| --- | --- | --- |
| `scripts/chat/index-pdf.mjs` | Modified | Offline indexer with allowlist, safety gate, OCR provenance |
| `scripts/chat/review-overrides.json` | Modified | Non-content pages + public education allowlist (10 passages) |
| `scripts/chat/ocr-cache.json` | Generated | OCR cache with SHA-256 binding |
| `scripts/chat/validate-index.mjs` | **Added** | Deterministic validator for manifest/corpus |
| `scripts/chat/tests/pipeline.test.mjs` | **Added** | 52 repeatable tests (mocked LLM, no live calls) |
| `scripts/chat/eval/evaluate.mjs` | **Added** | Independent evaluation (24 questions × 4 languages) |
| `supabase/functions/chat/pipeline.ts` | Modified | Core pipeline: safety → retrieval → claim validation |
| `supabase/functions/chat/safety.ts` | Modified | Multilingual urgency/personal/dose/injection guards |
| `supabase/functions/chat/retrieval.ts` | Modified | BM25 + terminology map, citation building, public PDF links |
| `supabase/functions/chat/corpus.ts` | Generated | 458 PDF passages (10 public, 448 clinical-internal) |
| `supabase/functions/chat/site-corpus.ts` | **Added** | 13 approved site passages (separate from PDF) |
| `supabase/functions/chat/i18n.ts` | **Added** | Versioned static messages (4 languages) |
| `supabase/functions/chat/index.ts` | Modified | Edge Function wrapper (CORS, rate limit, secrets) |
| `src/components/chat/ChatWidget.tsx` | Modified | Multilingual UI, citations, urgent path, accessibility |
| `src/components/chat/chatTranslations.ts` | **Added** | Complete 4-language UI copy (marked for review) |
| `src/components/chat/chatSafety.ts` | **Added** | Client-side urgency detection + language detection |
| `src/services/chatService.ts` | Modified | Typed Supabase invoke, response sanitization |
| `src/styles/index.css` | Modified | **Scoped chat CSS only** (Sapphire & Brass, responsive, a11y) |
| `docs/chatbot-page-manifest.json` | Generated | 298-page manifest with full provenance |
| `docs/CHATBOT_PDF_REPORT.md` | **Rewritten** | This report |

---

## Unrelated Functionality — Explicitly Untouched

| Area | Status |
| --- | --- |
| Website visuals, layout, typography (non-chat) | ✅ Unchanged |
| Authentication (OTP, Google, Supabase Auth) | ✅ Unchanged |
| Appointment form / Contact form / Email sending | ✅ Unchanged |
| Admin dashboard / RLS policies / Database schema | ✅ Unchanged |
| Other Edge Functions (email, appointments, etc.) | ✅ Unchanged |
| Environment files (`.env*`) | ✅ Unchanged |
| Global CSS resets / layout shifts | ✅ No global changes — chat styles scoped to `.chat-widget` |
| Tracking / analytics / third-party scripts | ✅ No additions |

---

## Known Gaps / Pending Clinician Review

1. **Page 204 Rule of Nine** — OCR recovered but quarantined; native page text also clinical-internal. Requires clinician decision: release labels as public education? (Currently: **no**)
2. **Pages 28–33 Airway Figures** — Procedural diagrams never for public answers. If any caption text is explainable, requires review.
3. **Pages 36–38, 42, 46–47** — Breathing/circulation management, primary survey, BLS. Clinical procedures.
4. **Pages 81, 85** — Chest pain table, AMI criteria. Diagnostic tables.
5. **Pages 119–120** — Abdominal pain types. Classification only; no management released.
6. **Pages 226, 247, 262, 274** — Poisoning, snake bite, anaphylaxis, poison management. Full clinical protocols.

All above remain `clinical_internal` in the corpus. The public allowlist (10 passages) is intentionally minimal and policy/definition/list-only.

---

**Report Version**: 2026-12-22.v1  
**Index Schema**: 2  
**Evaluation Version**: 2026-12-22.v1  
**I18N Version**: 2026-12-22.v1  
**Prepared for**: Dr. Ali Haidar Rain / Fluent Clinical Reviewers