export interface VocabItem {
  id: string;
  kana: string;
  romaji: string;
  meaning: string;
  pos: string;
  example?: { jp: string; romaji: string; id: string };
}

export interface VocabChapter {
  id: string;
  chapterNum: number;
  title: string;
  subtitle: string;
  words: VocabItem[];
}

export interface GrammarPattern {
  id: string;
  formula: string;
  title: string;
  explanation: string;
  studyTip?: string;
  examples: { jp: string; romaji: string; id: string }[];
}

export interface GrammarDrill {
  id: string;
  promptBefore: string;
  promptAfter: string;
  romajiHint: string;
  meaning: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface GrammarChapter {
  id: string;
  chapterNum: number;
  title: string;
  summary: string;
  patterns: GrammarPattern[];
  drills: GrammarDrill[];
}

export interface SentenceBuilderItem {
  id: string;
  chapter: number;
  meaning: string;
  tokens: string[]; // Correct order
  romaji: string;
  note: string;
}

export interface KaiwaLine {
  speaker: 'A' | 'B';
  speakerName: string;
  jp: string;
  /** Natural Kanji+Kana string (no artificial spaces) so native Japanese TTS speaks with authentic Tokyo pitch accent */
  ttsJp: string;
  romaji: string;
  id: string;
}

export interface KaiwaScenario {
  id: string;
  title: string;
  context: string;
  level: string;
  lines: KaiwaLine[];
}

export interface NikkiPrompt {
  id: string;
  title: string;
  guide: string;
  starterJp: string;
  starterMeaning: string;
}

export const VOCAB_CHAPTERS: VocabChapter[] = [
  {
    id: 'bab-0',
    chapterNum: 0,
    title: 'Bab 0 · Salam & Ungkapan Harian',
    subtitle: 'Ungkapan wajib sehari-hari (Aisatsu) dan instruksi dasar di ruang kelas bahasa Jepang.',
    words: [
      { id: 'v0-1', kana: 'おはようございます', romaji: 'ohayou gozaimasu', meaning: 'Selamat pagi (sopan)', pos: 'Salam', example: { jp: 'せんせい、おはようございます。', romaji: 'Sensei, ohayou gozaimasu.', id: 'Selamat pagi, guru.' } },
      { id: 'v0-2', kana: 'こんにちは', romaji: 'konnichiwa', meaning: 'Halo / Selamat siang', pos: 'Salam' },
      { id: 'v0-3', kana: 'こんばんは', romaji: 'konbanwa', meaning: 'Selamat malam', pos: 'Salam' },
      { id: 'v0-4', kana: 'おやすみなさい', romaji: 'oyasuminasai', meaning: 'Selamat tidur', pos: 'Salam' },
      { id: 'v0-5', kana: 'ありがとうございます', romaji: 'arigatou gozaimasu', meaning: 'Terima kasih banyak', pos: 'Salam' },
      { id: 'v0-6', kana: 'すみません', romaji: 'sumimasen', meaning: 'Permisi / Maaf', pos: 'Salam' },
      { id: 'v0-7', kana: 'はじめまして', romaji: 'hajimemashite', meaning: 'Salam kenal (pertama bertemu)', pos: 'Salam' },
      { id: 'v0-8', kana: 'よろしくおねがいします', romaji: 'yoroshiku onegaishimasu', meaning: 'Mohon bantuannya / kerja samanya', pos: 'Salam' },
      { id: 'v0-9', kana: 'しつれいします', romaji: 'shitsurei shimasu', meaning: 'Permisi (masuk/keluar ruangan)', pos: 'Etika' },
      { id: 'v0-10', kana: 'おつかれさまです', romaji: 'otsukaresama desu', meaning: 'Terima kasih atas kerja kerasnya', pos: 'Etika' },
      { id: 'v0-11', kana: 'もういちどおねがいします', romaji: 'mou ichido onegaishimasu', meaning: 'Tolong ulangi sekali lagi', pos: 'Kelas' },
      { id: 'v0-12', kana: 'わかりました', romaji: 'wakarimashita', meaning: 'Saya mengerti / Paham', pos: 'Kelas' },
      { id: 'v0-13', kana: 'わかりません', romaji: 'wakarimasen', meaning: 'Saya tidak mengerti', pos: 'Kelas' },
      { id: 'v0-14', kana: 'ちょっとまってください', romaji: 'chotto matte kudasai', meaning: 'Tolong tunggu sebentar', pos: 'Kelas' },
      { id: 'v0-15', kana: 'きいてください', romaji: 'kiite kudasai', meaning: 'Tolong dengarkan', pos: 'Kelas' },
      { id: 'v0-16', kana: 'かいてください', romaji: 'kaite kudasai', meaning: 'Tolong tulis', pos: 'Kelas' },
      { id: 'v0-17', kana: 'よんでください', romaji: 'yonde kudasai', meaning: 'Tolong baca', pos: 'Kelas' },
      { id: 'v0-18', kana: 'いってください', romaji: 'itte kudasai', meaning: 'Tolong ucapkan', pos: 'Kelas' },
    ],
  },
  {
    id: 'bab-1',
    chapterNum: 1,
    title: 'Bab 1 · Perkenalan & Profesi',
    subtitle: 'Minna no Nihongo Bab 1: kata ganti orang, negara, pekerjaan, dan usia.',
    words: [
      { id: 'v1-1', kana: 'わたし', romaji: 'watashi', meaning: 'saya', pos: 'Kata Ganti', example: { jp: 'わたしはインドネシアじんです。', romaji: 'Watashi wa Indoneshia-jin desu.', id: 'Saya orang Indonesia.' } },
      { id: 'v1-2', kana: 'あなた', romaji: 'anata', meaning: 'anda / kamu', pos: 'Kata Ganti' },
      { id: 'v1-3', kana: 'あのひと', romaji: 'ano hito', meaning: 'orang itu', pos: 'Kata Benda' },
      { id: 'v1-4', kana: 'みなさん', romaji: 'minasan', meaning: 'semuanya / hadirin sekalian', pos: 'Kata Benda' },
      { id: 'v1-5', kana: 'せんせい', romaji: 'sensei', meaning: 'guru / pengajar', pos: 'Profesi' },
      { id: 'v1-6', kana: 'がくせい', romaji: 'gakusei', meaning: 'pelajar / siswa', pos: 'Profesi' },
      { id: 'v1-7', kana: 'かいしゃいん', romaji: 'kaishain', meaning: 'karyawan perusahaan', pos: 'Profesi' },
      { id: 'v1-8', kana: 'ぎんこういん', romaji: 'ginkouin', meaning: 'pegawai bank', pos: 'Profesi' },
      { id: 'v1-9', kana: 'いしゃ', romaji: 'isha', meaning: 'dokter', pos: 'Profesi' },
      { id: 'v1-10', kana: 'エンジニア', romaji: 'enjinia', meaning: 'insinyur / teknisi', pos: 'Profesi' },
      { id: 'v1-11', kana: 'じっしゅうせい', romaji: 'jisshuusei', meaning: 'peserta magang / trainee', pos: 'Profesi' },
      { id: 'v1-12', kana: 'だいがく', romaji: 'daigaku', meaning: 'universitas', pos: 'Tempat' },
      { id: 'v1-13', kana: 'びょういん', romaji: 'byouin', meaning: 'rumah sakit', pos: 'Tempat' },
      { id: 'v1-14', kana: 'にほん', romaji: 'nihon', meaning: 'Jepang', pos: 'Negara' },
      { id: 'v1-15', kana: 'インドネシア', romaji: 'indoneshia', meaning: 'Indonesia', pos: 'Negara' },
      { id: 'v1-16', kana: 'だれ', romaji: 'dare', meaning: 'siapa', pos: 'Kata Tanya' },
      { id: 'v1-17', kana: 'なんさい', romaji: 'nansai', meaning: 'umur berapa', pos: 'Kata Tanya' },
      { id: 'v1-18', kana: 'なまえ', romaji: 'namae', meaning: 'nama', pos: 'Kata Benda' },
    ],
  },
  {
    id: 'bab-2',
    chapterNum: 2,
    title: 'Bab 2 · Benda & Penunjuk',
    subtitle: 'Minna no Nihongo Bab 2: kore/sore/are dan benda-benda di kelas & rumah.',
    words: [
      { id: 'v2-1', kana: 'これ', romaji: 'kore', meaning: 'ini (dekat pembicara)', pos: 'Penunjuk' },
      { id: 'v2-2', kana: 'それ', romaji: 'sore', meaning: 'itu (dekat lawan bicara)', pos: 'Penunjuk' },
      { id: 'v2-3', kana: 'あれ', romaji: 'are', meaning: 'itu (jauh dari keduanya)', pos: 'Penunjuk' },
      { id: 'v2-4', kana: 'ほん', romaji: 'hon', meaning: 'buku', pos: 'Benda', example: { jp: 'これはにほんごのほんです。', romaji: 'Kore wa nihongo no hon desu.', id: 'Ini adalah buku bahasa Jepang.' } },
      { id: 'v2-5', kana: 'じしょ', romaji: 'jisho', meaning: 'kamus', pos: 'Benda' },
      { id: 'v2-6', kana: 'ざっし', romaji: 'zasshi', meaning: 'majalah', pos: 'Benda' },
      { id: 'v2-7', kana: 'しんぶん', romaji: 'shinbun', meaning: 'koran', pos: 'Benda' },
      { id: 'v2-8', kana: 'ノート', romaji: 'nooto', meaning: 'buku catatan', pos: 'Benda' },
      { id: 'v2-9', kana: 'えんぴつ', romaji: 'enpitsu', meaning: 'pensil', pos: 'Benda' },
      { id: 'v2-10', kana: 'ボールペン', romaji: 'boorupen', meaning: 'pulpen', pos: 'Benda' },
      { id: 'v2-11', kana: 'かぎ', romaji: 'kagi', meaning: 'kunci', pos: 'Benda' },
      { id: 'v2-12', kana: 'とけい', romaji: 'tokei', meaning: 'jam tangan / jam dinding', pos: 'Benda' },
      { id: 'v2-13', kana: 'かさ', romaji: 'kasa', meaning: 'payung', pos: 'Benda' },
      { id: 'v2-14', kana: 'かばん', romaji: 'kaban', meaning: 'tas', pos: 'Benda' },
      { id: 'v2-15', kana: 'くるま', romaji: 'kuruma', meaning: 'mobil', pos: 'Benda' },
      { id: 'v2-16', kana: 'つくえ', romaji: 'tsukue', meaning: 'meja belajar', pos: 'Benda' },
      { id: 'v2-17', kana: 'いす', romaji: 'isu', meaning: 'kursi', pos: 'Benda' },
      { id: 'v2-18', kana: 'スマホ', romaji: 'sumaho', meaning: 'smartphone / HP', pos: 'Benda' },
    ],
  },
  {
    id: 'bab-3',
    chapterNum: 3,
    title: 'Bab 3 · Tempat & Arah',
    subtitle: 'Minna no Nihongo Bab 3: koko/soko/asoko, ruangan, dan bertanya harga.',
    words: [
      { id: 'v3-1', kana: 'ここ', romaji: 'koko', meaning: 'di sini', pos: 'Tempat' },
      { id: 'v3-2', kana: 'そこ', romaji: 'soko', meaning: 'di situ', pos: 'Tempat' },
      { id: 'v3-3', kana: 'あそこ', romaji: 'asoko', meaning: 'di sana', pos: 'Tempat' },
      { id: 'v3-4', kana: 'どこ', romaji: 'doko', meaning: 'di mana', pos: 'Kata Tanya' },
      { id: 'v3-5', kana: 'きょうしつ', romaji: 'kyoushitsu', meaning: 'ruang kelas', pos: 'Ruangan' },
      { id: 'v3-6', kana: 'しょくどう', romaji: 'shokudou', meaning: 'kantin / ruang makan', pos: 'Ruangan' },
      { id: 'v3-7', kana: 'じむしょ', romaji: 'jimusho', meaning: 'kantor', pos: 'Ruangan' },
      { id: 'v3-8', kana: 'かいぎしつ', romaji: 'kaigishitsu', meaning: 'ruang rapat', pos: 'Ruangan' },
      { id: 'v3-9', kana: 'うけつけ', romaji: 'uketsuke', meaning: 'resepsionis', pos: 'Ruangan' },
      { id: 'v3-10', kana: 'へや', romaji: 'heya', meaning: 'kamar / ruangan', pos: 'Ruangan' },
      { id: 'v3-11', kana: 'トイレ', romaji: 'toire', meaning: 'toilet', pos: 'Ruangan' },
      { id: 'v3-12', kana: 'かいだん', romaji: 'kaidan', meaning: 'tangga', pos: 'Ruangan' },
      { id: 'v3-13', kana: 'かいしゃ', romaji: 'kaisha', meaning: 'perusahaan', pos: 'Tempat' },
      { id: 'v3-14', kana: 'うち', romaji: 'uchi', meaning: 'rumah', pos: 'Tempat' },
      { id: 'v3-15', kana: 'くつ', romaji: 'kutsu', meaning: 'sepatu', pos: 'Benda' },
      { id: 'v3-16', kana: 'いくら', romaji: 'ikura', meaning: 'berapa harganya', pos: 'Kata Tanya', example: { jp: 'これはいくらですか。', romaji: 'Kore wa ikura desu ka.', id: 'Ini berapa harganya?' } },
    ],
  },
  {
    id: 'bab-4',
    chapterNum: 4,
    title: 'Bab 4 · Waktu & Rutinitas',
    subtitle: 'Minna no Nihongo Bab 4: jam, hari, keterangan waktu, dan kata kerja harian.',
    words: [
      { id: 'v4-1', kana: 'おきます', romaji: 'okimasu', meaning: 'bangun tidur', pos: 'Kata Kerja' },
      { id: 'v4-2', kana: 'ねます', romaji: 'nemasu', meaning: 'tidur', pos: 'Kata Kerja' },
      { id: 'v4-3', kana: 'はたらきます', romaji: 'hatarakimasu', meaning: 'bekerja', pos: 'Kata Kerja' },
      { id: 'v4-4', kana: 'やすみます', romaji: 'yasumimasu', meaning: 'istirahat / libur', pos: 'Kata Kerja' },
      { id: 'v4-5', kana: 'べんきょうします', romaji: 'benkyou shimasu', meaning: 'belajar', pos: 'Kata Kerja', example: { jp: 'まいにちにほんごをべんきょうします。', romaji: 'Mainichi nihongo wo benkyou shimasu.', id: 'Setiap hari saya belajar bahasa Jepang.' } },
      { id: 'v4-6', kana: 'おわります', romaji: 'owarimasu', meaning: 'selesai', pos: 'Kata Kerja' },
      { id: 'v4-7', kana: 'いま', romaji: 'ima', meaning: 'sekarang', pos: 'Waktu' },
      { id: 'v4-8', kana: 'あさ', romaji: 'asa', meaning: 'pagi', pos: 'Waktu' },
      { id: 'v4-9', kana: 'ひる', romaji: 'hiru', meaning: 'siang', pos: 'Waktu' },
      { id: 'v4-10', kana: 'ばん', romaji: 'ban', meaning: 'malam', pos: 'Waktu' },
      { id: 'v4-11', kana: 'きょう', romaji: 'kyou', meaning: 'hari ini', pos: 'Waktu' },
      { id: 'v4-12', kana: 'あした', romaji: 'ashita', meaning: 'besok', pos: 'Waktu' },
      { id: 'v4-13', kana: 'きのう', romaji: 'kinou', meaning: 'kemarin', pos: 'Waktu' },
      { id: 'v4-14', kana: 'まいにち', romaji: 'mainichi', meaning: 'setiap hari', pos: 'Waktu' },
      { id: 'v4-15', kana: 'まいあさ', romaji: 'maiasa', meaning: 'setiap pagi', pos: 'Waktu' },
      { id: 'v4-16', kana: 'やすみ', romaji: 'yasumi', meaning: 'hari libur / istirahat', pos: 'Kata Benda' },
      { id: 'v4-17', kana: 'なんじ', romaji: 'nanji', meaning: 'jam berapa', pos: 'Kata Tanya' },
    ],
  },
  {
    id: 'bab-5',
    chapterNum: 5,
    title: 'Bab 5 · Pergi, Datang & Transportasi',
    subtitle: 'Minna no Nihongo Bab 5: kata kerja perpindahan dan kendaraan.',
    words: [
      { id: 'v5-1', kana: 'いきます', romaji: 'ikimasu', meaning: 'pergi', pos: 'Kata Kerja' },
      { id: 'v5-2', kana: 'きます', romaji: 'kimasu', meaning: 'datang', pos: 'Kata Kerja' },
      { id: 'v5-3', kana: 'かえります', romaji: 'kaerimasu', meaning: 'pulang', pos: 'Kata Kerja' },
      { id: 'v5-4', kana: 'がっこう', romaji: 'gakkou', meaning: 'sekolah', pos: 'Tempat' },
      { id: 'v5-5', kana: 'スーパー', romaji: 'suupaa', meaning: 'supermarket', pos: 'Tempat' },
      { id: 'v5-6', kana: 'えき', romaji: 'eki', meaning: 'stasiun', pos: 'Tempat' },
      { id: 'v5-7', kana: 'でんしゃ', romaji: 'densha', meaning: 'kereta listrik', pos: 'Transportasi', example: { jp: 'でんしゃでかいしゃへいきます。', romaji: 'Densha de kaisha e ikimasu.', id: 'Saya pergi ke perusahaan naik kereta.' } },
      { id: 'v5-8', kana: 'ちかてつ', romaji: 'chikatetsu', meaning: 'kereta bawah tanah', pos: 'Transportasi' },
      { id: 'v5-9', kana: 'バス', romaji: 'basu', meaning: 'bus', pos: 'Transportasi' },
      { id: 'v5-10', kana: 'じてんしゃ', romaji: 'jitensha', meaning: 'sepeda', pos: 'Transportasi' },
      { id: 'v5-11', kana: 'ひこうき', romaji: 'hikouki', meaning: 'pesawat terbang', pos: 'Transportasi' },
      { id: 'v5-12', kana: 'あるいて', romaji: 'aruite', meaning: 'dengan berjalan kaki', pos: 'Transportasi' },
      { id: 'v5-13', kana: 'ともだち', romaji: 'tomodachi', meaning: 'teman', pos: 'Orang' },
      { id: 'v5-14', kana: 'かぞく', romaji: 'kazoku', meaning: 'keluarga', pos: 'Orang' },
      { id: 'v5-15', kana: 'ひとりで', romaji: 'hitori de', meaning: 'sendirian', pos: 'Keterangan' },
      { id: 'v5-16', kana: 'いつ', romaji: 'itsu', meaning: 'kapan', pos: 'Kata Tanya' },
    ],
  },
  {
    id: 'bab-6',
    chapterNum: 6,
    title: 'Bab 6 · Makanan & Aktivitas',
    subtitle: 'Minna no Nihongo Bab 6: makan, minum, melihat, membeli, dan makanan sehari-hari.',
    words: [
      { id: 'v6-1', kana: 'たべます', romaji: 'tabemasu', meaning: 'makan', pos: 'Kata Kerja' },
      { id: 'v6-2', kana: 'のみます', romaji: 'nomimasu', meaning: 'minum', pos: 'Kata Kerja' },
      { id: 'v6-3', kana: 'みます', romaji: 'mimasu', meaning: 'melihat / menonton', pos: 'Kata Kerja' },
      { id: 'v6-4', kana: 'ききます', romaji: 'kikimasu', meaning: 'mendengar', pos: 'Kata Kerja' },
      { id: 'v6-5', kana: 'よみます', romaji: 'yomimasu', meaning: 'membaca', pos: 'Kata Kerja' },
      { id: 'v6-6', kana: 'かきます', romaji: 'kakimasu', meaning: 'menulis / menggambar', pos: 'Kata Kerja' },
      { id: 'v6-7', kana: 'かいます', romaji: 'kaimasu', meaning: 'membeli', pos: 'Kata Kerja' },
      { id: 'v6-8', kana: 'とります', romaji: 'torimasu', meaning: 'mengambil (foto)', pos: 'Kata Kerja' },
      { id: 'v6-9', kana: 'ごはん', romaji: 'gohan', meaning: 'nasi / makanan', pos: 'Makanan' },
      { id: 'v6-10', kana: 'パン', romaji: 'pan', meaning: 'roti', pos: 'Makanan' },
      { id: 'v6-11', kana: 'たまご', romaji: 'tamago', meaning: 'telur', pos: 'Makanan' },
      { id: 'v6-12', kana: 'にく', romaji: 'niku', meaning: 'daging', pos: 'Makanan' },
      { id: 'v6-13', kana: 'さかな', romaji: 'sakana', meaning: 'ikan', pos: 'Makanan' },
      { id: 'v6-14', kana: 'やさい', romaji: 'yasai', meaning: 'sayuran', pos: 'Makanan' },
      { id: 'v6-15', kana: 'みず', romaji: 'mizu', meaning: 'air putih', pos: 'Minuman' },
      { id: 'v6-16', kana: 'おちゃ', romaji: 'ocha', meaning: 'teh hijau', pos: 'Minuman' },
      { id: 'v6-17', kana: 'コーヒー', romaji: 'koohii', meaning: 'kopi', pos: 'Minuman' },
      { id: 'v6-18', kana: 'しゅくだい', romaji: 'shukudai', meaning: 'pekerjaan rumah (PR)', pos: 'Benda' },
    ],
  },
  {
    id: 'bab-7',
    chapterNum: 7,
    title: 'Bab 7 · Memberi, Menerima & Alat',
    subtitle: 'Minna no Nihongo Bab 7: aktivitas dengan alat dan interaksi antar orang.',
    words: [
      { id: 'v7-1', kana: 'あげます', romaji: 'agemasu', meaning: 'memberi', pos: 'Kata Kerja' },
      { id: 'v7-2', kana: 'もらいます', romaji: 'moraimasu', meaning: 'menerima', pos: 'Kata Kerja' },
      { id: 'v7-3', kana: 'おしえます', romaji: 'oshiemasu', meaning: 'mengajar / memberi tahu', pos: 'Kata Kerja' },
      { id: 'v7-4', kana: 'ならいます', romaji: 'naraimasu', meaning: 'belajar (dari seseorang)', pos: 'Kata Kerja' },
      { id: 'v7-5', kana: 'かします', romaji: 'kashimasu', meaning: 'meminjamkan', pos: 'Kata Kerja' },
      { id: 'v7-6', kana: 'かります', romaji: 'karimasu', meaning: 'meminjam', pos: 'Kata Kerja' },
      { id: 'v7-7', kana: 'おくります', romaji: 'okurimasu', meaning: 'mengirim', pos: 'Kata Kerja' },
      { id: 'v7-8', kana: 'はし', romaji: 'hashi', meaning: 'sumpit', pos: 'Alat', example: { jp: 'はしでごはんをたべます。', romaji: 'Hashi de gohan wo tabemasu.', id: 'Makan nasi menggunakan sumpit.' } },
      { id: 'v7-9', kana: 'スプーン', romaji: 'supuun', meaning: 'sendok', pos: 'Alat' },
      { id: 'v7-10', kana: 'はさみ', romaji: 'hasami', meaning: 'gunting', pos: 'Alat' },
      { id: 'v7-11', kana: 'パソコン', romaji: 'pasokon', meaning: 'komputer / laptop', pos: 'Alat' },
      { id: 'v7-12', kana: 'てがみ', romaji: 'tegami', meaning: 'surat', pos: 'Benda' },
      { id: 'v7-13', kana: 'おかね', romaji: 'okane', meaning: 'uang', pos: 'Benda' },
      { id: 'v7-14', kana: 'プレゼント', romaji: 'purezento', meaning: 'hadiah / kado', pos: 'Benda' },
      { id: 'v7-15', kana: 'ちち', romaji: 'chichi', meaning: 'ayah (sendiri)', pos: 'Keluarga' },
      { id: 'v7-16', kana: 'はは', romaji: 'haha', meaning: 'ibu (sendiri)', pos: 'Keluarga' },
    ],
  },
  {
    id: 'bab-8',
    chapterNum: 8,
    title: 'Bab 8 · Kata Sifat Dasar (い & な)',
    subtitle: 'Minna no Nihongo Bab 8: mendeskripsikan benda, tempat, dan perasaan.',
    words: [
      { id: 'v8-1', kana: 'おおきい', romaji: 'ookii', meaning: 'besar', pos: 'Sifat-い' },
      { id: 'v8-2', kana: 'ちいさい', romaji: 'chiisai', meaning: 'kecil', pos: 'Sifat-い' },
      { id: 'v8-3', kana: 'あたらしい', romaji: 'atarashii', meaning: 'baru', pos: 'Sifat-い' },
      { id: 'v8-4', kana: 'ふるい', romaji: 'furui', meaning: 'lama / tua (benda)', pos: 'Sifat-い' },
      { id: 'v8-5', kana: 'いい', romaji: 'ii', meaning: 'bagus / baik', pos: 'Sifat-い' },
      { id: 'v8-6', kana: 'わるい', romaji: 'warui', meaning: 'buruk / jelek', pos: 'Sifat-い' },
      { id: 'v8-7', kana: 'あつい', romaji: 'atsui', meaning: 'panas', pos: 'Sifat-い' },
      { id: 'v8-8', kana: 'さむい', romaji: 'samui', meaning: 'dingin (cuaca)', pos: 'Sifat-い' },
      { id: 'v8-9', kana: 'むずかしい', romaji: 'muzukashii', meaning: 'sulit / susah', pos: 'Sifat-い' },
      { id: 'v8-10', kana: 'やさしい', romaji: 'yasashii', meaning: 'mudah / ramah', pos: 'Sifat-い' },
      { id: 'v8-11', kana: 'たかい', romaji: 'takai', meaning: 'mahal / tinggi', pos: 'Sifat-い' },
      { id: 'v8-12', kana: 'やすい', romaji: 'yasui', meaning: 'murah', pos: 'Sifat-い' },
      { id: 'v8-13', kana: 'おいしい', romaji: 'oishii', meaning: 'enak / lezat', pos: 'Sifat-い' },
      { id: 'v8-14', kana: 'いそがしい', romaji: 'isogashii', meaning: 'sibuk', pos: 'Sifat-い' },
      { id: 'v8-15', kana: 'たのしい', romaji: 'tanoshii', meaning: 'menyenangkan', pos: 'Sifat-い' },
      { id: 'v8-16', kana: 'きれい', romaji: 'kirei', meaning: 'cantik / bersih', pos: 'Sifat-な' },
      { id: 'v8-17', kana: 'しずか', romaji: 'shizuka', meaning: 'tenang / sepi', pos: 'Sifat-な' },
      { id: 'v8-18', kana: 'げんき', romaji: 'genki', meaning: 'sehat / bersemangat', pos: 'Sifat-な' },
      { id: 'v8-19', kana: 'べんり', romaji: 'benri', meaning: 'praktis', pos: 'Sifat-な' },
      { id: 'v8-20', kana: 'ひま', romaji: 'hima', meaning: 'senggang / luang', pos: 'Sifat-な' },
    ],
  },
  {
    id: 'bab-9',
    chapterNum: 9,
    title: 'Bab 9 · Kesukaan, Kemampuan & Alasan',
    subtitle: 'Minna no Nihongo Bab 9: suka, mahir, mengerti, dan menyatakan sebab (kara).',
    words: [
      { id: 'v9-1', kana: 'わかります', romaji: 'wakarimasu', meaning: 'mengerti / paham', pos: 'Kata Kerja' },
      { id: 'v9-2', kana: 'あります', romaji: 'arimasu', meaning: 'ada / punya (benda mati)', pos: 'Kata Kerja' },
      { id: 'v9-3', kana: 'すき', romaji: 'suki', meaning: 'suka', pos: 'Sifat-な' },
      { id: 'v9-4', kana: 'きらい', romaji: 'kirai', meaning: 'tidak suka / benci', pos: 'Sifat-な' },
      { id: 'v9-5', kana: 'じょうず', romaji: 'jouzu', meaning: 'pandai / mahir', pos: 'Sifat-な' },
      { id: 'v9-6', kana: 'へた', romaji: 'heta', meaning: 'tidak pandai / kurang mahir', pos: 'Sifat-な' },
      { id: 'v9-7', kana: 'りょうり', romaji: 'ryouri', meaning: 'masakan', pos: 'Kata Benda' },
      { id: 'v9-8', kana: 'おんがく', romaji: 'ongaku', meaning: 'musik', pos: 'Kata Benda' },
      { id: 'v9-9', kana: 'スポーツ', romaji: 'supootsu', meaning: 'olahraga', pos: 'Kata Benda' },
      { id: 'v9-10', kana: 'じかん', romaji: 'jikan', meaning: 'waktu', pos: 'Kata Benda' },
      { id: 'v9-11', kana: 'やくそく', romaji: 'yakusoku', meaning: 'janji', pos: 'Kata Benda' },
      { id: 'v9-12', kana: 'よく', romaji: 'yoku', meaning: 'dengan baik / sering', pos: 'Keterangan' },
      { id: 'v9-13', kana: 'すこし', romaji: 'sukoshi', meaning: 'sedikit', pos: 'Keterangan' },
      { id: 'v9-14', kana: 'ぜんぜん', romaji: 'zenzen', meaning: 'sama sekali tidak (+ negatif)', pos: 'Keterangan' },
      { id: 'v9-15', kana: 'どうして', romaji: 'doushite', meaning: 'kenapa / mengapa', pos: 'Kata Tanya' },
    ],
  },
  {
    id: 'bab-10',
    chapterNum: 10,
    title: 'Bab 10 · Keberadaan & Posisi',
    subtitle: 'Minna no Nihongo Bab 10: arimasu vs imasu serta kata letak (atas, bawah, depan, belakang).',
    words: [
      { id: 'v10-1', kana: 'います', romaji: 'imasu', meaning: 'ada (orang / hewan)', pos: 'Kata Kerja' },
      { id: 'v10-2', kana: 'うえ', romaji: 'ue', meaning: 'atas', pos: 'Posisi' },
      { id: 'v10-3', kana: 'した', romaji: 'shita', meaning: 'bawah', pos: 'Posisi' },
      { id: 'v10-4', kana: 'まえ', romaji: 'mae', meaning: 'depan', pos: 'Posisi' },
      { id: 'v10-5', kana: 'うしろ', romaji: 'ushiro', meaning: 'belakang', pos: 'Posisi' },
      { id: 'v10-6', kana: 'みぎ', romaji: 'migi', meaning: 'kanan', pos: 'Posisi' },
      { id: 'v10-7', kana: 'ひだり', romaji: 'hidari', meaning: 'kiri', pos: 'Posisi' },
      { id: 'v10-8', kana: 'なか', romaji: 'naka', meaning: 'dalam', pos: 'Posisi' },
      { id: 'v10-9', kana: 'そと', romaji: 'soto', meaning: 'luar', pos: 'Posisi' },
      { id: 'v10-10', kana: 'となり', romaji: 'tonari', meaning: 'sebelah', pos: 'Posisi' },
      { id: 'v10-11', kana: 'ちかく', romaji: 'chikaku', meaning: 'dekat', pos: 'Posisi' },
      { id: 'v10-12', kana: 'あいだ', romaji: 'aida', meaning: 'di antara', pos: 'Posisi' },
      { id: 'v10-13', kana: 'いぬ', romaji: 'inu', meaning: 'anjing', pos: 'Hewan' },
      { id: 'v10-14', kana: 'ねこ', romaji: 'neko', meaning: 'kucing', pos: 'Hewan' },
      { id: 'v10-15', kana: 'コンビニ', romaji: 'konbini', meaning: 'minimarket 24 jam', pos: 'Tempat' },
      { id: 'v10-16', kana: 'こうえん', romaji: 'kouen', meaning: 'taman', pos: 'Tempat' },
    ],
  },
];

export const ALL_VOCAB_ITEMS: VocabItem[] = VOCAB_CHAPTERS.flatMap((c) => c.words);

export const GRAMMAR_CHAPTERS: GrammarChapter[] = [
  {
    id: 'g-bab-1',
    chapterNum: 1,
    title: 'Bab 1 · Kalimat Dasar & Perkenalan (は・です・か・も・の)',
    summary: 'Fondasi menyusun kalimat nominal sopan untuk memperkenalkan diri dalam situasi sehari-hari & ujian.',
    patterns: [
      {
        id: 'gp-1-1',
        formula: 'KB1 は KB2 です',
        title: 'Menyatakan topik (A adalah B)',
        explanation: 'Partikel は (dibaca "wa") menandai topik kalimat. です (desu) membuat kalimat menjadi sopan.',
        studyTip: 'Hati-hati: partikel は selalu ditulis pakai hiragana "は", bukan "わ", meski dibaca "wa".',
        examples: [
          { jp: 'わたしは がくせい です。', romaji: 'Watashi wa gakusei desu.', id: 'Saya adalah pelajar.' },
          { jp: 'わたしは インドネシアじん です。', romaji: 'Watashi wa Indoneshia-jin desu.', id: 'Saya orang Indonesia.' },
        ],
      },
      {
        id: 'gp-1-2',
        formula: 'KB1 は KB2 じゃありません',
        title: 'Kalimat negatif (A bukan B)',
        explanation: 'Ubah です menjadi じゃありません (atau bentuk lebih formal では ありません) untuk menyangkal.',
        examples: [
          { jp: 'わたしは せんせい じゃありません。', romaji: 'Watashi wa sensei ja arimasen.', id: 'Saya bukan guru.' },
        ],
      },
      {
        id: 'gp-1-3',
        formula: 'Kalimat + か ／ KB1 も KB2 です ／ KB1 の KB2',
        title: 'Kalimat tanya (か), "juga" (も), & kepemilikan/afiliasi (の)',
        explanation: 'Tambahkan か di akhir untuk membuat pertanyaan (tanpa perlu tanda tanya). Partikel も menggantikan は berarti "juga". Partikel の menghubungkan dua kata benda.',
        examples: [
          { jp: 'あなたは じっしゅうせい です か。', romaji: 'Anata wa jisshuusei desu ka.', id: 'Apakah kamu peserta magang?' },
          { jp: 'アディさん も がくせい です。', romaji: 'Adi-san mo gakusei desu.', id: 'Sdr. Adi juga pelajar.' },
          { jp: 'わたしは がっこう の がくせい です。', romaji: 'Watashi wa gakkou no gakusei desu.', id: 'Saya adalah siswa sekolah.' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-1-1',
        promptBefore: 'わたし',
        promptAfter: 'がくせい です。',
        romajiHint: 'Watashi ___ gakusei desu.',
        meaning: 'Saya adalah pelajar.',
        options: ['は', 'を', 'に', 'で'],
        answer: 'は',
        explain: 'Partikel は (wa) dipakai untuk menandai topik kalimat ("Saya").',
      },
      {
        id: 'gd-1-2',
        promptBefore: 'たなかさんは かいしゃいん です。わたし',
        promptAfter: 'かいしゃいん です。',
        romajiHint: 'Tanaka-san wa kaishain desu. Watashi ___ kaishain desu.',
        meaning: 'Sdr. Tanaka karyawan. Saya juga karyawan.',
        options: ['の', 'も', 'か', 'へ'],
        answer: 'も',
        explain: 'Partikel も menggantikan は untuk menyatakan "juga".',
      },
    ],
  },
  {
    id: 'g-bab-2',
    chapterNum: 2,
    title: 'Bab 2 · Kata Tunjuk Benda (これ・それ・あれ・この)',
    summary: 'Menunjuk benda berdasarkan jaraknya dari pembicara dan lawan bicara.',
    patterns: [
      {
        id: 'gp-2-1',
        formula: 'これ ／ それ ／ あれ は KB です',
        title: 'Ini / Itu / Itu (jauh)',
        explanation: 'これ (dekat saya), それ (dekat kamu), あれ (jauh dari kita berdua). Berdiri sendiri tanpa kata benda langsung di belakangnya.',
        examples: [
          { jp: 'これは じしょ です。', romaji: 'Kore wa jisho desu.', id: 'Ini adalah kamus.' },
          { jp: 'それは なん です か。', romaji: 'Sore wa nan desu ka.', id: 'Itu apa?' },
        ],
      },
      {
        id: 'gp-2-2',
        formula: 'この ／ その ／ あの + KB',
        title: 'KB ini / KB itu',
        explanation: 'Berbeda dengan これ/それ/あれ, bentuk この/その/あの WAJIB diikuti langsung oleh kata benda.',
        studyTip: 'Sering keluar di ujian dasar N5: "この ほん" (benar), bukan "これ ほん" (salah).',
        examples: [
          { jp: 'この かばんは わたし の です。', romaji: 'Kono kaban wa watashi no desu.', id: 'Tas ini milik saya.' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-2-1',
        promptBefore: '',
        promptAfter: 'ほんは おもしろい です。',
        romajiHint: '___ hon wa omoshiroi desu.',
        meaning: 'Buku ini menarik.',
        options: ['これ', 'この', 'ここ', 'それ'],
        answer: 'この',
        explain: 'Karena langsung diikuti kata benda ほん (buku), gunakan この.',
      },
      {
        id: 'gd-2-2',
        promptBefore: 'これは にほんご',
        promptAfter: 'ほん です。',
        romajiHint: 'Kore wa nihongo ___ hon desu.',
        meaning: 'Ini adalah buku bahasa Jepang.',
        options: ['は', 'を', 'の', 'に'],
        answer: 'の',
        explain: 'Partikel の menjelaskan isi/topik benda: にほんご の ほん (buku tentang bahasa Jepang).',
      },
    ],
  },
  {
    id: 'g-bab-3',
    chapterNum: 3,
    title: 'Bab 3 · Lokasi & Menanyakan Harga (ここ・どこ・いくら)',
    summary: 'Menyebutkan letak ruangan, asal produk, dan menanyakan harga barang.',
    patterns: [
      {
        id: 'gp-3-1',
        formula: 'KB (Tempat/Orang) は ここ／そこ／あそこ／どこ です',
        title: 'Menyatakan & menanyakan lokasi',
        explanation: 'Gunakan ここ (di sini), そこ (di situ), あそこ (di sana), dan どこ (di mana). Bentuk lebih sopan: こちら・そちら・あちら・どちら.',
        examples: [
          { jp: 'トイレは あそこ です。', romaji: 'Toire wa asoko desu.', id: 'Toilet ada di sana.' },
          { jp: 'きょうしつは どこ です か。', romaji: 'Kyoushitsu wa doko desu ka.', id: 'Ruang kelasnya di mana?' },
        ],
      },
      {
        id: 'gp-3-2',
        formula: 'KB は いくら です か',
        title: 'Menanyakan harga',
        explanation: 'Pola praktis saat berbelanja di Jepang. Jawab dengan angka + えん (yen) + です.',
        examples: [
          { jp: 'この かさは いくら です か。', romaji: 'Kono kasa wa ikura desu ka.', id: 'Payung ini berapa harganya?' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-3-1',
        promptBefore: 'しょくどうは ',
        promptAfter: ' です か。',
        romajiHint: 'Shokudou wa ___ desu ka.',
        meaning: 'Kantin ada di mana?',
        options: ['だれ', 'どこ', 'いくら', 'なん'],
        answer: 'どこ',
        explain: 'Untuk menanyakan lokasi/tempat digunakan どこ (di mana).',
      },
    ],
  },
  {
    id: 'g-bab-4',
    chapterNum: 4,
    title: 'Bab 4 · Waktu & Kata Kerja Bentuk ます (に・から・まで)',
    summary: 'Menguasai konjugasi kata kerja sopan (sekarang, negatif, lampau) dan partikel waktu.',
    patterns: [
      {
        id: 'gp-4-1',
        formula: 'KK-ます ／ ません ／ ました ／ ませんでした',
        title: '4 bentuk dasar kata kerja sopan',
        explanation: 'ます (kebiasaan/masa depan), ません (tidak), ました (sudah/lampau), ませんでした (tidak - lampau).',
        studyTip: 'Hafalkan 4 akhiran ini! Hampir seluruh percakapan sopan sehari-hari maupun di tempat kerja Jepang memakai bentuk ます.',
        examples: [
          { jp: 'まいにち べんきょうします。', romaji: 'Mainichi benkyou shimasu.', id: 'Setiap hari belajar.' },
          { jp: 'きのう べんきょうしました。', romaji: 'Kinou benkyou shimashita.', id: 'Kemarin sudah belajar.' },
        ],
      },
      {
        id: 'gp-4-2',
        formula: 'Waktu (angka) に KK ／ Waktu1 から Waktu2 まで',
        title: 'Partikel に (pada jam/hari) & から〜まで (dari... sampai...)',
        explanation: 'Pakai に setelah waktu yang berangka (jam, tanggal, hari). Jangan pakai に untuk きょう, あした, まいにち!',
        examples: [
          { jp: 'ろくじ に おきます。', romaji: 'Roku-ji ni okimasu.', id: 'Saya bangun pada jam 6.' },
          { jp: 'はちじ から ごじ まで はたらきます。', romaji: 'Hachi-ji kara go-ji made hatarakimasu.', id: 'Bekerja dari jam 8 sampai jam 5.' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-4-1',
        promptBefore: 'まいあさ ごじ ',
        promptAfter: ' おきます。',
        romajiHint: 'Maiasa go-ji ___ okimasu.',
        meaning: 'Setiap pagi saya bangun jam 5.',
        options: ['に', 'を', 'で', 'へ'],
        answer: 'に',
        explain: 'Waktu spesifik berangka (ごじ = jam 5) memakai partikel に.',
      },
      {
        id: 'gd-4-2',
        promptBefore: 'くじ ',
        promptAfter: ' じゅうにじ まで べんきょうします。',
        romajiHint: 'Ku-ji ___ juuni-ji made benkyou shimasu.',
        meaning: 'Belajar dari jam 9 sampai jam 12.',
        options: ['から', 'まで', 'に', 'と'],
        answer: 'から',
        explain: 'から berarti "dari" (titik mulai), berpasangan dengan まで ("sampai").',
      },
    ],
  },
  {
    id: 'g-bab-5',
    chapterNum: 5,
    title: 'Bab 5 · Arah Tujuan, Transportasi & Teman (へ・で・と)',
    summary: 'Mengungkapkan pergi ke suatu tempat, naik kendaraan apa, dan bersama siapa.',
    patterns: [
      {
        id: 'gp-5-1',
        formula: 'Tempat へ いきます ／ きます ／ かえります',
        title: 'Partikel へ (dibaca "e") untuk arah tujuan',
        explanation: 'Menunjukkan arah tujuan saat memakai kata kerja pergi (いきます), datang (きます), dan pulang (かえります).',
        examples: [
          { jp: 'あした にほん へ いきます。', romaji: 'Ashita Nihon e ikimasu.', id: 'Besok pergi ke Jepang.' },
        ],
      },
      {
        id: 'gp-5-2',
        formula: 'Kendaraan で いきます ／ Orang と いきます',
        title: 'Naik kendaraan (で) & bersama seseorang (と)',
        explanation: 'Partikel で menandai sarana/kendaraan. Partikel と berarti "bersama". (Catatan: berjalan kaki pakai あるいて tanpa で).',
        examples: [
          { jp: 'でんしゃ で えき へ いきます。', romaji: 'Densha de eki e ikimasu.', id: 'Pergi ke stasiun naik kereta.' },
          { jp: 'ともだち と がっこう へ いきます。', romaji: 'Tomodachi to gakkou e ikimasu.', id: 'Pergi ke sekolah bersama teman.' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-5-1',
        promptBefore: 'バス ',
        promptAfter: ' かいしゃ へ いきます。',
        romajiHint: 'Basu ___ kaisha e ikimasu.',
        meaning: 'Saya pergi ke perusahaan naik bus.',
        options: ['で', 'を', 'に', 'の'],
        answer: 'で',
        explain: 'Partikel で dipakai setelah alat transportasi (バス で = dengan/naik bus).',
      },
      {
        id: 'gd-5-2',
        promptBefore: 'かぞく ',
        promptAfter: ' にほん へ いきます。',
        romajiHint: 'Kazoku ___ Nihon e ikimasu.',
        meaning: 'Pergi ke Jepang bersama keluarga.',
        options: ['と', 'へ', 'を', 'から'],
        answer: 'と',
        explain: 'Partikel と setelah orang berarti "bersama".',
      },
    ],
  },
  {
    id: 'g-bab-6',
    chapterNum: 6,
    title: 'Bab 6 · Objek & Tempat Aktivitas (を・で・ませんか・ましょう)',
    summary: 'Menyebutkan objek yang dikerjakan, tempat beraktivitas, serta cara mengajak orang lain.',
    patterns: [
      {
        id: 'gp-6-1',
        formula: 'Objek を KK (Transitif) ／ Tempat で KK',
        title: 'Partikel objek を (o) & lokasi aktivitas で',
        explanation: 'Partikel を menandai objek langsung (makan nasi, minum kopi). Partikel で menandai tempat terjadinya suatu aksi.',
        examples: [
          { jp: 'しょくどう で ごはん を たべます。', romaji: 'Shokudou de gohan wo tabemasu.', id: 'Makan nasi di kantin.' },
          { jp: 'へや で にほんご を べんきょうします。', romaji: 'Heya de nihongo wo benkyou shimasu.', id: 'Belajar bahasa Jepang di kamar.' },
        ],
      },
      {
        id: 'gp-6-2',
        formula: 'いっしょに KK-ませんか ／ KK-ましょう',
        title: 'Mengajak ("Maukah...?" & "Ayo...!")',
        explanation: 'KK-ませんか adalah ajakan sopan ("Maukah...?"). KK-ましょう berarti "Ayo...!" atau digunakan untuk menyetujui ajakan.',
        examples: [
          { jp: 'いっしょに コーヒー を のみませんか。', romaji: 'Issho ni koohii wo nomimasen ka.', id: 'Maukah minum kopi bersama?' },
          { jp: 'ええ、のみましょう。', romaji: 'Ee, nomimashou.', id: 'Ya, ayo minum!' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-6-1',
        promptBefore: 'まいあさ みず ',
        promptAfter: ' のみます。',
        romajiHint: 'Maiasa mizu ___ nomimasu.',
        meaning: 'Setiap pagi saya minum air.',
        options: ['を', 'が', 'に', 'へ'],
        answer: 'を',
        explain: 'みず (air) adalah objek langsung dari kata kerja のみます (minum), sehingga memakai を.',
      },
      {
        id: 'gd-6-2',
        promptBefore: 'コンビニ ',
        promptAfter: ' パン を かいました。',
        romajiHint: 'Konbini ___ pan wo kaimashita.',
        meaning: 'Saya membeli roti di minimarket.',
        options: ['で', 'へ', 'と', 'から'],
        answer: 'で',
        explain: 'Tempat terjadinya aktivitas membeli (かいました) menggunakan partikel で.',
      },
    ],
  },
  {
    id: 'g-bab-7',
    chapterNum: 7,
    title: 'Bab 7 · Alat, Bahasa & Memberi/Menerima (で・に・もう)',
    summary: 'Menggunakan alat/bahasa untuk melakukan sesuatu, serta memberi dan menerima dari orang lain.',
    patterns: [
      {
        id: 'gp-7-1',
        formula: 'Alat / Bahasa で KK',
        title: 'Menggunakan alat atau bahasa',
        explanation: 'Partikel で juga dipakai untuk menyatakan alat atau bahasa yang digunakan.',
        examples: [
          { jp: 'はし で ごはん を たべます。', romaji: 'Hashi de gohan wo tabemasu.', id: 'Makan nasi dengan sumpit.' },
          { jp: 'にほんご で てがみ を かきます。', romaji: 'Nihongo de tegami wo kakimasu.', id: 'Menulis surat dalam bahasa Jepang.' },
        ],
      },
      {
        id: 'gp-7-2',
        formula: 'Orang に Objek を あげます ／ Orang に(から) もらいます',
        title: 'Memberi kepada (に) & Menerima dari (に/から)',
        explanation: 'Penerima/pemberi ditandai dengan に. Untuk ならいます (belajar dari) dan もらいます (menerima dari) bisa memakai に atau から.',
        examples: [
          { jp: 'わたしは せんせい に にほんご を ならいます。', romaji: 'Watashi wa sensei ni nihongo wo naraimasu.', id: 'Saya belajar bahasa Jepang dari guru.' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-7-1',
        promptBefore: 'ボールペン ',
        promptAfter: ' なまえ を かきます。',
        romajiHint: 'Boorupen ___ namae wo kakimasu.',
        meaning: 'Menulis nama dengan pulpen.',
        options: ['で', 'を', 'と', 'の'],
        answer: 'で',
        explain: 'Alat yang dipakai untuk menulis (ボールペン) memakai partikel で.',
      },
    ],
  },
  {
    id: 'g-bab-8',
    chapterNum: 8,
    title: 'Bab 8 · Kata Sifat い & な (Bentuk Positif & Negatif)',
    summary: 'Membedakan perubahan kata sifat-い dan kata sifat-な serta menggabungkan kata sifat dengan kata benda.',
    patterns: [
      {
        id: 'gp-8-1',
        formula: 'Sifat-い → 〜くない です ／ Sifat-な → 〜じゃありません',
        title: 'Bentuk negatif kata sifat',
        explanation: 'Untuk kata sifat-い, buang い terakhir lalu tambah くない です (pengecualian: いい → よくない です). Untuk kata sifat-な, tambah じゃありません.',
        studyTip: 'Hati-hati! きれい (cantik/bersih) dan ゆうめい (terkenal) berakhiran "i", tapi termasuk kata sifat-な (negatifnya: きれい じゃありません).',
        examples: [
          { jp: 'この テストは むずかしくない です。', romaji: 'Kono tesuto wa muzukashikunai desu.', id: 'Ujian ini tidak sulit.' },
          { jp: 'この へやは しずか です。', romaji: 'Kono heya wa shizuka desu.', id: 'Kamar ini tenang.' },
        ],
      },
      {
        id: 'gp-8-2',
        formula: 'Sifat-い + KB ／ Sifat-な + な + KB',
        title: 'Kata sifat menerangkan kata benda',
        explanation: 'Kata sifat-い langsung ditempel di depan kata benda. Kata sifat-な wajib diselipi な sebelum kata benda.',
        examples: [
          { jp: 'おいしい りょうり', romaji: 'oishii ryouri', id: 'masakan yang enak' },
          { jp: 'きれい な こうえん', romaji: 'kirei na kouen', id: 'taman yang bersih/indah' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-8-1',
        promptBefore: 'にほんは きれい ',
        promptAfter: ' くに です。',
        romajiHint: 'Nihon wa kirei ___ kuni desu.',
        meaning: 'Jepang adalah negara yang bersih/indah.',
        options: ['な', 'の', 'い', 'に'],
        answer: 'な',
        explain: 'きれい adalah kata sifat-な, sehingga saat menerangkan kata benda (くに) wajib memakai な.',
      },
    ],
  },
  {
    id: 'g-bab-9',
    chapterNum: 9,
    title: 'Bab 9 · Suka, Mengerti & Alasan (が・から)',
    summary: 'Mengungkapkan hobi, kemampuan, tingkat pemahaman bahasa Jepang, dan alasan dengan から.',
    patterns: [
      {
        id: 'gp-9-1',
        formula: 'KB が すき ／ じょうず ／ わかります ／ あります',
        title: 'Objek dengan partikel が',
        explanation: 'Untuk menyatakan kesukaan (すき), kemampuan (じょうず), paham (わかります), dan punya (あります), objeknya ditandai partikel が (bukan を!).',
        examples: [
          { jp: 'わたしは にほん の りょうり が すき です。', romaji: 'Watashi wa Nihon no ryouri ga suki desu.', id: 'Saya suka masakan Jepang.' },
          { jp: 'ひらがな が よく わかります。', romaji: 'Hiragana ga yoku wakarimasu.', id: 'Saya paham Hiragana dengan baik.' },
        ],
      },
      {
        id: 'gp-9-2',
        formula: 'Alasan から、Akibat',
        title: 'Menyatakan sebab / alasan ("karena...")',
        explanation: 'Tempatkan から di akhir klausa alasan sebelum koma.',
        examples: [
          { jp: 'じかん が ありません から、タクシー で いきます。', romaji: 'Jikan ga arimasen kara, takushii de ikimasu.', id: 'Karena tidak ada waktu, saya pergi naik taksi.' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-9-1',
        promptBefore: 'わたしは サッカー ',
        promptAfter: ' すき です。',
        romajiHint: 'Watashi wa sakkaa ___ suki desu.',
        meaning: 'Saya suka sepak bola.',
        options: ['が', 'を', 'で', 'へ'],
        answer: 'が',
        explain: 'Kata sifat すき (suka) selalu menggunakan partikel が untuk objek yang disukai.',
      },
    ],
  },
  {
    id: 'g-bab-10',
    chapterNum: 10,
    title: 'Bab 10 · Keberadaan & Letak Benda (あります・います)',
    summary: 'Membedakan あります (benda mati) vs います (makhluk hidup) serta menjelaskan posisi benda.',
    patterns: [
      {
        id: 'gp-10-1',
        formula: 'Tempat に Benda が あります ／ Makhluk Hidup が います',
        title: 'Menyatakan keberadaan benda & orang',
        explanation: 'あります untuk benda mati/tumbuhan/tempat. います untuk manusia dan hewan. Lokasi keberadaan ditandai dengan に.',
        examples: [
          { jp: 'つくえ の うえ に ほん が あります。', romaji: 'Tsukue no ue ni hon ga arimasu.', id: 'Di atas meja ada buku.' },
          { jp: 'きょうしつ に せんせい が います。', romaji: 'Kyoushitsu ni sensei ga imasu.', id: 'Di ruang kelas ada guru.' },
        ],
      },
    ],
    drills: [
      {
        id: 'gd-10-1',
        promptBefore: 'へや の なか に ねこ が ',
        promptAfter: '。',
        romajiHint: 'Heya no naka ni neko ga ___.',
        meaning: 'Di dalam kamar ada kucing.',
        options: ['います', 'あります', 'です', 'します'],
        answer: 'います',
        explain: 'ねこ (kucing) adalah makhluk hidup, jadi gunakan います (bukan あります).',
      },
    ],
  },
];

export const SENTENCE_BUILDERS: SentenceBuilderItem[] = [
  { id: 'sb-1', chapter: 1, meaning: 'Saya adalah orang Indonesia.', tokens: ['わたし', 'は', 'インドネシアじん', 'です'], romaji: 'Watashi wa Indoneshia-jin desu.', note: 'Pola Bab 1: Topik は Predikat です.' },
  { id: 'sb-2', chapter: 1, meaning: 'Saya bukan guru.', tokens: ['わたし', 'は', 'せんせい', 'じゃありません'], romaji: 'Watashi wa sensei ja arimasen.', note: 'Bentuk negatif kata benda memakai じゃありません.' },
  { id: 'sb-3', chapter: 1, meaning: 'Apakah Anda pelajar?', tokens: ['あなた', 'は', 'がくせい', 'です', 'か'], romaji: 'Anata wa gakusei desu ka.', note: 'Tambahkan か di akhir kalimat untuk bertanya.' },
  { id: 'sb-4', chapter: 2, meaning: 'Ini adalah buku bahasa Jepang.', tokens: ['これ', 'は', 'にほんご', 'の', 'ほん', 'です'], romaji: 'Kore wa nihongo no hon desu.', note: 'にほんご の ほん = buku bahasa Jepang.' },
  { id: 'sb-5', chapter: 2, meaning: 'Tas ini milik saya.', tokens: ['この', 'かばん', 'は', 'わたし', 'の', 'です'], romaji: 'Kono kaban wa watashi no desu.', note: 'この diikuti kata benda; わたしの = milik saya.' },
  { id: 'sb-6', chapter: 3, meaning: 'Toilet ada di sana.', tokens: ['トイレ', 'は', 'あそこ', 'です'], romaji: 'Toire wa asoko desu.', note: 'あそこ = di sana (jauh dari keduanya).' },
  { id: 'sb-7', chapter: 3, meaning: 'Payung ini berapa harganya?', tokens: ['この', 'かさ', 'は', 'いくら', 'です', 'か'], romaji: 'Kono kasa wa ikura desu ka.', note: 'いくらですか = berapa harganya?' },
  { id: 'sb-8', chapter: 4, meaning: 'Setiap pagi saya bangun jam 6.', tokens: ['まいあさ', 'ろくじ', 'に', 'おきます'], romaji: 'Maiasa roku-ji ni okimasu.', note: 'Jam spesifik memakai に; まいあさ tanpa に.' },
  { id: 'sb-9', chapter: 4, meaning: 'Kemarin saya belajar bahasa Jepang.', tokens: ['きのう', 'にほんご', 'を', 'べんきょうしました'], romaji: 'Kinou nihongo wo benkyou shimashita.', note: 'Lampau (kemarin) memakai akhiran ました.' },
  { id: 'sb-10', chapter: 5, meaning: 'Besok saya pergi ke sekolah naik sepeda.', tokens: ['あした', 'じてんしゃ', 'で', 'がっこう', 'へ', 'いきます'], romaji: 'Ashita jitensha de gakkou e ikimasu.', note: 'Transportasi で + Tujuan へ + いきます.' },
  { id: 'sb-11', chapter: 5, meaning: 'Saya pergi ke stasiun bersama teman.', tokens: ['ともだち', 'と', 'えき', 'へ', 'いきます'], romaji: 'Tomodachi to eki e ikimasu.', note: 'Orang と berarti "bersama".' },
  { id: 'sb-12', chapter: 6, meaning: 'Saya makan nasi di kantin.', tokens: ['しょくどう', 'で', 'ごはん', 'を', 'たべます'], romaji: 'Shokudou de gohan wo tabemasu.', note: 'Lokasi aksi で + Objek を + Kata kerja.' },
  { id: 'sb-13', chapter: 6, meaning: 'Maukah minum kopi bersama?', tokens: ['いっしょに', 'コーヒー', 'を', 'のみませんか'], romaji: 'Issho ni koohii wo nomimasen ka.', note: 'KK-ませんか digunakan untuk mengajak dengan sopan.' },
  { id: 'sb-14', chapter: 7, meaning: 'Saya makan nasi memakai sumpit.', tokens: ['はし', 'で', 'ごはん', 'を', 'たべます'], romaji: 'Hashi de gohan wo tabemasu.', note: 'Alat yang dipakai ditandai partikel で.' },
  { id: 'sb-15', chapter: 7, meaning: 'Saya belajar bahasa Jepang dari guru.', tokens: ['せんせい', 'に', 'にほんご', 'を', 'ならいます'], romaji: 'Sensei ni nihongo wo naraimasu.', note: 'Sumber belajar/pemberi memakai に.' },
  { id: 'sb-16', chapter: 8, meaning: 'Masakan Jepang itu enak.', tokens: ['にほん', 'の', 'りょうり', 'は', 'おいしい', 'です'], romaji: 'Nihon no ryouri wa oishii desu.', note: 'Kata sifat-い langsung diikuti です.' },
  { id: 'sb-17', chapter: 8, meaning: 'Kamar ini bersih dan tenang.', tokens: ['この', 'へや', 'は', 'きれい', 'です'], romaji: 'Kono heya wa kirei desu.', note: 'きれい adalah kata sifat-な.' },
  { id: 'sb-18', chapter: 9, meaning: 'Saya suka musik Jepang.', tokens: ['わたし', 'は', 'にほん', 'の', 'おんがく', 'が', 'すき', 'です'], romaji: 'Watashi wa Nihon no ongaku ga suki desu.', note: 'Objek dari すき memakai partikel が.' },
  { id: 'sb-19', chapter: 9, meaning: 'Saya sedikit mengerti bahasa Jepang.', tokens: ['にほんご', 'が', 'すこし', 'わかります'], romaji: 'Nihongo ga sukoshi wakarimasu.', note: 'Objek dari わかります memakai が.' },
  { id: 'sb-20', chapter: 10, meaning: 'Di atas meja ada buku.', tokens: ['つくえ', 'の', 'うえ', 'に', 'ほん', 'が', 'あります'], romaji: 'Tsukue no ue ni hon ga arimasu.', note: 'Benda mati (ほん) memakai あります.' },
  { id: 'sb-21', chapter: 10, meaning: 'Di ruang kelas ada guru.', tokens: ['きょうしつ', 'に', 'せんせい', 'が', 'います'], romaji: 'Kyoushitsu ni sensei ga imasu.', note: 'Orang (せんせい) memakai います.' },
];

export const KAIWA_SCENARIOS: KaiwaScenario[] = [
  {
    id: 'kaiwa-1',
    title: 'Perkenalan Diri (Jikoshoukai)',
    context: 'Hari pertama berkenalan dengan guru, teman, atau orang Jepang baru.',
    level: 'Bab 1 · Wajib Dasar',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Sensei (Wanita)',
        jp: 'おはようございます。はじめまして。わたしは たなか です。',
        ttsJp: 'おはようございます。はじめまして。私は田中です。',
        romaji: 'Ohayou gozaimasu. Hajimemashite. Watashi wa Tanaka desu.',
        id: 'Selamat pagi. Salam kenal. Saya Tanaka.',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'おはようございます。はじめまして。わたしは インドネシア から きました。',
        ttsJp: 'おはようございます。はじめまして。私はインドネシアから来ました。',
        romaji: 'Ohayou gozaimasu. Hajimemashite. Watashi wa Indoneshia kara kimashita.',
        id: 'Selamat pagi. Salam kenal. Saya datang dari Indonesia.',
      },
      {
        speaker: 'A',
        speakerName: 'Sensei (Wanita)',
        jp: 'にほんご の べんきょうは どう です か。',
        ttsJp: '日本語の勉強はどうですか。',
        romaji: 'Nihongo no benkyou wa dou desu ka.',
        id: 'Bagaimana belajar bahasa Jepangnya?',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'すこし むずかしい です が、とても たのしい です。どうぞ よろしく おねがいします。',
        ttsJp: '少し難しいですが、とても楽しいです。どうぞよろしくお願いします。',
        romaji: 'Sukoshi muzukashii desu ga, totemo tanoshii desu. Douzo yoroshiku onegaishimasu.',
        id: 'Sedikit sulit, tetapi sangat menyenangkan. Mohon bimbingannya.',
      },
    ],
  },
  {
    id: 'kaiwa-2',
    title: 'Di Ruang Kelas',
    context: 'Meminta sensei mengulang penjelasan dan merespons instruksi kelas dengan sopan.',
    level: 'Bab 0–2 · Kelas',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Sensei (Wanita)',
        jp: 'では、つぎ の ページ を よんで ください。',
        ttsJp: 'では、次のページを読んでください。',
        romaji: 'Dewa, tsugi no peeji wo yonde kudasai.',
        id: 'Kalau begitu, tolong baca halaman berikutnya.',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'すみません、せんせい。もう いちど おねがいします。',
        ttsJp: 'すみません、先生。もう一度お願いします。',
        romaji: 'Sumimasen, sensei. Mou ichido onegaishimasu.',
        id: 'Permisi, sensei. Tolong ulangi sekali lagi.',
      },
      {
        speaker: 'A',
        speakerName: 'Sensei (Wanita)',
        jp: 'はい。ごページ を よんで ください。わかりました か。',
        ttsJp: 'はい。5ページを読んでください。分かりましたか。',
        romaji: 'Hai. Go-peeji wo yonde kudasai. Wakarimashita ka.',
        id: 'Baik. Tolong baca halaman 5. Sudah mengerti?',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'はい、わかりました。ありがとうございます。',
        ttsJp: 'はい、分かりました。ありがとうございます。',
        romaji: 'Hai, wakarimashita. Arigatou gozaimasu.',
        id: 'Ya, saya mengerti. Terima kasih banyak.',
      },
    ],
  },
  {
    id: 'kaiwa-3',
    title: 'Wawancara Kerja / Sekolah (Mensetsu)',
    context: 'Pertanyaan umum penguji Jepang saat wawancara seleksi kerja, beasiswa, atau tokutei ginou.',
    level: 'Persiapan Wawancara',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Penguji (Wanita)',
        jp: 'しつれいします。おなまえ と しゅっしん を おねがいします。',
        ttsJp: '失礼します。お名前と出身をお願いします。',
        romaji: 'Shitsurei shimasu. Onamae to shusshin wo onegaishimasu.',
        id: 'Permisi. Tolong sebutkan nama dan daerah asal Anda.',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'はい。わたしは インドネシア から きました。まいにち にほんご を べんきょうしています。',
        ttsJp: 'はい。私はインドネシアから来ました。毎日日本語を勉強しています。',
        romaji: 'Hai. Watashi wa Indoneshia kara kimashita. Mainichi nihongo wo benkyou shite imasu.',
        id: 'Baik. Saya berasal dari Indonesia. Setiap hari saya belajar bahasa Jepang.',
      },
      {
        speaker: 'A',
        speakerName: 'Penguji (Wanita)',
        jp: 'どうして にほん で はたらきたい です か。',
        ttsJp: 'どうして日本で働きたいですか。',
        romaji: 'Doushite Nihon de hatarakitai desu ka.',
        id: 'Mengapa Anda ingin bekerja di Jepang?',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'にほん の ぎじゅつ を まなびたい です。いっしょうけんめい がんばります。',
        ttsJp: '日本の技術を学びたいです。一生懸命頑張ります。',
        romaji: 'Nihon no gijutsu wo manabitai desu. Isshoukenmei ganbarimasu.',
        id: 'Saya ingin mempelajari teknologi Jepang. Saya akan berusaha sekuat tenaga.',
      },
    ],
  },
  {
    id: 'kaiwa-4',
    title: 'Menanya Jadwal & Rutinitas',
    context: 'Berbincang dengan teman belajar soal jam bangun pagi dan makan siang di kantin.',
    level: 'Bab 4–6 · Harian',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Teman (Wanita)',
        jp: 'まいあさ なんじ に おきます か。',
        ttsJp: '毎朝何時に起きますか。',
        romaji: 'Maiasa nanji ni okimasu ka.',
        id: 'Setiap pagi kamu bangun jam berapa?',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'ごじはん に おきます。それから にほんご を べんきょうします。',
        ttsJp: '5時半に起きます。それから日本語を勉強します。',
        romaji: 'Go-ji han ni okimasu. Sorekara nihongo wo benkyou shimasu.',
        id: 'Saya bangun jam setengah 6. Setelah itu belajar bahasa Jepang.',
      },
      {
        speaker: 'A',
        speakerName: 'Teman (Wanita)',
        jp: 'すごい です ね！きょう いっしょに しょくどう で ごはん を たべませんか。',
        ttsJp: 'すごいですね！今日一緒に食堂でご飯を食べませんか。',
        romaji: 'Sugoi desu ne! Kyou issho ni shokudou de gohan wo tabemasen ka.',
        id: 'Hebat ya! Hari ini mau makan bersama di kantin?',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'ええ、いいですね。たべましょう！',
        ttsJp: 'ええ、いいですね。食べましょう！',
        romaji: 'Ee, ii desu ne. Tabemashou!',
        id: 'Ya, ide bagus. Ayo makan bersama!',
      },
    ],
  },
  {
    id: 'kaiwa-5',
    title: 'Belanja di Konbini Jepang',
    context: 'Menanyakan lokasi barang, harga, dan membayar di kasir minimarket.',
    level: 'Bab 3 · Harian',
    lines: [
      {
        speaker: 'A',
        speakerName: 'Kasir (Wanita)',
        jp: 'いらっしゃいませ！なにか おさがし です か。',
        ttsJp: 'いらっしゃいませ！何かお探しですか。',
        romaji: 'Irasshaimase! Nanika osagashi desu ka.',
        id: 'Selamat datang! Apakah ada yang sedang Anda cari?',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'すみません、おちゃは どこ です か。',
        ttsJp: 'すみません、お茶はどこですか。',
        romaji: 'Sumimasen, ocha wa doko desu ka.',
        id: 'Permisi, teh hijau ada di mana ya?',
      },
      {
        speaker: 'A',
        speakerName: 'Kasir (Wanita)',
        jp: 'あそこ です。みず の となり に あります。パン は ひゃくごじゅうえん です。',
        ttsJp: 'あそこです。水の隣にあります。パンは150円です。',
        romaji: 'Asoko desu. Mizu no tonari ni arimasu. Pan wa hyaku gojuu-en desu.',
        id: 'Di sebelah sana. Ada di sebelah air mineral. Rotinya 150 yen.',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'じゃ、おちゃ と パン を ください。ありがとうございます。',
        ttsJp: 'じゃ、お茶とパンをください。ありがとうございます。',
        romaji: 'Ja, ocha to pan wo kudasai. Arigatou gozaimasu.',
        id: 'Kalau begitu, tolong teh hijau dan roti ini. Terima kasih banyak.',
      },
    ],
  },
  {
    id: 'kaiwa-6',
    title: 'Menuju Stasiun & Arah',
    context: 'Bertanya arah stasiun dan naik kereta kepada warga lokal.',
    level: 'Bab 5 & 10 · Transportasi',
    lines: [
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'すみません、えきは どこ です か。',
        ttsJp: 'すみません、駅はどこですか。',
        romaji: 'Sumimasen, eki wa doko desu ka.',
        id: 'Permisi, stasiun ada di mana?',
      },
      {
        speaker: 'A',
        speakerName: 'Warga (Wanita)',
        jp: 'スーパー の まえ に あります。あるいて ごふん です。',
        ttsJp: 'スーパーの前にあります。歩いて5分です。',
        romaji: 'Suupaa no mae ni arimasu. Aruite go-fun desu.',
        id: 'Ada di depan supermarket. Jalan kaki 5 menit.',
      },
      {
        speaker: 'B',
        speakerName: 'Kamu (Pria)',
        jp: 'でんしゃ で とうきょう へ いきます。ありがとう ございます。',
        ttsJp: '電車で東京へ行きます。ありがとうございます。',
        romaji: 'Densha de Toukyou e ikimasu. Arigatou gozaimasu.',
        id: 'Saya akan pergi ke Tokyo naik kereta. Terima kasih banyak.',
      },
      {
        speaker: 'A',
        speakerName: 'Warga (Wanita)',
        jp: 'いいえ、どういたしまして。きをつけて ください。',
        ttsJp: 'いいえ、どういたしまして。気をつけてください。',
        romaji: 'Iie, dou itashimashite. Ki wo tsukete kudasai.',
        id: 'Sama-sama. Hati-hati di jalan ya.',
      },
    ],
  },
];

export const NIKKI_PROMPTS: NikkiPrompt[] = [
  {
    id: 'np-1',
    title: 'Perkenalan Diri (Jikoshoukai)',
    guide: 'Tulis nama, asal, hobi, dan alasanmu belajar bahasa Jepang (3–4 kalimat pendek).',
    starterJp: 'はじめまして。わたしは ___ です。インドネシア から きました。まいにち にほんご を べんきょうします。',
    starterMeaning: 'Salam kenal. Saya ___. Datang dari Indonesia. Setiap hari belajar bahasa Jepang.',
  },
  {
    id: 'np-2',
    title: 'Rutinitas Hari Ini',
    guide: 'Ceritakan jam berapa bangun, apa yang dimakan, dan jam berapa belajar.',
    starterJp: 'きょう ろくじ に おきました。あさ ごはん を たべました。いま ひらがな を れんしゅうします。',
    starterMeaning: 'Hari ini bangun jam 6. Makan sarapan pagi. Sekarang berlatih hiragana.',
  },
  {
    id: 'np-3',
    title: 'Makanan & Hal yang Disukai',
    guide: 'Gunakan pola 「〜が すき です」 dan kata sifat (おいしい, たのしい).',
    starterJp: 'わたしは にほん の りょうり が すき です。すし は とても おいしい です。',
    starterMeaning: 'Saya suka masakan Jepang. Sushi sangat enak.',
  },
  {
    id: 'np-4',
    title: 'Rencana Besok',
    guide: 'Gunakan kata waktu あした (besok), partikel へ (ke), dan bentuk ます.',
    starterJp: 'あした ともだち と としょかん へ いきます。そこで にほんご を べんきょうします。',
    starterMeaning: 'Besok pergi ke perpustakaan bersama teman. Di sana belajar bahasa Jepang.',
  },
];

export const NIKKI_QUICK_PHRASES = [
  { jp: 'きょう', label: 'hari ini' },
  { jp: 'きのう', label: 'kemarin' },
  { jp: 'あした', label: 'besok' },
  { jp: 'わたしは ', label: 'saya (topik)' },
  { jp: 'を べんきょうしました。', label: 'telah belajar' },
  { jp: 'を たべました。', label: 'telah makan' },
  { jp: 'へ いきました。', label: 'telah pergi ke' },
  { jp: 'が すき です。', label: 'suka...' },
  { jp: 'とても たのしかった です。', label: 'sangat menyenangkan' },
  { jp: 'すこし むずかしい です。', label: 'sedikit sulit' },
];
