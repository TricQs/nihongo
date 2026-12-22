import { KANA_BY_ID, SPECIAL_KANA_INFO } from '../data/kanaData';

export type ReadingRuleId =
  | 'sokuon'
  | 'choonpu'
  | 'yoon'
  | 'katakana-small-vowel'
  | 'particle-wa'
  | 'particle-e'
  | 'particle-wo'
  | 'hiragana-long-vowel'
  | 'dakuten'
  | 'handakuten'
  | 'lookalike';

export interface KanaSyllableChip {
  kana: string;
  romaji: string;
  highlight?: boolean;
  note?: string;
}

export interface ReadingRuleExplanation {
  id: ReadingRuleId;
  shortTag: string;
  title: string;
  /** Safe general rule explanation shown BEFORE answering or during retry (does not spoil full word) */
  preHint: string;
  /** Specific explanation shown AFTER final mistake or answer reveal (includes exact word breakdown) */
  detail: string;
}

export interface MistakeFeedbackCard {
  kana: string;
  romaji: string;
  wrongInput?: string;
  chips: KanaSyllableChip[];
  rule: ReadingRuleExplanation;
  /** True when user still has retries left (hides full answer chips so they can solve it!) */
  isRetryHint: boolean;
}

const SMALL_YOON = new Set(['ゃ', 'ゅ', 'ょ', 'ャ', 'ュ', 'ョ']);
const SMALL_KATA_VOWELS = new Set(['ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
const SPECIAL_KANA_SET = new Set<string>(SPECIAL_KANA_INFO.map((s) => s.kana));

/**
 * Extracts ordered, navigable kana units from a word or phrase so KanaDetailModal
 * can step through the exact characters of the question (e.g. "いぬ つえそ" -> ['い','ぬ','つ','え','そ']).
 */
export function extractKanaSequence(text: string): string[] {
  const chars = Array.from(text);
  const seq: string[] = [];
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    if (i + 1 < chars.length) {
      const pair = ch + chars[i + 1];
      if (KANA_BY_ID[pair]) {
        seq.push(pair);
        i += 2;
        continue;
      }
    }
    if (KANA_BY_ID[ch] || SPECIAL_KANA_SET.has(ch)) {
      seq.push(ch);
    }
    i++;
  }
  return seq;
}

const DAKUTEN_MAP: Record<string, { base: string; baseRomaji: string; kind: 'dakuten' | 'handakuten' }> = {
  が: { base: 'か', baseRomaji: 'ka', kind: 'dakuten' },
  ぎ: { base: 'き', baseRomaji: 'ki', kind: 'dakuten' },
  ぐ: { base: 'く', baseRomaji: 'ku', kind: 'dakuten' },
  げ: { base: 'け', baseRomaji: 'ke', kind: 'dakuten' },
  ご: { base: 'こ', baseRomaji: 'ko', kind: 'dakuten' },
  ざ: { base: 'さ', baseRomaji: 'sa', kind: 'dakuten' },
  じ: { base: 'し', baseRomaji: 'shi', kind: 'dakuten' },
  ず: { base: 'す', baseRomaji: 'su', kind: 'dakuten' },
  ぜ: { base: 'せ', baseRomaji: 'se', kind: 'dakuten' },
  ぞ: { base: 'そ', baseRomaji: 'so', kind: 'dakuten' },
  だ: { base: 'た', baseRomaji: 'ta', kind: 'dakuten' },
  ぢ: { base: 'ち', baseRomaji: 'chi', kind: 'dakuten' },
  づ: { base: 'つ', baseRomaji: 'tsu', kind: 'dakuten' },
  で: { base: 'て', baseRomaji: 'te', kind: 'dakuten' },
  ど: { base: 'と', baseRomaji: 'to', kind: 'dakuten' },
  ば: { base: 'は', baseRomaji: 'ha', kind: 'dakuten' },
  び: { base: 'ひ', baseRomaji: 'hi', kind: 'dakuten' },
  ぶ: { base: 'ふ', baseRomaji: 'fu', kind: 'dakuten' },
  べ: { base: 'へ', baseRomaji: 'he', kind: 'dakuten' },
  ぼ: { base: 'ほ', baseRomaji: 'ho', kind: 'dakuten' },
  ぱ: { base: 'は', baseRomaji: 'ha', kind: 'handakuten' },
  ぴ: { base: 'ひ', baseRomaji: 'hi', kind: 'handakuten' },
  ぷ: { base: 'ふ', baseRomaji: 'fu', kind: 'handakuten' },
  ぺ: { base: 'へ', baseRomaji: 'he', kind: 'handakuten' },
  ぽ: { base: 'ほ', baseRomaji: 'ho', kind: 'handakuten' },
  ガ: { base: 'カ', baseRomaji: 'ka', kind: 'dakuten' },
  ギ: { base: 'キ', baseRomaji: 'ki', kind: 'dakuten' },
  グ: { base: 'ク', baseRomaji: 'ku', kind: 'dakuten' },
  ゲ: { base: 'ケ', baseRomaji: 'ke', kind: 'dakuten' },
  ゴ: { base: 'コ', baseRomaji: 'ko', kind: 'dakuten' },
  ザ: { base: 'サ', baseRomaji: 'sa', kind: 'dakuten' },
  ジ: { base: 'シ', baseRomaji: 'shi', kind: 'dakuten' },
  ズ: { base: 'ス', baseRomaji: 'su', kind: 'dakuten' },
  ゼ: { base: 'セ', baseRomaji: 'se', kind: 'dakuten' },
  ゾ: { base: 'ソ', baseRomaji: 'so', kind: 'dakuten' },
  ダ: { base: 'タ', baseRomaji: 'ta', kind: 'dakuten' },
  ヂ: { base: 'チ', baseRomaji: 'chi', kind: 'dakuten' },
  ヅ: { base: 'ツ', baseRomaji: 'tsu', kind: 'dakuten' },
  デ: { base: 'テ', baseRomaji: 'te', kind: 'dakuten' },
  ド: { base: 'ト', baseRomaji: 'to', kind: 'dakuten' },
  バ: { base: 'ハ', baseRomaji: 'ha', kind: 'dakuten' },
  ビ: { base: 'ヒ', baseRomaji: 'hi', kind: 'dakuten' },
  ブ: { base: 'フ', baseRomaji: 'fu', kind: 'dakuten' },
  ベ: { base: 'ヘ', baseRomaji: 'he', kind: 'dakuten' },
  ボ: { base: 'ホ', baseRomaji: 'ho', kind: 'dakuten' },
  パ: { base: 'ハ', baseRomaji: 'ha', kind: 'handakuten' },
  ピ: { base: 'ヒ', baseRomaji: 'hi', kind: 'handakuten' },
  プ: { base: 'フ', baseRomaji: 'fu', kind: 'handakuten' },
  ペ: { base: 'ヘ', baseRomaji: 'he', kind: 'handakuten' },
  ポ: { base: 'ホ', baseRomaji: 'ho', kind: 'handakuten' },
};

const LOOKALIKE_NOTES: { pair: [string, string]; tip: string }[] = [
  { pair: ['シ', 'ツ'], tip: 'シ (shi) punya 2 titik bertumpuk ke bawah & garis panjang naik dari bawah; ツ (tsu) punya 2 titik sejajar di atas & garis panjang turun dari atas.' },
  { pair: ['ソ', 'ン'], tip: 'ソ (so) titiknya tegak dan garisnya turun dari atas; ン (n) titiknya lebih mendatar dan garisnya naik dari bawah.' },
  { pair: ['シ', 'ン'], tip: 'シ (shi) punya 2 titik kecil, sedangkan ン (n) hanya 1 titik kecil.' },
  { pair: ['ツ', 'ソ'], tip: 'ツ (tsu) punya 2 titik kecil di atas, sedangkan ソ (so) hanya 1 titik.' },
  { pair: ['ぬ', 'め'], tip: 'ぬ (nu) punya simpul ekor melingkar di ujung kanan bawah (seperti mie / noodles); め (me) tidak punya simpul ujung.' },
  { pair: ['わ', 'れ'], tip: 'わ (wa) melengkung bulat masuk ke dalam di kanan; れ (re) ujung kanannya menjentik keluar ke kanan.' },
  { pair: ['わ', 'ね'], tip: 'ね (ne) punya simpul ekor kecil di kanan bawah; わ (wa) melengkung mulus tanpa simpul.' },
  { pair: ['れ', 'ね'], tip: 'ね (ne) punya simpul melingkar di kanan bawah; れ (re) hanya melengkung naik lalu menjentik keluar.' },
  { pair: ['は', 'ほ'], tip: 'ほ (ho) punya 2 garis horizontal di bagian atas kanan (seperti topi); は (ha) hanya 1 garis.' },
  { pair: ['る', 'ろ'], tip: 'る (ru) punya lingkaran kecil di ujung bawahnya; ろ (ro) ujung bawahnya terbuka tanpa lingkaran.' },
  { pair: ['さ', 'き'], tip: 'き (ki) punya 2 garis silang horizontal di atas; さ (sa) hanya 1 garis.' },
  { pair: ['あ', 'お'], tip: 'お (o) punya 1 titik terpisah di kanan atas dan garis bawah melingkar terbuka; あ (a) tidak punya titik terpisah.' },
  { pair: ['い', 'こ'], tip: 'い (i) dua garisnya berdiri vertikal kiri-kanan; こ (ko) dua garisnya mendatar atas-bawah.' },
  { pair: ['ち', 'さ'], tip: 'ち (chi) perutnya menghadap ke kanan (seperti angka 5); さ (sa) menghadap ke kiri.' },
  { pair: ['ク', 'ケ'], tip: 'ケ (ke) punya garis tengah tambahan memotong ke bawah; ク (ku) hanya dua goresan sederhana.' },
  { pair: ['ウ', 'ワ'], tip: 'ウ (u) punya goresan pendek di puncak atas; ワ (wa) bagian atasnya datar tanpa puncak.' },
  { pair: ['ア', 'マ'], tip: 'ア (a) garis keduanya lurus turun melengkung; マ (ma) garis keduanya berupa titik miring di bawah.' },
];

function getLastVowel(romaji: string): string {
  const m = romaji.match(/[aiueo](?!.*[aiueo])/);
  return m ? m[0] : '';
}

function getDoubledPrefix(nextRomaji: string): string {
  if (!nextRomaji) return '';
  if (nextRomaji.startsWith('ch')) return 't';
  return nextRomaji[0];
}

function isSpecialParticleWa(kana: string, index: number, romaji: string): boolean {
  const chars = Array.from(kana);
  if (chars[index] !== 'は') return false;
  if (kana === 'こんにちは' && index === chars.length - 1) return true;
  if (romaji.includes(' wa ') && index > 0 && index < chars.length - 1) return true;
  return false;
}

function isSpecialParticleE(kana: string, index: number, romaji: string): boolean {
  const chars = Array.from(kana);
  if (chars[index] !== 'へ') return false;
  return romaji.includes(' e ') && index > 0 && index < chars.length - 1;
}

/**
 * Breaks any Hiragana/Katakana word or phrase into readable syllable chips
 * that show exactly how small っ/ッ, ー, ゃ/ゅ/ょ, small vowels, and particles combine.
 */
export function buildKanaBreakdown(kana: string, fullRomaji: string): KanaSyllableChip[] {
  const chars = Array.from(kana);
  const chips: KanaSyllableChip[] = [];
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    if (ch === ' ' || ch === '　' || ch === '。' || ch === '、' || ch === '？' || ch === '！') {
      i++;
      continue;
    }

    // Sokuon: small っ / ッ doubles the following syllable's initial consonant
    if ((ch === 'っ' || ch === 'ッ') && i + 1 < chars.length) {
      const next1 = chars[i + 1];
      const next2 = chars[i + 2];
      const nextCombo = next2 && (SMALL_YOON.has(next2) || SMALL_KATA_VOWELS.has(next2)) ? next1 + next2 : next1;
      const nextItem = KANA_BY_ID[nextCombo];
      const baseRomaji = nextItem?.romaji ?? KANA_BY_ID[next1]?.romaji ?? '';
      const doubled = `${getDoubledPrefix(baseRomaji)}${baseRomaji}`;
      const consumed = nextCombo.length === 2 ? 3 : 2;
      chips.push({
        kana: ch + nextCombo,
        romaji: doubled || 'っ',
        highlight: true,
        note: 'konsonan ganda',
      });
      i += consumed;
      continue;
    }

    // Choonpu: ー extends the vowel of the previous chip
    if (ch === 'ー') {
      const prevRomaji = chips[chips.length - 1]?.romaji ?? '';
      const v = getLastVowel(prevRomaji);
      chips.push({
        kana: 'ー',
        romaji: v || '—',
        highlight: true,
        note: 'vokal panjang',
      });
      i++;
      continue;
    }

    // Digraph: base + small ゃ/ゅ/ょ/ャ/ュ/ョ or katakana small vowel ぁ/ぃ/ぅ/ぇ/ぉ
    if (i + 1 < chars.length && (SMALL_YOON.has(chars[i + 1]) || SMALL_KATA_VOWELS.has(chars[i + 1]))) {
      const pair = ch + chars[i + 1];
      const item = KANA_BY_ID[pair];
      if (item) {
        chips.push({
          kana: pair,
          romaji: item.romaji,
          highlight: true,
          note: SMALL_YOON.has(chars[i + 1]) ? 'bunyi gabung' : 'serapan',
        });
        i += 2;
        continue;
      }
    }

    // Special sentence particles
    if (isSpecialParticleWa(kana, i, fullRomaji)) {
      chips.push({ kana: 'は', romaji: 'wa', highlight: true, note: 'partikel' });
      i++;
      continue;
    }
    if (isSpecialParticleE(kana, i, fullRomaji)) {
      chips.push({ kana: 'へ', romaji: 'e', highlight: true, note: 'partikel' });
      i++;
      continue;
    }
    if (ch === 'を') {
      chips.push({ kana: 'を', romaji: 'wo / o', highlight: true, note: 'partikel' });
      i++;
      continue;
    }

    const item = KANA_BY_ID[ch];
    chips.push({
      kana: ch,
      romaji: item?.romaji ?? ch,
    });
    i++;
  }

  return chips;
}

