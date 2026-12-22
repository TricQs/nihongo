// Lightweight Real-Time Romaji -> Hiragana / Katakana IME Converter
// Used in Nikki (daily Japanese journal) and kana typing input

const HIRAGANA_MAP: Record<string, string> = {
  // 4-char & 3-char combos
  ltsu: 'っ', xtsu: 'っ',
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ',
  shi: 'し', chi: 'ち', tsu: 'つ',
  // 2-char combos
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  sa: 'さ', si: 'し', su: 'す', se: 'せ', so: 'そ',
  ta: 'た', ti: 'ち', tu: 'つ', te: 'て', to: 'と',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', fu: 'ふ', hu: 'ふ', he: 'へ', ho: 'ほ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wo: 'を',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  za: 'ざ', ji: 'じ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  nn: 'ん', "n'": 'ん',
  la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ',
  xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',
  lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ',
  xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ',
  // 1-char vowels & punctuation
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  '-': 'ー', '.': '。', ',': '、',
};

const KATAKANA_EXTENDED: Record<string, string> = {
  fa: 'ファ', fi: 'フィ', fe: 'フェ', fo: 'フォ', fyu: 'フュ',
  wi: 'ウィ', we: 'ウェ',
  va: 'ヴァ', vi: 'ヴィ', vu: 'ヴ', ve: 'ヴェ', vo: 'ヴォ',
  tsa: 'ツァ', tsi: 'ツィ', tse: 'ツェ', tso: 'ツォ',
  che: 'チェ', she: 'シェ', je: 'ジェ',
  thi: 'ティ', dhi: 'ディ', dhu: 'デュ', twu: 'トゥ',
};

function hiraganaToKatakana(str: string): string {
  return str.replace(/[\u3041-\u3096]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60));
}

const DOUBLE_CONSONANTS = new Set('bcdfghjklmpqrstvwxyz'.split(''));
const VOWELS_AND_Y = new Set(['a', 'i', 'u', 'e', 'o', 'y', 'n']);

export function convertRomajiToKana(input: string, mode: 'hiragana' | 'katakana' = 'hiragana'): string {
  let out = '';
  let i = 0;
  const lower = input.toLowerCase();

  while (i < lower.length) {
    // Handle 'n' + 'n' + vowel/y (e.g. "minna" -> みんな, "konnichiwa" -> こんにちわ)
    if (
      lower[i] === 'n' &&
      lower[i + 1] === 'n' &&
      i + 2 < lower.length &&
      ['a', 'i', 'u', 'e', 'o', 'y'].includes(lower[i + 2])
    ) {
      out += mode === 'katakana' ? 'ン' : 'ん';
      i += 1;
      continue;
    }

    // Check double consonant -> small tsu (っ / ッ), excluding 'nn'
    if (
      i + 1 < lower.length &&
      lower[i] === lower[i + 1] &&
      lower[i] !== 'n' &&
      DOUBLE_CONSONANTS.has(lower[i])
    ) {
      out += mode === 'katakana' ? 'ッ' : 'っ';
      i += 1;
      continue;
    }

    // Try longest match first (4 down to 1)
    let matched = false;
    for (let len = 4; len >= 1; len--) {
      if (i + len > lower.length) continue;
      const chunk = lower.slice(i, i + len);
      if (mode === 'katakana' && KATAKANA_EXTENDED[chunk]) {
        out += KATAKANA_EXTENDED[chunk];
        i += len;
        matched = true;
        break;
      }
      if (HIRAGANA_MAP[chunk]) {
        const hira = HIRAGANA_MAP[chunk];
        out += mode === 'katakana' ? hiraganaToKatakana(hira) : hira;
        i += len;
        matched = true;
        break;
      }
    }

    if (matched) continue;

    // Single 'n' followed by non-vowel/non-y/non-n (or space/punctuation) -> ん/ン
    if (lower[i] === 'n' && i + 1 < lower.length && !VOWELS_AND_Y.has(lower[i + 1])) {
      out += mode === 'katakana' ? 'ン' : 'ん';
      i += 1;
      continue;
    }

    out += input[i];
    i += 1;
  }

  return out;
}
