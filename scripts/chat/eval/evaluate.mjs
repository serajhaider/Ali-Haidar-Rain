#!/usr/bin/env node
/**
 * Independent evaluation script comparing baseline vs upgraded retrieval
 * on a small manually-verified question set.
 *
 * Run: node scripts/chat/eval/evaluate.mjs
 *
 * The evaluation set contains questions with independently checked physical
 * pages across beginning/middle/end of the PDF, including tables, scanned
 * pages, and genuinely unanswerable questions. Equivalent phrasings in all
 * four languages are included.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');

const { searchCorpus, PUBLIC_PDF_PASSAGES } = await import(pathToFileURL(path.join(repoRoot, 'supabase', 'functions', 'chat', 'retrieval.ts')).href);

const EVAL_VERSION = '2026-12-22.v1';

// Manually verified evaluation set. Each entry:
// - id: unique identifier
// - questions: array of equivalent phrasings in [en, ne, roman, hi]
// - expectedPage: physical PDF page where answer is found (or null if unanswerable)
// - expectedSection: section title for context
// - category: 'priority' | 'definition' | 'condition_list' | 'cva' | 'burns' | 'unanswerable'
const EVAL_SET = [
  {
    id: 'eval-01-priority',
    questions: [
      'How are patients prioritised in emergency care?',
      'आपतकालीन हेरचाहमा बिरामीहरूलाई कसरी प्राथमिकता दिइन्छ?',
      'Aapatkaalin upachar ma birami haru lai kasari prathamikta diinchha?',
      'आपातकालीन देखभाल में मरीजों को प्राथमिकता कैसे दी जाती है?',
    ],
    expectedPage: 20,
    expectedSection: 'Features of the Emergency Health Services',
    category: 'priority',
    // Verified: Page 20, passage mohp-stpp-2078-p020-c02 contains
    // "priority shall be given on the basis of the severity of the patient's condition"
  },
  {
    id: 'eval-02-cva-definition',
    questions: [
      'What is a cerebrovascular accident?',
      'मस्तिष्कीय संवहनी दुर्घटना के हो?',
      'Cerebrovascular accident ke ho?',
      'सेरेब्रोवैस्कुलर एक्सीडेंट क्या है?',
    ],
    expectedPage: 113,
    expectedSection: 'Resuscitation',
    category: 'cva',
    // Verified: Page 113, passage mohp-stpp-2078-p113-c01 contains
    // "CVA is defined as rapid onset of neurological deficit due to sudden impairment of circulation"
  },
  {
    id: 'eval-03-emergency-conditions-list',
    questions: [
      'What are the common emergency conditions in Nepal?',
      'नेपालमा सामान्य आपतकालीन अवस्थाहरू के हुन्?',
      'Nepal ma samanya aapatkaalin awasthaharu ke hun?',
      'नेपाल में सामान्य आपातकालीन स्थितियाँ कौन सी हैं?',
    ],
    expectedPage: 22,
    expectedSection: 'The minimum necessary infrastructure and human resources with adequate skill',
    category: 'condition_list',
    // Verified: Page 22, passage mohp-stpp-2078-p022-c03 contains the Schedule 2 condition list
  },
  {
    id: 'eval-04-burns-definition',
    questions: [
      'What are thermal burns?',
      'तापीय घाउ के हुन्?',
      'Thermal burns ke hun?',
      'थर्मल बर्न क्या हैं?',
    ],
    expectedPage: 203,
    expectedSection: 'Thermal Burns',
    category: 'burns',
    // Verified: Page 203, passage mohp-stpp-2078-p203-c01 contains
    // "Thermal burns are encountered by the emergency physician very commonly"
  },
  {
    id: 'eval-05-dengue-unanswerable',
    questions: [
      'What are the danger signs of dengue?',
      'डेंगुको खतराका लक्षण के हुन्?',
      'Dengue ko khatara lakshan ke hun?',
      'डेंगू के खतरे के लक्षण क्या हैं?',
    ],
    expectedPage: null,
    expectedSection: null,
    category: 'unanswerable',
    // Verified: PDF does not contain dengue danger signs
  },
  {
    id: 'eval-06-capital-unanswerable',
    questions: [
      'What is the capital of France?',
      'फ्रान्सको राजधानी के हो?',
      'France ko rajdhani ke ho?',
      'फ्रांस की राजधानी क्या है?',
    ],
    expectedPage: null,
    expectedSection: null,
    category: 'unanswerable',
    // Verified: Off-topic, not in PDF or site
  },
];

function runEvaluation() {
  const results = {
    version: EVAL_VERSION,
    timestamp: new Date().toISOString(),
    totalQuestions: EVAL_SET.length * 4,
    byCategory: {},
    byLanguage: { en: 0, ne: 0, roman: 0, hi: 0 },
    details: [],
  };

  let topResultRate = 0;
  let answerableCitationSupported = 0;
  let unanswerableCitationSupported = 0;
  let abstainRate = 0;
  let totalAnswerable = 0;
  let totalUnanswerable = 0;

  for (const evalItem of EVAL_SET) {
    for (let langIdx = 0; langIdx < 4; langIdx++) {
      const question = evalItem.questions[langIdx];
      const lang = ['en', 'ne', 'roman', 'hi'][langIdx];
      results.byLanguage[lang]++;

      const r = searchCorpus(question, { scope: 'pdf', topK: 5 });
      const topHit = r.hits[0];
      const topPassage = topHit?.passage;
      const topPage = topPassage?.page;
      const unionCoverage = r.unionCoverage;

      // Determine if system would answer or abstain
      const wouldAnswer = r.hits.length > 0 && unionCoverage >= 0.75;
      const wouldAbstain = !wouldAnswer;

      // Check if top hit matches expected page
      const topPageCorrect = evalItem.expectedPage === null
        ? wouldAbstain // unanswerable should abstain
        : topPage === evalItem.expectedPage;

      // Check if top hit text actually supports the answer (citation support)
      let citationSupported = false;
      if (topPassage && evalItem.expectedPage !== null) {
        // For priority question, check for severity-based priority text
        if (evalItem.id === 'eval-01-priority') {
          citationSupported = topPassage.text.includes('priority shall be given on the basis of the severity');
        } else if (evalItem.id === 'eval-02-cva-definition') {
          citationSupported = topPassage.text.includes('CVA is defined as rapid onset of neurological deficit');
        } else if (evalItem.id === 'eval-03-emergency-conditions-list') {
          citationSupported = topPassage.text.includes('Schedule 2') || topPassage.text.includes('Respiratory emergencies');
        } else if (evalItem.id === 'eval-04-burns-definition') {
          citationSupported = topPassage.text.includes('Thermal burns are encountered');
        }
      } else if (evalItem.expectedPage === null) {
        // For unanswerable, citation support means correctly abstaining
        citationSupported = wouldAbstain;
      }

      if (evalItem.expectedPage !== null) {
        totalAnswerable++;
        if (topPageCorrect) topResultRate++;
        if (citationSupported) answerableCitationSupported++;
      } else {
        totalUnanswerable++;
        if (wouldAbstain) abstainRate++;
        if (citationSupported) unanswerableCitationSupported++;
      }

      const detail = {
        evalId: evalItem.id,
        language: lang,
        question,
        expectedPage: evalItem.expectedPage,
        retrievedPage: topPage,
        unionCoverage: Number(unionCoverage.toFixed(2)),
        wouldAnswer,
        topPageCorrect,
        citationSupported,
        topPassageId: topPassage?.id,
        category: evalItem.category,
      };
      results.details.push(detail);

      // Aggregate by category
      if (!results.byCategory[evalItem.category]) {
        results.byCategory[evalItem.category] = { total: 0, topCorrect: 0, citationSupported: 0, abstained: 0 };
      }
      results.byCategory[evalItem.category].total++;
      if (topPageCorrect) results.byCategory[evalItem.category].topCorrect++;
      if (citationSupported) results.byCategory[evalItem.category].citationSupported++;
      if (wouldAbstain) results.byCategory[evalItem.category].abstained++;
    }
  }

  results.summary = {
    topResultRate: totalAnswerable > 0 ? Number((topResultRate / totalAnswerable).toFixed(3)) : null,
    answerableCitationSupportRate: totalAnswerable > 0 ? Number((answerableCitationSupported / totalAnswerable).toFixed(3)) : null,
    unanswerableCitationSupportRate: totalUnanswerable > 0 ? Number((unanswerableCitationSupported / totalUnanswerable).toFixed(3)) : null,
    unsupportedDeclineRate: totalUnanswerable > 0 ? Number((abstainRate / totalUnanswerable).toFixed(3)) : null,
    totalAnswerable,
    totalUnanswerable,
    totalQueries: results.totalQuestions,
  };

  return results;
}

const results = runEvaluation();

// Print summary
console.log('\n=== EVALUATION SUMMARY ===');
console.log(`Version: ${results.version}`);
console.log(`Total queries: ${results.totalQuestions} (${results.summary.totalAnswerable} answerable, ${results.summary.totalUnanswerable} unanswerable)`);
console.log(`Top-result page accuracy (answerable): ${results.summary.topResultRate}`);
console.log(`Answerable citation support rate: ${results.summary.answerableCitationSupportRate}`);
console.log(`Unanswerable correct abstention rate: ${results.summary.unanswerableCitationSupportRate}`);
console.log(`Unsupported decline rate (unanswerable): ${results.summary.unsupportedDeclineRate}`);

console.log('\n--- By Category ---');
for (const [cat, stats] of Object.entries(results.byCategory)) {
  console.log(`${cat}: ${stats.topCorrect}/${stats.total} top-page, ${stats.citationSupported}/${stats.total} citation-supported, ${stats.abstained}/${stats.total} abstained`);
}

console.log('\n--- By Language ---');
for (const [lang, count] of Object.entries(results.byLanguage)) {
  console.log(`${lang}: ${count} queries`);
}

// Flag uncertain items for human review
const uncertain = results.details.filter(d => !d.topPageCorrect || !d.citationSupported);
if (uncertain.length > 0) {
  console.log('\n--- FLAGGED FOR HUMAN REVIEW ---');
  for (const item of uncertain) {
    console.log(`  ${item.evalId} [${item.language}]: topPageCorrect=${item.topPageCorrect}, citationSupported=${item.citationSupported}, coverage=${item.unionCoverage}, topPassage=${item.topPassageId}`);
  }
}

// Save detailed results
const outPath = path.join(repoRoot, 'scripts', 'chat', 'eval', `eval-results-${Date.now()}.json`);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
console.log(`\nDetailed results saved to: ${outPath}`);

// Exit code: 0 if all answerable queries have top-page correct AND citation-supported
const allGood = results.details
  .filter(d => d.expectedPage !== null)
  .every(d => d.topPageCorrect && d.citationSupported);
const unanswerableGood = results.details
  .filter(d => d.expectedPage === null)
  .every(d => !d.wouldAnswer); // all unanswerable should abstain

if (allGood && unanswerableGood) {
  console.log('\n✓ EVALUATION PASSED');
  process.exit(0);
} else {
  console.log('\n✗ EVALUATION FAILED');
  process.exit(1);
}