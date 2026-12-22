import { KanaCategory, KanaGroupDef, KanaItem, KanaScript, QuizStageDef } from '../types';

interface RawKana {
  k: string;
  r: string;
  alt?: string[];
  g: string;
  c: KanaCategory;
}

function buildItems(script: KanaScript, list: RawKana[]): KanaItem[] {
  return list.map((item) => ({
    id: item.k,
    kana: item.k,
    romaji: item.r,
    acceptedRomaji: Array.from(new Set([item.r, ...(item.alt ?? [])])),
    script,
    category: item.c,
    groupId: item.g,
  }));
}

const RAW_HIRAGANA: RawKana[] = [
  // Basic 46
  { k: 'あ', r: 'a', g: 'h-a', c: 'basic' },
  { k: 'い', r: 'i', g: 'h-a', c: 'basic' },
  { k: 'う', r: 'u', g: 'h-a', c: 'basic' },
  { k: 'え', r: 'e', g: 'h-a', c: 'basic' },
  { k: 'お', r: 'o', g: 'h-a', c: 'basic' },

  { k: 'か', r: 'ka', g: 'h-ka', c: 'basic' },
  { k: 'き', r: 'ki', g: 'h-ka', c: 'basic' },
  { k: 'く', r: 'ku', g: 'h-ka', c: 'basic' },
  { k: 'け', r: 'ke', g: 'h-ka', c: 'basic' },
  { k: 'こ', r: 'ko', g: 'h-ka', c: 'basic' },

  { k: 'さ', r: 'sa', g: 'h-sa', c: 'basic' },
  { k: 'し', r: 'shi', alt: ['si'], g: 'h-sa', c: 'basic' },
  { k: 'す', r: 'su', g: 'h-sa', c: 'basic' },
  { k: 'せ', r: 'se', g: 'h-sa', c: 'basic' },
  { k: 'そ', r: 'so', g: 'h-sa', c: 'basic' },

  { k: 'た', r: 'ta', g: 'h-ta', c: 'basic' },
  { k: 'ち', r: 'chi', alt: ['ti'], g: 'h-ta', c: 'basic' },
  { k: 'つ', r: 'tsu', alt: ['tu'], g: 'h-ta', c: 'basic' },
  { k: 'て', r: 'te', g: 'h-ta', c: 'basic' },
  { k: 'と', r: 'to', g: 'h-ta', c: 'basic' },

  { k: 'な', r: 'na', g: 'h-na', c: 'basic' },
  { k: 'に', r: 'ni', g: 'h-na', c: 'basic' },
  { k: 'ぬ', r: 'nu', g: 'h-na', c: 'basic' },
  { k: 'ね', r: 'ne', g: 'h-na', c: 'basic' },
  { k: 'の', r: 'no', g: 'h-na', c: 'basic' },

  { k: 'は', r: 'ha', g: 'h-ha', c: 'basic' },
  { k: 'ひ', r: 'hi', g: 'h-ha', c: 'basic' },
  { k: 'ふ', r: 'fu', alt: ['hu'], g: 'h-ha', c: 'basic' },
  { k: 'へ', r: 'he', g: 'h-ha', c: 'basic' },
  { k: 'ほ', r: 'ho', g: 'h-ha', c: 'basic' },

  { k: 'ま', r: 'ma', g: 'h-ma', c: 'basic' },
  { k: 'み', r: 'mi', g: 'h-ma', c: 'basic' },
  { k: 'む', r: 'mu', g: 'h-ma', c: 'basic' },
  { k: 'め', r: 'me', g: 'h-ma', c: 'basic' },
  { k: 'も', r: 'mo', g: 'h-ma', c: 'basic' },

  { k: 'や', r: 'ya', g: 'h-ya', c: 'basic' },
  { k: 'ゆ', r: 'yu', g: 'h-ya', c: 'basic' },
  { k: 'よ', r: 'yo', g: 'h-ya', c: 'basic' },

  { k: 'ら', r: 'ra', g: 'h-ra', c: 'basic' },
  { k: 'り', r: 'ri', g: 'h-ra', c: 'basic' },
  { k: 'る', r: 'ru', g: 'h-ra', c: 'basic' },
  { k: 'れ', r: 're', g: 'h-ra', c: 'basic' },
  { k: 'ろ', r: 'ro', g: 'h-ra', c: 'basic' },

  { k: 'わ', r: 'wa', g: 'h-wa', c: 'basic' },
  { k: 'を', r: 'wo', alt: ['o'], g: 'h-wa', c: 'basic' },
  { k: 'ん', r: 'n', alt: ['nn'], g: 'h-wa', c: 'basic' },

  // Dakuten & Handakuten (25)
  { k: 'が', r: 'ga', g: 'h-ga', c: 'dakuten' },
  { k: 'ぎ', r: 'gi', g: 'h-ga', c: 'dakuten' },
  { k: 'ぐ', r: 'gu', g: 'h-ga', c: 'dakuten' },
  { k: 'げ', r: 'ge', g: 'h-ga', c: 'dakuten' },
  { k: 'ご', r: 'go', g: 'h-ga', c: 'dakuten' },

  { k: 'ざ', r: 'za', g: 'h-za', c: 'dakuten' },
  { k: 'じ', r: 'ji', alt: ['zi'], g: 'h-za', c: 'dakuten' },
  { k: 'ず', r: 'zu', g: 'h-za', c: 'dakuten' },
  { k: 'ぜ', r: 'ze', g: 'h-za', c: 'dakuten' },
  { k: 'ぞ', r: 'zo', g: 'h-za', c: 'dakuten' },

  { k: 'だ', r: 'da', g: 'h-da', c: 'dakuten' },
  { k: 'ぢ', r: 'ji', alt: ['di', 'zi'], g: 'h-da', c: 'dakuten' },
  { k: 'づ', r: 'zu', alt: ['du'], g: 'h-da', c: 'dakuten' },
  { k: 'で', r: 'de', g: 'h-da', c: 'dakuten' },
  { k: 'ど', r: 'do', g: 'h-da', c: 'dakuten' },

  { k: 'ば', r: 'ba', g: 'h-ba', c: 'dakuten' },
  { k: 'び', r: 'bi', g: 'h-ba', c: 'dakuten' },
  { k: 'ぶ', r: 'bu', g: 'h-ba', c: 'dakuten' },
  { k: 'べ', r: 'be', g: 'h-ba', c: 'dakuten' },
  { k: 'ぼ', r: 'bo', g: 'h-ba', c: 'dakuten' },

  { k: 'ぱ', r: 'pa', g: 'h-pa', c: 'dakuten' },
  { k: 'ぴ', r: 'pi', g: 'h-pa', c: 'dakuten' },
  { k: 'ぷ', r: 'pu', g: 'h-pa', c: 'dakuten' },
  { k: 'ぺ', r: 'pe', g: 'h-pa', c: 'dakuten' },
  { k: 'ぽ', r: 'po', g: 'h-pa', c: 'dakuten' },

  // Yōon (33)
  { k: 'きゃ', r: 'kya', g: 'h-kya', c: 'yoon' },
  { k: 'きゅ', r: 'kyu', g: 'h-kya', c: 'yoon' },
  { k: 'きょ', r: 'kyo', g: 'h-kya', c: 'yoon' },

  { k: 'しゃ', r: 'sha', alt: ['sya'], g: 'h-sha', c: 'yoon' },
  { k: 'しゅ', r: 'shu', alt: ['syu'], g: 'h-sha', c: 'yoon' },
  { k: 'しょ', r: 'sho', alt: ['syo'], g: 'h-sha', c: 'yoon' },

  { k: 'ちゃ', r: 'cha', alt: ['tya'], g: 'h-cha', c: 'yoon' },
  { k: 'ちゅ', r: 'chu', alt: ['tyu'], g: 'h-cha', c: 'yoon' },
  { k: 'ちょ', r: 'cho', alt: ['tyo'], g: 'h-cha', c: 'yoon' },

  { k: 'にゃ', r: 'nya', g: 'h-nya', c: 'yoon' },
  { k: 'にゅ', r: 'nyu', g: 'h-nya', c: 'yoon' },
  { k: 'にょ', r: 'nyo', g: 'h-nya', c: 'yoon' },

  { k: 'ひゃ', r: 'hya', g: 'h-hya', c: 'yoon' },
  { k: 'ひゅ', r: 'hyu', g: 'h-hya', c: 'yoon' },
  { k: 'ひょ', r: 'hyo', g: 'h-hya', c: 'yoon' },

  { k: 'みゃ', r: 'mya', g: 'h-mya', c: 'yoon' },
  { k: 'みゅ', r: 'myu', g: 'h-mya', c: 'yoon' },
  { k: 'みょ', r: 'myo', g: 'h-mya', c: 'yoon' },

  { k: 'りゃ', r: 'rya', g: 'h-rya', c: 'yoon' },
  { k: 'りゅ', r: 'ryu', g: 'h-rya', c: 'yoon' },
  { k: 'りょ', r: 'ryo', g: 'h-rya', c: 'yoon' },

  { k: 'ぎゃ', r: 'gya', g: 'h-gya', c: 'yoon' },
  { k: 'ぎゅ', r: 'gyu', g: 'h-gya', c: 'yoon' },
  { k: 'ぎょ', r: 'gyo', g: 'h-gya', c: 'yoon' },

  { k: 'じゃ', r: 'ja', alt: ['jya', 'zya'], g: 'h-ja', c: 'yoon' },
  { k: 'じゅ', r: 'ju', alt: ['jyu', 'zyu'], g: 'h-ja', c: 'yoon' },
  { k: 'じょ', r: 'jo', alt: ['jyo', 'zyo'], g: 'h-ja', c: 'yoon' },

  { k: 'びゃ', r: 'bya', g: 'h-bya', c: 'yoon' },
  { k: 'びゅ', r: 'byu', g: 'h-bya', c: 'yoon' },
  { k: 'びょ', r: 'byo', g: 'h-bya', c: 'yoon' },

  { k: 'ぴゃ', r: 'pya', g: 'h-pya', c: 'yoon' },
  { k: 'ぴゅ', r: 'pyu', g: 'h-pya', c: 'yoon' },
  { k: 'ぴょ', r: 'pyo', g: 'h-pya', c: 'yoon' },
];

