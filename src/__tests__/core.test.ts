import { describe, expect, it } from 'vitest';
import { convertRomajiToKana } from '../utils/romajiToKana';
import {
  buildKanaBreakdown,
  detectWordReadingRules,
  explainSingleKanaMistake,
  explainWordMistake,
  extractKanaSequence,
} from '../utils/kanaExplain';
import {
  applySrsReview,
  computeStreaks,
  computeStreaksWithFreeze,
  createEmptyProgress,
  getAutoStudySummary,
  getBadgeProgress,
  getDueSrsIds,
  getMasteryStatus,
  migrateProgressObject,
  migrateSettingsObject,
} from '../utils/storage';
import { getKanaRenderStrokes } from '../utils/strokeMath';

describe('romajiToKana', () => {
  it('converts basic hiragana, sokuon, and yoon accurately', () => {
    expect(convertRomajiToKana('kitte', 'hiragana')).toBe('きって');
    expect(convertRomajiToKana('gakkou', 'hiragana')).toBe('がっこう');
    expect(convertRomajiToKana('kyoushitsu', 'hiragana')).toBe('きょうしつ');
    expect(convertRomajiToKana('konnichiwa', 'hiragana')).toBe('こんにちわ');
  });

  it('converts katakana words including sokuon and extended combos', () => {
    expect(convertRomajiToKana('kappu', 'katakana')).toBe('カップ');
    expect(convertRomajiToKana('fairu', 'katakana')).toBe('ファイル');
    expect(convertRomajiToKana('chekku', 'katakana')).toBe('チェック');
  });
});

describe('kanaExplain', () => {
  it('detects sokuon, choonpu, yoon, small katakana vowels, and special particles', () => {
    expect(detectWordReadingRules('きって', 'kitte').map((r) => r.id)).toContain('sokuon');
    expect(detectWordReadingRules('コーヒー', 'koohii').map((r) => r.id)).toContain('choonpu');
    expect(detectWordReadingRules('でんしゃ', 'densha').map((r) => r.id)).toContain('yoon');
    expect(detectWordReadingRules('パーティー', 'paatii').map((r) => r.id)).toContain('katakana-small-vowel');
    expect(detectWordReadingRules('えきはどこですか', 'eki wa doko desu ka').map((r) => r.id)).toContain('particle-wa');
    expect(detectWordReadingRules('コンビニへいきます', 'konbini e ikimasu').map((r) => r.id)).toContain('particle-e');
    expect(detectWordReadingRules('みずをください', 'mizu wo kudasai').map((r) => r.id)).toContain('particle-wo');
  });

  it('prioritizes sokuon explanation when beginner types kitsute for kitte', () => {
    const feedback = explainWordMistake('きって', 'kitte', 'kitsute', false);
    expect(feedback?.rule.id).toBe('sokuon');
    expect(feedback?.chips.map((c) => `${c.kana}:${c.romaji}`)).toEqual(['き:ki', 'って:tte']);
  });

  it('prioritizes hiragana-long-vowel when user gets sokuon right on gakkou but misses ou', () => {
    const feedback = explainWordMistake('がっこう', 'gakkou', 'gakko', false);
    expect(feedback?.rule.id).toBe('hiragana-long-vowel');
  });

  it('explains dakuten and visual lookalike confusions on single kana', () => {
    expect(explainSingleKanaMistake('が', 'ga', 'ka', false)?.rule.id).toBe('dakuten');
    expect(explainSingleKanaMistake('ぱ', 'pa', 'ha', false)?.rule.id).toBe('handakuten');
    expect(explainSingleKanaMistake('シ', 'shi', 'tsu', false)?.rule.id).toBe('lookalike');
  });

  it('extracts exact navigable kana sequence preserving digraphs and word order', () => {
    expect(extractKanaSequence('いぬ つえそ')).toEqual(['い', 'ぬ', 'つ', 'え', 'そ']);
    expect(extractKanaSequence('でんしゃ')).toEqual(['で', 'ん', 'しゃ']);
    expect(buildKanaBreakdown('コーヒー', 'koohii').map((c) => c.romaji)).toEqual(['ko', 'o', 'hi', 'i']);
  });
});

