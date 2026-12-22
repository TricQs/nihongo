import fs from 'node:fs';
import path from 'node:path';

const KANJI_50 = [
  // Angka & Uang (12)
  '一','二','三','四','五','六','七','八','九','十','百','円',
  // Waktu & Hari (11)
  '日','月','火','水','木','金','土','年','時','分','今',
  // Orang, Ukuran & Arah (12)
  '人','男','女','子','大','小','上','下','中','左','右','本',
  // Alam & Tempat (7)
  '山','川','田','学','校','先','生',
  // Kata Kerja Inti N5 (8)
  '食','飲','見','聞','行','来','出','入',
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

async function fetchOne(ch) {
  const hex = ch.codePointAt(0).toString(16).padStart(5, '0');
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed ${ch}: ${res.status}`);
  const text = await res.text();
  return { ch, paths: extractPaths(text) };
}

async function main() {
  console.log(`Fetching KanjiVG strokes for ${KANJI_50.length} N5 Kanji...`);
  const results = {};
  const batchSize = 15;
  for (let i = 0; i < KANJI_50.length; i += batchSize) {
    const batch = KANJI_50.slice(i, i + batchSize);
    const settled = await Promise.all(batch.map(fetchOne));
    for (const item of settled) {
      results[item.ch] = item.paths;
    }
  }

  const outPath = path.resolve(process.cwd(), 'src/data/kanjiStrokes.ts');
  const lines = [
    '// Authentic N5 Kanji stroke order SVG paths (viewBox="0 0 109 109")',
    '// Sourced from KanjiVG (CC BY-SA 3.0 - https://kanjivg.tagaini.net/)',
    '',
    'export const KANJI_STROKES: Record<string, readonly string[]> = {',
  ];
  for (const ch of KANJI_50) {
    lines.push(`  ${JSON.stringify(ch)}: ${JSON.stringify(results[ch])},`);
  }
  lines.push('};', '');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`Wrote ${Object.keys(results).length} N5 Kanji to ${outPath}`);
}

main();
