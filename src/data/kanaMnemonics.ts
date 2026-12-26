// Jembatan Keledai (Visual Mnemonics) Bahasa Indonesia untuk 46 Hiragana Dasar & 46 Katakana Dasar
// Dirancang khusus agar pemula dari nol cepat hafal bentuk & pembeda huruf mirip

export const KANA_MNEMONICS: Record<string, string> = {
  // ===== HIRAGANA DASAR (46) =====
  'あ': 'Ada huruf "a" kecil melingkar di bagian bawah, seperti Apel yang tertusuk panah silang.',
  'い': 'Dua garis melengkung bersebelahan seperti dua huruf "i" (atau dua belut/ikan yang berenang).',
  'う': 'Seperti huruf "U" miring yang memakai topi kecil di atasnya.',
  'え': 'Seperti orang yang berlari penuh Energi sambil mengayunkan kaki.',
  'お': 'Huruf "o" melingkar di bawah dengan titik kecil di kanan atas seperti Orang main golf.',

  'か': 'Seperti pisau/pedang yang memotong (Cut → Ka) dengan satu percikan kecil di kanan.',
  'き': 'Bentuk Kunci kuno (Key → Ki) yang punya dua gerigi di atas dan pegangan melengkung di bawah. Di font cetak bagian bawahnya sering menyambung, tapi saat ditulis tangan selalu terpisah (4 goresan).',
  'く': 'Bentuk paruh burung Kuku yang terbuka mengarah ke kiri (seperti tanda "<").',
  'け': 'Garis kiri berdiri tegak, kanan seperti tanda "+" — bayangkan tong Kayu/Keg atau gerbang.',
  'こ': 'Dua garis horizontal atas-bawah seperti dua koin/Koi yang berenang sejajar.',

  'さ': 'Mirip "き (ki)" tapi cuma punya SATU garis atas — seperti orang tersenyum Sapa. Sama seperti き, bagian bawahnya terpisah saat ditulis tangan (3 goresan).',
  'し': 'Bentuk kail pancing atau rambut panjang wanita (She → Shi) melengkung ke kanan.',
  'す': 'Ada simpul melingkar di tengah seperti ayunan (Swing → Su) yang terikat di atas.',
  'せ': 'Seperti mulut yang berteriak "Se!" atau orang duduk di kursi.',
  'そ': 'Zig-zag turun lalu melengkung seperti jahitan (Sew → So) benang.',

  'た': 'Terlihat jelas seperti huruf "t" di kiri dan "こ (co)" di kanan → "ta" (taco!).',
  'ち': 'Mirip angka "5" — ingat angka 5 jari membentuk pose "Cheese!" (Chi).',
  'つ': 'Seperti ombak besar Tsunami (Tsu) yang menggulung ke kanan.',
  'て': 'Bentuknya persis seperti huruf "T" melengkung atau telapak Tangan (Te = tangan).',
  'と': 'Seperti duri (Thorn → To) yang menancap di jari kaki melengkung.',

  'な': 'Salib di kiri atas, lalu garis miring & simpul di kanan — bayangkan Nanas / ikatan simpul.',
  'に': 'Satu garis di kiri + dua garis sejajar di kanan ("ni" artinya angka 2 dalam bahasa Jepang!).',
  'ぬ': 'Ada simpul tambahan di ujung kanan seperti Mi (Noodle → Nu) yang melilit sumpit.',
  'ね': 'Seperti kucing (Neko → Ne) dengan ekor melingkar di ujung bawah kanan.',
  'の': 'Satu goresan melingkar seperti rambu "No!" (dilarang) atau gulungan nori.',

  'は': 'Garis kiri + bentuk seperti huruf "h" kecil berekor simpul di kanan → "Ha!".',
  'ひ': 'Bentuk senyum lebar "Hi-hi-hi!" atau kantong melengkung.',
  'ふ': 'Seperti puncak Gunung Fuji (Fu) di tengah dengan awan di kiri-kanannya.',
  'へ': 'Bentuk atap rumah / gunung sederhana seperti senyum tipis "He".',
  'ほ': 'Mirip "は (ha)" tapi punya DUA garis datar di atas seperti topi dua lapis ("Ho-ho-ho!").',

  'ま': 'Seperti tiang layar (Mast → Ma) dengan dua palang horizontal dan tali simpul di bawah.',
  'み': 'Terlihat seperti angka "21" bersambung — ingat usia 21 tahun ("Mi" / diriku).',
  'む': 'Seperti wajah sapi melenguh "Muu..." lengkap dengan tanduk kecil di kanan atas.',
  'め': 'Mirip "ぬ (nu)" tapi TANPA simpul di ujung — bentuk Mata (Me = mata dalam bahasa Jepang).',
  'も': 'Kail pancing dengan dua umpan garis datar — menangkap ikan lebih banyak (More → Mo).',

  'や': 'Seperti kepala Yak (kerbau berbulu) bertanduk dan berjanggut panjang ke bawah.',
  'ゆ': 'Seperti ikan unik (Yu) berenang menghadap kiri dengan sirip vertikal menembus badan.',
  'よ': 'Garis tegak dengan satu tangan kanan dan lingkaran bawah seperti orang bermain Yoyo.',

  'ら': 'Mirip angka "5" yang santai bersandar seperti kelinci (Rabbit → Ra).',
  'り': 'Dua garis vertikal (kanan lebih panjang) seperti alang-alang di pinggir sungai (River → Ri). Di font cetak komputer sering tampak menyambung, tapi tulisan tangan standarnya selalu 2 goresan terpisah.',
  'る': 'Mirip angka "3" yang punya simpul melingkar di ujung bawah (seperti batu permata Ruby → Ru).',
  'れ': 'Mirip "ね (ne)" tapi ujung kanannya terbuka menjuntai keluar — seperti orang lelah (Rebah → Re).',
  'ろ': 'Mirip "る (ru)" (angka 3) tapi TANPA simpul di bawah — jalanan polos (Road → Ro).',

  'わ': 'Mirip "れ (re)" tapi ujung kanannya melengkung masuk ke dalam seperti angsa putih (Swan → Wa).',
  'を': 'Orang melompat ke dalam lubang huruf "c" sambil berteriak "Wooo!".',
  'ん': 'Bentuknya persis seperti huruf "n" latin sambung!',

  // ===== KATAKANA DASAR (46) =====
  'ア': 'Seperti kapak (Axe → A) atau huruf "A" miring.',
  'イ': 'Seperti tiang penyangga lukisan (Easel → I) yang berdiri tegak.',
  'ウ': 'Mirip Hiragana "う (u)" versi sudut tajam kaku.',
  'エ': 'Bentuknya persis seperti huruf kapital "I" / balok besi Elevator (E).',
  'オ': 'Seperti penyanyi Opera berpose satu tangan terentang dan satu kaki diangkat.',

  'カ': 'Persis Hiragana "か (ka)" versi tajam tanpa titik di kanan!',
  'キ': 'Bagian atas kunci dari Hiragana "き (ki)" — dua garis gerigi miring.',
  'ク': 'Seperti topi koki (Cook → Ku) yang runcing di kiri.',
  'ケ': 'Terlihat seperti huruf "K" besar yang miring ke kanan → Ke!',
  'コ': 'Bentuk sudut kotak (Corner → Ko) terbuka di sisi kiri.',

  'サ': 'Seperti dua tiang pagar dengan satu palang atas (Sawah / Sate → Sa).',
  'シ': 'TIPS MIRIP: Dua titik di kiri tersusun VERTIKAL dan garis panjang naik dari BAWAH ke kanan atas (seperti wajah tersenyum "Shi").',
  'ス': 'Seperti orang meluncur cepat (Ski / Slide → Su) dengan dua kaki terbuka.',
  'セ': 'Mirip Hiragana "せ (se)" yang disederhanakan hanya dengan 2 goresan tegas.',
  'ソ': 'TIPS MIRIP: Satu titik di atas dan garis panjang turun dari ATAS ke kiri bawah (bandingkan dengan ン yang naik dari bawah!).',

  'タ': 'Mirip "ク (ku)" ditambah satu garis miring di tengah — seperti kulit Taco (Ta).',
  'チ': 'Seperti pemandu sorak (Cheerleader → Chi) sedang berdiri dengan tangan terentang.',
  'ツ': 'TIPS MIRIP: Dua titik di ATAS sejajar horizontal dan garis panjang TURUN dari atas ke kiri bawah (beda arah dengan シ!).',
  'テ': 'Seperti tiang telepon / meja (Table → Te) dengan atap datar.',
  'ト': 'Seperti tiang totem (Totem → To) dengan satu cabang mengarah ke kanan.',

  'ナ': 'Seperti pisau/salib (Knife → Na) dengan gagang melengkung ke kiri bawah.',
  'ニ': 'Dua garis datar = angka 2 ("Ni" dalam bahasa Jepang!).',
  'ヌ': 'Seperti sumpit menyilang menyendok mi (Noodle → Nu).',
  'ネ': 'Seperti sarang (Nest → Ne) di atas dahan pohon.',
  'ノ': 'Satu garis miring tunggal seperti coretan tanda "No" (dilarang).',

  'ハ': 'Dua garis miring terbuka ke bawah seperti kumis atau atap tenda ("Ha!").',
  'ヒ': 'Seperti huruf "h" terbalik atau orang membungkuk hormat (He → Hi).',
  'フ': 'Satu sudut siku tajam seperti paruh burung hantu / bendera tertiup angin ("Fu").',
  'ヘ': 'Bentuknya SAMA PERSIS dengan Hiragana "へ (he)"!',
  'ホ': 'Seperti salib suci (Holy → Ho) dengan dua titik penyeimbang di kiri-kanan bawah.',

  'マ': 'Seperti dada / sudut tajam mulut "Mama!" yang menghadap ke kanan bawah.',
  'ミ': 'Tiga garis miring sejajar seperti kumis kucing ("Miau" → Mi).',
  'ム': 'Seperti wajah sapi segitiga melenguh ("Muu").',
  'メ': 'Garis panjang melengkung disilang garis pendek seperti tanda "X" di surat (Mail → Me).',
  'モ': 'Mirip Hiragana "も (mo)" tapi versi tegak kaku dengan dua palang datar.',

  'ヤ': 'Versi sudut tajam dari Hiragana "や (ya)" tanpa titik kanan.',
  'ユ': 'Seperti pipa kapal selam (U-boat → Yu) yang muncul di permukaan air.',
  'ヨ': 'Bentuknya seperti huruf "E" terbalik — ingat "Yo!" dengan 3 garis datar.',

  'ラ': 'Seperti piala / kursi santai (Lounge / Relax → Ra) dengan garis pendek di atas.',
  'リ': 'Mirip Hiragana "り (ri)" — dua garis vertikal berdampingan (kanan lebih panjang melengkung).',
  'ル': 'Dua garis seperti akar pohon (Root → Ru) dengan ujung kanan melengkung naik.',
  'レ': 'Satu goresan tajam membentuk sudut lancip seperti silet (Razor → Re).',
  'ロ': 'Kotak persegi tertutup seperti jalan memutar / mulut (Road / Box → Ro).',

  'ワ': 'Seperti gelas anggur (Wine → Wa) persegi tanpa kaki.',
  'ヲ': 'Dua garis datar di atas + lengkungan turun — bunyinya "Wo / O".',
  'ン': 'TIPS MIRIP: Satu titik di kiri dan garis panjang NAIK dari bawah ke kanan atas (lawan arah dari ソ yang turun dari atas!).',
};
