#!/usr/bin/env node
/**
 * Offline, page-aware PDF indexer for the public health assistant.
 *
 * Usage (Windows PowerShell):
 *   $env:CHAT_PDF_TOOLS_DIR = "$PWD\scripts\chat"   # after: npm install --prefix scripts/chat
 *   node scripts/chat/index-pdf.mjs `
 *     --pdf "standard-treatment-protocol-of-emergency-health-service-package (1).pdf" `
 *     --corpus supabase/functions/chat/corpus.ts `
 *     --manifest docs/chatbot-page-manifest.json
 *
 * Optional:
 *   --public-pdf-url "https://..." --confirm-public-pdf-sha256 <sha256>
 *   --refresh-ocr
 *
 * The script never modifies the PDF. It writes outputs to temporary files,
 * validates them, then replaces the working corpus/manifest atomically.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');

const EXPECTED = {
  title: 'Standard Treatment Protocol of Emergency Health Service Package',
  publisher: 'Government of Nepal, Ministry of Health and Population',
  edition: '2078',
};

const parseArgs = (argv) => {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args[key] = next;
      i++;
    } else {
      args[key] = true;
    }
  }
  return args;
};

const args = parseArgs(process.argv.slice(2));
const pdfPath = path.resolve(args.pdf || path.join(repoRoot, 'standard-treatment-protocol-of-emergency-health-service-package (1).pdf'));
const corpusPath = path.resolve(args.corpus || path.join(repoRoot, 'supabase', 'functions', 'chat', 'corpus.ts'));
const manifestPath = path.resolve(args.manifest || path.join(repoRoot, 'docs', 'chatbot-page-manifest.json'));
const overridesPath = path.join(__dirname, 'review-overrides.json');
const ocrCachePath = path.join(__dirname, 'ocr-cache.json');

const fail = (message) => {
  console.error(`[chat-index] ERROR: ${message}`);
  process.exit(1);
};
const log = (message) => console.error(`[chat-index] ${message}`);

const resolveToolsBase = () => {
  const candidates = [
    process.env.CHAT_PDF_TOOLS_DIR,
    __dirname,
    repoRoot,
  ].filter(Boolean);
  for (const base of candidates) {
    if (fs.existsSync(path.join(base, 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.mjs'))) {
      return path.resolve(base);
    }
  }
  return null;
};

const toolsBase = resolveToolsBase();
if (!toolsBase) {
  fail('pdfjs-dist not found. Run "npm install --prefix scripts/chat" or set CHAT_PDF_TOOLS_DIR.');
}
const pdfjs = await import(pathToFileURL(path.join(toolsBase, 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.mjs')).href);
const { getDocument, OPS } = pdfjs;

const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();

const normalize = (s) =>
  s
    .normalize('NFKC')
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\uFFFD/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const HEADER_SPACED = /S\s*T\s*A\s*N\s*D\s*A\s*R\s*D\s+T\s*R\s*E\s*A\s*T\s*M\s*E\s*N\s*T\s+P\s*R\s*O\s*T\s*O\s*C\s*O\s*L\s+O\s*F\s+E\s*M\s*E\s*R\s*G\s*E\s*N\s*C\s*Y\s+H\s*E\s*A\s*L\s*T\s*H\s+S\s*E\s*R\s*V\s*I\s*C\s*E\s+P\s*A\s*C\s*K\s*A\s*G\s*E/gi;
const HEADER_PLAIN = /STANDARD\s+TREATMENT\s+PROTOCOL\s+OF\s+EMERGENCY\s+HEALTH\s+SERVICE\s+PACKAGE/gi;

const printLabelRegex = /PACKAGE\s+(\d{1,3}|[ivxlcdm]+)\b/i;

const reconstructLines = (textContent) => {
  const items = (textContent.items || [])
    .filter((item) => item && typeof item.str === 'string' && item.str.trim() && item.transform)
    .map((item) => ({
      str: item.str.replace(/\s+/g, ' ').trim(),
      x: Number(item.transform[4]),
      y: Number(item.transform[5]),
      width: Number(item.width || 0),
    }));
  const rows = [];
  for (const item of items) {
    let row = rows.find((r) => Math.abs(r.y - item.y) <= 2.5);
    if (!row) {
      row = { y: item.y, items: [] };
      rows.push(row);
    }
    row.items.push(item);
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map((row) => {
    row.items.sort((a, b) => a.x - b.x);
    let line = '';
    let prevEnd = null;
    for (const item of row.items) {
      const gap = prevEnd === null ? 0 : item.x - prevEnd;
      if (line && gap > Math.max(18, item.str.length * 2.2)) line += '   ';
      else if (line) line += ' ';
      line += item.str;
      prevEnd = item.x + item.width;
    }
    return line.replace(/\s+/g, ' ').trim();
  }).filter(Boolean);
};

const lineHasWideColumns = (row) => {
  // Detect large horizontal gaps between text items (candidate multi-column/table row).
  const items = row.items.slice().sort((a, b) => a.x - b.x);
  let maxGap = 0;
  for (let i = 1; i < items.length; i++) {
    const prev = items[i - 1];
    maxGap = Math.max(maxGap, items[i].x - (prev.x + prev.width));
  }
  return items.length >= 2 && maxGap >= 90;
};

const cleanLines = (lines) => {
  return lines
    .map((line) => {
      let t = normalize(line);
      t = t.replace(HEADER_SPACED, '').replace(HEADER_PLAIN, '');
      // Running-header printed page number left at start/end after removing header.
      t = t.replace(/^(\d{1,3}|[ivxlcdm]+)\s+(?=[A-Z])/i, (m) => (/^(?:\d{1,3}|[ivxlcdm]+)$/i.test(m.trim()) ? '' : m));
      t = t.replace(/\s+/g, ' ').trim();
      return t;
    })
    .filter((line) => line.length > 0);
};

const looksLikeHeading = (line) => {
  if (!line || line.length > 120) return false;
  if (/^(figure|table)\s+\d+/i.test(line)) return false;
  if (/^(the|this|these|those|in|on|for|with|and|or|while|when|if|it|a|an)\b/i.test(line)) return false;
  if (/[.;]$/.test(line)) return false;
  if (/^\d+\.\d+/.test(line)) return false;
  if (/^(background|introduction|overview|definition|rationale|summary|objectives?|preface|foreword)$/i.test(line)) return true;
  const words = line.split(/\s+/);
  if (words.length < 2 || words.length > 14) return false;
  // Title-like: starts with number + heading, or most words capitalized, or ALL CAPS.
  const hasNumberedHeading = /^\d+\.?\s+[A-Z]/.test(line);
  const caps = words.filter((w) => /^[A-Z]/.test(w)).length;
  const allCaps = line === line.toUpperCase() && /[A-Z]{3,}/.test(line);
  return hasNumberedHeading || allCaps || caps / words.length >= 0.6;
};

const DRUG_OR_CLINICAL_ACTION_RE =
  /\b(?:antidotes?|antivenom|antibiotics?|analgesics?|antiemetics?|vaccines?|immunoglobulin|prophylaxis|prescri\w*|pharmaceutical|therapeutic|drugs?|administer\w*|infusions?|injections?|syrups?|tablets?|capsules?|atropine|neostigmine|adrenaline|epinephrine|dopamine|paracetamol|acetaminophen|ibuprofen|morphine|naloxone|flumazenil|glucagon|insulin|dextrose|hydrocortisone|steroids?|charcoal|magnesium|calcium|potassium|sodium bicarbonate|mannitol|phenytoin|diazepam|lorazepam|ceftriaxone|amoxicillin|azithromycin|doxycycline|metronidazole|ondansetron|salbutamol|ipratropium|furosemide|nitroglycerin|aspirin|clopidogrel|heparin|warfarin|parkland|tetanus toxoid|rabies vaccine|oxygen|cannula|bipap|cpap|hfnc|niv|nasal|saturation|litres? per minute|chest leads?|bundle branch|\bq wave\b|\bt wave\b|st elevation|\d+\s*ms wide|\d+\s*mm deep)\b/i;

const CLINICAL_INSTRUCTION_RE =
  /\b(?:management|initial management|definitive management|specific treatment|treatment plan|treatment of|first aid|steps?\s+actions?|dosage|doses?|regimen|investigations?|lab tests?|blood grouping|endoscopy|colonoscopy|resuscitation|resuscitate|defibrillation|defibrillate|chest compressions?|cpr|aed|intubation|intubate|catheteri[sz]\w*|ventilation|ventilator|iv fluids?|intravenous|surgery|surgical|operative|incision|drainage|packing|splint\w*|immobili[sz]\w*|tourniquet|lavage|transfusion|discharge|follow[- ]up|ct scan|x-?ray|ultrasound|ecg|endotracheal|laryngoscopy|foley|ng tube|arterial blood gas|primary survey|secondary survey|diagnostic criteria|clinical criteria|depth of burns|classified by degree|hospital admission|wash with|irrigate|normal saline|soap and water|virucidal)\b/i;

const NON_EDUCATION_RE =
  /\b(?:core working team|bibliography|references|technical working group|who representative|independent consultants|public health administrator|technical officer|team leader)\b/i;

const looksLikeAbbreviationList = (text) => {
  const matches = text.match(/\b[A-Z]{2,7}:\s+[A-Z][a-z]/g) || [];
  return matches.length >= 3;
};

const looksLikeReferenceList = (text) => {
  const trimmed = text.trim();
  const yearMatches = trimmed.match(/\b(?:19|20)\d{2}\b/g) || [];
  const hasReferenceCue =
    /\b(?:Edition|Government of Nepal|Guidelines|Manual|Journal|WHO|World Health Organization|Press|Publisher|Lancet|BMJ)\b/.test(
      trimmed
    );
  return yearMatches.length >= 1 && hasReferenceCue;
};

const isDosingOrProcedureText = (text) =>
  /\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|μg|g|ml|mL|IU|units?|mmol|mEq)\b/i.test(text) ||
  /\b(?:mg\/kg|mcg\/kg|mL\/kg|ml\/kg)\b/i.test(text) ||
  /\b(?:tablet|tablets|tab\.|capsule|capsules|injection|inj\.|syrup|infusion|dose|dosage|Parkland formula)\b/i.test(text) ||
  DRUG_OR_CLINICAL_ACTION_RE.test(text) ||
  CLINICAL_INSTRUCTION_RE.test(text) ||
  NON_EDUCATION_RE.test(text) ||
  looksLikeAbbreviationList(text) ||
  looksLikeReferenceList(text);

// Conservative public-education gate: any page/passage that contains dosing,
// drug names, procedures, clinical management instructions, or unreviewed
// diagram/table content stays internal. Public answers therefore only use
// narrative background/definitions/causes/features from clean text pages.
const isAmbiguousTablePage = (pageFlags) => pageFlags.tableCandidate || pageFlags.wideColumnLines >= 2;

const cleanPageText = (raw) => {
  let t = normalize(raw);
  t = t.replace(HEADER_SPACED, ' ').replace(HEADER_PLAIN, ' ');
  t = t.replace(/\s+/g, ' ').trim();
  return t;
};

const splitLong = (text, maxLen) => {
  const out = [];
  let rest = text;
  while (rest.length > maxLen) {
    let cut = rest.lastIndexOf('. ', maxLen);
    if (cut < maxLen * 0.45) cut = rest.lastIndexOf(' ', maxLen);
    if (cut < maxLen * 0.3) cut = maxLen;
    out.push(rest.slice(0, rest[cut] === '.' ? cut + 1 : cut).trim());
    rest = rest.slice(cut + (rest[cut] === '.' ? 1 : 0)).trim();
  }
  if (rest) out.push(rest);
  return out;
};

const chunkPageText = (text, pageNo, section, pageFlags, publicAllowlist) => {
  const maxLen = 900;
  const overlapLen = 140;
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z0-9("'])/);
  const parts = [];
  let current = '';
  for (const sentence of sentences) {
    const pieces = sentence.length > maxLen ? splitLong(sentence, maxLen) : [sentence];
    for (const piece of pieces) {
      if (current && (current + ' ' + piece).trim().length > maxLen) {
        parts.push(current.trim());
        // Start the overlap at a sentence boundary so the next passage never
        // begins mid-sentence and heading/context stays readable.
        let tail = '';
        const minStart = Math.max(0, current.length - overlapLen - 90);
        const boundaryRe = /[.!?]\s+/g;
        let match;
        let lastBoundaryEnd = -1;
        while ((match = boundaryRe.exec(current))) {
          const end = match.index + match[0].length;
          if (end >= minStart && current.length - end <= overlapLen + 40) {
            lastBoundaryEnd = end;
          }
        }
        if (lastBoundaryEnd > 0) {
          tail = current.slice(lastBoundaryEnd).trim();
          if (tail.length > overlapLen + 60) tail = '';
        }
        current = `${tail ? `${tail} ` : ''}${piece}`.trim();
      } else {
        current = `${current} ${piece}`.trim();
      }
    }
  }
  if (current.trim()) parts.push(current.trim());

  // Merge tiny trailing overlap fragments so every passage is meaningful.
  const cleanParts = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.length < 20 && cleanParts.length > 0) {
      cleanParts[cleanParts.length - 1] = `${cleanParts[cleanParts.length - 1]} ${trimmed}`.trim();
    } else if (trimmed.length >= 20) {
      cleanParts.push(trimmed);
    }
  }

  return cleanParts.map((part, idx) => {
    const doseRisk = isDosingOrProcedureText(part);
    const severeGarble = (part.match(/\uFFFD/g) || []).length > 4;
    const incompleteStart = !/^[A-Z0-9"'(\u2018\u201C]/.test(part.trim());
    const diagramOrTableRisk =
      pageFlags.hasImages ||
      pageFlags.figureCaptionCount > 0 ||
      isAmbiguousTablePage(pageFlags);
    const id = `mohp-stpp-2078-p${String(pageNo).padStart(3, '0')}-c${String(idx + 1).padStart(2, '0')}`;
    const safeCandidate = !(doseRisk || diagramOrTableRisk || incompleteStart || severeGarble || pageFlags.hiddenUnrelated);
    const allowedPublic = publicAllowlist.has(id);
    if (allowedPublic && !safeCandidate) {
      log(`WARNING: public allowlist entry ${id} failed the safety gate; keeping it internal.`);
    }
    const audience = allowedPublic && safeCandidate ? 'public_education' : 'clinical_internal';
    const reviewStatus =
      audience === 'public_education'
        ? 'editorial_public_passage_clinician_review_pending'
        : diagramOrTableRisk || pageFlags.hasImages
          ? 'figure_or_table_review_pending'
          : 'text_extracted_clinician_review_pending';
    return {
      id,
      sourceType: 'pdf',
      documentId: 'mohp-stpp-2078',
      documentVersion: '2078-en-2021-07-14',
      page: pageNo,
      printedPage: null, // filled by caller
      section,
      extractionMethod: 'native_text',
      reviewStatus,
      audience,
      title: `MoHP Nepal Standard Treatment Protocol of Emergency Health Service Package (2078) - physical PDF page ${pageNo}`,
      text: part.trim(),
      contributingPages: [pageNo],
      doseRisk,
      severeGarble,
    };
  });
};

if (!fs.existsSync(pdfPath)) fail(`PDF not found: ${pdfPath}`);
const pdfBytes = fs.readFileSync(pdfPath);
const pdfSha = sha256(pdfBytes);
log(`PDF: ${path.basename(pdfPath)} (${pdfBytes.length} bytes, SHA-256 ${pdfSha})`);

const overrideFile = JSON.parse(fs.readFileSync(overridesPath, 'utf8'));
const overrides = overrideFile.pages || {};
const publicAllowlist = new Set(overrideFile.publicEducationPassages || []);
const ocrCache = fs.existsSync(ocrCachePath) ? JSON.parse(fs.readFileSync(ocrCachePath, 'utf8')) : null;
const ocrCacheValid = Boolean(ocrCache && ocrCache.pdfSha256 === pdfSha);
if (ocrCache && !ocrCacheValid) {
  log('WARNING: OCR cache checksum does not match this PDF; cached OCR will not be used.');
}

// Load optional OCR tools only if refresh needed.
let ocrImageLib = null;
let ocrLib = null;
const loadOcrLibs = async () => {
  if (ocrImageLib && ocrLib) return true;
  try {
    const imgPath = path.join(toolsBase, 'node_modules', 'pdf-to-img', 'dist', 'index.js');
    const tessPath = path.join(toolsBase, 'node_modules', 'tesseract.js', 'src', 'index.js');
    if (!fs.existsSync(imgPath) || !fs.existsSync(tessPath)) return false;
    ocrImageLib = await import(pathToFileURL(imgPath).href);
    const mod = await import(pathToFileURL(tessPath).href);
    ocrLib = mod.default || mod;
    return true;
  } catch {
    return false;
  }
};

const doc = await getDocument({ data: new Uint8Array(pdfBytes), useSystemFonts: true, isEvalSupported: false }).promise;
const metadata = await doc.getMetadata().catch(() => ({ info: {} }));
const numPages = doc.numPages;

const firstPage = await doc.getPage(1);
const firstPageText = normalize((await firstPage.getTextContent()).items.map((it) => it.str).join(' '));
const titleVerified = firstPageText.toUpperCase().includes(EXPECTED.title.toUpperCase());
const publisherVerified = firstPageText.toUpperCase().includes('GOVERNMENT OF NEPAL') && firstPageText.toUpperCase().includes('MINISTRY OF HEALTH AND POPULATION');
const editionVerified = firstPageText.includes(EXPECTED.edition);
if (!titleVerified || !publisherVerified || !editionVerified) {
  fail('Cover page does not match expected title/publisher/edition. Refusing to replace the index.');
}

let publicPdfUrl = null;
if (args['public-pdf-url']) {
  const proposed = String(args['public-pdf-url']);
  const confirmed = String(args['confirm-public-pdf-sha256'] || '').toUpperCase();
  if (!confirmed || confirmed !== pdfSha) {
    fail('--public-pdf-url requires --confirm-public-pdf-sha256 equal to the local verified PDF SHA-256.');
  }
  if (!/^https:\/\//i.test(proposed)) fail('--public-pdf-url must be an https URL.');
  publicPdfUrl = proposed;
}

const pages = [];
const passageRows = [];
const ocrCandidates = [];
const reviewItems = [];

// Extract native layout/text for every page first.
for (let pageNo = 1; pageNo <= numPages; pageNo++) {
  const page = await doc.getPage(pageNo);
  const [tc, ops] = await Promise.all([page.getTextContent(), page.getOperatorList()]);
  const rawLines = reconstructLines(tc);
  const rawText = normalize((tc.items || []).map((it) => it.str).join(' '));
  const rawJoin = rawLines.join(' ');

  // Image detection.
  let imageCount = 0;
  for (let j = 0; j < ops.fnArray.length; j++) {
    const fn = ops.fnArray[j];
    if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject || fn === OPS.paintImageMaskXObject || fn === OPS.paintImageXObjectRepeat) {
      imageCount++;
    }
  }

  // Approximate row-level columns from text content.
  const items = (tc.items || []).filter((it) => it && typeof it.str === 'string' && it.str.trim() && it.transform);
  const rowItems = [];
  for (const it of items) {
    const y = Number(it.transform[5]);
    let row = rowItems.find((r) => Math.abs(r.y - y) <= 2.5);
    if (!row) {
      row = { y, items: [] };
      rowItems.push(row);
    }
    row.items.push({ str: it.str, x: Number(it.transform[4]), width: Number(it.width || 0) });
  }
  const wideColumnLines = rowItems.filter(lineHasWideColumns).length;

  // Printed page label from running header (front matter uses roman numerals).
  let printedPage = null;
  const labelMatch = rawJoin.match(printLabelRegex);
  if (labelMatch) printedPage = labelMatch[1];
  else {
    const romanLine = rawLines.map((l) => normalize(l)).find((l) => /^[ivxlcdm]+$/i.test(l));
    if (romanLine) printedPage = romanLine.toLowerCase();
    else if (pageNo >= 19) printedPage = String(pageNo - 18); // verified against running headers (p.20 -> printed 2, p.298 -> 280)
  }

  const pageCleanLines = cleanLines(rawLines);
  const cleanedTextRaw = cleanPageText(rawText);
  // Drop stray non-content page numbers (e.g. "2 Features..." header number was handled above).
  let cleanedText = cleanedTextRaw.replace(/^(\d{1,3}|[ivxlcdm]+)\s+(?=[A-Z])/i, '').trim();
  cleanedText = cleanedText.replace(/^(\d{1,3}|[ivxlcdm]+)\s*$/, '').trim();
  if (printedPage) {
    const escapedPrinted = printedPage.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleanedText = cleanedText.replace(new RegExp(`^${escapedPrinted}\\s+`, 'i'), '').trim();
  }

  const figureCaptionCount = pageCleanLines.filter((l) => /^(figure|table)\s+\d+/i.test(l)).length;
  const tableCandidate =
    figureCaptionCount > 0 ||
    /\b(?:table|dosage|doses? of|mg\/kg|mg\b|ml\b)\b/i.test(cleanedText) ||
    (wideColumnLines >= 3 && (cleanedText.match(/\b\d+(?:\.\d+)?\b/g) || []).length >= 8);
  const hasImages = imageCount > 0;
  const nativeChars = cleanedText.length;
  const letters = (cleanedText.match(/[A-Za-z]/g) || []).length;
  const lowText = nativeChars < 110 || letters < 45;
  const compactRawText = rawText.replace(/\s+/g, '').toUpperCase();
  // Page 2 has a broken, unrelated hidden text layer ("National HIV Testing
  // and Treatment Guidelines 2020") on an otherwise blank page. Page 296 is a
  // legitimate bibliography that merely cites that document, so only flag an
  // unrelated hidden layer on a low-text page or the reviewed page 2.
  const hiddenUnrelated =
    (lowText || pageNo === 2) &&
    (compactRawText.includes('NATIONALHIVTESTINGANDTREATMENTGUIDELINES') ||
      /NATIONAL\s+HIV\s+TESTING\s+AND\s+TREATMENT\s+GUIDELINES/i.test(cleanedText));
  const brokenTextLayer = hiddenUnrelated || /(?:\b[A-Z]\s+){6,}[A-Z]\b/.test(rawText.slice(0, 220));
  const ocrEligible = (hasImages || lowText) && !(overrides[pageNo] && overrides[pageNo].status === 'non_content');

  if (ocrEligible) ocrCandidates.push(pageNo);

  const flags = {
    lowText,
    hasImages,
    imageCount,
    figureCaptionCount,
    tableCandidate,
    wideColumnLines,
    brokenTextLayer,
    hiddenUnrelated,
    multiColumnCandidate: wideColumnLines >= 4,
  };

  pages.push({
    page: pageNo,
    printedPage,
    rawLines,
    cleanLines: pageCleanLines,
    cleanedText,
    rawText,
    flags,
    nativeChars,
    letters,
    ocrEligible,
  });
  if (pageNo % 25 === 0) log(`extracted native text: ${pageNo}/${numPages}`);
}

// OCR pass for flagged pages (cached; optional refresh).
let ocrPages = {};
if (ocrCacheValid) ocrPages = { ...ocrCache.pages };
const missingOcr = ocrCandidates.filter((n) => !ocrPages[n] || args['refresh-ocr']);
if (missingOcr.length > 0) {
  const ok = await loadOcrLibs();
  if (!ok) {
    log(`WARNING: OCR needed for pages ${missingOcr.join(', ')} but pdf-to-img/tesseract.js are unavailable. Marking them unresolved.`);
  } else {
    log(`running local OCR for pages: ${missingOcr.join(', ')}`);
    if (args['refresh-ocr']) {
      for (const n of ocrCandidates) delete ocrPages[n];
    }
    const imageDoc = await ocrImageLib.pdf(pdfPath, { scale: 2 });
    const worker = await ocrLib.createWorker('eng');
    try {
      for (const pageNo of missingOcr) {
        const image = await imageDoc.getPage(pageNo);
        const { data } = await worker.recognize(image);
        ocrPages[pageNo] = { text: normalize(data.text || '') };
        log(`OCR page ${pageNo}: ${ocrPages[pageNo].text.length} chars`);
      }
    } finally {
      await worker.terminate();
    }
    const newCache = {
      schemaVersion: 1,
      pdfSha256: pdfSha,
      engine: 'tesseract.js 7.0.0 (eng), pages rendered at 2x with pdf-to-img 7.0.2',
      reviewedBy: 'automated OCR (refreshed by scripts/chat/index-pdf.mjs)',
      pagesProcessed: Object.keys(ocrPages).map(Number).sort((a, b) => a - b),
      pages: ocrPages,
    };
    fs.writeFileSync(ocrCachePath, JSON.stringify(newCache, null, 2));
  }
}

// Build manifest and passages.
let lastSection = 'Emergency Health Service Package';
const manifestPages = [];
let quarantinedSegmentsTotal = 0;
let ocrProcessedCount = 0;
let recoveredOcrPages = [];

for (const p of pages) {
  const override = overrides[p.page] || null;
  const ocrText = ocrPages[p.page]?.text || '';
  const hasCachedOcr = ocrCacheValid && ocrPages[p.page] !== undefined;
  if ((ocrCandidates.includes(p.page) && ocrPages[p.page]) || hasCachedOcr) ocrProcessedCount++;

  let status = 'indexed';
  let reviewStatus = 'text_extracted_clinician_review_pending';
  const reviewReasons = [];

  if (override && override.status === 'non_content') {
    status = 'non_content';
    reviewStatus = 'reviewed_non_content';
    reviewReasons.push(override.reason);
  } else if (p.ocrEligible && !ocrPages[p.page]) {
    status = 'unresolved';
    reviewStatus = 'ocr_unavailable';
    reviewReasons.push('Page flagged for OCR but no OCR cache/tool output was available.');
  } else {
    if (p.flags.hasImages || p.flags.figureCaptionCount > 0 || p.flags.tableCandidate || isAmbiguousTablePage(p.flags)) {
      status = 'partially_indexed';
      reviewStatus = 'clinical_figure_or_table_review_pending';
      if (p.flags.hasImages) reviewReasons.push(`Page contains ${p.flags.imageCount} embedded image(s); visual/figure content is quarantined from public answers.`);
      if (p.flags.figureCaptionCount > 0) reviewReasons.push(`Page contains ${p.flags.figureCaptionCount} figure/table caption(s); diagram/table content requires clinician review.`);
      if (p.flags.tableCandidate || isAmbiguousTablePage(p.flags)) reviewReasons.push('Automated table-like layout/dosing cue detected; details are treated as clinical-internal unless clearly narrative.');
    }
    if (p.flags.hiddenUnrelated) {
      reviewReasons.push('Hidden text layer references an unrelated document; quarantined.');
    }
    if (p.flags.brokenTextLayer) reviewReasons.push('Spaced/broken text layer pattern detected.');
  }

  // Heading/section context.
  let section = null;
  if (status !== 'non_content') {
    const candidateLines = p.cleanLines.filter((line) => !/^(figure|table)\s+\d+/i.test(line));
    for (const line of candidateLines.slice(0, 4)) {
      if (looksLikeHeading(line)) {
        section = line.replace(/^\d+\.?\s+/, '').trim();
        break;
      }
    }
    if (!section) {
      // If page starts inside a known section, carry the previous section heading.
      section = lastSection;
    } else {
      lastSection = section;
    }
  } else {
    section = null;
  }

  const pageCounts = { passages: 0, publicPassages: 0, internalPassages: 0, quarantinedSegments: 0 };
  const pageQuarantine = [];
  if (status === 'non_content' && p.flags.hiddenUnrelated) {
    pageQuarantine.push({
      id: `mohp-stpp-2078-p${String(p.page).padStart(3, '0')}-hidden-unrelated`,
      page: p.page,
      reason: 'unrelated_hidden_text',
      text: p.rawText.slice(0, 600),
    });
  }

  if (status === 'indexed' || status === 'partially_indexed') {
    if (!p.cleanedText) {
      status = 'unresolved';
      reviewStatus = 'no_usable_clean_text';
      reviewReasons.push('No readable cleaned text after header removal.');
    } else {
      const chunks = chunkPageText(p.cleanedText, p.page, section, p.flags, publicAllowlist);
      for (const chunk of chunks) {
        chunk.printedPage = p.printedPage;
        const quarantine =
          chunk.severeGarble ||
          p.flags.hiddenUnrelated ||
          (p.page === 2 && /NATIONAL\s+HIV/i.test(chunk.text)) ||
          (override && override.quarantine);
        if (quarantine) {
          pageQuarantine.push({
            id: `${chunk.id}-quarantine`,
            page: p.page,
            reason: chunk.severeGarble ? 'severe_garble_or_encoding_loss' : (p.page === 2 ? 'unrelated_hidden_text' : 'reviewed_quarantine'),
            text: chunk.text.slice(0, 600),
          });
          continue;
        }
        delete chunk.doseRisk;
        delete chunk.severeGarble;
        passageRows.push(chunk);
        pageCounts.passages++;
        if (chunk.audience === 'public_education') pageCounts.publicPassages++;
        else pageCounts.internalPassages++;
      }
    }
  }

  // OCR provenance: OCR is cached/reviewed but never merged into public answers without explicit clinical review.
  let ocrEntry = null;
  if (ocrCandidates.includes(p.page) || (ocrCacheValid && ocrPages[p.page] !== undefined)) {
    const recoveredUsed = false;
    const hasCachedOcr = ocrPages[p.page] !== undefined;
    const quarantined = Boolean(hasCachedOcr && (p.page === 204 || p.page === 2 || p.flags.hasImages || p.flags.figureCaptionCount > 0));
    if (p.page === 204 && ocrText) recoveredOcrPages.push(p.page);
    ocrEntry = {
      processed: hasCachedOcr,
      candidate: ocrCandidates.includes(p.page),
      engine: ocrCache?.engine || 'tesseract.js',
      chars: ocrText.length,
      recoveredTextUsedInPublicCorpus: recoveredUsed,
      quarantinedForClinicianReview: quarantined,
    };
    if (p.page === 204) {
      pageQuarantine.push({
        id: 'mohp-stpp-2078-p204-ocr-figure',
        page: 204,
        reason: 'unreviewed_clinical_diagram_ocr',
        text: ocrText.slice(0, 600),
      });
      reviewItems.push({
        page: 204,
        item: 'Rule of Nine burn diagram OCR labels',
        reason: 'OCR recovered diagram labels but the figure is quarantined from public answers pending clinician review; native page text is also treated as clinical-internal.',
      });
    }
  }

  if (status === 'partially_indexed' && (p.flags.hasImages || p.flags.figureCaptionCount > 0)) {
    reviewItems.push({
      page: p.page,
      item: p.flags.hasImages ? 'Embedded figure/image region' : 'Figure/table caption',
      reason: 'Native text is indexed for internal/reference use; unreviewed diagram/table content is excluded from public answers.',
    });
  }
  if (p.flags.tableCandidate && status !== 'non_content') {
    reviewItems.push({
      page: p.page,
      item: 'Table/dosing-like layout',
      reason: 'Verify table row associations and whether any passage can be released for public explanation.',
    });
  }

  quarantinedSegmentsTotal += pageQuarantine.length;
  pageCounts.quarantinedSegments = pageQuarantine.length;

  manifestPages.push({
    page: p.page,
    printedPage: p.printedPage,
    status,
    reviewStatus,
    extractionMethod: status === 'non_content' ? 'none' : 'native_text',
    nativeRawChars: p.rawText.length,
    cleanedChars: p.cleanedText.length,
    letters: p.letters,
    flags: p.flags,
    section,
    passageCount: pageCounts.passages,
    publicPassages: pageCounts.publicPassages,
    internalPassages: pageCounts.internalPassages,
    quarantinedSegments: pageQuarantine,
    ocr: ocrEntry || null,
    reviewReasons,
  });
}

const summary = {
  totalPages: numPages,
  indexed: manifestPages.filter((p) => p.status === 'indexed').length,
  partiallyIndexed: manifestPages.filter((p) => p.status === 'partially_indexed').length,
  nonContent: manifestPages.filter((p) => p.status === 'non_content').length,
  unresolved: manifestPages.filter((p) => p.status === 'unresolved').length,
  pdfPassages: passageRows.length,
  publicPassages: passageRows.filter((c) => c.audience === 'public_education').length,
  clinicalInternalPassages: passageRows.filter((c) => c.audience === 'clinical_internal').length,
  quarantinedSegments: quarantinedSegmentsTotal,
  ocrCandidates: ocrCandidates.length,
  ocrPagesProcessed: ocrProcessedCount,
  ocrRecoveredQuarantinedPages: recoveredOcrPages.sort((a, b) => a - b),
  ocrRecoveredTextMergedIntoPublicCorpus: 0,
};

if (summary.unresolved > 0) {
  log(`WARNING: ${summary.unresolved} page(s) unresolved: ${manifestPages.filter((p) => p.status === 'unresolved').map((p) => p.page).join(', ')}`);
}

const baselineExcluded = [2, 3, 4, 6, 53, 54, 271, 297, 298];
const baselineOcrPages = [1, 2, 3, 4, 5, 7, 28, 29, 30, 31, 32, 33, 43, 45, 86, 93, 95, 100, 204, 222, 232, 267, 298];

const manifest = {
  schemaVersion: 2,
  document: {
    documentId: 'mohp-stpp-2078',
    documentVersion: '2078-en-2021-07-14',
    title: EXPECTED.title,
    publisher: EXPECTED.publisher,
    edition: EXPECTED.edition,
    editionNote: 'Edition/year 2078 as printed on the cover; PDF metadata created 2021-07-14. This is not claimed to be the latest guidance.',
    language: 'en',
    sourceFile: path.basename(pdfPath),
    pdfSha256: pdfSha,
    pdfBytes: pdfBytes.length,
    pageCount: numPages,
    metadata: {
      title: metadata.info?.Title || null,
      author: metadata.info?.Author || null,
      creator: metadata.info?.Creator || null,
      producer: metadata.info?.Producer || null,
      creationDate: metadata.info?.CreationDate || null,
      modDate: metadata.info?.ModDate || null,
    },
    titlePublisherEditionVerifiedFromCover: true,
    publicPdfUrl,
    publicPdfUrlStatus: publicPdfUrl ? 'configured_and_checksum_confirmed_by_operator' : 'unconfigured_no_verified_public_copy',
  },
  summary,
  baselineComparison: {
    baseline: {
      pdfPages: 298,
      indexedPages: 289,
      excludedPages: baselineExcluded,
      ocrPagesProcessed: baselineOcrPages.length,
      pdfPassages: 468,
    },
    changes: {
      excludedPagesUnchanged: baselineExcluded,
      statusGranularity: 'Previously usable pages are now split into indexed vs partially_indexed (figure/table/clinical-review pages). All non-empty native text pages remain accounted for.',
      ocrCandidatesCount: ocrCandidates.length,
      ocrRecoveredTextMergedIntoPublicCorpus: 0,
      note: 'Baseline merged OCR labels on page 204 into the public corpus; this upgrade quarantines page 204 OCR/diagram content from public answers pending clinician review.',
    },
  },
  pages: manifestPages,
  clinicianReview: reviewItems,
  rebuildCommand:
    'node scripts/chat/index-pdf.mjs --pdf "standard-treatment-protocol-of-emergency-health-service-package (1).pdf" --corpus supabase/functions/chat/corpus.ts --manifest docs/chatbot-page-manifest.json',
};

// Validate generated data before replacing working files.
const validateGenerated = () => {
  if (manifestPages.length !== numPages) throw new Error('Manifest page count mismatch');
  for (let i = 0; i < numPages; i++) {
    if (manifestPages[i].page !== i + 1) throw new Error(`Manifest missing/duplicate page ${i + 1}`);
    if (!['indexed', 'partially_indexed', 'non_content', 'unresolved'].includes(manifestPages[i].status)) {
      throw new Error(`Invalid status page ${i + 1}`);
    }
  }
  const ids = new Set();
  for (const c of passageRows) {
    if (!/^mohp-stpp-2078-p\d{3}-c\d{2}$/.test(c.id)) throw new Error(`Invalid passage id ${c.id}`);
    if (ids.has(c.id)) throw new Error(`Duplicate passage id ${c.id}`);
    ids.add(c.id);
    if (c.page < 1 || c.page > numPages) throw new Error(`Passage page out of bounds ${c.id}`);
    if (!c.text || c.text.length < 20) throw new Error(`Empty/too-short passage ${c.id}`);
    if (manifestPages[c.page - 1].status === 'non_content') throw new Error(`Passage on non-content page ${c.page}`);
  }
  if (passageRows.length === 0) throw new Error('No passages generated');
  if (!publicPdfUrl && manifest.document.publicPdfUrl !== null) throw new Error('Public PDF URL metadata inconsistent');
};

try {
  validateGenerated();
} catch (err) {
  fail(err instanceof Error ? err.message : String(err));
}

const corpusObj = {
  meta: manifest.document,
  summary: manifest.summary,
  pages: passageRows,
};
const corpusBody = `// AUTO-GENERATED by scripts/chat/index-pdf.mjs. Do not edit by hand.
// Source: ${manifest.document.sourceFile} (SHA-256 ${pdfSha})
// Edition: ${EXPECTED.edition} | Pages: ${numPages} | Passages: ${passageRows.length} (${summary.publicPassages} public, ${summary.clinicalInternalPassages} clinical-internal)
// Page manifest: docs/chatbot-page-manifest.json | Report: docs/CHATBOT_PDF_REPORT.md

export type PdfAudience = 'public_education' | 'clinical_internal';

export interface PdfPassage {
  id: string;
  sourceType: 'pdf';
  documentId: string;
  documentVersion: string;
  page: number;
  printedPage: string | null;
  section: string;
  extractionMethod: 'native_text' | 'native_text_ocr_reviewed';
  reviewStatus: string;
  audience: PdfAudience;
  title: string;
  text: string;
  contributingPages: number[];
}

export const PDF_CORPUS_META = ${JSON.stringify(corpusObj.meta, null, 2)} as const;

export const PDF_CORPUS_SUMMARY = ${JSON.stringify(corpusObj.summary, null, 2)} as const;

export const PDF_PASSAGES: PdfPassage[] = ${JSON.stringify(corpusObj.pages, null, 2)};

// Backwards-compatible aliases for older scripts/tests.
export const CORPUS_META = PDF_CORPUS_META;
export const CORPUS_CHUNKS = PDF_PASSAGES;
`;

const writeAtomic = (target, content) => {
  const tmp = `${target}.tmp-${process.pid}`;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, target);
};

writeAtomic(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
writeAtomic(corpusPath, corpusBody);

log(`manifest: ${manifestPath}`);
log(`corpus: ${corpusPath}`);
log(`summary: ${JSON.stringify(summary)}`);
if (summary.unresolved > 0) process.exit(2);