const RAW_KATAKANA: RawKana[] = [
  // Basic 46
  { k: 'ア', r: 'a', g: 'k-a', c: 'basic' },
  { k: 'イ', r: 'i', g: 'k-a', c: 'basic' },
  { k: 'ウ', r: 'u', g: 'k-a', c: 'basic' },
  { k: 'エ', r: 'e', g: 'k-a', c: 'basic' },
  { k: 'オ', r: 'o', g: 'k-a', c: 'basic' },

  { k: 'カ', r: 'ka', g: 'k-ka', c: 'basic' },
  { k: 'キ', r: 'ki', g: 'k-ka', c: 'basic' },
  { k: 'ク', r: 'ku', g: 'k-ka', c: 'basic' },
  { k: 'ケ', r: 'ke', g: 'k-ka', c: 'basic' },
  { k: 'コ', r: 'ko', g: 'k-ka', c: 'basic' },

  { k: 'サ', r: 'sa', g: 'k-sa', c: 'basic' },
  { k: 'シ', r: 'shi', alt: ['si'], g: 'k-sa', c: 'basic' },
  { k: 'ス', r: 'su', g: 'k-sa', c: 'basic' },
  { k: 'セ', r: 'se', g: 'k-sa', c: 'basic' },
  { k: 'ソ', r: 'so', g: 'k-sa', c: 'basic' },

  { k: 'タ', r: 'ta', g: 'k-ta', c: 'basic' },
  { k: 'チ', r: 'chi', alt: ['ti'], g: 'k-ta', c: 'basic' },
  { k: 'ツ', r: 'tsu', alt: ['tu'], g: 'k-ta', c: 'basic' },
  { k: 'テ', r: 'te', g: 'k-ta', c: 'basic' },
  { k: 'ト', r: 'to', g: 'k-ta', c: 'basic' },

  { k: 'ナ', r: 'na', g: 'k-na', c: 'basic' },
  { k: 'ニ', r: 'ni', g: 'k-na', c: 'basic' },
  { k: 'ヌ', r: 'nu', g: 'k-na', c: 'basic' },
  { k: 'ネ', r: 'ne', g: 'k-na', c: 'basic' },
  { k: 'ノ', r: 'no', g: 'k-na', c: 'basic' },

  { k: 'ハ', r: 'ha', g: 'k-ha', c: 'basic' },
  { k: 'ヒ', r: 'hi', g: 'k-ha', c: 'basic' },
  { k: 'フ', r: 'fu', alt: ['hu'], g: 'k-ha', c: 'basic' },
  { k: 'ヘ', r: 'he', g: 'k-ha', c: 'basic' },
  { k: 'ホ', r: 'ho', g: 'k-ha', c: 'basic' },

  { k: 'マ', r: 'ma', g: 'k-ma', c: 'basic' },
  { k: 'ミ', r: 'mi', g: 'k-ma', c: 'basic' },
  { k: 'ム', r: 'mu', g: 'k-ma', c: 'basic' },
  { k: 'メ', r: 'me', g: 'k-ma', c: 'basic' },
  { k: 'モ', r: 'mo', g: 'k-ma', c: 'basic' },

  { k: 'ヤ', r: 'ya', g: 'k-ya', c: 'basic' },
  { k: 'ユ', r: 'yu', g: 'k-ya', c: 'basic' },
  { k: 'ヨ', r: 'yo', g: 'k-ya', c: 'basic' },

  { k: 'ラ', r: 'ra', g: 'k-ra', c: 'basic' },
  { k: 'リ', r: 'ri', g: 'k-ra', c: 'basic' },
  { k: 'ル', r: 'ru', g: 'k-ra', c: 'basic' },
  { k: 'レ', r: 're', g: 'k-ra', c: 'basic' },
  { k: 'ロ', r: 'ro', g: 'k-ra', c: 'basic' },

  { k: 'ワ', r: 'wa', g: 'k-wa', c: 'basic' },
  { k: 'ヲ', r: 'wo', alt: ['o'], g: 'k-wa', c: 'basic' },
  { k: 'ン', r: 'n', alt: ['nn'], g: 'k-wa', c: 'basic' },

  // Dakuten & Handakuten (25)
  { k: 'ガ', r: 'ga', g: 'k-ga', c: 'dakuten' },
  { k: 'ギ', r: 'gi', g: 'k-ga', c: 'dakuten' },
  { k: 'グ', r: 'gu', g: 'k-ga', c: 'dakuten' },
  { k: 'ゲ', r: 'ge', g: 'k-ga', c: 'dakuten' },
  { k: 'ゴ', r: 'go', g: 'k-ga', c: 'dakuten' },

  { k: 'ザ', r: 'za', g: 'k-za', c: 'dakuten' },
  { k: 'ジ', r: 'ji', alt: ['zi'], g: 'k-za', c: 'dakuten' },
  { k: 'ズ', r: 'zu', g: 'k-za', c: 'dakuten' },
  { k: 'ゼ', r: 'ze', g: 'k-za', c: 'dakuten' },
  { k: 'ゾ', r: 'zo', g: 'k-za', c: 'dakuten' },

  { k: 'ダ', r: 'da', g: 'k-da', c: 'dakuten' },
  { k: 'ヂ', r: 'ji', alt: ['di', 'zi'], g: 'k-da', c: 'dakuten' },
  { k: 'ヅ', r: 'zu', alt: ['du'], g: 'k-da', c: 'dakuten' },
  { k: 'デ', r: 'de', g: 'k-da', c: 'dakuten' },
  { k: 'ド', r: 'do', g: 'k-da', c: 'dakuten' },

  { k: 'バ', r: 'ba', g: 'k-ba', c: 'dakuten' },
  { k: 'ビ', r: 'bi', g: 'k-ba', c: 'dakuten' },
  { k: 'ブ', r: 'bu', g: 'k-ba', c: 'dakuten' },
  { k: 'ベ', r: 'be', g: 'k-ba', c: 'dakuten' },
  { k: 'ボ', r: 'bo', g: 'k-ba', c: 'dakuten' },

  { k: 'パ', r: 'pa', g: 'k-pa', c: 'dakuten' },
  { k: 'ピ', r: 'pi', g: 'k-pa', c: 'dakuten' },
  { k: 'プ', r: 'pu', g: 'k-pa', c: 'dakuten' },
  { k: 'ペ', r: 'pe', g: 'k-pa', c: 'dakuten' },
  { k: 'ポ', r: 'po', g: 'k-pa', c: 'dakuten' },

  // Yōon (33)
  { k: 'キャ', r: 'kya', g: 'k-kya', c: 'yoon' },
  { k: 'キュ', r: 'kyu', g: 'k-kya', c: 'yoon' },
  { k: 'キョ', r: 'kyo', g: 'k-kya', c: 'yoon' },

  { k: 'シャ', r: 'sha', alt: ['sya'], g: 'k-sha', c: 'yoon' },
  { k: 'シュ', r: 'shu', alt: ['syu'], g: 'k-sha', c: 'yoon' },
  { k: 'ショ', r: 'sho', alt: ['syo'], g: 'k-sha', c: 'yoon' },

  { k: 'チャ', r: 'cha', alt: ['tya'], g: 'k-cha', c: 'yoon' },
  { k: 'チュ', r: 'chu', alt: ['tyu'], g: 'k-cha', c: 'yoon' },
  { k: 'チョ', r: 'cho', alt: ['tyo'], g: 'k-cha', c: 'yoon' },

  { k: 'ニャ', r: 'nya', g: 'k-nya', c: 'yoon' },
  { k: 'ニュ', r: 'nyu', g: 'k-nya', c: 'yoon' },
  { k: 'ニョ', r: 'nyo', g: 'k-nya', c: 'yoon' },

  { k: 'ヒャ', r: 'hya', g: 'k-hya', c: 'yoon' },
  { k: 'ヒュ', r: 'hyu', g: 'k-hya', c: 'yoon' },
  { k: 'ヒョ', r: 'hyo', g: 'k-hya', c: 'yoon' },

  { k: 'ミャ', r: 'mya', g: 'k-mya', c: 'yoon' },
  { k: 'ミュ', r: 'myu', g: 'k-mya', c: 'yoon' },
  { k: 'ミョ', r: 'myo', g: 'k-mya', c: 'yoon' },

  { k: 'リャ', r: 'rya', g: 'k-rya', c: 'yoon' },
  { k: 'リュ', r: 'ryu', g: 'k-rya', c: 'yoon' },
  { k: 'リョ', r: 'ryo', g: 'k-rya', c: 'yoon' },

  { k: 'ギャ', r: 'gya', g: 'k-gya', c: 'yoon' },
  { k: 'ギュ', r: 'gyu', g: 'k-gya', c: 'yoon' },
  { k: 'ギョ', r: 'gyo', g: 'k-gya', c: 'yoon' },

  { k: 'ジャ', r: 'ja', alt: ['jya', 'zya'], g: 'k-ja', c: 'yoon' },
  { k: 'ジュ', r: 'ju', alt: ['jyu', 'zyu'], g: 'k-ja', c: 'yoon' },
  { k: 'ジョ', r: 'jo', alt: ['jyo', 'zyo'], g: 'k-ja', c: 'yoon' },

  { k: 'ビャ', r: 'bya', g: 'k-bya', c: 'yoon' },
  { k: 'ビュ', r: 'byu', g: 'k-bya', c: 'yoon' },
  { k: 'ビョ', r: 'byo', g: 'k-bya', c: 'yoon' },

  { k: 'ピャ', r: 'pya', g: 'k-pya', c: 'yoon' },
  { k: 'ピュ', r: 'pyu', g: 'k-pya', c: 'yoon' },
  { k: 'ピョ', r: 'pyo', g: 'k-pya', c: 'yoon' },

  // Katakana Extended Foreign Digraphs (23) -> 46 + 25 + 33 + 23 = 127 Katakana; Total = 231!
  { k: 'ファ', r: 'fa', g: 'k-ext-fa', c: 'extended' },
  { k: 'フィ', r: 'fi', g: 'k-ext-fa', c: 'extended' },
  { k: 'フェ', r: 'fe', g: 'k-ext-fa', c: 'extended' },
  { k: 'フォ', r: 'fo', g: 'k-ext-fa', c: 'extended' },
  { k: 'フュ', r: 'fyu', g: 'k-ext-fa', c: 'extended' },

  { k: 'ウィ', r: 'wi', g: 'k-ext-wi', c: 'extended' },
  { k: 'ウェ', r: 'we', g: 'k-ext-wi', c: 'extended' },
  { k: 'ウォ', r: 'wo', g: 'k-ext-wi', c: 'extended' },
  { k: 'ヴァ', r: 'va', g: 'k-ext-wi', c: 'extended' },
  { k: 'ヴィ', r: 'vi', g: 'k-ext-wi', c: 'extended' },
  { k: 'ヴェ', r: 've', g: 'k-ext-wi', c: 'extended' },
  { k: 'ヴォ', r: 'vo', g: 'k-ext-wi', c: 'extended' },

  { k: 'ツァ', r: 'tsa', g: 'k-ext-tsa', c: 'extended' },
  { k: 'ツィ', r: 'tsi', g: 'k-ext-tsa', c: 'extended' },
  { k: 'ツェ', r: 'tse', g: 'k-ext-tsa', c: 'extended' },
  { k: 'ツォ', r: 'tso', g: 'k-ext-tsa', c: 'extended' },

  { k: 'チェ', r: 'che', g: 'k-ext-che', c: 'extended' },
  { k: 'シェ', r: 'she', g: 'k-ext-che', c: 'extended' },
  { k: 'ジェ', r: 'je', g: 'k-ext-che', c: 'extended' },

  { k: 'ティ', r: 'ti', g: 'k-ext-ti', c: 'extended' },
  { k: 'ディ', r: 'di', g: 'k-ext-ti', c: 'extended' },
  { k: 'デュ', r: 'du', alt: ['dyu'], g: 'k-ext-ti', c: 'extended' },
  { k: 'トゥ', r: 'tu', g: 'k-ext-ti', c: 'extended' },
];

