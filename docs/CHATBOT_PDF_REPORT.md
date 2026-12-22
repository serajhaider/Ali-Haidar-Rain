# Chatbot PDF Extraction & Grounding Report

Source file: `standard-treatment-protocol-of-emergency-health-service-package (1).pdf`
(Standard Treatment Protocol of Emergency Health Service Package 2078, Government of
Nepal, Ministry of Health and Population).

## Extraction summary

| Item | Result |
| --- | --- |
| Total PDF pages | 298 |
| Pages with usable content included in the retrieval corpus | 289 |
| Pages excluded (no usable content) | 9: **2, 3, 4, 6, 53, 54, 271, 297, 298** |
| PDF text chunks generated | 468 |
| Curated website chunks | 13 |
| Total retrieval chunks | 481 |
| Total indexed characters | ~308,000 |
| Low-text pages (< 100 extracted characters) | 2, 3, 4 |
| Image-heavy pages (embedded images detected) | 1, 3, 5, 7, 28, 29, 30, 31, 32, 33, 43, 45, 86, 93, 95, 100, 204, 222, 232, 267, 298 |

## OCR / vision pass

All 23 image-heavy or low-text pages listed above (21 image pages + pages 2 and 4)
were rendered at 2x scale and run through Tesseract OCR (`eng`) to check for text
inside figures, flowcharts, or scans. Visual inspection was also used for the
cover, blank, and credit pages.

- OCR produced usable additional labels on **page 204** (burn-size "Rule of Nine"
  figure: head, front/back, arms, perineum, adult/child labels), which were merged
  into the page chunk.
- Other image-heavy pages already contained embedded text for their headings and
  figure captions; OCR mostly duplicated that text or produced noise from
  photographs/ECG traces, so it was not merged.
- The cover page's title is verified from the embedded text layer and the rendered
  cover image.

## Pages with no usable content (excluded from the corpus)

| Page | Reason |
| --- | --- |
| 2 | Blank pink page; only a stray hidden text layer from an unrelated document ("National HIV Testing and Treatment Guidelines 2020") was detected, with no visible content (OCR returned 0 characters). |
| 3 | Duplicate black-and-white cover image; no unique protocol content beyond the page 1 cover title. |
| 4 | Photograph credit line only ("Photograph courtesy: Dr. Ashis Shrestha, Dr. Olita Shilpakar"). |
| 6 | Front-matter blank page (only running header and page numeral "iv"). |
| 53 | Section divider heading only ("LIST OF EMERGENCY CONDITIONS"), no protocol text. |
| 54 | Blank page (running header and page number only). |
| 271 | Section divider heading only ("ANNEXES"). |
| 297 | Blank page (running header and page number only). |
| 298 | Back cover (government emblem/ministry name only). |

## Retrieval and sending strategy

- The 289 usable PDF pages are split by page into ~900-character chunks with
  160-character overlap (468 chunks). Page numbers are preserved for citations.
- Website content is stored as 13 curated chunks (doctor profile, experience,
  internship, values, appointment/contact/privacy, account/login, disclaimer, the
  three published health articles, and page navigation).
- At request time the `chat` Edge Function runs a BM25-style lexical search over
  the 481 chunks and sends **only the top 6 chunks** (each capped at 1,100
  characters, ~6.6k characters maximum) to the LLM. The full 298-page PDF is never
  sent to the model.
- Only an OpenAI-compatible LLM endpoint is called, using the server-side
  `LLM_API_KEY` secret. No LLM key is present in the browser bundle.

## Known extraction limitations

- Some decorative headings in the PDF use unusual letter spacing, which was
  normalised during extraction.
- A few tables/figures use embedded images; their captions and surrounding text
  are indexed, but finely detailed image-only labels may not all be captured.
- Page 204 is the only page where OCR text was merged; its OCR chunk may contain
  minor recognition noise alongside the corrected figure labels.