/**
 * Detects all special Japanese reading/combining rules present in a word or phrase.
 */
export function detectWordReadingRules(kana: string, romaji: string): ReadingRuleExplanation[] {
  const rules: ReadingRuleExplanation[] = [];
  const chars = Array.from(kana);

  // 1. Sokuon (small っ / ッ)
  const sokuonIdx = chars.findIndex((c) => c === 'っ' || c === 'ッ');
  if (sokuonIdx !== -1 && sokuonIdx + 1 < chars.length) {
    const mark = chars[sokuonIdx];
    const next1 = chars[sokuonIdx + 1];
    const next2 = chars[sokuonIdx + 2];
    const nextUnit = next2 && (SMALL_YOON.has(next2) || SMALL_KATA_VOWELS.has(next2)) ? next1 + next2 : next1;
    const nextRomaji = KANA_BY_ID[nextUnit]?.romaji ?? '';
    const doubled = `${getDoubledPrefix(nextRomaji)}${nextRomaji}`;
    const doubleChar = getDoubledPrefix(nextRomaji);
    const neutralExample =
      mark === 'ッ'
        ? nextUnit === 'プ'
          ? 'ッ + カ → kka, ッ + ト → tto'
          : 'ッ + プ → ppu, ッ + カ → kka'
        : nextUnit === 'て'
        ? 'っ + か → kka, っ + し → sshi'
        : 'っ + て → tte, っ + か → kka';
    rules.push({
      id: 'sokuon',
      shortTag: `Aturan ${mark} kecil`,
      title: `${mark} kecil (Sokuon) — Konsonan Ganda`,
      preHint: `Huruf ${mark} kecil tidak dibaca "tsu", melainkan menggandakan konsonan huruf tepat di depannya (contoh: ${neutralExample}).`,
      detail: `Huruf ${mark} kecil bukan dibaca "tsu", melainkan memberi jeda pendek dengan menggandakan konsonan huruf di depannya: ${mark} + ${nextUnit} (${nextRomaji}) → ${doubled} (huruf "${doubleChar}" ganda).`,
    });
  }

  // 2. Choonpu (Katakana long vowel ー)
  const choonpuIdx = chars.indexOf('ー');
  if (choonpuIdx > 0) {
    const prevBase =
      choonpuIdx >= 2 && (SMALL_YOON.has(chars[choonpuIdx - 1]) || SMALL_KATA_VOWELS.has(chars[choonpuIdx - 1]))
        ? chars[choonpuIdx - 2] + chars[choonpuIdx - 1]
        : chars[choonpuIdx - 1];
    const prevRomaji = KANA_BY_ID[prevBase]?.romaji ?? '';
    const vowel = getLastVowel(prevRomaji);
    rules.push({
      id: 'choonpu',
      shortTag: 'Aturan tanda ー',
      title: 'Tanda ー (Chōonpu) — Vokal Panjang Katakana',
      preHint: 'Garis ー di Katakana bukan tanda minus, melainkan memanjangkan huruf vokal sebelumnya 2× (contoh: カー → kaa, ヒー → hii).',
      detail: `Garis ー memanjangkan vokal huruf sebelumnya: ${prevBase} (${prevRomaji}) + ー → ${prevRomaji}${vowel} (vokal "${vowel}" dibaca panjang).`,
    });
  }

  // 3. Yoon (small ゃ/ゅ/ょ/ャ/ュ/ョ)
  const yoonIdx = chars.findIndex((c, idx) => idx > 0 && SMALL_YOON.has(c));
  if (yoonIdx > 0) {
    const base = chars[yoonIdx - 1];
    const small = chars[yoonIdx];
    const pair = base + small;
    const baseRomaji = KANA_BY_ID[base]?.romaji ?? '';
    const pairRomaji = KANA_BY_ID[pair]?.romaji ?? '';
    const smallRomaji = small === 'ゃ' || small === 'ャ' ? 'ya' : small === 'ゅ' || small === 'ュ' ? 'yu' : 'yo';
    rules.push({
      id: 'yoon',
      shortTag: `Aturan ${small} kecil`,
      title: `${small} kecil (Yōon) — Bunyi Gabungan`,
      preHint: `Huruf ${small} kecil melebur dengan huruf berakhiran "-i" di depannya menjadi 1 suku kata (contoh: き + ゃ → kya, し + ゃ → sha).`,
      detail: `Karena ${small} berukuran kecil, ia melebur dengan ${base} (${baseRomaji}) menjadi satu bunyi: ${base} + ${small} → ${pairRomaji} (bukan dibaca terpisah "${baseRomaji}${smallRomaji}").`,
    });
  }

  // 4. Katakana small vowel combinations (ァ/ィ/ゥ/ェ/ォ)
  const smallVowelIdx = chars.findIndex((c, idx) => idx > 0 && SMALL_KATA_VOWELS.has(c));
  if (smallVowelIdx > 0) {
    const base = chars[smallVowelIdx - 1];
    const small = chars[smallVowelIdx];
    const pair = base + small;
    const baseRomaji = KANA_BY_ID[base]?.romaji ?? '';
    const pairRomaji = KANA_BY_ID[pair]?.romaji ?? '';
    rules.push({
      id: 'katakana-small-vowel',
      shortTag: `Aturan ${small} kecil`,
      title: `Gabungan Serapan Katakana (${pair})`,
      preHint: `Huruf vokal kecil (${small}) di Katakana melebur dengan huruf sebelumnya untuk bunyi kata serapan asing (contoh: ファ → fa, ティ → ti, チェ → che).`,
      detail: `Huruf ${small} kecil melebur dengan ${base} (${baseRomaji}) untuk membentuk bunyi serapan asing: ${pair} → ${pairRomaji}.`,
    });
  }

  // 5. Special particles in phrases (は → wa, へ → e, を → wo/o)
  if (chars.some((_, idx) => isSpecialParticleWa(kana, idx, romaji))) {
    rules.push({
      id: 'particle-wa',
      shortTag: 'Partikel は → wa',
      title: 'Huruf は dibaca "wa" sebagai Partikel / Salam',
      preHint: 'Huruf は biasanya dibaca "ha", namun saat menjadi partikel topik (atau akhiran salam こんにちは) dibaca "wa".',
      detail: 'Pada kalimat/salam ini, huruf は berfungsi sebagai partikel topik (atau ungkapan こんにちは) sehingga dibaca "wa", bukan "ha".',
    });
  }

  if (chars.some((_, idx) => isSpecialParticleE(kana, idx, romaji))) {
    rules.push({
      id: 'particle-e',
      shortTag: 'Partikel へ → e',
      title: 'Huruf へ dibaca "e" sebagai Partikel Arah',
      preHint: 'Huruf へ biasanya dibaca "he", namun saat menjadi partikel arah tujuan ("ke ...") dibaca "e".',
      detail: 'Di sini huruf へ berperan sebagai partikel penunjuk arah ("ke ..."), sehingga dibaca "e" (mis. コンビニへ → konbini e).',
    });
  }

  if (chars.includes('を')) {
    rules.push({
      id: 'particle-wo',
      shortTag: 'Partikel を',
      title: 'Partikel Objek を (dibaca "o" / diketik "wo")',
      preHint: 'Huruf を khusus dipakai sebagai partikel penanda objek. Dilafalkan "o" dan di kuis ini boleh diketik "wo" maupun "o".',
      detail: 'Huruf を adalah partikel objek yang dilafalkan "o" (untuk mengetik romaji di keyboard Jepang biasanya ditulis "wo").',
    });
  }

  // 6. Hiragana long vowels (おう / えい)
  const hasOu = kana.includes('おう') || kana.includes('こう') || kana.includes('そう') || kana.includes('とう') || kana.includes('のう') || kana.includes('ほう') || kana.includes('もう') || kana.includes('よう') || kana.includes('ろう') || kana.includes('ごう') || kana.includes('ぞう') || kana.includes('どう') || kana.includes('ぼう') || kana.includes('ぽう') || kana.includes('ょう');
  const hasEi = kana.includes('えい') || kana.includes('けい') || kana.includes('せい') || kana.includes('てい') || kana.includes('ねい') || kana.includes('へい') || kana.includes('めい') || kana.includes('れい');
  if (hasOu || hasEi) {
    const pairLabel = hasOu && hasEi ? 'おう (ou) / えい (ei)' : hasOu ? '〜う (ou)' : '〜い (ei)';
    rules.push({
      id: 'hiragana-long-vowel',
      shortTag: 'Vokal panjang Hiragana',
      title: `Vokal Panjang Hiragana (${pairLabel})`,
      preHint: `Vokal panjang di Hiragana tetap ditulis huruf penutupnya (${pairLabel}). Saat mengetik romaji, ketik kedua huruf vokalnya.`,
      detail: `Di Hiragana, bunyi panjang ditulis dengan huruf vokal tambahan (${pairLabel}). Jadi ketik lengkap seperti ${romaji}, jangan disingkat satu huruf vokal saja.`,
    });
  }

  return rules;
}