export const HIRAGANA_ITEMS: KanaItem[] = buildItems('hiragana', RAW_HIRAGANA);
export const KATAKANA_ITEMS: KanaItem[] = buildItems('katakana', RAW_KATAKANA);
export const ALL_KANA_ITEMS: KanaItem[] = [...HIRAGANA_ITEMS, ...KATAKANA_ITEMS];

export const KANA_BY_ID: Record<string, KanaItem> = Object.fromEntries(
  ALL_KANA_ITEMS.map((item) => [item.id, item])
);

// Special reference characters (clickable on Kana Table too!)
export const SPECIAL_KANA_INFO = [
  {
    kana: 'ー',
    romaji: 'Chōonpu',
    description:
      '「ー」 memperpanjang vokal sebelumnya. Ketik vokal itu dua kali, misalnya コーヒー ditulis "koohii".',
  },
  {
    kana: 'っ',
    romaji: 'Sokuon (Hiragana)',
    description:
      '「っ」 menggandakan konsonan berikutnya. Ketik konsonan itu dua kali, misalnya がっこう ditulis "gakkou".',
  },
  {
    kana: 'ッ',
    romaji: 'Sokuon (Katakana)',
    description:
      '「ッ」 adalah versi katakana dari 「っ」. Ia menggandakan konsonan berikutnya. Ketik konsonan itu dua kali, misalnya カップ ditulis "kappu".',
  },
] as const;

