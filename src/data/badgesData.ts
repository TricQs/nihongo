import { BadgeDef } from '../types';

export const BADGE_CATEGORY_LABELS: Record<BadgeDef['category'], string> = {
  open_streak: 'Login harian beruntun',
  target_streak: 'Target harian beruntun',
  kana: 'Penguasaan Kana',
  stage: 'Tahap Kuis',
  practice: 'Latihan',
  curriculum: 'Bahasa Jepang N5',
};

export const BADGES: BadgeDef[] = [
  // Open streak
  { id: 'open-3', category: 'open_streak', name: '3 Hari Rutin', description: 'Login harian 3 hari berturut-turut', icon: 'open-3' },
  { id: 'open-7', category: 'open_streak', name: 'Seminggu Konsisten', description: 'Login harian 7 hari berturut-turut', icon: 'open-7' },
  { id: 'open-30', category: 'open_streak', name: 'Sebulan Disiplin', description: 'Login harian 30 hari berturut-turut', icon: 'open-30' },

  // Target streak
  { id: 'target-1', category: 'target_streak', name: 'Target Pertama', description: 'Capai target harian pertamamu', icon: 'target-1' },
  { id: 'target-7', category: 'target_streak', name: '7 Hari Target', description: 'Capai target harian 7 hari berturut-turut', icon: 'target-7' },
  { id: 'target-30', category: 'target_streak', name: 'Disiplin Baja', description: 'Capai target harian 30 hari berturut-turut', icon: 'target-30' },

  // Kana mastery
  { id: 'kana-first-row', category: 'kana', name: 'Baris Pertama', description: 'Kuasai seluruh baris あ い う え お', icon: 'あ' },
  { id: 'kana-hiragana-basic', category: 'kana', name: 'Hiragana Dasar', description: 'Kuasai seluruh 46 Hiragana dasar', icon: 'kana-hiragana-basic' },
  { id: 'kana-dakuten', category: 'kana', name: 'Dakuten & Handakuten', description: 'Kuasai semua bunyi bersuara Hiragana', icon: '゛' },
  { id: 'kana-yoon', category: 'kana', name: 'Ahli Yōon', description: 'Kuasai seluruh bunyi gabungan Hiragana', icon: 'ゃ' },
  { id: 'kana-katakana-start', category: 'kana', name: 'Mulai Katakana', description: 'Kuasai baris ア イ ウ エ オ', icon: 'ア' },
  { id: 'kana-katakana-basic', category: 'kana', name: 'Katakana Dasar', description: 'Kuasai seluruh 46 Katakana dasar', icon: 'kana-katakana-basic' },
  { id: 'kana-similar', category: 'kana', name: 'Mirip Tapi Beda', description: 'Kuasai grup Katakana mirip (シ ツ ソ ン ノ)', icon: 'kana-similar' },
  { id: 'kana-all', category: 'kana', name: 'Master Kana', description: 'Kuasai seluruh 231 karakter Hiragana & Katakana', icon: 'kana-all' },

  // Stage badges
  { id: 'stage-explorer', category: 'stage', name: 'Penjelajah', description: 'Selesaikan latihan pertamamu di tahap mana pun', icon: 'stage-explorer' },
  { id: 'stage-word', category: 'stage', name: 'Penulis Kata', description: 'Selesaikan Tahap 5 (Tulis Kata)', icon: 'stage-word' },
  { id: 'stage-typist', category: 'stage', name: 'Juru Ketik', description: 'Selesaikan Tahap 6 (Tulis Teks)', icon: 'stage-typist' },
  { id: 'stage-ears', category: 'stage', name: 'Telinga Tajam', description: 'Selesaikan Tahap 7 (Mendengarkan)', icon: 'stage-ears' },
  { id: 'stage-stroke', category: 'stage', name: 'Urutan Goresan', description: 'Selesaikan Tahap 8 (Urutan Goresan)', icon: 'stage-stroke' },
  { id: 'stage-draw', category: 'stage', name: 'Tangan Mantap', description: 'Selesaikan Tahap 9 (Gambar Kana)', icon: 'stage-draw' },
  { id: 'stage-perfect', category: 'stage', name: 'Sempurna', description: 'Selesaikan satu tahap tanpa satu pun kesalahan', icon: 'stage-perfect' },

  // Practice volume
  { id: 'practice-first', category: 'practice', name: 'Tahap Pertama', description: 'Selesaikan 1 tahap kuis penuh', icon: 'practice-first' },
  { id: 'practice-all-stages', category: 'practice', name: 'Semua Tahap', description: 'Selesaikan semua 9 tahap kuis minimal 1 kali', icon: 'practice-all-stages' },
  { id: 'practice-100-stages', category: 'practice', name: '100 Tahap', description: 'Selesaikan total 100 tahap latihan', icon: 'practice-100-stages' },
  { id: 'practice-1000-correct', category: 'practice', name: '1.000 Benar', description: 'Kumpulkan 1.000 jawaban benar', icon: 'practice-1000-correct' },

  // Materi Bahasa Jepang N5
  { id: 'lpk-vocab-50', category: 'curriculum', name: 'Hafal 50 Kosakata', description: 'Tandai 50 kosakata dasar N5 sebagai hafal', icon: 'lpk-vocab-50' },
  { id: 'lpk-grammar-5', category: 'curriculum', name: 'Paham Pola N5', description: 'Selesaikan 5 bab pola kalimat Minna no Nihongo', icon: 'lpk-grammar-5' },
  { id: 'lpk-sentence-10', category: 'curriculum', name: 'Perangkai Kalimat', description: 'Susun 10 kalimat bahasa Jepang dengan benar', icon: 'lpk-sentence-10' },
  { id: 'lpk-nikki-1', category: 'curriculum', name: 'Penulis Nikki', description: 'Tulis catatan harian bahasa Jepang pertamamu', icon: 'lpk-nikki-1' },
  { id: 'lpk-kanji-10', category: 'curriculum', name: '10 Kanji Dasar', description: 'Hafalkan 10 Kanji dasar level N5', icon: '漢' },
  { id: 'lpk-kanji-50', category: 'curriculum', name: 'Master 50 Kanji N5', description: 'Kuasai seluruh 50 Kanji dasar N5', icon: 'lpk-kanji-50' },
];
