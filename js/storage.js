/* Lapisan penyimpanan LocalStorage dan data demo LKP Binar Komputer Tegal */
(function () {
  'use strict';

  const DB_KEY = 'binar_lms_db_v1';
  const SESSION_KEY = 'binar_lms_session';
  const NOTIF_PREFIX = 'binar_lms_notif_';

  function buildSeed() {
    const now = new Date();
    const YEAR = now.getFullYear();

    function iso(daysAgo, hour, minute) {
      const d = new Date(now);
      d.setDate(d.getDate() - (daysAgo || 0));
      d.setHours(hour == null ? 9 : hour, minute == null ? 0 : minute, 0, 0);
      return d.toISOString();
    }
    function hoursAgo(h) {
      return new Date(now.getTime() - h * 3600 * 1000).toISOString();
    }
    function comp(lessonId, daysAgo, hour) {
      return { lessonId: lessonId, completedAt: iso(daysAgo, hour == null ? 19 : hour) };
    }

    const categories = [
      { id: 'cat-office', name: 'Aplikasi Perkantoran', icon: 'briefcase', color: '#2563EB', description: 'Kuasai Word, Excel, dan PowerPoint untuk pekerjaan administrasi yang cepat dan rapi.' },
      { id: 'cat-design', name: 'Desain Grafis', icon: 'palette', color: '#7C3AED', description: 'Belajar membuat poster, konten media sosial, dan materi promosi yang menarik.' },
      { id: 'cat-web', name: 'Web Development', icon: 'code', color: '#0EA5E9', description: 'Bangun halaman web modern dengan HTML, CSS, dan JavaScript dari dasar.' },
      { id: 'cat-network', name: 'Jaringan & IT Support', icon: 'network', color: '#0D9488', description: 'Siapkan keterampilan merakit, mengonfigurasi, dan merawat jaringan komputer.' },
      { id: 'cat-marketing', name: 'Digital Marketing', icon: 'megaphone', color: '#EA580C', description: 'Rancang strategi konten dan iklan digital untuk menjangkau audiens yang tepat.' }
    ];

    const users = [
      { id: 'u-admin', name: 'Rina Kusuma, S.Kom.', email: 'admin@binarkomputer.sch.id', password: 'admin123', role: 'admin', phone: '0828-1122-3301', status: 'Aktif', joinedAt: iso(420, 8), title: 'Administrator Lembaga', isDemo: true },
      { id: 'u-inst-1', name: 'Andi Prasetyo, S.Kom.', email: 'andi@binarkomputer.sch.id', password: 'instruktur123', role: 'instructor', phone: '0812-2745-8810', status: 'Aktif', joinedAt: iso(380, 8), title: 'Instruktur Aplikasi Perkantoran & Web', bio: 'Berpengalaman lebih dari 8 tahun mengajar Microsoft Office dan pengembangan web. Fokus pada pembelajaran berbasis proyek nyata.', isDemo: true },
      { id: 'u-inst-2', name: 'Sari Wulandari, M.Kom.', email: 'sari@binarkomputer.sch.id', password: 'instruktur123', role: 'instructor', phone: '0813-9022-7745', status: 'Aktif', joinedAt: iso(350, 8), title: 'Instruktur Desain, Jaringan & Digital Marketing', bio: 'Praktisi desain digital dan jaringan komputer yang senang membantu siswa membangun portofolio sejak pertemuan pertama.', isDemo: true },
      { id: 'u-student-1', name: 'Rizky Ramadhan', email: 'rizky@siswa.binarkomputer.sch.id', password: 'siswa123', role: 'student', phone: '0857-2210-4412', status: 'Aktif', joinedAt: iso(160, 10), title: 'Siswa', isDemo: true },
      { id: 'u-student-2', name: 'Nabila Putri', email: 'nabila@siswa.binarkomputer.sch.id', password: 'siswa123', role: 'student', phone: '0858-7731-2098', status: 'Aktif', joinedAt: iso(140, 10), title: 'Siswa', isDemo: true },
      { id: 'u-student-3', name: 'Fajar Nugroho', email: 'fajar@siswa.binarkomputer.sch.id', password: 'siswa123', role: 'student', phone: '0821-3344-9087', status: 'Aktif', joinedAt: iso(120, 10), title: 'Siswa', isDemo: true },
      { id: 'u-student-4', name: 'Intan Permata', email: 'intan@siswa.binarkomputer.sch.id', password: 'siswa123', role: 'student', phone: '0838-6612-1170', status: 'Aktif', joinedAt: iso(100, 10), title: 'Siswa', isDemo: true },
      { id: 'u-student-5', name: 'Dimas Saputra', email: 'dimas@siswa.binarkomputer.sch.id', password: 'siswa123', role: 'student', phone: '0895-1200-7781', status: 'Aktif', joinedAt: iso(85, 10), title: 'Siswa', isDemo: true }
    ];

    const courses = [
      {
        id: 'course-office', slug: 'microsoft-office-administrasi-perkantoran', title: 'Microsoft Office & Administrasi Perkantoran', categoryId: 'cat-office', instructorId: 'u-inst-1',
        level: 'Pemula', duration: '8 Minggu', price: 450000, status: 'Aktif', rating: 4.9, thumbnail: 'assets/images/course-office.svg',
        description: 'Kuasai Word, Excel, dan PowerPoint untuk membuat dokumen, mengolah data, dan presentasi kerja yang profesional.',
        longDescription: 'Program ini dirancang untuk Anda yang ingin bekerja lebih cepat dan rapi dengan Microsoft Office. Pembelajaran dimulai dari pengaturan dokumen Word, dilanjutkan dengan rumus dan pengolahan data Excel, lalu ditutup dengan presentasi PowerPoint yang meyakinkan. Setiap pertemuan berisi praktik langsung dan studi kasus administrasi perkantoran.',
        outcomes: ['Membuat surat resmi dan mail merge di Microsoft Word', 'Mengolah data serta laporan dengan rumus Excel', 'Membuat grafik dan tabel interaktif', 'Menyusun presentasi profesional di PowerPoint'],
        scheduleDay: 'Senin & Rabu', scheduleTime: '16.00 - 17.30 WIB', scheduleMode: 'Tatap Muka', room: 'Lab Komputer 1', createdAt: iso(300, 9)
      },
      {
        id: 'course-design', slug: 'desain-grafis-photoshop-canva', title: 'Desain Grafis dengan Photoshop & Canva', categoryId: 'cat-design', instructorId: 'u-inst-2',
        level: 'Pemula', duration: '10 Minggu', price: 550000, status: 'Aktif', rating: 4.8, thumbnail: 'assets/images/course-design.svg',
        description: 'Belajar merancang poster, konten media sosial, dan materi promosi menggunakan Canva dan Adobe Photoshop.',
        longDescription: 'Kursus ini menggabungkan dasar teori desain dengan praktik tools populer. Anda akan memahami prinsip warna dan tipografi, membuat aset promosi di Canva, lalu mengasah kemampuan editing di Photoshop untuk kebutuhan yang lebih kompleks. Hasil akhir berupa portofolio desain siap pakai.',
        outcomes: ['Menerapkan prinsip desain, warna, dan tipografi', 'Membuat poster dan konten media sosial di Canva', 'Menguasai layer, seleksi, dan masking di Photoshop', 'Melakukan retouching foto produk untuk promosi'],
        scheduleDay: 'Selasa & Kamis', scheduleTime: '15.30 - 17.00 WIB', scheduleMode: 'Tatap Muka', room: 'Lab Desain', createdAt: iso(290, 9)
      },
      {
        id: 'course-web', slug: 'dasar-pemrograman-web', title: 'Dasar Pemrograman Web (HTML, CSS, JavaScript)', categoryId: 'cat-web', instructorId: 'u-inst-1',
        level: 'Pemula', duration: '12 Minggu', price: 650000, status: 'Aktif', rating: 4.9, thumbnail: 'assets/images/course-web.svg',
        description: 'Bangun website responsif dari nol dengan HTML, CSS, dan JavaScript, lalu publikasikan portofolio online Anda.',
        longDescription: 'Program pemrograman web ini cocok untuk pemula yang ingin memahami cara kerja website. Anda akan menulis struktur halaman dengan HTML, mempercantik tampilan menggunakan CSS, serta menambahkan interaksi dengan JavaScript. Di akhir program, Anda membangun website portofolio pribadi yang responsif.',
        outcomes: ['Menyusun struktur halaman dengan HTML semantik', 'Membuat tampilan responsif dengan Flexbox dan media query', 'Mengelola interaksi sederhana memakai JavaScript dan DOM', 'Membangun dan memublikasikan website portofolio'],
        scheduleDay: 'Sabtu', scheduleTime: '09.00 - 12.00 WIB', scheduleMode: 'Tatap Muka', room: 'Lab Komputer 2', createdAt: iso(280, 9)
      },
      {
        id: 'course-network', slug: 'teknisi-jaringan-komputer-troubleshooting', title: 'Teknisi Jaringan Komputer & Troubleshooting', categoryId: 'cat-network', instructorId: 'u-inst-2',
        level: 'Menengah', duration: '8 Minggu', price: 700000, status: 'Aktif', rating: 4.8, thumbnail: 'assets/images/course-network.svg',
        description: 'Pelajari instalasi, konfigurasi, dan perawatan jaringan komputer termasuk dasar MikroTik RouterOS.',
        longDescription: 'Kursus ini membekali Anda dengan keterampilan teknis yang dibutuhkan teknisi jaringan. Materi mencakup topologi, pengalamatan IP, crimping kabel UTP, konfigurasi dasar MikroTik, manajemen bandwidth, hingga langkah sistematis mendiagnosa gangguan jaringan.',
        outcomes: ['Memahami topologi dan perangkat jaringan komputer', 'Mengonfigurasi IP address, gateway, dan DHCP', 'Membuat kabel UTP lurus dan crossover dengan benar', 'Melakukan troubleshooting jaringan secara sistematis'],
        scheduleDay: 'Jumat & Sabtu', scheduleTime: '16.00 - 18.00 WIB', scheduleMode: 'Tatap Muka', room: 'Lab Jaringan', createdAt: iso(270, 9)
      },
      {
        id: 'course-digital', slug: 'digital-marketing-content-creation', title: 'Digital Marketing & Content Creation', categoryId: 'cat-marketing', instructorId: 'u-inst-2',
        level: 'Pemula', duration: '6 Minggu', price: 400000, status: 'Aktif', rating: 4.7, thumbnail: 'assets/images/course-digital.svg',
        description: 'Susun strategi konten, tulis copywriting yang menjual, dan jalankan iklan digital untuk mengembangkan bisnis.',
        longDescription: 'Belajar pemasaran digital secara praktis mulai dari mengenali audiens, merencanakan kalender konten, menulis copywriting, hingga menjalankan dan mengevaluasi iklan di Meta dan TikTok. Cocok untuk pemilik usaha, admin media sosial, maupun kreator konten pemula.',
        outcomes: ['Menentukan persona dan target audiens yang tepat', 'Menyusun kalender konten media sosial', 'Menulis copywriting dengan formula AIDA', 'Membaca metrik kampanye dan mengoptimalkan iklan'],
        scheduleDay: 'Rabu & Jumat', scheduleTime: '19.00 - 20.30 WIB', scheduleMode: 'Online', room: 'Zoom Meeting', createdAt: iso(260, 9)
      }
    ];

    const modules = [
      { id: 'mod-office-1', courseId: 'course-office', title: 'Microsoft Word untuk Dokumen Profesional', order: 1 },
      { id: 'mod-office-2', courseId: 'course-office', title: 'Microsoft Excel untuk Data dan Laporan', order: 2 },
      { id: 'mod-office-3', courseId: 'course-office', title: 'Presentasi Profesional dengan PowerPoint', order: 3 },
      { id: 'mod-design-1', courseId: 'course-design', title: 'Dasar Desain Grafis & Canva', order: 1 },
      { id: 'mod-design-2', courseId: 'course-design', title: 'Adobe Photoshop untuk Desain Digital', order: 2 },
      { id: 'mod-web-1', courseId: 'course-web', title: 'Struktur Halaman dengan HTML', order: 1 },
      { id: 'mod-web-2', courseId: 'course-web', title: 'Styling dengan CSS', order: 2 },
      { id: 'mod-web-3', courseId: 'course-web', title: 'Interaksi dengan JavaScript', order: 3 },
      { id: 'mod-network-1', courseId: 'course-network', title: 'Dasar Jaringan Komputer', order: 1 },
      { id: 'mod-network-2', courseId: 'course-network', title: 'Konfigurasi dan Troubleshooting', order: 2 },
      { id: 'mod-digital-1', courseId: 'course-digital', title: 'Strategi Konten Digital', order: 1 },
      { id: 'mod-digital-2', courseId: 'course-digital', title: 'Produksi Konten dan Iklan', order: 2 }
    ];

    const V = 'assets/videos/demo-lesson.mp4';
    const lessons = [
      /* ===== Microsoft Office ===== */
      {
        id: 'les-office-1', courseId: 'course-office', moduleId: 'mod-office-1', order: 1, type: 'material', duration: '10 menit',
        title: 'Mengenal Antarmuka dan Pengaturan Halaman Word',
        content: '## Tujuan Pembelajaran\nSetelah mempelajari materi ini, Anda mampu mengenali bagian utama Microsoft Word dan mengatur halaman dokumen dengan rapi.\n\n## Bagian Utama Microsoft Word\nQuick Access Toolbar berisi perintah yang sering dipakai, seperti Simpan dan Cetak. Ribbon menyimpan seluruh tab perintah, sedangkan area dokumen adalah tempat Anda menulis. Di bagian bawah jendela terdapat Status Bar yang menampilkan jumlah halaman dan kata.\n\n## Mengatur Halaman\n- Buka tab Layout, lalu pilih Margins untuk menentukan batas tepi halaman.\n- Gunakan Orientation untuk memilih posisi portrait atau landscape.\n- Atur ukuran kertas melalui Size, misalnya A4.\n- Gunakan Page Break agar bab baru dimulai di halaman berikutnya.\n\n## Latihan\nBuat dokumen satu halaman dengan margin kiri 3 cm serta margin atas, kanan, dan bawah 2,5 cm. Simpan dengan nama Latihan_Word_NamaAnda.docx.'
      },
      {
        id: 'les-office-2', courseId: 'course-office', moduleId: 'mod-office-1', order: 2, type: 'video', duration: '12 menit', videoUrl: V,
        title: 'Format Teks, Paragraf, dan Styles', videoNote: 'Video demo: perhatikan cara menerapkan Heading dan mengatur spasi paragraf.',
        content: '## Ringkasan Video\n- Gunakan Styles seperti Heading 1, Heading 2, dan Normal agar format dokumen konsisten.\n- Atur perataan paragraf melalui tab Home: rata kiri, tengah, kanan, atau justify.\n- Gunakan Line Spacing 1,15 atau 1,5 untuk dokumen resmi.\n- Format Painter membantu menyalin format ke bagian lain dengan cepat.\n\n## Latihan Mandiri\nTerapkan Heading 1 pada judul, Heading 2 pada setiap subjudul, dan spasi 1,5 pada seluruh paragraf. Bandingkan hasilnya dengan dokumen yang diformat manual.'
      },
      {
        id: 'les-office-3', courseId: 'course-office', moduleId: 'mod-office-1', order: 3, type: 'material', duration: '15 menit',
        title: 'Membuat Surat Resmi dan Mail Merge',
        content: '## Struktur Surat Resmi\nSurat resmi yang baik memuat kepala surat, nomor surat, tanggal, alamat tujuan, salam pembuka, isi surat, salam penutup, serta nama dan tanda tangan pengirim.\n\n## Langkah Mail Merge\n- Siapkan sumber data di Excel, misalnya kolom Nama, Alamat, dan Perusahaan.\n- Buat dokumen utama di Word, lalu pilih tab Mailings dan Start Mail Merge.\n- Pilih Select Recipients, kemudian hubungkan ke file Excel.\n- Tempatkan Insert Merge Field pada posisi yang diinginkan.\n- Gunakan Preview Results untuk memeriksa data, lalu Finish & Merge.\n\n## Tips Penting\nPastikan baris pertama data Excel berisi nama kolom dan tidak ada sel kosong di tengah data. Simpan dokumen utama agar dapat digunakan kembali.'
      },
      {
        id: 'les-office-4', courseId: 'course-office', moduleId: 'mod-office-2', order: 1, type: 'video', duration: '14 menit', videoUrl: V,
        title: 'Dasar Rumus dan Fungsi Excel', videoNote: 'Video demo: ikuti langkah menulis rumus, menggunakan AutoFill, dan mengunci referensi sel.',
        content: '## Ringkasan Video\nSetiap rumus Excel selalu diawali tanda sama dengan (=). Sel adalah satu kotak data, sedangkan range adalah kumpulan sel seperti A1:A10.\n\n## Fungsi yang Wajib Dikuasai\n- SUM untuk menjumlahkan, contoh =SUM(B2:B10).\n- AVERAGE untuk menghitung rata-rata.\n- COUNT untuk menghitung banyak data angka.\n- MAX dan MIN untuk mencari nilai tertinggi dan terendah.\n\n## Referensi Relatif dan Absolut\nReferensi relatif seperti B2 akan berubah saat rumus disalin. Tambahkan tanda dolar menjadi $B$2 agar referensi tidak berubah. AutoFill mempercepat penyalinan rumus ke bawah.\n\n## Mengenali Error\n#DIV/0! muncul saat pembagian dengan nol, sedangkan #VALUE! muncul saat operasi memakai tipe data yang salah.'
      },
      {
        id: 'les-office-5', courseId: 'course-office', moduleId: 'mod-office-2', order: 2, type: 'material', duration: '12 menit',
        title: 'Mengolah Data dengan Tabel dan Filter',
        content: '## Mengubah Range Menjadi Tabel\nPilih data lalu tekan Ctrl+T atau klik Format as Table di tab Home. Tabel memudahkan pengurutan, penyaringan, dan penambahan baris baru.\n\n## Sort dan Filter\n- Gunakan Sort A-Z atau Z-A pada kolom tertentu.\n- Aktifkan Filter untuk menampilkan data berdasarkan kriteria, misalnya kota atau nilai minimum.\n- Gunakan Freeze Panes agar baris judul tetap terlihat ketika data digulir.\n\n## Conditional Formatting\nFitur ini memberi warna otomatis pada sel yang memenuhi aturan. Contohnya, sorot nilai di bawah KKM dengan warna merah agar mudah terlihat.\n\n## Latihan\nBuat tabel data nilai 10 siswa, urutkan dari nilai tertinggi, lalu tampilkan hanya siswa dengan nilai di atas 80.'
      },
      {
        id: 'les-office-6', courseId: 'course-office', moduleId: 'mod-office-2', order: 3, type: 'material', duration: '10 menit',
        title: 'Membuat Laporan dengan Grafik',
        content: '## Memilih Jenis Grafik\n- Column Chart cocok untuk membandingkan nilai antarkategori.\n- Line Chart cocok untuk menunjukkan tren dari waktu ke waktu.\n- Pie Chart cocok untuk melihat proporsi, tetapi sebaiknya tidak lebih dari lima potongan data.\n\n## Langkah Membuat Grafik\n- Pilih range data yang akan divisualisasikan.\n- Buka tab Insert, lalu pilih jenis grafik yang diinginkan.\n- Beri judul grafik dan label sumbu yang jelas.\n- Ubah warna seri data melalui Chart Design agar sesuai identitas laporan.\n\n## Tips Laporan Profesional\nLetakkan satu pesan utama di judul grafik, misalnya Penjualan Maret Meningkat 18%. Hindari terlalu banyak warna dan garis bantu yang tidak perlu.'
      },
      {
        id: 'les-office-7', courseId: 'course-office', moduleId: 'mod-office-3', order: 1, type: 'video', duration: '11 menit', videoUrl: V,
        title: 'Menyusun Slide yang Efektif', videoNote: 'Video demo: pelajari cara memilih layout dan menjaga konsistensi desain slide.',
        content: '## Prinsip Slide Efektif\n- Satu slide untuk satu gagasan utama.\n- Maksimal enam poin singkat, masing-masing tidak lebih dari dua baris.\n- Gunakan teks besar dan kontras yang cukup agar terbaca dari kursi belakang.\n- Lengkapi data dengan visual: grafik, ikon, atau foto berkualitas.\n\n## Menggunakan Slide Master\nMelalui View > Slide Master, Anda dapat mengatur font, warna, dan posisi logo untuk seluruh slide sekaligus. Konsistensi ini membuat presentasi terlihat profesional.\n\n## Latihan\nUbah satu laporan teks panjang menjadi tiga slide: masalah, temuan utama, dan rekomendasi.'
      },
      {
        id: 'les-office-8', courseId: 'course-office', moduleId: 'mod-office-3', order: 2, type: 'material', duration: '9 menit',
        title: 'Animasi, Transisi, dan Presentasi Akhir',
        content: '## Transisi dan Animasi\nTransisi adalah efek perpindahan antarslide, sedangkan animasi mengatur kemunculan objek di dalam slide. Gunakan secukupnya: satu jenis transisi sederhana dan animasi yang membantu urutan penjelasan.\n\n## Sebelum Tampil\n- Periksa ejaan dengan F7.\n- Simpan cadangan file di flashdisk dan cloud.\n- Uji presentasi di perangkat yang akan digunakan.\n- Tekan F5 untuk memulai dari awal atau Shift+F5 dari slide aktif.\n\n## Tips Presentasi\nBicaralah kepada audiens, bukan ke layar. Gunakan slide sebagai penanda, bukan naskah lengkap. Tutup dengan ringkasan dan ajakan tindak lanjut yang jelas.'
      },

      /* ===== Desain Grafis ===== */
      {
        id: 'les-design-1', courseId: 'course-design', moduleId: 'mod-design-1', order: 1, type: 'material', duration: '12 menit',
        title: 'Prinsip Desain, Warna, dan Tipografi',
        content: '## Empat Prinsip Dasar\n- Hierarchy: atur ukuran dan posisi agar mata tahu apa yang dibaca lebih dulu.\n- Contrast: bedakan elemen penting melalui warna, ukuran, atau ketebalan huruf.\n- Alignment: sejajarkan elemen pada garis yang sama agar rapi.\n- Proximity: dekatkan elemen yang berkaitan dan beri jarak antarkelompok informasi.\n\n## Memilih Warna\nGunakan aturan 60-30-10: warna dominan 60%, warna pendukung 30%, dan warna aksen 10%. Pastikan kontras teks dan latar cukup tinggi.\n\n## Tipografi\nGunakan maksimal dua jenis font: satu untuk judul dan satu untuk isi. Untuk poster, judul boleh besar dan tebal, sedangkan teks informasi harus tetap mudah dibaca.\n\n## Latihan\nPilih satu poster di internet, lalu identifikasi hierarchy, kontras, dan palet warnanya.'
      },
      {
        id: 'les-design-2', courseId: 'course-design', moduleId: 'mod-design-1', order: 2, type: 'video', duration: '10 menit', videoUrl: V,
        title: 'Mengenal Canva dan Alur Kerja Desain', videoNote: 'Video demo: jelajahi kanvas, panel Elements, dan cara mengekspor desain.',
        content: '## Alur Kerja di Canva\n- Tentukan tujuan dan ukuran desain, misalnya Instagram Post 1080 x 1080 piksel.\n- Pilih template yang sesuai, lalu ganti teks dan warna agar sesuai brand.\n- Gunakan panel Elements untuk mencari bentuk, ikon, dan foto.\n- Atur posisi dengan fitur Position dan rapikan menggunakan Align.\n\n## Brand Kit\nSimpan warna, logo, dan font brand di Brand Kit agar semua desain konsisten. Fitur ini sangat membantu saat membuat banyak konten dalam satu kampanye.\n\n## Mengekspor\nGunakan PNG untuk media sosial, PDF Print untuk cetak, dan MP4 untuk desain bergerak. Periksa kembali ejaan sebelum mengunduh.'
      },
      {
        id: 'les-design-3', courseId: 'course-design', moduleId: 'mod-design-1', order: 3, type: 'material', duration: '15 menit',
        title: 'Membuat Poster Promosi',
        content: '## Menentukan Pesan Utama\nSebelum membuka aplikasi, tuliskan tiga hal: siapa targetnya, apa penawarannya, dan apa tindakan yang diharapkan. Pesan utama harus dapat dipahami dalam tiga detik.\n\n## Kerangka Poster\n- Bagian atas: judul besar dan logo.\n- Bagian tengah: visual produk atau ilustrasi pendukung.\n- Bagian bawah: informasi penting seperti harga, tanggal, dan kontak.\n- Ajakan bertindak (CTA): Daftar Sekarang, Kunjungi Toko, atau Hubungi Kami.\n\n## Menjaga Keterbacaan\nBeri ruang kosong di sekeliling elemen. Jangan memenuhi kanvas dengan teks. Untuk poster cetak, sisakan area aman 1 cm dari tepi agar tidak terpotong.\n\n## Latihan\nBuat poster promo kursus dengan ukuran 1080 x 1350 piksel. Gunakan satu judul, satu visual utama, tiga informasi pendukung, dan satu CTA.'
      },
      {
        id: 'les-design-4', courseId: 'course-design', moduleId: 'mod-design-2', order: 1, type: 'video', duration: '16 menit', videoUrl: V,
        title: 'Layer, Seleksi, dan Masking', videoNote: 'Video demo: pahami urutan layer dan cara kerja layer mask secara non-destruktif.',
        content: '## Mengelola Layer\nLayer adalah lapisan tempat objek disimpan. Objek paling atas di panel Layers akan tampil paling depan. Beri nama layer agar mudah dicari dan kelompokkan dengan folder bila jumlahnya banyak.\n\n## Teknik Seleksi\n- Marquee Tool untuk bentuk persegi atau lingkaran.\n- Lasso Tool untuk seleksi bebas.\n- Quick Selection untuk memilih objek berdasarkan warna dan tepi.\n- Select Subject membantu memisahkan objek utama dari latar.\n\n## Layer Mask\nLayer Mask menyembunyikan sebagian layer tanpa menghapusnya. Klik ikon Add Layer Mask, lalu gunakan Brush berwarna hitam untuk menyembunyikan dan putih untuk menampilkan kembali. Teknik ini aman untuk revisi.\n\n## Latihan\nPisahkan satu produk dari latar belakang menggunakan Select Subject dan rapikan tepinya dengan Layer Mask.'
      },
      {
        id: 'les-design-5', courseId: 'course-design', moduleId: 'mod-design-2', order: 2, type: 'material', duration: '14 menit',
        title: 'Retouching Foto Produk',
        content: '## Tahapan Retouching\n- Crop dan luruskan foto sesuai kebutuhan komposisi.\n- Perbaiki pencahayaan dengan Levels atau Curves.\n- Samakan warna dengan Color Balance atau White Balance.\n- Bersihkan noda kecil menggunakan Spot Healing Brush.\n\n## Menghapus Latar Belakang\nGunakan Select Subject lalu tambahkan Layer Mask. Untuk foto produk, latar polos putih atau warna brand biasanya paling efektif. Tambahkan bayangan halus agar produk tidak terlihat melayang.\n\n## Tips Kualitas\nSelalu bekerja pada salinan layer agar foto asli tetap aman. Simpan file kerja dalam format PSD dan ekspor hasil akhir sebagai JPG atau PNG sesuai kebutuhan.'
      },
      {
        id: 'les-design-6', courseId: 'course-design', moduleId: 'mod-design-2', order: 3, type: 'material', duration: '12 menit',
        title: 'Membuat Feed Instagram dan Banner',
        content: '## Ukuran yang Umum Dipakai\n- Feed persegi: 1080 x 1080 piksel.\n- Feed portrait: 1080 x 1350 piksel.\n- Story dan Reels: 1080 x 1920 piksel.\n- Banner web: 1200 x 628 piksel untuk pratinjau tautan.\n\n## Menjaga Konsistensi Feed\nTentukan palet warna, jenis font, dan gaya visual. Gunakan template yang sama untuk seri konten edukasi, promo, dan testimoni agar feed terlihat rapi saat dilihat sebagai keseluruhan.\n\n## Carousel yang Menarik\nSlide pertama berisi hook kuat, slide berikutnya menjelaskan satu poin per slide, dan slide terakhir memuat rangkuman serta CTA. Beri petunjuk geser di slide pertama.\n\n## Latihan\nBuat tiga desain feed dalam satu seri: pengumuman, tips, dan promo. Gunakan palet warna yang sama.'
      },

      /* ===== Web Development ===== */
      {
        id: 'les-web-1', courseId: 'course-web', moduleId: 'mod-web-1', order: 1, type: 'material', duration: '12 menit',
        title: 'Struktur Halaman dengan HTML',
        content: '## Apa Itu HTML?\nHTML (HyperText Markup Language) menyusun kerangka dan makna konten halaman web. Elemen HTML biasanya terdiri dari tag pembuka, isi, dan tag penutup, misalnya <p>Halo dunia</p>.\n\n## Struktur Dasar\n- <!DOCTYPE html> memberi tahu browser bahwa dokumen memakai HTML5.\n- <head> menyimpan informasi halaman seperti judul dan tautan CSS.\n- <body> memuat seluruh konten yang terlihat pengguna.\n- Tag umum: <h1> sampai <h6>, <p>, <a>, <img>, <ul>, <ol>, dan <li>.\n\n## HTML Semantik\nGunakan <header>, <nav>, <main>, <section>, dan <footer> sesuai fungsinya. Struktur semantik memudahkan mesin pencari dan pembaca layar memahami halaman.\n\n## Latihan\nBuat halaman profil sederhana berisi judul, paragraf perkenalan, daftar keahlian, dan satu tautan ke situs favorit Anda.'
      },
      {
        id: 'les-web-2', courseId: 'course-web', moduleId: 'mod-web-1', order: 2, type: 'video', duration: '14 menit', videoUrl: V,
        title: 'Form dan Tabel HTML', videoNote: 'Video demo: pelajari struktur form, label, input, dan tabel data.',
        content: '## Tabel Data\nTabel dibuat dengan <table>. Gunakan <tr> untuk baris, <th> untuk judul kolom, dan <td> untuk sel data. Jangan memakai tabel untuk mengatur tata letak halaman.\n\n## Form Input\n- <form> membungkus seluruh kontrol input.\n- <label for="..."> menghubungkan label dengan input agar mudah diakses.\n- Jenis input populer: text, email, password, number, date, radio, checkbox.\n- <select> dan <option> membuat daftar pilihan.\n- <textarea> untuk teks panjang dan <button> untuk tombol kirim.\n\n## Atribut Penting\nAtribut required mencegah form dikirim sebelum diisi, sedangkan placeholder memberi petunjuk singkat. Gunakan name pada setiap input agar datanya dapat diproses.\n\n## Latihan\nBuat form pendaftaran dengan nama, email, pilihan kelas, dan tombol Daftar. Tambahkan tabel jadwal di bawahnya.'
      },
      {
        id: 'les-web-3', courseId: 'course-web', moduleId: 'mod-web-2', order: 1, type: 'material', duration: '14 menit',
        title: 'Selector dan Box Model CSS',
        content: '## Menghubungkan CSS\nCSS dapat ditulis di file terpisah lalu dihubungkan dengan <link rel="stylesheet" href="style.css">. Pemisahan ini menjaga kode HTML tetap rapi.\n\n## Jenis Selector\n- Selector elemen: p { color: #334155; }\n- Selector class: .tombol { padding: 12px; }\n- Selector id: #judul { font-size: 32px; }\n\n## Box Model\nSetiap elemen dianggap kotak yang terdiri dari content, padding, border, dan margin. Padding adalah ruang di dalam border, sedangkan margin adalah ruang di luar border.\n\n## box-sizing\nTambahkan * { box-sizing: border-box; } agar lebar elemen sudah mencakup padding dan border. Ini membuat perhitungan layout jauh lebih mudah, terutama untuk kolom dan input.\n\n## Latihan\nBuat satu kartu dengan lebar 320px, padding 24px, border 1px, sudut membulat, dan bayangan halus.'
      },
      {
        id: 'les-web-4', courseId: 'course-web', moduleId: 'mod-web-2', order: 2, type: 'video', duration: '16 menit', videoUrl: V,
        title: 'Flexbox dan Tampilan Responsif', videoNote: 'Video demo: gunakan Flexbox untuk navbar dan media query untuk tampilan ponsel.',
        content: '## Dasar Flexbox\nAktifkan dengan display: flex. Properti justify-content mengatur posisi horizontal, align-items mengatur posisi vertikal, dan gap memberi jarak antaranak elemen.\n\n## Navbar dengan Flexbox\nGunakan justify-content: space-between untuk memisahkan logo dan menu. Tambahkan flex-wrap: wrap agar elemen turun ke baris baru saat ruang tidak cukup.\n\n## Media Query\nContoh: @media (max-width: 768px) { .nav-menu { display: none; } }. Tulis gaya dasar untuk layar kecil terlebih dahulu (mobile-first), lalu tambahkan aturan untuk layar yang lebih besar.\n\n## Praktik Terbaik\n- Gunakan satuan fleksibel seperti %, rem, dan fr.\n- Beri gambar max-width: 100% dan height: auto.\n- Uji tampilan di lebar 360px, 768px, dan 1280px.\n\n## Latihan\nUbah tiga kartu layanan yang bersebelahan menjadi satu kolom saat layar di bawah 768px.'
      },
      {
        id: 'les-web-5', courseId: 'course-web', moduleId: 'mod-web-3', order: 1, type: 'material', duration: '15 menit',
        title: 'Variabel, Fungsi, dan DOM',
        content: '## Variabel dan Fungsi\nGunakan const untuk nilai yang tidak diubah dan let untuk nilai yang berubah. Fungsi dibuat dengan function namaFungsi() { ... } atau arrow function const salam = () => { ... }.\n\n## Mengakses DOM\ndocument.querySelector("#judul") mengambil elemen pertama yang cocok dengan selector CSS. Gunakan textContent untuk mengubah teks dengan aman, dan classList.add untuk menambah class.\n\n## Menangani Event\nconst tombol = document.querySelector("#tombol");\ntombol.addEventListener("click", () => { alert("Halo!"); });\n\n## Logika Dasar\nKuasai if/else untuk percabangan, perulangan for untuk mengulang data, serta array dan object untuk menyimpan kumpulan data.\n\n## Latihan\nBuat tombol yang mengubah teks judul dan menambahkan class aktif pada kartu saat diklik.'
      },
      {
        id: 'les-web-6', courseId: 'course-web', moduleId: 'mod-web-3', order: 2, type: 'video', duration: '18 menit', videoUrl: V,
        title: 'Studi Kasus Website Portofolio', videoNote: 'Video demo: gabungkan HTML, CSS, dan JavaScript menjadi website portofolio yang utuh.',
        content: '## Rencana Halaman\n- Header dengan nama dan navigasi.\n- Hero berisi perkenalan singkat dan tombol lihat proyek.\n- Bagian keahlian dalam bentuk kartu.\n- Portofolio berisi tiga proyek unggulan.\n- Footer dengan kontak dan tautan media sosial.\n\n## Langkah Pengerjaan\n- Tulis struktur HTML semantik terlebih dahulu.\n- Tambahkan CSS untuk warna, tipografi, jarak, dan layout Flexbox atau Grid.\n- Buat tampilan responsif dengan media query.\n- Tambahkan JavaScript untuk menu mobile dan tombol kembali ke atas.\n\n## Publikasi\nWebsite statis dapat dipublikasikan gratis melalui layanan hosting statis. Unggah folder proyek, lalu periksa kembali semua tautan dan gambar setelah online.\n\n## Tugas Akhir\nSelesaikan portofolio Anda, lalu kirimkan tautannya kepada instruktur untuk mendapat umpan balik.'
      },

      /* ===== Jaringan Komputer ===== */
      {
        id: 'les-network-1', courseId: 'course-network', moduleId: 'mod-network-1', order: 1, type: 'material', duration: '12 menit',
        title: 'Pengenalan Topologi dan Perangkat Jaringan',
        content: '## Jenis Jaringan\nLAN menghubungkan perangkat dalam satu area terbatas, MAN mencakup satu kota, dan WAN menghubungkan jaringan antarkota atau antarnegara. Internet adalah contoh WAN terbesar.\n\n## Topologi Jaringan\n- Topologi star: semua perangkat terhubung ke switch pusat. Paling umum dan mudah dirawat.\n- Topologi bus: semua perangkat berbagi satu kabel utama.\n- Topologi ring: perangkat terhubung melingkar.\n- Topologi mesh: setiap perangkat terhubung ke banyak perangkat lain.\n\n## Perangkat Utama\n- NIC: kartu atau port jaringan pada komputer.\n- Switch: menghubungkan perangkat dalam satu jaringan lokal.\n- Router: menghubungkan jaringan berbeda dan meneruskan paket data.\n- Access Point: menghubungkan perangkat nirkabel ke jaringan kabel.\n\n## Alamat MAC dan IP\nMAC address adalah alamat fisik unik pada NIC, sedangkan IP address adalah alamat logis yang diberikan kepada perangkat dalam jaringan.'
      },
      {
        id: 'les-network-2', courseId: 'course-network', moduleId: 'mod-network-1', order: 2, type: 'video', duration: '16 menit', videoUrl: V,
        title: 'Konfigurasi IP Address dan Subnetting', videoNote: 'Video demo: hitung network address, broadcast, dan rentang host pada subnet /24.',
        content: '## Format IPv4\nIPv4 terdiri dari 32 bit yang ditulis empat oktat, misalnya 192.168.1.10. Setiap oktat bernilai 0 sampai 255.\n\n## Kelas dan Alamat Privat\nKelas A: 1.0.0.0 - 126.255.255.255, Kelas B: 128.0.0.0 - 191.255.255.255, Kelas C: 192.0.0.0 - 223.255.255.255. Alamat privat yang umum: 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16.\n\n## Subnet Mask\nSubnet mask memisahkan bagian network dan host. Pada 192.168.1.10/24 (255.255.255.0), tiga oktat pertama adalah network ID dan oktat terakhir adalah host ID. Network address-nya 192.168.1.0, broadcast 192.168.1.255, dan rentang host 192.168.1.1 - 192.168.1.254.\n\n## Gateway dan DNS\nGateway adalah alamat router yang menjadi pintu keluar jaringan lokal, umumnya 192.168.1.1. DNS mengubah nama domain menjadi alamat IP, misalnya binarkomputer.sch.id menjadi alamat server.\n\n## Latihan\nTentukan network address, broadcast, dan rentang host untuk 192.168.10.75/24.'
      },
      {
        id: 'les-network-3', courseId: 'course-network', moduleId: 'mod-network-1', order: 3, type: 'material', duration: '10 menit',
        title: 'Kabel UTP dan Crimping',
        content: '## Jenis Kabel UTP\nKabel straight-through dipakai untuk menghubungkan perangkat berbeda, misalnya komputer ke switch. Kabel crossover dipakai untuk perangkat sejenis, misalnya switch ke switch. Urutan standar yang umum adalah T568B: putih oranye, oranye, putih hijau, biru, putih biru, hijau, putih cokelat, cokelat.\n\n## Alat yang Dibutuhkan\n- Kabel UTP dan konektor RJ-45.\n- Tang crimping untuk mengunci konektor.\n- Cable tester untuk memeriksa koneksi.\n- Gunting atau pemotong kabel.\n\n## Langkah Crimping\n- Kupas kulit luar kabel sekitar 2 cm tanpa merusak kabel dalam.\n- Luruskan dan urutkan kabel sesuai standar T568B.\n- Potong rata ujung kabel, lalu masukkan ke RJ-45 sampai semua pin terlihat.\n- Jepit dengan tang crimping, lalu uji kedua ujung dengan cable tester.\n\n## Keselamatan Kerja\nPeriksa kembali urutan warna sebelum menjepit. Konektor yang salah urutan tidak dapat dipakai ulang.'
      },
      {
        id: 'les-network-4', courseId: 'course-network', moduleId: 'mod-network-2', order: 1, type: 'video', duration: '18 menit', videoUrl: V,
        title: 'Dasar MikroTik RouterOS', videoNote: 'Video demo: konfigurasi IP, DHCP server, dan NAT masquerade melalui Winbox.',
        content: '## Mengakses Router\nPasang router, hubungkan komputer ke port ether, lalu buka Winbox. Login menggunakan user admin dan password yang sudah diatur. Segera ganti password bawaan sebelum router dipakai.\n\n## Konfigurasi Dasar\n- Beri nama interface agar mudah dikenali, misalnya ether1-wan dan ether2-lan.\n- Tambahkan IP address pada interface melalui menu IP > Addresses.\n- Aktifkan DHCP Server pada interface LAN agar klien mendapat IP otomatis.\n- Buat aturan NAT masquerade untuk interface WAN agar jaringan lokal dapat mengakses internet.\n\n## Keamanan Dasar\nNonaktifkan layanan yang tidak dipakai, batasi akses manajemen, dan simpan konfigurasi melalui Files > Backup. Dokumentasikan setiap perubahan.\n\n## Latihan\nSusun daftar langkah konfigurasi router dari kondisi kosong hingga klien LAN dapat memperoleh IP dan mengakses internet.'
      },
      {
        id: 'les-network-5', courseId: 'course-network', moduleId: 'mod-network-2', order: 2, type: 'material', duration: '14 menit',
        title: 'Manajemen Bandwidth Sederhana',
        content: '## Mengapa Perlu Manajemen Bandwidth?\nTanpa pengaturan, satu pengguna yang mengunduh file besar dapat menghabiskan koneksi internet. Manajemen bandwidth membagi kapasitas secara adil sesuai kebutuhan.\n\n## Simple Queue\n- Buka Queues > Simple Queues lalu klik Add.\n- Isi Name, misalnya Limit-LAB.\n- Tentukan Target, misalnya subnet 192.168.1.0/24 atau satu IP.\n- Atur Max Limit untuk total bandwidth dan Limit At untuk jaminan minimal.\n\n## Prioritas\nBuat aturan terpisah untuk kebutuhan penting seperti video meeting atau server administrasi. Beri prioritas lebih tinggi dan batas yang cukup, lalu pantau pemakaian melalui tab Statistics.\n\n## Evaluasi\nCatat pemakaian pada jam sibuk. Sesuaikan limit bila keluhan pengguna meningkat atau kapasitas internet berubah.'
      },
      {
        id: 'les-network-6', courseId: 'course-network', moduleId: 'mod-network-2', order: 3, type: 'material', duration: '12 menit',
        title: 'Diagnosa Gangguan Jaringan',
        content: '## Pendekatan Sistematis\nMulai dari lapisan fisik, lalu naik ke konfigurasi IP, DNS, dan aplikasi. Periksa kabel, lampu indikator port, dan daya perangkat sebelum mengubah konfigurasi.\n\n## Perintah Diagnosa Dasar\n- ipconfig untuk melihat IP, gateway, dan DNS komputer.\n- ping 127.0.0.1 untuk menguji stack TCP/IP lokal.\n- ping 192.168.1.1 untuk menguji koneksi ke gateway.\n- ping 8.8.8.8 untuk menguji koneksi internet.\n- tracert 8.8.8.8 untuk melihat jalur paket.\n- nslookup binarkomputer.sch.id untuk menguji DNS.\n\n## Studi Kasus\nJika ping ke gateway berhasil tetapi ping ke 8.8.8.8 gagal, periksa konfigurasi gateway, NAT, atau koneksi WAN. Jika IP berhasil tetapi nama domain gagal, periksa pengaturan DNS.\n\n## Dokumentasi\nCatat gejala, langkah yang dicoba, dan hasilnya. Dokumentasi mempercepat penanganan gangguan serupa di masa depan.'
      },

      /* ===== Digital Marketing ===== */
      {
        id: 'les-digital-1', courseId: 'course-digital', moduleId: 'mod-digital-1', order: 1, type: 'material', duration: '10 menit',
        title: 'Menentukan Target Audiens dan Persona',
        content: '## Segmentasi Audiens\nPasar dapat dibagi berdasarkan demografi (usia, lokasi, pekerjaan), psikografi (minat, gaya hidup, nilai), dan perilaku (kebiasaan belanja, platform yang dipakai).\n\n## Menyusun Persona\nPersona adalah gambaran fiktif pelanggan ideal berdasarkan data. Cantumkan nama, usia, pekerjaan, masalah utama, tujuan, keberatan, serta platform yang paling sering digunakan.\n\n## Contoh Persona\nNadia, 24 tahun, staf administrasi di Tegal. Ia ingin meningkatkan keterampilan Excel agar lebih cepat menyelesaikan laporan. Ia aktif di Instagram pada malam hari dan menyukai konten tips singkat.\n\n## Cara Memanfaatkan Persona\nGunakan persona untuk menentukan topik konten, nada bahasa, jam unggah, dan jenis penawaran. Evaluasi persona secara berkala berdasarkan data nyata dari audiens.\n\n## Latihan\nBuat satu persona untuk program kursus yang paling Anda minati, lengkap dengan masalah, tujuan, dan platform utamanya.'
      },
      {
        id: 'les-digital-2', courseId: 'course-digital', moduleId: 'mod-digital-1', order: 2, type: 'video', duration: '12 menit', videoUrl: V,
        title: 'Riset Kata Kunci dan Tren Konten', videoNote: 'Video demo: gunakan kolom pencarian dan Google Trends untuk menemukan topik yang sedang dicari.',
        content: '## Mengapa Riset Penting?\nRiset membantu Anda membuat konten yang sesuai dengan pertanyaan dan kebutuhan audiens, bukan sekadar mengikuti selera sendiri.\n\n## Langkah Riset Sederhana\n- Tuliskan lima pertanyaan yang sering diajukan calon siswa atau pelanggan.\n- Periksa saran pencarian di Google, TikTok, dan Instagram untuk melihat kata kunci turunan.\n- Gunakan Google Trends untuk membandingkan minat antartopik.\n- Pelajari akun pesaing: konten apa yang banyak mendapat komentar dan dibagikan?\n\n## Content Pillar\nKelompokkan ide menjadi tiga sampai empat pilar, misalnya edukasi, bukti sosial, promo, dan hiburan. Setiap pilar sebaiknya memiliki porsi yang seimbang.\n\n## Latihan\nTentukan tiga pilar konten untuk program kursus pilihan Anda, lalu tulis lima ide konten untuk setiap pilar.'
      },
      {
        id: 'les-digital-3', courseId: 'course-digital', moduleId: 'mod-digital-1', order: 3, type: 'material', duration: '12 menit',
        title: 'Kalender Konten Media Sosial',
        content: '## Fungsi Kalender Konten\nKalender konten membantu tim bekerja terencana, menjaga variasi format, dan memastikan pesan kampanye tersampaikan tepat waktu.\n\n## Kolom Penting dalam Kalender\n- Tanggal dan jam unggah.\n- Platform: Instagram, TikTok, Facebook, atau lainnya.\n- Pilar konten dan tujuan (edukasi, engagement, konversi).\n- Format: carousel, video pendek, poster, atau story.\n- Hook, caption, CTA, dan status produksi.\n\n## Ritme Unggah\nUntuk pemula, tiga sampai empat konten per minggu lebih realistis daripada unggah setiap hari lalu berhenti. Konsistensi lebih penting daripada frekuensi berlebihan.\n\n## Evaluasi Mingguan\nLihat konten dengan jangkauan dan interaksi terbaik. Ulangi format yang berhasil dengan topik berbeda, dan perbaiki konten yang kurang mendapat respons.\n\n## Latihan\nSusun kalender konten selama dua minggu untuk satu program kursus, lengkap dengan pilar, format, dan CTA.'
      },
      {
        id: 'les-digital-4', courseId: 'course-digital', moduleId: 'mod-digital-2', order: 1, type: 'material', duration: '12 menit',
        title: 'Copywriting yang Menjual',
        content: '## Formula AIDA\n- Attention: hentikan guliran dengan hook yang relevan.\n- Interest: jelaskan situasi atau masalah audiens.\n- Desire: tunjukkan manfaat dan bukti.\n- Action: berikan satu ajakan yang jelas.\n\n## Menulis Hook yang Kuat\nGunakan pertanyaan, angka, atau pernyataan yang mengejutkan. Contoh: Masih lembur dua jam hanya untuk merekap laporan Excel?\n\n## Fokus pada Manfaat\nOrang tidak membeli fitur, mereka membeli hasil. Ganti kursus Excel 8 minggu menjadi selesaikan laporan mingguan dalam 30 menit.\n\n## CTA yang Efektif\nGunakan satu tindakan utama per konten, misalnya Kirim pesan SEKARANG atau Klik tautan di bio. Hindari terlalu banyak pilihan yang membingungkan.\n\n## Latihan\nTulis tiga versi caption untuk satu poster kursus dengan hook dan CTA yang berbeda, lalu pilih yang paling kuat.'
      },
      {
        id: 'les-digital-5', courseId: 'course-digital', moduleId: 'mod-digital-2', order: 2, type: 'video', duration: '15 menit', videoUrl: V,
        title: 'Dasar Iklan Meta dan TikTok Ads', videoNote: 'Video demo: kenali struktur kampanye, audiens, dan pengujian kreatif iklan.',
        content: '## Memilih Tujuan Kampanye\nTujuan iklan harus sesuai hasil yang dicari: pengenalan merek (awareness), interaksi, trafik, prospek (leads), atau penjualan. Jangan memilih tujuan penjualan bila data konversi belum tersedia.\n\n## Struktur Kampanye\nKampanye berisi tujuan dan anggaran. Di dalamnya ada ad set yang mengatur audiens, penempatan, serta jadwal. Bagian paling bawah adalah iklan itu sendiri: kreatif, teks, dan tautan.\n\n## Menentukan Audiens\nGunakan data demografi, minat, atau audiens mirip (lookalike) bila sudah memiliki data pelanggan. Mulailah dengan audiens yang cukup luas, lalu persempit berdasarkan hasil.\n\n## Menguji Kreatif\nBuat dua sampai tiga variasi hook atau visual dengan pesan utama yang sama. Beri waktu data terkumpul cukup sebelum menyimpulkan pemenang.\n\n## Anggaran dan Etika\nMulai dari anggaran kecil yang mampu Anda alokasikan secara konsisten. Hindari klaim berlebihan dan pastikan materi iklan sesuai fakta.'
      },
      {
        id: 'les-digital-6', courseId: 'course-digital', moduleId: 'mod-digital-2', order: 3, type: 'material', duration: '10 menit',
        title: 'Membaca Laporan Performa Kampanye',
        content: '## Metrik Utama\n- Reach: jumlah akun unik yang melihat konten.\n- Impression: total penayangan konten.\n- CTR (Click Through Rate): persentase orang yang mengklik tautan.\n- CPC (Cost Per Click): biaya rata-rata per klik.\n- CPM (Cost Per Mille): biaya per seribu penayangan.\n- Conversion: tindakan bernilai seperti pendaftaran atau pembelian.\n\n## Menghitung Efektivitas\nROAS = nilai penjualan dibagi biaya iklan. Jika biaya iklan Rp1.000.000 menghasilkan penjualan Rp4.000.000, maka ROAS adalah 4. Angka ini membantu menilai apakah kampanye menguntungkan.\n\n## Mendiagnosa Hasil\nCTR rendah dapat berarti hook atau visual kurang menarik. Konversi rendah meskipun klik banyak dapat berarti halaman tujuan kurang meyakinkan atau penawaran tidak sesuai.\n\n## Siklus Optimasi\nUji satu variabel dalam satu waktu, catat hasilnya, lalu terapkan pembelajaran pada kampanye berikutnya. Laporan yang baik selalu berakhir dengan rekomendasi tindakan.'
      }
    ];

    const quizzes = [
      { id: 'quiz-office', courseId: 'course-office', title: 'Kuis Akhir Microsoft Office', description: 'Uji pemahaman Anda tentang Word, Excel, dan PowerPoint.', durationMinutes: 15, passingScore: 70, order: 1 },
      { id: 'quiz-design', courseId: 'course-design', title: 'Kuis Akhir Desain Grafis', description: 'Uji pemahaman tentang prinsip desain, Canva, dan Photoshop.', durationMinutes: 15, passingScore: 70, order: 1 },
      { id: 'quiz-web', courseId: 'course-web', title: 'Kuis Akhir Pemrograman Web', description: 'Uji pemahaman HTML, CSS, dan JavaScript dasar.', durationMinutes: 20, passingScore: 75, order: 1 },
      { id: 'quiz-network', courseId: 'course-network', title: 'Kuis Akhir Jaringan Komputer', description: 'Uji pemahaman topologi, IP address, dan troubleshooting.', durationMinutes: 15, passingScore: 70, order: 1 },
      { id: 'quiz-digital', courseId: 'course-digital', title: 'Kuis Akhir Digital Marketing', description: 'Uji pemahaman strategi konten, copywriting, dan metrik iklan.', durationMinutes: 15, passingScore: 70, order: 1 }
    ];

    const questions = [
      /* Office */
      { id: 'q-office-1', quizId: 'quiz-office', text: 'Fitur Microsoft Word yang digunakan untuk membuat surat massal dengan data dari Excel adalah...', options: ['Mail Merge', 'Page Break', 'SmartArt', 'Track Changes'], correctIndex: 0, explanation: 'Mail Merge menggabungkan dokumen utama Word dengan sumber data seperti Excel untuk membuat banyak surat sekaligus.' },
      { id: 'q-office-2', quizId: 'quiz-office', text: 'Rumus Excel yang tepat untuk menjumlahkan nilai pada range A1 sampai A10 adalah...', options: ['=TOTAL(A1:A10)', '=SUM(A1:A10)', '=JUMLAH(A1+A10)', '=COUNT(A1:A10)'], correctIndex: 1, explanation: 'Fungsi SUM menjumlahkan seluruh angka dalam range. COUNT hanya menghitung banyak data angka.' },
      { id: 'q-office-3', quizId: 'quiz-office', text: 'Apa fungsi tanda dolar ($) pada referensi sel seperti $B$2?', options: ['Mengunci baris dan kolom agar referensi tidak berubah saat rumus disalin', 'Mengubah format sel menjadi mata uang', 'Menghapus isi sel', 'Menggabungkan dua sel'], correctIndex: 0, explanation: 'Tanda $ membuat referensi absolut. Baris dan kolom tidak bergeser ketika rumus disalin ke sel lain.' },
      { id: 'q-office-4', quizId: 'quiz-office', text: 'Pintasan keyboard untuk menyimpan presentasi PowerPoint adalah...', options: ['Ctrl + P', 'Ctrl + S', 'Ctrl + N', 'Ctrl + Z'], correctIndex: 1, explanation: 'Ctrl + S adalah pintasan Simpan (Save) yang berlaku di sebagian besar aplikasi Office.' },
      { id: 'q-office-5', quizId: 'quiz-office', text: 'Fungsi utama Fitur Freeze Panes di Excel adalah...', options: ['Membekukan rumus agar tidak dapat diedit', 'Menahan baris atau kolom agar tetap terlihat saat menggulir', 'Mengunci file dengan kata sandi', 'Menonaktifkan filter pada tabel'], correctIndex: 1, explanation: 'Freeze Panes menahan baris atau kolom di tempatnya sehingga judul tabel tetap terlihat saat data digulir.' },

      /* Design */
      { id: 'q-design-1', quizId: 'quiz-design', text: 'Prinsip kontras dalam desain grafis berfungsi untuk...', options: ['Membuat semua elemen terlihat sama besar', 'Membedakan elemen penting agar mudah dikenali dan dibaca', 'Mengurangi jumlah warna menjadi satu', 'Menghilangkan ruang kosong pada kanvas'], correctIndex: 1, explanation: 'Kontras membantu mata membedakan elemen penting melalui perbedaan warna, ukuran, bentuk, atau ketebalan huruf.' },
      { id: 'q-design-2', quizId: 'quiz-design', text: 'Format gambar yang mendukung latar transparan adalah...', options: ['JPG', 'PNG', 'BMP', 'GIF statis'], correctIndex: 1, explanation: 'PNG mendukung kanal alpha sehingga latar gambar dapat transparan. JPG tidak mendukung transparansi.' },
      { id: 'q-design-3', quizId: 'quiz-design', text: 'Alat di Adobe Photoshop yang menghapus area berdasarkan kemiripan warna di sekitarnya adalah...', options: ['Magic Eraser Tool', 'Pen Tool', 'Gradient Tool', 'Type Tool'], correctIndex: 0, explanation: 'Magic Eraser Tool menghapus area yang warnanya mirip dengan piksel yang diklik, cocok untuk latar berwarna solid.' },
      { id: 'q-design-4', quizId: 'quiz-design', text: 'Ukuran kanvas feed Instagram persegi yang umum digunakan adalah...', options: ['1080 x 1080 piksel', '640 x 480 piksel', '1920 x 1080 piksel', '800 x 600 piksel'], correctIndex: 0, explanation: 'Feed persegi Instagram umumnya berukuran 1080 x 1080 piksel agar tajam di layar beresolusi tinggi.' },

      /* Web */
      { id: 'q-web-1', quizId: 'quiz-web', text: 'Tag HTML yang digunakan untuk membuat paragraf adalah...', options: ['<p>', '<div>', '<span>', '<br>'], correctIndex: 0, explanation: 'Tag <p> mendefinisikan paragraf. <br> hanya membuat baris baru, sedangkan <div> adalah wadah umum.' },
      { id: 'q-web-2', quizId: 'quiz-web', text: 'Properti CSS yang digunakan untuk mengubah warna teks adalah...', options: ['background-color', 'font-style', 'color', 'text-weight'], correctIndex: 2, explanation: 'Properti color mengatur warna teks. background-color mengatur warna latar.' },
      { id: 'q-web-3', quizId: 'quiz-web', text: 'Fungsi document.getElementById("judul") digunakan untuk...', options: ['Membuat elemen baru dengan id judul', 'Mengambil elemen yang memiliki id judul', 'Menghapus semua elemen judul', 'Mengubah warna latar halaman'], correctIndex: 1, explanation: 'getElementById mengembalikan elemen dengan id tertentu sehingga dapat dimanipulasi dengan JavaScript.' },
      { id: 'q-web-4', quizId: 'quiz-web', text: 'Aturan CSS yang membuat anak-anak elemen tersusun dalam satu baris fleksibel adalah...', options: ['display: block;', 'position: absolute;', 'display: flex;', 'float: none;'], correctIndex: 2, explanation: 'display: flex mengaktifkan Flexbox. Secara bawaan, anak-anak elemen tersusun dalam satu baris.' },
      { id: 'q-web-5', quizId: 'quiz-web', text: 'Cara yang benar untuk menambahkan event klik pada tombol di JavaScript adalah...', options: ['tombol.click = "alert()"', 'tombol.addEventListener("click", function () { ... })', 'tombol.onClick = alert', 'click(tombol, function () { ... })'], correctIndex: 1, explanation: 'addEventListener("click", fungsi) adalah cara standar dan fleksibel untuk memasang penangan event klik.' },

      /* Network */
      { id: 'q-network-1', quizId: 'quiz-network', text: 'Perangkat jaringan yang berfungsi menghubungkan dua jaringan yang berbeda adalah...', options: ['Switch', 'Hub', 'Router', 'Repeater'], correctIndex: 2, explanation: 'Router meneruskan paket data antarjaringan berbeda, misalnya antara jaringan lokal dan internet.' },
      { id: 'q-network-2', quizId: 'quiz-network', text: 'Alamat IP 192.168.1.10 dengan subnet mask 255.255.255.0 berada pada jaringan...', options: ['192.168.0.0', '192.168.1.0', '192.168.1.10', '192.168.1.255'], correctIndex: 1, explanation: 'Dengan prefix /24, tiga oktat pertama adalah network ID sehingga network address-nya 192.168.1.0.' },
      { id: 'q-network-3', quizId: 'quiz-network', text: 'Fungsi utama layanan DHCP adalah...', options: ['Mengubah nama domain menjadi alamat IP', 'Memberikan alamat IP secara otomatis kepada klien', 'Mengenkripsi lalu lintas jaringan', 'Menyimpan riwayat akses internet'], correctIndex: 1, explanation: 'DHCP Server membagikan alamat IP, subnet mask, gateway, dan DNS kepada perangkat klien secara otomatis.' },
      { id: 'q-network-4', quizId: 'quiz-network', text: 'Perintah yang umum digunakan untuk menguji koneksi ke suatu alamat IP adalah...', options: ['ipconfig', 'ping', 'format', 'dir'], correctIndex: 1, explanation: 'Ping mengirim paket ICMP ke alamat tujuan dan menampilkan apakah balasan diterima beserta waktunya.' },

      /* Digital */
      { id: 'q-digital-1', quizId: 'quiz-digital', text: 'Tujuan utama menyusun persona audiens adalah...', options: ['Memperbanyak jumlah pengikut secara instan', 'Memahami kebutuhan dan kebiasaan audiens agar konten lebih tepat sasaran', 'Menghapus komentar negatif', 'Menentukan harga produk secara otomatis'], correctIndex: 1, explanation: 'Persona membantu tim memahami masalah, tujuan, dan platform audiens sehingga pesan konten lebih relevan.' },
      { id: 'q-digital-2', quizId: 'quiz-digital', text: 'Metrik yang menunjukkan persentase orang yang mengklik iklan setelah melihatnya adalah...', options: ['CTR', 'CPM', 'Reach', 'ROAS'], correctIndex: 0, explanation: 'CTR (Click Through Rate) = jumlah klik dibagi jumlah penayangan, lalu dikali 100%.' },
      { id: 'q-digital-3', quizId: 'quiz-digital', text: 'Fungsi utama kalender konten media sosial adalah...', options: ['Mengunci akun media sosial', 'Merencanakan jadwal, tema, dan format konten secara teratur', 'Menghapus konten lama secara otomatis', 'Menaikkan harga iklan'], correctIndex: 1, explanation: 'Kalender konten membantu tim merencanakan jadwal, tema, format, dan penanggung jawab sehingga unggahan lebih konsisten.' },
      { id: 'q-digital-4', quizId: 'quiz-digital', text: 'Copywriting yang baik berfokus pada...', options: ['Menggunakan istilah rumit agar terlihat cerdas', 'Menulis paragraf sepanjang mungkin', 'Manfaat bagi audiens dan ajakan bertindak yang jelas', 'Menyebut fitur sebanyak mungkin tanpa bukti'], correctIndex: 2, explanation: 'Copywriting yang efektif menonjolkan manfaat untuk audiens dan diakhiri dengan satu CTA yang jelas.' }
    ];

    function makeAttempt(id, quizId, courseId, studentId, correctCount, daysAgo, hour) {
      const qs = questions.filter(function (q) { return q.quizId === quizId; });
      const quiz = quizzes.find(function (q) { return q.id === quizId; });
      const answers = qs.map(function (q, idx) {
        const ok = idx < correctCount;
        return { questionId: q.id, selectedIndex: ok ? q.correctIndex : (q.correctIndex + 1) % q.options.length, correct: ok };
      });
      const total = qs.length;
      const score = Math.round((correctCount / total) * 100);
      return { id: id, quizId: quizId, courseId: courseId, studentId: studentId, score: score, correctCount: correctCount, totalQuestions: total, passed: score >= quiz.passingScore, answers: answers, submittedAt: iso(daysAgo, hour == null ? 20 : hour, 15) };
    }

    const attempts = [
      makeAttempt('att-001', 'quiz-office', 'course-office', 'u-student-1', 5, 20, 19),
      makeAttempt('att-002', 'quiz-web', 'course-web', 'u-student-1', 2, 3, 20),
      makeAttempt('att-003', 'quiz-design', 'course-design', 'u-student-2', 4, 29, 16),
      makeAttempt('att-004', 'quiz-web', 'course-web', 'u-student-3', 4, 2, 21),
      makeAttempt('att-005', 'quiz-digital', 'course-digital', 'u-student-4', 3, 15, 19),
      makeAttempt('att-006', 'quiz-network', 'course-network', 'u-student-5', 4, 39, 17),
      makeAttempt('att-007', 'quiz-office', 'course-office', 'u-student-5', 3, 4, 18)
    ];

    const enrollments = [
      { id: 'enr-001', studentId: 'u-student-1', courseId: 'course-office', enrolledAt: iso(45, 10), completedLessons: [comp('les-office-1', 35), comp('les-office-2', 33), comp('les-office-3', 31), comp('les-office-4', 29), comp('les-office-5', 27), comp('les-office-6', 25), comp('les-office-7', 23), comp('les-office-8', 21)] },
      { id: 'enr-002', studentId: 'u-student-1', courseId: 'course-web', enrolledAt: iso(12, 11), completedLessons: [comp('les-web-1', 9), comp('les-web-2', 7)] },
      { id: 'enr-003', studentId: 'u-student-2', courseId: 'course-design', enrolledAt: iso(47, 10), completedLessons: [comp('les-design-1', 40), comp('les-design-2', 38), comp('les-design-3', 36), comp('les-design-4', 34), comp('les-design-5', 32), comp('les-design-6', 30)] },
      { id: 'enr-004', studentId: 'u-student-2', courseId: 'course-digital', enrolledAt: iso(8, 13), completedLessons: [comp('les-digital-1', 6), comp('les-digital-2', 4)] },
      { id: 'enr-005', studentId: 'u-student-3', courseId: 'course-web', enrolledAt: iso(26, 10), completedLessons: [comp('les-web-1', 20), comp('les-web-2', 18), comp('les-web-3', 15), comp('les-web-4', 12)] },
      { id: 'enr-006', studentId: 'u-student-3', courseId: 'course-network', enrolledAt: iso(10, 10), completedLessons: [comp('les-network-1', 5)] },
      { id: 'enr-007', studentId: 'u-student-4', courseId: 'course-design', enrolledAt: iso(20, 10), completedLessons: [comp('les-design-1', 12), comp('les-design-2', 10), comp('les-design-3', 9)] },
      { id: 'enr-008', studentId: 'u-student-4', courseId: 'course-digital', enrolledAt: iso(25, 10), completedLessons: [comp('les-digital-1', 24), comp('les-digital-2', 23), comp('les-digital-3', 22), comp('les-digital-4', 21), comp('les-digital-5', 20), comp('les-digital-6', 18)] },
      { id: 'enr-009', studentId: 'u-student-4', courseId: 'course-office', enrolledAt: iso(9, 10), completedLessons: [comp('les-office-1', 8), comp('les-office-2', 7), comp('les-office-3', 5), comp('les-office-4', 3), comp('les-office-5', 1)] },
      { id: 'enr-010', studentId: 'u-student-5', courseId: 'course-network', enrolledAt: iso(55, 10), completedLessons: [comp('les-network-1', 50), comp('les-network-2', 48), comp('les-network-3', 46), comp('les-network-4', 44), comp('les-network-5', 42), comp('les-network-6', 40)] },
      { id: 'enr-011', studentId: 'u-student-5', courseId: 'course-office', enrolledAt: iso(14, 10), completedLessons: [comp('les-office-1', 11), comp('les-office-2', 6)] }
    ];

    const certificates = [
      { id: 'cert-001', number: 'BKT/' + YEAR + '/001', studentId: 'u-student-1', courseId: 'course-office', issuedAt: iso(19, 10), grade: 'Sangat Baik' },
      { id: 'cert-002', number: 'BKT/' + YEAR + '/002', studentId: 'u-student-2', courseId: 'course-design', issuedAt: iso(28, 10), grade: 'Sangat Baik' },
      { id: 'cert-003', number: 'BKT/' + YEAR + '/003', studentId: 'u-student-4', courseId: 'course-digital', issuedAt: iso(14, 10), grade: 'Cukup' },
      { id: 'cert-004', number: 'BKT/' + YEAR + '/004', studentId: 'u-student-5', courseId: 'course-network', issuedAt: iso(38, 10), grade: 'Sangat Baik' }
    ];

    const registrations = [
      { id: 'reg-001', code: 'REG-' + YEAR + '-001', name: 'Budi Santoso', email: 'budi.santoso@email.com', phone: '0812-3456-7801', courseId: 'course-office', schedulePreference: 'Sore hari (Senin & Rabu)', message: 'Ingin meningkatkan kemampuan Excel untuk pekerjaan administrasi.', status: 'Baru', createdAt: hoursAgo(5) },
      { id: 'reg-002', code: 'REG-' + YEAR + '-002', name: 'Putri Ayu Lestari', email: 'putri.ayu@email.com', phone: '0857-8890-1123', courseId: 'course-design', schedulePreference: 'Sesuai jadwal kelas', message: 'Belum pernah belajar desain, ingin mulai dari dasar untuk kebutuhan usaha kecil.', status: 'Dihubungi', createdAt: iso(1, 10, 30) },
      { id: 'reg-003', code: 'REG-' + YEAR + '-003', name: 'Ahmad Fauzi', email: 'ahmad.fauzi@email.com', phone: '0821-4567-8890', courseId: 'course-web', schedulePreference: 'Akhir pekan (Sabtu)', message: 'Ingin beralih karier menjadi web developer pemula.', status: 'Terverifikasi', createdAt: iso(3, 14, 0) },
      { id: 'reg-004', code: 'REG-' + YEAR + '-004', name: 'Siti Rahmawati', email: 'siti.rahma@email.com', phone: '0838-2211-4456', courseId: 'course-digital', schedulePreference: 'Kelas online malam', message: 'Mengelola akun media sosial untuk toko keluarga dan ingin belajar beriklan.', status: 'Baru', createdAt: iso(4, 9, 15) },
      { id: 'reg-005', code: 'REG-' + YEAR + '-005', name: 'Yoga Pratama', email: 'yoga.pratama@email.com', phone: '0895-3322-7789', courseId: 'course-network', schedulePreference: 'Sesuai jadwal kelas', message: 'Sudah bekerja sebagai teknisi dan ingin menguasai dasar MikroTik.', status: 'Dihubungi', createdAt: iso(6, 11, 0) }
    ];

    return {
      meta: { version: 1, seededAt: new Date().toISOString(), year: YEAR },
      categories: categories, users: users, courses: courses, modules: modules, lessons: lessons,
      quizzes: quizzes, questions: questions, enrollments: enrollments, attempts: attempts,
      certificates: certificates, registrations: registrations
    };
  }

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(DB_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.users && parsed.courses) return parsed;
      } catch (e) { /* data rusak, buat ulang */ }
    }
    const seed = buildSeed();
    save(seed);
    return seed;
  }
  
    /* =========================================================
     SINKRONISASI CLOUD (SUPABASE) & PENYIMPANAN LOKAL
     ========================================================= */
  async function syncFromCloud() {
    if (!window.sb) return;
    try {
      const { data: stateRow } = await window.sb.from('lms_state').select('data').eq('id', 1).maybeSingle();
      const { data: regRows } = await window.sb.from('registrations').select('*').order('created_at', { ascending: true });
      const { data: profRows } = await window.sb.from('profiles').select('*');

      const db = load();
      let changed = false;

      if (stateRow && stateRow.data) {
        Object.assign(db, stateRow.data);
        changed = true;
      }
      if (regRows && regRows.length > 0) {
        db.registrations = regRows.map(function (r) {
          return {
            id: r.id, code: r.code, name: r.name, email: r.email, phone: r.phone,
            courseId: r.course_id, schedulePreference: r.schedule_preference,
            message: r.message, status: r.status, createdAt: r.created_at
          };
        });
        changed = true;
      }
      if (profRows && profRows.length > 0) {
        profRows.forEach(function (p) {
          if (!db.users.some(function (u) { return u.email.toLowerCase() === p.email.toLowerCase(); })) {
            db.users.push({
              id: p.id, name: p.name, email: p.email, role: p.role,
              phone: p.phone || '-', status: p.status || 'Aktif',
              joinedAt: p.joined_at, title: p.title || 'Siswa', bio: p.bio || ''
            });
            changed = true;
          }
        });
      }
      if (changed) {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
      }
    } catch (err) {
      console.warn('Gagal sinkronisasi dari Supabase:', err);
    }
  }

  function save(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn('Penyimpanan lokal tidak tersedia:', e);
    }

    // Kirim perubahan ke Supabase secara background jika user login
    if (window.sb) {
      window.sb.auth.getSession().then(function (res) {
        if (res.data && res.data.session) {
          const payload = Object.assign({}, db);
          delete payload.users; // Password tidak disimpan di JSON state
          window.sb.from('lms_state').upsert({ id: 1, data: payload, updated_at: new Date().toISOString() }).then();
        }
      });
    }
    return db;
  }

  function reset() {
    const fresh = seed();
    save(fresh);
    return fresh;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(session) {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {
      console.warn('Session tidak tersimpan:', e);
    }
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  // Jalankan tarik data otomatis saat halaman dibuka
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncFromCloud);
  } else {
    syncFromCloud();
  }

  window.DB = {
    KEY: DB_KEY,
    SESSION_KEY: SESSION_KEY,
    load: load,
    save: save,
    reset: reset,
    seed: seed,
    getSession: getSession,
    saveSession: saveSession,
    uid: uid,
    syncFromCloud: syncFromCloud
  };
})();