// Exact Side-by-Side Table Rows matching kana.pro/id
export interface KanaTableRow {
  hiragana: (string | null)[];
  katakana: (string | null)[];
  stackedKatakana?: boolean;
}

export const KANA_TABLE_ROWS: KanaTableRow[] = [
  // Basic 10 rows
  { hiragana: ['あ', 'い', 'う', 'え', 'お'], katakana: ['ア', 'イ', 'ウ', 'エ', 'オ'] },
  { hiragana: ['か', 'き', 'く', 'け', 'こ'], katakana: ['カ', 'キ', 'ク', 'ケ', 'コ'] },
  { hiragana: ['さ', 'し', 'す', 'せ', 'そ'], katakana: ['サ', 'シ', 'ス', 'セ', 'ソ'] },
  { hiragana: ['た', 'ち', 'つ', 'て', 'と'], katakana: ['タ', 'チ', 'ツ', 'テ', 'ト'] },
  { hiragana: ['な', 'に', 'ぬ', 'ね', 'の'], katakana: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'] },
  { hiragana: ['は', 'ひ', 'ふ', 'へ', 'ほ'], katakana: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'] },
  { hiragana: ['ま', 'み', 'む', 'め', 'も'], katakana: ['マ', 'ミ', 'ム', 'メ', 'モ'] },
  { hiragana: ['や', 'ゆ', 'よ', null, null], katakana: ['ヤ', 'ユ', 'ヨ', null, null] },
  { hiragana: ['ら', 'り', 'る', 'れ', 'ろ'], katakana: ['ラ', 'リ', 'ル', 'レ', 'ロ'] },
  { hiragana: ['わ', 'を', 'ん', null, null], katakana: ['ワ', 'ヲ', 'ン', null, null] },

  // Dakuten & Handakuten (5 rows)
  { hiragana: ['が', 'ぎ', 'ぐ', 'げ', 'ご'], katakana: ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ'] },
  { hiragana: ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'], katakana: ['ザ', 'ジ', 'ズ', 'ゼ', 'ゾ'] },
  { hiragana: ['だ', 'ぢ', 'づ', 'で', 'ど'], katakana: ['ダ', 'ヂ', 'ヅ', 'デ', 'ド'] },
  { hiragana: ['ば', 'び', 'ぶ', 'べ', 'ぼ'], katakana: ['バ', 'ビ', 'ブ', 'ベ', 'ボ'] },
  { hiragana: ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'], katakana: ['パ', 'ピ', 'プ', 'ペ', 'ポ'] },

  // Yōon (11 rows, 3 items per side)
  { hiragana: ['きゃ', 'きゅ', 'きょ', null, null], katakana: ['キャ', 'キュ', 'キョ', null, null] },
  { hiragana: ['しゃ', 'しゅ', 'しょ', null, null], katakana: ['シャ', 'シュ', 'ショ', null, null] },
  { hiragana: ['ちゃ', 'ちゅ', 'ちょ', null, null], katakana: ['チャ', 'チュ', 'チョ', null, null] },
  { hiragana: ['にゃ', 'にゅ', 'にょ', null, null], katakana: ['ニャ', 'ニュ', 'ニョ', null, null] },
  { hiragana: ['ひゃ', 'ひゅ', 'ひょ', null, null], katakana: ['ヒャ', 'ヒュ', 'ヒョ', null, null] },
  { hiragana: ['みゃ', 'みゅ', 'みょ', null, null], katakana: ['ミャ', 'ミュ', 'ミョ', null, null] },
  { hiragana: ['りゃ', 'りゅ', 'りょ', null, null], katakana: ['リャ', 'リュ', 'リョ', null, null] },
  { hiragana: ['ぎゃ', 'ぎゅ', 'ぎょ', null, null], katakana: ['ギャ', 'ギュ', 'ギョ', null, null] },
  { hiragana: ['じゃ', 'じゅ', 'じょ', null, null], katakana: ['ジャ', 'ジュ', 'ジョ', null, null] },
  { hiragana: ['びゃ', 'びゅ', 'びょ', null, null], katakana: ['ビャ', 'ビュ', 'ビョ', null, null] },
  { hiragana: ['ぴゃ', 'ぴゅ', 'ぴょ', null, null], katakana: ['ピャ', 'ピュ', 'ピョ', null, null] },

  // Katakana Extended Foreign Digraphs (stacked display matching kana.pro)
  {
    hiragana: [null, null, null, null, null],
    katakana: ['ファ', 'フィ', 'フェ', 'フォ', 'フュ'],
    stackedKatakana: true,
  },
  {
    hiragana: [null, null, null, null, null],
    katakana: ['ウィ', 'ウェ', 'ウォ', 'ヴァ', 'ヴィ'],
    stackedKatakana: true,
  },
  {
    hiragana: [null, null, null, null, null],
    katakana: ['ヴェ', 'ヴォ', null, null, null],
    stackedKatakana: true,
  },
  {
    hiragana: [null, null, null, null, null],
    katakana: ['ツァ', 'ツィ', 'ツェ', 'ツォ', null],
    stackedKatakana: true,
  },
  {
    hiragana: [null, null, null, null, null],
    katakana: ['チェ', 'シェ', 'ジェ', null, null],
    stackedKatakana: true,
  },
  {
    hiragana: [null, null, null, null, null],
    katakana: ['ティ', 'ディ', 'デュ', 'トゥ', null],
    stackedKatakana: true,
  },
];

// Ordered sequence of all characters for modal Next / Previous navigation
export const KANA_TABLE_NAVIGATION_ORDER: string[] = [
  ...HIRAGANA_ITEMS.map((i) => i.id),
  ...KATAKANA_ITEMS.map((i) => i.id),
  'ー',
  'っ',
  'ッ',
];

// Groups for Home Quiz Setup
export const KANA_GROUPS: KanaGroupDef[] = [
  // Hiragana Basic
  { id: 'h-a', script: 'hiragana', section: 'basic', label: 'あ い う え お', romajiPreview: 'a – o', chars: ['あ', 'い', 'う', 'え', 'お'] },
  { id: 'h-ka', script: 'hiragana', section: 'basic', label: 'か き く け こ', romajiPreview: 'ka – ko', chars: ['か', 'き', 'く', 'け', 'こ'] },
  { id: 'h-sa', script: 'hiragana', section: 'basic', label: 'さ し す せ そ', romajiPreview: 'sa – so', chars: ['さ', 'し', 'す', 'せ', 'そ'] },
  { id: 'h-ta', script: 'hiragana', section: 'basic', label: 'た ち つ て と', romajiPreview: 'ta – to', chars: ['た', 'ち', 'つ', 'て', 'と'] },
  { id: 'h-na', script: 'hiragana', section: 'basic', label: 'な に ぬ ね の', romajiPreview: 'na – no', chars: ['な', 'に', 'ぬ', 'ね', 'の'] },
  { id: 'h-ha', script: 'hiragana', section: 'basic', label: 'は ひ ふ へ ほ', romajiPreview: 'ha – ho', chars: ['は', 'ひ', 'ふ', 'へ', 'ほ'] },
  { id: 'h-ma', script: 'hiragana', section: 'basic', label: 'ま み む め も', romajiPreview: 'ma – mo', chars: ['ま', 'み', 'む', 'め', 'も'] },
  { id: 'h-ya', script: 'hiragana', section: 'basic', label: 'や ゆ よ', romajiPreview: 'ya · yu · yo', chars: ['や', 'ゆ', 'よ'] },
  { id: 'h-ra', script: 'hiragana', section: 'basic', label: 'ら り る れ ろ', romajiPreview: 'ra – ro', chars: ['ら', 'り', 'る', 'れ', 'ろ'] },
  { id: 'h-wa', script: 'hiragana', section: 'basic', label: 'わ を ん', romajiPreview: 'wa · wo · n', chars: ['わ', 'を', 'ん'] },

  // Hiragana Advanced
  { id: 'h-ga', script: 'hiragana', section: 'advanced', label: 'が ぎ ぐ げ ご', romajiPreview: 'ga – go', chars: ['が', 'ぎ', 'ぐ', 'げ', 'ご'] },
  { id: 'h-za', script: 'hiragana', section: 'advanced', label: 'ざ じ ず ぜ ぞ', romajiPreview: 'za – zo', chars: ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'] },
  { id: 'h-da', script: 'hiragana', section: 'advanced', label: 'だ ぢ づ で ど', romajiPreview: 'da – do', chars: ['だ', 'ぢ', 'づ', 'で', 'ど'] },
  { id: 'h-ba', script: 'hiragana', section: 'advanced', label: 'ば び ぶ べ ぼ', romajiPreview: 'ba – bo', chars: ['ば', 'び', 'ぶ', 'べ', 'ぼ'] },
  { id: 'h-pa', script: 'hiragana', section: 'advanced', label: 'ぱ ぴ ぷ ぺ ぽ', romajiPreview: 'pa – po', chars: ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'] },
  { id: 'h-kya', script: 'hiragana', section: 'advanced', label: 'きゃ きゅ きょ', romajiPreview: 'kya – kyo', chars: ['きゃ', 'きゅ', 'きょ'] },
  { id: 'h-sha', script: 'hiragana', section: 'advanced', label: 'しゃ しゅ しょ', romajiPreview: 'sha – sho', chars: ['しゃ', 'しゅ', 'しょ'] },
  { id: 'h-cha', script: 'hiragana', section: 'advanced', label: 'ちゃ ちゅ ちょ', romajiPreview: 'cha – cho', chars: ['ちゃ', 'ちゅ', 'ちょ'] },
  { id: 'h-nya', script: 'hiragana', section: 'advanced', label: 'にゃ にゅ にょ', romajiPreview: 'nya – nyo', chars: ['にゃ', 'にゅ', 'にょ'] },
  { id: 'h-hya', script: 'hiragana', section: 'advanced', label: 'ひゃ ひゅ ひょ', romajiPreview: 'hya – hyo', chars: ['ひゃ', 'ひゅ', 'ひょ'] },
  { id: 'h-mya', script: 'hiragana', section: 'advanced', label: 'みゃ みゅ みょ', romajiPreview: 'mya – myo', chars: ['みゃ', 'みゅ', 'みょ'] },
  { id: 'h-rya', script: 'hiragana', section: 'advanced', label: 'りゃ りゅ りょ', romajiPreview: 'rya – ryo', chars: ['りゃ', 'りゅ', 'りょ'] },
  { id: 'h-gya', script: 'hiragana', section: 'advanced', label: 'ぎゃ ぎゅ ぎょ', romajiPreview: 'gya – gyo', chars: ['ぎゃ', 'ぎゅ', 'ぎょ'] },
  { id: 'h-ja', script: 'hiragana', section: 'advanced', label: 'じゃ じゅ じょ', romajiPreview: 'ja – jo', chars: ['じゃ', 'じゅ', 'じょ'] },
  { id: 'h-bya', script: 'hiragana', section: 'advanced', label: 'びゃ びゅ びょ', romajiPreview: 'bya – byo', chars: ['びゃ', 'びゅ', 'びょ'] },
  { id: 'h-pya', script: 'hiragana', section: 'advanced', label: 'ぴゃ ぴゅ ぴょ', romajiPreview: 'pya – pyo', chars: ['ぴゃ', 'ぴゅ', 'ぴょ'] },

  // Katakana Basic
  { id: 'k-a', script: 'katakana', section: 'basic', label: 'ア イ ウ エ オ', romajiPreview: 'a – o', chars: ['ア', 'イ', 'ウ', 'エ', 'オ'] },
  { id: 'k-ka', script: 'katakana', section: 'basic', label: 'カ キ ク ケ コ', romajiPreview: 'ka – ko', chars: ['カ', 'キ', 'ク', 'ケ', 'コ'] },
  { id: 'k-sa', script: 'katakana', section: 'basic', label: 'サ シ ス セ ソ', romajiPreview: 'sa – so', chars: ['サ', 'シ', 'ス', 'セ', 'ソ'] },
  { id: 'k-ta', script: 'katakana', section: 'basic', label: 'タ チ ツ テ ト', romajiPreview: 'ta – to', chars: ['タ', 'チ', 'ツ', 'テ', 'ト'] },
  { id: 'k-na', script: 'katakana', section: 'basic', label: 'ナ ニ ヌ ネ ノ', romajiPreview: 'na – no', chars: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'] },
  { id: 'k-ha', script: 'katakana', section: 'basic', label: 'ハ ヒ フ ヘ ホ', romajiPreview: 'ha – ho', chars: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'] },
  { id: 'k-ma', script: 'katakana', section: 'basic', label: 'マ ミ ム メ モ', romajiPreview: 'ma – mo', chars: ['マ', 'ミ', 'ム', 'メ', 'モ'] },
  { id: 'k-ya', script: 'katakana', section: 'basic', label: 'ヤ ユ ヨ', romajiPreview: 'ya · yu · yo', chars: ['ヤ', 'ユ', 'ヨ'] },
  { id: 'k-ra', script: 'katakana', section: 'basic', label: 'ラ リ ル レ ロ', romajiPreview: 'ra – ro', chars: ['ラ', 'リ', 'ル', 'レ', 'ロ'] },
  { id: 'k-wa', script: 'katakana', section: 'basic', label: 'ワ ヲ ン', romajiPreview: 'wa · wo · n', chars: ['ワ', 'ヲ', 'ン'] },

  // Katakana Advanced
  { id: 'k-ga', script: 'katakana', section: 'advanced', label: 'ガ ギ グ ゲ ゴ', romajiPreview: 'ga – go', chars: ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ'] },
  { id: 'k-za', script: 'katakana', section: 'advanced', label: 'ザ ジ ズ ゼ ゾ', romajiPreview: 'za – zo', chars: ['ザ', 'ジ', 'ズ', 'ゼ', 'ゾ'] },
  { id: 'k-da', script: 'katakana', section: 'advanced', label: 'ダ ヂ ヅ デ ド', romajiPreview: 'da – do', chars: ['ダ', 'ヂ', 'ヅ', 'デ', 'ド'] },
  { id: 'k-ba', script: 'katakana', section: 'advanced', label: 'バ ビ ブ ベ ボ', romajiPreview: 'ba – bo', chars: ['バ', 'ビ', 'ブ', 'ベ', 'ボ'] },
  { id: 'k-pa', script: 'katakana', section: 'advanced', label: 'パ ピ プ ペ ポ', romajiPreview: 'pa – po', chars: ['パ', 'ピ', 'プ', 'ペ', 'ポ'] },
  { id: 'k-kya', script: 'katakana', section: 'advanced', label: 'キャ キュ キョ', romajiPreview: 'kya – kyo', chars: ['キャ', 'キュ', 'キョ'] },
  { id: 'k-sha', script: 'katakana', section: 'advanced', label: 'シャ シュ ショ', romajiPreview: 'sha – sho', chars: ['シャ', 'シュ', 'ショ'] },
  { id: 'k-cha', script: 'katakana', section: 'advanced', label: 'チャ チュ チョ', romajiPreview: 'cha – cho', chars: ['チャ', 'チュ', 'チョ'] },
  { id: 'k-nya', script: 'katakana', section: 'advanced', label: 'ニャ ニュ ニョ', romajiPreview: 'nya – nyo', chars: ['ニャ', 'ニュ', 'ニョ'] },
  { id: 'k-hya', script: 'katakana', section: 'advanced', label: 'ヒャ ヒュ ヒョ', romajiPreview: 'hya – hyo', chars: ['ヒャ', 'ヒュ', 'ヒョ'] },
  { id: 'k-mya', script: 'katakana', section: 'advanced', label: 'ミャ ミュ ミョ', romajiPreview: 'mya – myo', chars: ['ミャ', 'ミュ', 'ミョ'] },
  { id: 'k-rya', script: 'katakana', section: 'advanced', label: 'リャ リュ リョ', romajiPreview: 'rya – ryo', chars: ['リャ', 'リュ', 'リョ'] },
  { id: 'k-gya', script: 'katakana', section: 'advanced', label: 'ギャ ギュ ギョ', romajiPreview: 'gya – gyo', chars: ['ギャ', 'ギュ', 'ギョ'] },
  { id: 'k-ja', script: 'katakana', section: 'advanced', label: 'ジャ ジュ ジョ', romajiPreview: 'ja – jo', chars: ['ジャ', 'ジュ', 'ジョ'] },
  { id: 'k-bya', script: 'katakana', section: 'advanced', label: 'ビャ ビュ ビョ', romajiPreview: 'bya – byo', chars: ['ビャ', 'ビュ', 'ビョ'] },
  { id: 'k-pya', script: 'katakana', section: 'advanced', label: 'ピャ ピュ ピョ', romajiPreview: 'pya – pyo', chars: ['ピャ', 'ピュ', 'ピョ'] },
  { id: 'k-ext-fa', script: 'katakana', section: 'advanced', label: 'ファ フィ フェ フォ フュ', romajiPreview: 'fa – fyu', chars: ['ファ', 'フィ', 'フェ', 'フォ', 'フュ'] },
  { id: 'k-ext-wi', script: 'katakana', section: 'advanced', label: 'ウィ ウェ ウォ ヴァ ヴィ ヴェ ヴォ', romajiPreview: 'wi – vo', chars: ['ウィ', 'ウェ', 'ウォ', 'ヴァ', 'ヴィ', 'ヴェ', 'ヴォ'] },
  { id: 'k-ext-tsa', script: 'katakana', section: 'advanced', label: 'ツァ ツィ ツェ ツォ', romajiPreview: 'tsa – tso', chars: ['ツァ', 'ツィ', 'ツェ', 'ツォ'] },
  { id: 'k-ext-che', script: 'katakana', section: 'advanced', label: 'チェ シェ ジェ', romajiPreview: 'che · she · je', chars: ['チェ', 'シェ', 'ジェ'] },
  { id: 'k-ext-ti', script: 'katakana', section: 'advanced', label: 'ティ ディ デュ トゥ', romajiPreview: 'ti – tu', chars: ['ティ', 'ディ', 'デュ', 'トゥ'] },

  // Katakana Confusable (Mirip)
  { id: 'k-mirip-1', script: 'katakana', section: 'similar', label: 'シ ツ ソ ン ノ', romajiPreview: 'shi · tsu · so · n · no', chars: ['シ', 'ツ', 'ソ', 'ン', 'ノ'] },
  { id: 'k-mirip-2', script: 'katakana', section: 'similar', label: 'ウ フ ワ ラ ス ヌ ヲ', romajiPreview: 'u · fu · wa · ra · su · nu · wo', chars: ['ウ', 'フ', 'ワ', 'ラ', 'ス', 'ヌ', 'ヲ'] },
];

export const QUIZ_STAGES: QuizStageDef[] = [
  { id: 1, name: 'Pilihan Ganda', shortName: 'Pilihan Ganda', description: 'Lihat kana, lalu pilih bacaan romaji yang tepat.', icon: '1' },
  { id: 2, name: 'Pilihan Ganda (Terbalik)', shortName: 'Pilihan Terbalik', description: 'Lihat romaji, lalu pilih huruf kana yang sesuai.', icon: '2' },
  { id: 3, name: 'Temukan Pasangan', shortName: 'Pasangan', description: 'Cocokkan 5 romaji dengan 5 huruf kana pasangannya.', icon: '3' },
  { id: 4, name: 'Tulis Jawaban', shortName: 'Tulis Romaji', description: 'Ketik romaji dari huruf kana yang muncul.', icon: '4' },
  { id: 5, name: 'Tulis Kata', shortName: 'Tulis Kata', description: 'Baca dan ketik kata bahasa Jepang (termasuk っ & ー).', icon: '5' },
  { id: 6, name: 'Tulis Teks', shortName: 'Tulis Teks', description: 'Latih kelancaran membaca frasa dan kalimat pendek.', icon: '6' },
  { id: 7, name: 'Mendengarkan', shortName: 'Dengar Audio', description: 'Dengarkan pelafalan audio Jepang, lalu pilih kana yang benar.', icon: '7' },
  { id: 8, name: 'Urutan Guratan', shortName: 'Urutan Goresan', description: 'Ikuti panah merah untuk menggambar kana dengan urutan yang benar.', icon: '8' },
  { id: 9, name: 'Gambar Kana', shortName: 'Gambar Bebas', description: 'Tulis kana dari ingatan tanpa bantuan garis bayangan.', icon: '9' },
];

export interface PracticeWord {
  kana: string;
  romaji: string;
  accepted?: string[];
  meaning: string;
  script: KanaScript;
}

export const PRACTICE_WORDS: PracticeWord[] = [
  // Hiragana real words
  { kana: 'あい', romaji: 'ai', meaning: 'cinta', script: 'hiragana' },
  { kana: 'あお', romaji: 'ao', meaning: 'biru', script: 'hiragana' },
  { kana: 'いえ', romaji: 'ie', meaning: 'rumah', script: 'hiragana' },
  { kana: 'うえ', romaji: 'ue', meaning: 'atas', script: 'hiragana' },
  { kana: 'あか', romaji: 'aka', meaning: 'merah', script: 'hiragana' },
  { kana: 'あき', romaji: 'aki', meaning: 'musim gugur', script: 'hiragana' },
  { kana: 'えき', romaji: 'eki', meaning: 'stasiun', script: 'hiragana' },
  { kana: 'いけ', romaji: 'ike', meaning: 'kolam', script: 'hiragana' },
  { kana: 'かお', romaji: 'kao', meaning: 'wajah', script: 'hiragana' },
  { kana: 'こえ', romaji: 'koe', meaning: 'suara', script: 'hiragana' },
  { kana: 'あさ', romaji: 'asa', meaning: 'pagi', script: 'hiragana' },
  { kana: 'あし', romaji: 'ashi', accepted: ['asi'], meaning: 'kaki', script: 'hiragana' },
  { kana: 'いす', romaji: 'isu', meaning: 'kursi', script: 'hiragana' },
  { kana: 'すし', romaji: 'sushi', accepted: ['susi'], meaning: 'sushi', script: 'hiragana' },
  { kana: 'かさ', romaji: 'kasa', meaning: 'payung', script: 'hiragana' },
  { kana: 'うし', romaji: 'ushi', accepted: ['usi'], meaning: 'sapi', script: 'hiragana' },
  { kana: 'くつ', romaji: 'kutsu', accepted: ['kutu'], meaning: 'sepatu', script: 'hiragana' },
  { kana: 'した', romaji: 'shita', accepted: ['sita'], meaning: 'bawah', script: 'hiragana' },
  { kana: 'ちかてつ', romaji: 'chikatetsu', accepted: ['tikatetu'], meaning: 'kereta bawah tanah', script: 'hiragana' },
  { kana: 'とけい', romaji: 'tokei', meaning: 'jam', script: 'hiragana' },
  { kana: 'いぬ', romaji: 'inu', meaning: 'anjing', script: 'hiragana' },
  { kana: 'ねこ', romaji: 'neko', meaning: 'kucing', script: 'hiragana' },
  { kana: 'なつ', romaji: 'natsu', accepted: ['natu'], meaning: 'musim panas', script: 'hiragana' },
  { kana: 'さかな', romaji: 'sakana', meaning: 'ikan', script: 'hiragana' },
  { kana: 'おかね', romaji: 'okane', meaning: 'uang', script: 'hiragana' },
  { kana: 'はな', romaji: 'hana', meaning: 'bunga / hidung', script: 'hiragana' },
  { kana: 'ひと', romaji: 'hito', meaning: 'orang', script: 'hiragana' },
  { kana: 'ふね', romaji: 'fune', accepted: ['hune'], meaning: 'kapal', script: 'hiragana' },
  { kana: 'ほし', romaji: 'hoshi', accepted: ['hosi'], meaning: 'bintang', script: 'hiragana' },
  { kana: 'あめ', romaji: 'ame', meaning: 'hujan / permen', script: 'hiragana' },
  { kana: 'うみ', romaji: 'umi', meaning: 'laut', script: 'hiragana' },
  { kana: 'みみ', romaji: 'mimi', meaning: 'telinga', script: 'hiragana' },
  { kana: 'やま', romaji: 'yama', meaning: 'gunung', script: 'hiragana' },
  { kana: 'ゆき', romaji: 'yuki', meaning: 'salju', script: 'hiragana' },
  { kana: 'よる', romaji: 'yoru', meaning: 'malam', script: 'hiragana' },
  { kana: 'さくら', romaji: 'sakura', meaning: 'bunga sakura', script: 'hiragana' },
  { kana: 'くるま', romaji: 'kuruma', meaning: 'mobil', script: 'hiragana' },
  { kana: 'そら', romaji: 'sora', meaning: 'langit', script: 'hiragana' },
  { kana: 'わたし', romaji: 'watashi', accepted: ['watasi'], meaning: 'saya', script: 'hiragana' },
  { kana: 'にほん', romaji: 'nihon', meaning: 'Jepang', script: 'hiragana' },
  { kana: 'せんせい', romaji: 'sensei', meaning: 'guru', script: 'hiragana' },
  { kana: 'がっこう', romaji: 'gakkou', meaning: 'sekolah', script: 'hiragana' },
  { kana: 'きって', romaji: 'kitte', meaning: 'perangko', script: 'hiragana' },
  { kana: 'ざっし', romaji: 'zasshi', accepted: ['zassi'], meaning: 'majalah', script: 'hiragana' },
  { kana: 'ともだち', romaji: 'tomodachi', accepted: ['tomodati'], meaning: 'teman', script: 'hiragana' },
  { kana: 'でんしゃ', romaji: 'densha', accepted: ['densya'], meaning: 'kereta listrik', script: 'hiragana' },
  { kana: 'びょういん', romaji: 'byouin', meaning: 'rumah sakit', script: 'hiragana' },
  { kana: 'りょこう', romaji: 'ryokou', meaning: 'wisata / perjalanan', script: 'hiragana' },
  { kana: 'きょうしつ', romaji: 'kyoushitsu', meaning: 'ruang kelas', script: 'hiragana' },
  { kana: 'しゅくだい', romaji: 'shukudai', meaning: 'pekerjaan rumah (PR)', script: 'hiragana' },

  // Katakana real words
  { kana: 'アイス', romaji: 'aisu', meaning: 'es krim', script: 'katakana' },
  { kana: 'カメラ', romaji: 'kamera', meaning: 'kamera', script: 'katakana' },
  { kana: 'テスト', romaji: 'tesuto', meaning: 'tes / ujian', script: 'katakana' },
  { kana: 'ノート', romaji: 'nooto', accepted: ['noto'], meaning: 'buku catatan', script: 'katakana' },
  { kana: 'ホテル', romaji: 'hoteru', meaning: 'hotel', script: 'katakana' },
  { kana: 'テレビ', romaji: 'terebi', meaning: 'televisi', script: 'katakana' },
  { kana: 'コーヒー', romaji: 'koohii', accepted: ['kohi'], meaning: 'kopi', script: 'katakana' },
  { kana: 'コンビニ', romaji: 'konbini', meaning: 'minimarket', script: 'katakana' },
  { kana: 'パソコン', romaji: 'pasokon', meaning: 'komputer / laptop', script: 'katakana' },
  { kana: 'スマホ', romaji: 'sumaho', meaning: 'smartphone', script: 'katakana' },
  { kana: 'カップ', romaji: 'kappu', meaning: 'cangkir / gelas', script: 'katakana' },
  { kana: 'サッカー', romaji: 'sakkaa', accepted: ['sakka'], meaning: 'sepak bola', script: 'katakana' },
  { kana: 'チケット', romaji: 'chiketto', accepted: ['tiketto'], meaning: 'tiket', script: 'katakana' },
  { kana: 'レストラン', romaji: 'resutoran', meaning: 'restoran', script: 'katakana' },
  { kana: 'インドネシア', romaji: 'indoneshia', accepted: ['indonesia'], meaning: 'Indonesia', script: 'katakana' },
  { kana: 'スーパー', romaji: 'suupaa', accepted: ['supa'], meaning: 'supermarket', script: 'katakana' },
  { kana: 'シャツ', romaji: 'shatsu', accepted: ['syatu'], meaning: 'kemeja', script: 'katakana' },
  { kana: 'ジュース', romaji: 'juusu', accepted: ['jusu'], meaning: 'jus', script: 'katakana' },
  { kana: 'ファイル', romaji: 'fairu', meaning: 'berkas / file', script: 'katakana' },
  { kana: 'パーティー', romaji: 'paatii', accepted: ['pati'], meaning: 'pesta', script: 'katakana' },
  { kana: 'チェック', romaji: 'chekku', meaning: 'periksa / cek', script: 'katakana' },
];

export interface PracticePhrase {
  kana: string;
  romaji: string;
  accepted?: string[];
  meaning: string;
  script: KanaScript | 'mixed';
}

export const PRACTICE_PHRASES: PracticePhrase[] = [
  { kana: 'おはようございます', romaji: 'ohayou gozaimasu', accepted: ['ohayougozaimasu'], meaning: 'Selamat pagi (sopan)', script: 'hiragana' },
  { kana: 'こんにちは', romaji: 'konnichiwa', accepted: ['konnichiha'], meaning: 'Halo / Selamat siang', script: 'hiragana' },
  { kana: 'ありがとうございます', romaji: 'arigatou gozaimasu', accepted: ['arigatougozaimasu'], meaning: 'Terima kasih banyak', script: 'hiragana' },
  { kana: 'すみません', romaji: 'sumimasen', meaning: 'Permisi / Maaf', script: 'hiragana' },
  { kana: 'はじめまして', romaji: 'hajimemashite', meaning: 'Salam kenal', script: 'hiragana' },
  { kana: 'よろしくおねがいします', romaji: 'yoroshiku onegaishimasu', accepted: ['yoroshikuonegaishimasu'], meaning: 'Mohon bantuannya', script: 'hiragana' },
  { kana: 'おやすみなさい', romaji: 'oyasuminasai', meaning: 'Selamat tidur', script: 'hiragana' },
  { kana: 'にほんごをべんきょうします', romaji: 'nihongo wo benkyou shimasu', accepted: ['nihongo o benkyou shimasu', 'nihongowobenkyoushimasu'], meaning: 'Saya belajar bahasa Jepang', script: 'hiragana' },
  { kana: 'みずをください', romaji: 'mizu wo kudasai', accepted: ['mizu o kudasai', 'mizuwokudasai'], meaning: 'Tolong beri saya air', script: 'hiragana' },
  { kana: 'えきはどこですか', romaji: 'eki wa doko desu ka', accepted: ['eki ha doko desu ka', 'ekiwadokodesuka'], meaning: 'Di mana stasiunnya?', script: 'hiragana' },
  { kana: 'コーヒーをのみます', romaji: 'koohii wo nomimasu', accepted: ['koohii o nomimasu', 'kohi wo nomimasu'], meaning: 'Saya minum kopi', script: 'mixed' },
  { kana: 'コンビニへいきます', romaji: 'konbini e ikimasu', accepted: ['konbini he ikimasu'], meaning: 'Saya pergi ke minimarket', script: 'mixed' },
  { kana: 'あしたテストがあります', romaji: 'ashita tesuto ga arimasu', meaning: 'Besok ada ujian', script: 'mixed' },
  { kana: 'インドネシアからきました', romaji: 'indoneshia kara kimashita', accepted: ['indonesia kara kimashita'], meaning: 'Saya datang dari Indonesia', script: 'mixed' },
];