describe('storage SRS, streaks, badges & legacy migration', () => {
  it('migrates legacy lpk progress and showRomajiInLpk settings without data loss', () => {
    const migratedSettings = migrateSettingsObject({ showRomajiInLpk: false, accent: 'coral' });
    expect(migratedSettings.showRomajiInCurriculum).toBe(false);
    expect(migratedSettings.accent).toBe('crimson');

    const migratedProgress = migrateProgressObject({
      lpk: {
        vocabStatus: { 'v-1': 'mastered' },
        grammarCompleted: ['g-1'],
        sentenceSolved: ['s-1'],
        kaiwaCompleted: ['k-1'],
        kanjiMastered: ['一'],
        nikkiEntries: [],
      },
    });
    expect(migratedProgress.curriculum.vocabStatus['v-1']).toBe('mastered');
    expect(migratedProgress.curriculum.kanjiMastered).toEqual(['一']);
    expect(migratedProgress.curriculum.vocabSrs).toEqual({});
  });

  it('computes mastery status and progressive SRS auto study starting with 5 chars', () => {
    const now = Date.now();
    expect(getMasteryStatus(undefined, now)).toBe('unseen');
    expect(
      getMasteryStatus(
        {
          history: [true, true, true, true, true, true, true, true, true],
          totalCorrect: 9,
          totalWrong: 0,
          lastAnsweredAt: now,
          masteredAt: now,
        },
        now
      )
    ).toBe('mastered');

    // 1 slip/typo on an already-mastered kana stays mastered; 2 recent mistakes fades it
    expect(
      getMasteryStatus(
        {
          history: [false, true, true, true, true, true, true, true, true, true],
          totalCorrect: 9,
          totalWrong: 1,
          lastAnsweredAt: now,
          masteredAt: now - 1000,
        },
        now
      )
    ).toBe('mastered');
    expect(
      getMasteryStatus(
        {
          history: [false, true, false, true, true, true, true, true, true, true],
          totalCorrect: 8,
          totalWrong: 2,
          lastAnsweredAt: now,
          masteredAt: now - 1000,
        },
        now
      )
    ).toBe('fading');

    const summary = getAutoStudySummary({}, now);
    expect(summary.chars).toEqual(['あ', 'い', 'う', 'え', 'お']);
  });

  it('schedules and queries due SRS reviews cleanly', () => {
    const t0 = 1_700_000_000_000;
    const rec = applySrsReview(undefined, true, t0);
    expect(rec.level).toBe(1);
    expect(getDueSrsIds({ v1: rec }, t0 + 1000)).toEqual([]);
    expect(getDueSrsIds({ v1: rec }, rec.nextReviewAt + 1)).toEqual(['v1']);

    const resetRec = applySrsReview(rec, false, t0 + 5000);
    expect(resetRec.level).toBe(0);
  });

  it('calculates exact badge progress and weekly streak freeze', () => {
    const progress = createEmptyProgress();
    progress.totalCorrectAllTime = 240;
    const bp = getBadgeProgress('practice-1000-correct', progress);
    expect(bp.current).toBe(240);
    expect(bp.target).toBe(1000);
    expect(bp.remaining).toBe(760);

    // Mon, Tue active; Wed missed (protected by 1x weekly freeze); Thu active
    const activity = {
      '2026-12-21': { opened: true, targetMet: true },
      '2026-12-22': { opened: true, targetMet: true },
      '2026-12-24': { opened: true, targetMet: true },
    };
    const raw = computeStreaks(activity, 'opened');
    expect(raw.best).toBe(2);

    const frozen = computeStreaksWithFreeze(activity, 'opened', new Date('2026-12-24T12:00:00'));
    expect(frozen.current).toBe(3);
    expect(frozen.freezesUsedThisWeek).toBe(1);
    expect(frozen.protectedDates).toContain('2026-12-23');
  });
});

describe('strokeMath', () => {
  it('resolves strokes for single kana, 2-char digraphs, and N5 kanji', () => {
    expect(getKanaRenderStrokes('あ').length).toBeGreaterThan(0);
    expect(getKanaRenderStrokes('ア').length).toBeGreaterThan(0);
    expect(getKanaRenderStrokes('日').length).toBeGreaterThan(0);

    const digraph = getKanaRenderStrokes('きゃ');
    expect(digraph.length).toBe(getKanaRenderStrokes('き').length + getKanaRenderStrokes('ゃ').length);
    expect(digraph.some((s) => Boolean(s.transform))).toBe(true);
  });
});
