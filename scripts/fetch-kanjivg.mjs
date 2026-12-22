import fs from 'node:fs';
import path from 'node:path';

// All Hiragana (U+3041..U+3093) and Katakana (U+30A1..U+30F4) + chōonpu ー (U+30FC)
const chars = [
  // Hiragana basic + small + dakuten + handakuten
  'ぁ','あ','ぃ','い','ぅ','う','ぇ','え','ぉ','お',
  'か','が','き','ぎ','く','ぐ','け','げ','こ','ご',
  'さ','ざ','し','じ','す','ず','せ','ぜ','そ','ぞ',
  'た','だ','ち','ぢ','っ','つ','づ','て','で','と','ど',
  'な','に','ぬ','ね','の',
  'は','ば','ぱ','ひ','び','ぴ','ふ','ぶ','ぷ','へ','べ','ぺ','ほ','ぼ','ぽ',
  'ま','み','む','め','も',
  'ゃ','や','ゅ','ゆ','ょ','よ',
  'ら','り','る','れ','ろ',
  'わ','を','ん',
  // Katakana basic + small + dakuten + handakuten + ヴ + ー
  'ァ','ア','ィ','イ','ゥ','ウ','ェ','エ','ォ','オ',
  'カ','ガ','キ','ギ','ク','グ','ケ','ゲ','コ','ゴ',
  'サ','ザ','シ','ジ','ス','ズ','セ','ゼ','ソ','ゾ',
  'タ','ダ','チ','ヂ','ッ','ツ','ヅ','テ','デ','ト','ド',
  'ナ','ニ','ヌ','ネ','ノ',
  'ハ','バ','パ','ヒ','ビ','ピ','フ','ブ','プ','ヘ','ベ','ペ','ホ','ボ','ポ',
  'マ','ミ','ム','メ','モ',
  'ャ','ヤ','ュ','ユ','ョ','ヨ',
  'ラ','リ','ル','レ','ロ',
  'ワ','ヲ','ン','ヴ','ー'
];

// Fallback stroke for ー (chōonpu) in 109x109 viewBox if not in KanjiVG
const FALLBACKS = {
  'ー': ['M18.5,54.5c18.5,0,51.2-0.8,72-1.2'],
};

// Dakuten / handakuten base mappings in case a voiced character isn't separate in KanjiVG
const DAKUTEN_MAP = {
  'が':'か','ぎ':'き','ぐ':'く','げ':'け','ご':'こ',
  'ざ':'さ','じ':'し','ず':'す','ぜ':'せ','ぞ':'そ',
  'だ':'た','ぢ':'ち','づ':'つ','で':'て','ど':'と',
  'ば':'は','び':'ひ','ぶ':'ふ','べ':'へ','ぼ':'ほ',
  'ガ':'カ','ギ':'キ','グ':'ク','ゲ':'ケ','ゴ':'コ',
  'ザ':'サ','ジ':'シ','ズ':'ス','ゼ':'セ','ゾ':'ソ',
  'ダ':'タ','ヂ':'チ','ヅ':'ツ','デ':'テ','ド':'ト',
  'バ':'ハ','ビ':'ヒ','ブ':'フ','ベ':'ヘ','ボ':'ホ',
  'ヴ':'ウ',
};

const HANDAKUTEN_MAP = {
  'ぱ':'は','ぴ':'ひ','ぷ':'ふ','ぺ':'へ','ぽ':'ほ',
  'パ':'ハ','ピ':'ヒ','プ':'フ','ペ':'ヘ','ポ':'ホ',
};

const SMALL_MAP = {
  'ぁ':'あ','ぃ':'い','ぅ':'う','ぇ':'え','ぉ':'お',
  'っ':'つ','ゃ':'や','ゅ':'ゆ','ょ':'よ',
  'ァ':'ア','ィ':'イ','ゥ':'ウ','ェ':'エ','ォ':'オ',
  'ッ':'ツ','ャ':'ヤ','ュ':'ユ','ョ':'ヨ',
};

const DAKUTEN_STROKES = [
  'M78.5,14.5c2.75,1.75,6,5.38,7.75,8.5',
  'M85.88,9.88c3.06,1.57,6.68,4.82,8.62,7.62',
];

const HANDAKUTEN_STROKES = [
  'M86.5,12.5c-4.4,0-8,3.6-8,8s3.6,8,8,8s8-3.6,8-8S90.9,12.5,86.5,12.5',
];

function extractPaths(svgText) {
  const paths = [];
  const regex = /<path[^>]*\bd="([^"]+)"[^>]*\/?>/g;
  let match;
  while ((match = regex.exec(svgText)) !== null) {
    paths.push(match[1].trim());
  }
  return paths;
}

async function fetchChar(ch) {
  const hex = ch.codePointAt(0).toString(16).padStart(5, '0');
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`;
  try {
    const res = await fetch(url);
    if (!res.ok) return { ch, paths: null, status: res.status };
    const text = await res.text();
    const paths = extractPaths(text);
    return { ch, paths: paths.length > 0 ? paths : null, status: res.status };
  } catch (err) {
    return { ch, paths: null, status: 'ERR' };
  }
}

async function main() {
  console.log(`Fetching KanjiVG strokes for ${chars.length} kana characters...`);
  const results = {};
  const batchSize = 20;
  let fetched = 0;
  const missing = [];

  for (let i = 0; i < chars.length; i += batchSize) {
    const batch = chars.slice(i, i + batchSize);
    const settled = await Promise.all(batch.map(fetchChar));
    for (const item of settled) {
      if (item.paths) {
        results[item.ch] = item.paths;
        fetched++;
      } else {
        missing.push(item.ch);
      }
    }
  }

  console.log(`Direct KanjiVG hits: ${fetched}/${chars.length}. Resolving ${missing.length} fallbacks...`);

  // Resolve any missing via base + diacritic / small / manual fallback
  for (const ch of missing) {
    if (FALLBACKS[ch]) {
      results[ch] = FALLBACKS[ch];
    } else if (DAKUTEN_MAP[ch] && results[DAKUTEN_MAP[ch]]) {
      results[ch] = [...results[DAKUTEN_MAP[ch]], ...DAKUTEN_STROKES];
    } else if (HANDAKUTEN_MAP[ch] && results[HANDAKUTEN_MAP[ch]]) {
      results[ch] = [...results[HANDAKUTEN_MAP[ch]], ...HANDAKUTEN_STROKES];
    } else if (SMALL_MAP[ch] && results[SMALL_MAP[ch]]) {
      results[ch] = results[SMALL_MAP[ch]];
    } else {
      console.warn(`WARNING: No stroke data found for ${ch}`);
    }
  }

  const outDir = path.resolve(process.cwd(), 'src/data');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'kanaStrokes.ts');

  const lines = [
    '// Authentic Japanese kana stroke order SVG paths (viewBox="0 0 109 109")',
    '// Sourced from KanjiVG (CC BY-SA 3.0 - https://kanjivg.tagaini.net/)',
    '',
    'export const KANA_STROKES: Record<string, readonly string[]> = {',
  ];

  for (const ch of chars) {
    if (results[ch]) {
      lines.push(`  ${JSON.stringify(ch)}: ${JSON.stringify(results[ch])},`);
    }
  }

  lines.push('};');
  lines.push('');

  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`Wrote ${Object.keys(results).length} characters to ${outPath}`);
}

main();