/**
 * Picks the SINGLE most helpful explanation for why a user's answer was wrong on a word/phrase (Stage 5 & 6).
 */
export function explainWordMistake(
  kana: string,
  romaji: string,
  wrongInput: string,
  isRetryHint: boolean
): MistakeFeedbackCard | null {
  const rules = detectWordReadingRules(kana, romaji);
  const chips = buildKanaBreakdown(kana, romaji);

  if (rules.length === 0) {
    if (isRetryHint || chips.length <= 1) return null;
    return {
      kana,
      romaji,
      wrongInput,
      chips,
      isRetryHint: false,
      rule: {
        id: 'lookalike',
        shortTag: 'Pecahan suku kata',
        title: `Cara membaca ${kana}`,
        preHint: 'Baca setiap huruf kana secara berurutan dari kiri ke kanan.',
        detail: `Gabungkan bacaan tiap huruf dari kiri ke kanan: ${chips.map((c) => `${c.kana} (${c.romaji})`).join(' + ')} → ${romaji}.`,
      },
    };
  }

  const wrong = wrongInput.toLowerCase().replace(/\s+/g, '');
  const targetClean = romaji.toLowerCase().replace(/\s+/g, '');

  // Prioritize the rule that directly matches what the user typed wrong!
  let picked: ReadingRuleExplanation | undefined;

  if ((wrong.includes('tsu') || wrong.includes('tu')) && !targetClean.includes('tsu')) {
    picked = rules.find((r) => r.id === 'sokuon');
  }
  if (!picked && (wrong.includes('iya') || wrong.includes('iyu') || wrong.includes('iyo') || wrong.includes('shiya') || wrong.includes('chiya') || wrong.includes('jiyu'))) {
    picked = rules.find((r) => r.id === 'yoon');
  }
  if (!picked && (wrong.includes('ha') && targetClean.includes('wa'))) {
    picked = rules.find((r) => r.id === 'particle-wa');
  }
  if (!picked && (wrong.includes('he') && targetClean.includes('e'))) {
    picked = rules.find((r) => r.id === 'particle-e');
  }
  if (
    !picked &&
    rules.some((r) => r.id === 'hiragana-long-vowel') &&
    ((targetClean.includes('ou') && !wrong.includes('ou') && wrong.includes('o')) ||
      (targetClean.includes('ei') && !wrong.includes('ei') && wrong.includes('e')))
  ) {
    // If user already doubled the sokuon consonant or word has no sokuon, prioritize the missed long vowel
    const hasSokuon = rules.some((r) => r.id === 'sokuon');
    const typedDoubleConsonant = /([kstpgzdb])\1/.test(wrong);
    if (!hasSokuon || typedDoubleConsonant) {
      picked = rules.find((r) => r.id === 'hiragana-long-vowel');
    }
  }
  if (!picked && kana.includes('ー')) {
    picked = rules.find((r) => r.id === 'choonpu');
  }
  if (!picked) {
    picked = rules[0];
  }

  return {
    kana,
    romaji,
    wrongInput,
    chips,
    rule: picked,
    isRetryHint,
  };
}

