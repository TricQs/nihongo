import { convertRomajiToKana } from './romajiToKana';

export type TranslateDirection = 'id-ja' | 'ja-id';

export interface TranslationResult {
  translatedText: string;
  romaji: string;
  hiraganaReading: string;
  sourceRomaji: string;
  provider: 'google' | 'mymemory';
}

/**
 * Converts Google Translate's macronized Hepburn romaji (e.g. "Ohayōgozaimasu")
 * into standard vowel-doubled romaji ("ohayougozaimasu") and then pure Hiragana
 * so beginners can read Kanji translations effortlessly!
 */
function macronRomajiToHiragana(romaji: string): string {
  if (!romaji.trim()) return '';
  const expanded = romaji
    .toLowerCase()
    .replace(/ō/g, 'ou')
    .replace(/ū/g, 'uu')
    .replace(/ā/g, 'aa')
    .replace(/ī/g, 'ii')
    .replace(/ē/g, 'ei')
    .replace(/m(?=[bp])/g, 'nn')
    .replace(/n'([aiueoy])/g, 'nn$1')
    .replace(/n(\s|$|[.,!?、。])/g, 'nn$1');

  return convertRomajiToKana(expanded, 'hiragana');
}

export async function translateText(
  text: string,
  direction: TranslateDirection,
  signal?: AbortSignal
): Promise<TranslationResult> {
  const clean = text.trim();
  if (!clean) {
    return {
      translatedText: '',
      romaji: '',
      hiraganaReading: '',
      sourceRomaji: '',
      provider: 'google',
    };
  }

  const sl = direction === 'id-ja' ? 'id' : 'ja';
  const tl = direction === 'id-ja' ? 'ja' : 'id';

  // Primary: Google Translate GTX endpoint (CORS: *, returns exact translation + official romaji!)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(
      clean
    )}`;
    const res = await fetch(url, { signal });
    if (res.ok) {
      const data = (await res.json()) as unknown[];
      const segments = Array.isArray(data[0]) ? (data[0] as unknown[][]) : [];

      let translatedText = '';
      let targetRomaji = '';
      let sourceRomaji = '';

      for (const seg of segments) {
        if (typeof seg[0] === 'string') {
          translatedText += seg[0];
        } else {
          if (typeof seg[2] === 'string' && seg[2].trim()) {
            targetRomaji += (targetRomaji ? ' ' : '') + seg[2].trim();
          }
          if (typeof seg[3] === 'string' && seg[3].trim()) {
            sourceRomaji += (sourceRomaji ? ' ' : '') + seg[3].trim();
          }
        }
      }

      if (translatedText.trim()) {
        const effectiveRomaji = direction === 'id-ja' ? targetRomaji : sourceRomaji;
        const hiraganaReading =
          direction === 'id-ja' && effectiveRomaji ? macronRomajiToHiragana(effectiveRomaji) : '';

        return {
          translatedText: translatedText.trim(),
          romaji: effectiveRomaji,
          hiraganaReading,
          sourceRomaji,
          provider: 'google',
        };
      }
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
  }

  // Fallback: MyMemory Free Translation API (CORS-enabled)
  const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    clean
  )}&langpair=${sl}|${tl}`;
  const mmRes = await fetch(mmUrl, { signal });
  if (!mmRes.ok) {
    throw new Error('Gagal menghubungi layanan terjemahan. Periksa koneksi internetmu.');
  }
  const mmData = (await mmRes.json()) as {
    responseData?: { translatedText?: string };
  };
  const fallbackText = mmData.responseData?.translatedText?.trim() ?? '';
  if (!fallbackText) {
    throw new Error('Tidak ada hasil terjemahan yang diterima.');
  }

  return {
    translatedText: fallbackText,
    romaji: '',
    hiraganaReading: '',
    sourceRomaji: '',
    provider: 'mymemory',
  };
}
