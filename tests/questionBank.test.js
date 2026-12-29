import { describe, expect, it } from 'vitest';
import {
  AMENDMENT_2026_COUNT,
  MODULE_AMENDMENT_COUNTS,
  MODULE_COUNTS,
  QUESTION_BANK,
} from '../src/data/index.js';
import { MATS_MODULES } from '../src/data/modules.js';
import { MATS_BRIEF_MODULES } from '../src/data/brief.js';
import { MATS_FLASHCARDS } from '../src/data/flashcards.js';
import {
  AMENDMENT_2026_COUNT as STATIC_AMDT_COUNT,
  BANK_TOTAL_COUNT,
  MODULE_AMENDMENT_COUNTS as STATIC_MODULE_AMDT_COUNTS,
  MODULE_COUNTS as STATIC_MODULE_COUNTS,
  MODULE_POOL_COUNTS,
} from '../src/data/bankStats.js';

const EXPECTED_MODULE_IDS = MATS_MODULES.map((m) => m.id);
const VALID_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);
const REQUIRED_FIELDS = [
  'id',
  'module',
  'volume',
  'category',
  'reference',
  'difficulty',
  'question',
  'options',
  'explanation',
];

const LEGACY_BROKEN_RULES = [
  {
    name: 'Vol. II, 3.1.1 cited for Area Control Service (should be 3.1.5.1)',
    test: (q) =>
      /Vol\.\s*II,\s*3\.1\.1\b/i.test(q.reference) &&
      /(area control|jakarta acc|ujung pandang acc|jatsc|matsc)/i.test(
        `${q.category} ${q.question} ${q.explanation}`
      ),
  },
  {
    name: 'Vol. II, 3.1.2 cited for Approach Control Service (should be 3.1.5.2)',
    test: (q) =>
      /Vol\.\s*II,\s*3\.1\.2\b/i.test(q.reference) &&
      /(approach control|sentani|jayapura)/i.test(
        `${q.category} ${q.question} ${q.explanation}`
      ),
  },
  {
    name: 'Vol. II, 3.4.2.2 cited for FPL Delay DLA (should be Vol. V, 10.4.2.2.3.1)',
    test: (q) =>
      /Vol\.\s*II,\s*3\.4\.2\.2\b/i.test(q.reference) &&
      /(delay|\bdla\b|eobt.*30)/i.test(`${q.category} ${q.question} ${q.explanation}`),
  },
  {
    name: 'Non-existent Vol. II, 4.9.1 (should be 4.9 a))',
    test: (q) => /Vol\.\s*II,\s*4\.9\.1\b/i.test(`${q.reference} | ${q.explanation}`),
  },
  {
    name: 'Vol. III, 5.5.4.1 cited for EAT (should be 5.5.7.1)',
    test: (q) =>
      /Vol\.\s*III,\s*5\.5\.4\.1\b/i.test(q.reference) &&
      /(expected approach time|\beat\b)/i.test(`${q.category} ${q.question} ${q.explanation}`),
  },
  {
    name: 'Non-existent Vol. III, 6.15.2 (should be 6.15.1.3)',
    test: (q) => /Vol\.\s*III,\s*6\.15\.2\b/i.test(`${q.reference} | ${q.explanation}`),
  },
];