/**
 * Explains why a single-kana mistake happened (Stage 1–4): lookalike confusion, dakuten/handakuten, or yōon digraph.
 */
export function explainSingleKanaMistake(
  targetKana: string,
  targetRomaji: string,
  wrongLabel: string,
  isRetryHint: boolean
): MistakeFeedbackCard | null {
  const wrongClean = wrongLabel.trim().toLowerCase();

  // 1. Digraph single-item (e.g. きゃ, しゃ, ティ)
  const chars = Array.from(targetKana);
  if (chars.length === 2 && (SMALL_YOON.has(chars[1]) || SMALL_KATA_VOWELS.has(chars[1]))) {
    const wordRules = detectWordReadingRules(targetKana, targetRomaji);
    if (wordRules[0]) {
      return {
        kana: targetKana,
        romaji: targetRomaji,
        wrongInput: wrongLabel,
        chips: buildKanaBreakdown(targetKana, targetRomaji),
        rule: wordRules[0],
        isRetryHint,
      };
    }
  }

  // 2. Dakuten / Handakuten confusion (e.g. typed "ka" for "が" or "ha" for "ぱ")
  const daku = DAKUTEN_MAP[targetKana];
  if (daku && (wrongClean === daku.baseRomaji || wrongLabel === daku.base)) {
    const isHandaku = daku.kind === 'handakuten';
    return {
      kana: targetKana,
      romaji: targetRomaji,
      wrongInput: wrongLabel,
      chips: [{ kana: targetKana, romaji: targetRomaji, highlight: true }],
      isRetryHint,
      rule: {
        id: isHandaku ? 'handakuten' : 'dakuten',
        shortTag: isHandaku ? 'Tanda ゜ (Handakuten)' : 'Tanda ゛ (Dakuten)',
        title: isHandaku ? 'Lingkaran kecil ゜ mengubah bunyi H → P' : 'Dua titik ゛ mengubah bunyi jadi bersuara',
        preHint: isHandaku
          ? 'Perhatikan lingkaran kecil ゜ di kanan atas — tanda ini mengubah baris h (ha/hi/fu/he/ho) menjadi p (pa/pi/pu/pe/po).'
          : 'Perhatikan tanda dua titik ゛ (dakuten) di kanan atas — bunyinya berubah menjadi konsonan bersuara (k→g, s→z, t→d, h→b).',
        detail: isHandaku
          ? `${daku.base} (${daku.baseRomaji}) ditambah lingkaran kecil ゜ menjadi ${targetKana} (${targetRomaji}).`
          : `${daku.base} (${daku.baseRomaji}) ditambah dua titik ゛ (dakuten) berubah bunyi menjadi ${targetKana} (${targetRomaji}).`,
      },
    };
  }

  // 3. Classic visual lookalike confusion (e.g. シ vs ツ, ソ vs ン, ぬ vs め, わ vs れ vs ね)
  const wrongKanaEntry =
    KANA_BY_ID[wrongLabel] ??
    Object.values(KANA_BY_ID).find(
      (k) =>
        k.script === KANA_BY_ID[targetKana]?.script &&
        (k.romaji === wrongClean || k.acceptedRomaji.includes(wrongClean))
    );

  if (wrongKanaEntry && wrongKanaEntry.kana !== targetKana) {
    const match = LOOKALIKE_NOTES.find(
      ({ pair }) =>
        (pair[0] === targetKana && pair[1] === wrongKanaEntry.kana) ||
        (pair[1] === targetKana && pair[0] === wrongKanaEntry.kana)
    );
    if (match) {
      return {
        kana: targetKana,
        romaji: targetRomaji,
        wrongInput: wrongLabel,
        chips: [
          { kana: targetKana, romaji: targetRomaji, highlight: true },
          { kana: wrongKanaEntry.kana, romaji: wrongKanaEntry.romaji },
        ],
        isRetryHint,
        rule: {
          id: 'lookalike',
          shortTag: 'Huruf mirip',
          title: `Bedakan ${targetKana} (${targetRomaji}) vs ${wrongKanaEntry.kana} (${wrongKanaEntry.romaji})`,
          preHint: match.tip,
          detail: match.tip,
        },
      };
    }
  }

  return null;
}