describe('MATS August 2026 Question Bank Integrity', () => {
  it('contains exactly 100 unique questions', () => {
    expect(QUESTION_BANK.length).toBe(100);
  });

  it('has zero duplicate IDs and zero duplicate normalized question texts', () => {
    const ids = new Set();
    const normalizedQuestions = new Set();

    for (const q of QUESTION_BANK) {
      expect(ids.has(q.id), `Duplicate ID found: ${q.id}`).toBe(false);
      ids.add(q.id);

      const norm = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
      expect(normalizedQuestions.has(norm), `Duplicate question text found: ${q.id}`).toBe(false);
      normalizedQuestions.add(norm);
    }
  });

  it('covers all 7 MATS modules with at least 10 questions each and matches precomputed counts', () => {
    expect(EXPECTED_MODULE_IDS).toEqual([
      'Part 1',
      'Part 2',
      'Vol. I',
      'Vol. II',
      'Vol. III',
      'Vol. IV',
      'Vol. V',
    ]);

    for (const moduleId of EXPECTED_MODULE_IDS) {
      const items = QUESTION_BANK.filter((q) => q.module === moduleId);
      expect(items.length, `Module ${moduleId} should have >= 10 questions`).toBeGreaterThanOrEqual(
        10
      );
      expect(MODULE_COUNTS[moduleId]).toBe(items.length);

      const amdtCount = items.filter((q) => q.isAmendment2026 === true).length;
      expect(MODULE_AMENDMENT_COUNTS[moduleId]).toBe(amdtCount);
    }
  });

  it('includes Easy, Medium, and Hard difficulty levels', () => {
    const seen = new Set(QUESTION_BANK.map((q) => q.difficulty));
    for (const level of VALID_DIFFICULTIES) {
      expect(seen.has(level), `Missing difficulty level: ${level}`).toBe(true);
    }
  });

  it('validates schema, 4 unique non-empty options, and exactly 1 correct answer per item', () => {
    for (const q of QUESTION_BANK) {
      for (const field of REQUIRED_FIELDS) {
        expect(q[field], `Question ${q.id} missing field "${field}"`).toBeDefined();
      }
      expect(typeof q.id).toBe('string');
      expect(q.id.trim().length).toBeGreaterThan(0);
      expect(EXPECTED_MODULE_IDS).toContain(q.module);
      expect(VALID_DIFFICULTIES.has(q.difficulty), `Invalid difficulty on ${q.id}`).toBe(true);
      expect(q.reference.trim().length, `Empty reference on ${q.id}`).toBeGreaterThan(0);
      expect(q.question.trim().length, `Empty question on ${q.id}`).toBeGreaterThan(0);
      expect(q.explanation.trim().length, `Empty explanation on ${q.id}`).toBeGreaterThan(0);

      expect(Array.isArray(q.options), `Options not array on ${q.id}`).toBe(true);
      expect(q.options.length, `Question ${q.id} must have exactly 4 options`).toBe(4);

      const optionTexts = new Set();
      let correctCount = 0;

      for (const opt of q.options) {
        expect(typeof opt.text).toBe('string');
        const trimmed = opt.text.trim();
        expect(trimmed.length, `Empty option on ${q.id}`).toBeGreaterThan(0);

        const normOpt = trimmed.toLowerCase().replace(/\s+/g, ' ');
        expect(optionTexts.has(normOpt), `Duplicate option text on ${q.id}: "${trimmed}"`).toBe(
          false
        );
        optionTexts.add(normOpt);

        expect(typeof opt.isCorrect, `Non-boolean isCorrect on ${q.id}`).toBe('boolean');
        if (opt.isCorrect) correctCount += 1;
      }

      expect(correctCount, `Question ${q.id} must have exactly 1 correct option`).toBe(1);
    }
  });

  it('contains zero legacy broken Jan-2026 clause references', () => {
    for (const q of QUESTION_BANK) {
      for (const rule of LEGACY_BROKEN_RULES) {
        expect(
          rule.test(q),
          `Legacy broken reference (${rule.name}) found in ${q.id}: ${q.reference}`
        ).toBe(false);
      }
    }
  });

  it('tracks at least 25 April/August 2026 amendment questions', () => {
    const computed = QUESTION_BANK.filter((q) => q.isAmendment2026 === true).length;
    expect(AMENDMENT_2026_COUNT).toBe(computed);
    expect(AMENDMENT_2026_COUNT).toBeGreaterThanOrEqual(25);
  });

  it('maintains psychometric option-length balance', () => {
    let strictlyLongestCorrect = 0;
    let totalCorrectLen = 0;
    let totalWrongLen = 0;
    let wrongCount = 0;

    for (const q of QUESTION_BANK) {
      const lengths = q.options.map((o) => o.text.trim().length);
      const maxLen = Math.max(...lengths);
      const maxOccurrences = lengths.filter((len) => len === maxLen).length;
      const correctOpt = q.options.find((o) => o.isCorrect);
      const correctLen = correctOpt.text.trim().length;

      if (correctLen === maxLen && maxOccurrences === 1) {
        strictlyLongestCorrect += 1;
      }

      totalCorrectLen += correctLen;
      for (const opt of q.options) {
        if (!opt.isCorrect) {
          totalWrongLen += opt.text.trim().length;
          wrongCount += 1;
        }
      }
    }

    const strictlyLongestRatio = strictlyLongestCorrect / QUESTION_BANK.length;
    const avgCorrectLen = totalCorrectLen / QUESTION_BANK.length;
    const avgWrongLen = totalWrongLen / wrongCount;
    const lengthRatio = avgCorrectLen / avgWrongLen;

    expect(
      strictlyLongestRatio,
      `Strictly-longest-is-correct too high: ${(strictlyLongestRatio * 100).toFixed(1)}% (${strictlyLongestCorrect}/${QUESTION_BANK.length})`
    ).toBeLessThanOrEqual(0.35);

    expect(
      lengthRatio,
      `avgCorrectLen/avgWrongLen too high: ${lengthRatio.toFixed(3)} (${avgCorrectLen.toFixed(1)} / ${avgWrongLen.toFixed(1)})`
    ).toBeLessThanOrEqual(1.18);
  });

  it('provides comprehensive MATS Brief cards, unique IDs, units, and clause references for all 7 modules', () => {
    expect(MATS_BRIEF_MODULES.map((m) => m.id)).toEqual(EXPECTED_MODULE_IDS);
    const validUnits = new Set(['TWR', 'APP', 'ACC']);
    const seenCardIds = new Set();
    let totalCards = 0;

    for (const mod of MATS_BRIEF_MODULES) {
      expect(mod.cards.length, `Module ${mod.id} brief should have >= 8 cards`).toBeGreaterThanOrEqual(8);
      totalCards += mod.cards.length;
      for (const card of mod.cards) {
        expect(card.id.trim().length).toBeGreaterThan(0);
        expect(seenCardIds.has(card.id), `Duplicate brief card ID: ${card.id}`).toBe(false);
        seenCardIds.add(card.id);
        expect(card.title.trim().length).toBeGreaterThan(0);
        expect(card.reference.trim().length).toBeGreaterThan(0);
        expect(Array.isArray(card.units) && card.units.length > 0, `Brief card ${card.id} must have units`).toBe(
          true
        );
        for (const u of card.units) {
          expect(validUnits.has(u), `Invalid unit "${u}" on brief card ${card.id}`).toBe(true);
        }
        expect(
          Array.isArray(card.keywords) && card.keywords.length > 0,
          `Brief card ${card.id} must have keywords`
        ).toBe(true);
        const hasBody =
          (Array.isArray(card.bullets) && card.bullets.length > 0) ||
          Boolean(card.table && card.table.rows.length > 0) ||
          (Array.isArray(card.lightSignals) && card.lightSignals.length > 0);
        expect(hasBody, `Brief card ${card.id} must have bullets, table, or lightSignals`).toBe(
          true
        );
      }
    }

    expect(totalCards).toBeGreaterThanOrEqual(70);
  });

  it('keeps lightweight bankStats.js counts 100% synchronized with QUESTION_BANK', () => {
    expect(BANK_TOTAL_COUNT).toBe(QUESTION_BANK.length);
    expect(STATIC_MODULE_COUNTS).toEqual(MODULE_COUNTS);
    expect(STATIC_MODULE_AMDT_COUNTS).toEqual(MODULE_AMENDMENT_COUNTS);
    expect(STATIC_AMDT_COUNT).toBe(AMENDMENT_2026_COUNT);

    for (const moduleId of EXPECTED_MODULE_IDS) {
      for (const diff of ['ALL', 'Easy', 'Medium', 'Hard']) {
        const matching = QUESTION_BANK.filter(
          (q) => q.module === moduleId && (diff === 'ALL' || q.difficulty === diff)
        );
        const amdt = matching.filter((q) => q.isAmendment2026 === true).length;
        expect(MODULE_POOL_COUNTS[moduleId][diff]).toEqual({
          all: matching.length,
          amdt,
        });
      }
    }
  });

  it('provides 30 unique MATS Flashcards covering all 7 modules with valid units', () => {
    expect(MATS_FLASHCARDS).toHaveLength(30);
    const validUnits = new Set(['TWR', 'APP', 'ACC']);
    const seenIds = new Set();
    const seenModules = new Set();

    for (const card of MATS_FLASHCARDS) {
      expect(card.id.trim().length).toBeGreaterThan(0);
      expect(seenIds.has(card.id), `Duplicate flashcard ID: ${card.id}`).toBe(false);
      seenIds.add(card.id);
      expect(EXPECTED_MODULE_IDS).toContain(card.module);
      seenModules.add(card.module);
      expect(Array.isArray(card.units) && card.units.length > 0).toBe(true);
      for (const u of card.units) {
        expect(validUnits.has(u), `Invalid unit "${u}" on flashcard ${card.id}`).toBe(true);
      }
      expect(card.category.trim().length).toBeGreaterThan(0);
      expect(card.front.trim().length).toBeGreaterThan(0);
      expect(card.back.trim().length).toBeGreaterThan(0);
      expect(card.reference.trim().length).toBeGreaterThan(0);
    }

    expect(seenModules.size).toBe(EXPECTED_MODULE_IDS.length);
  });
});
