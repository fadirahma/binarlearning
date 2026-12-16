/* Asisten Binar — widget tanya jawab sederhana (simulasi, tanpa layanan luar) */
(function () {
  'use strict';

  if (window.BinarChat) return;

  let ctx = { page: 'public', course: null };
  let panel = null;
  let fab = null;
  let messages = [];
  let greeted = false;

  function db() { return DB.load(); }

  function activeCourses() {
    return db().courses.filter(function (c) { return c.status === 'Aktif'; });
  }

  function findCat(id) {
    const c = db().categories.find(function (x) { return x.id === id; });
    return c ? c.name : 'Umum';
  }

  function listCourses(courses) {
    return courses.map(function (c, i) {
      return (i + 1) + '. ' + c.title + ' (' + c.level + ', ' + c.duration + ', ' + App.rupiah(c.price) + ')';
    }).join('\n');
  }

  function answerFor(text) {
    const q = String(text || '').toLowerCase();
    const has = function () {
      for (let i = 0; i < arguments.length; i++) if (q.indexOf(arguments[i]) !== -1) return true;
      return false;
    };
    const courses = activeCourses();
    const c = ctx.course;
    const courseLine = c
      ? '\n\nKonteks saat ini: ' + c.title + ' (' + c.level + ', ' + c.duration + ', biaya ' + App.rupiah(c.price) + ').'
      : '';

    if (has('halo', 'hai', 'pagi', 'siang', 'sore', 'malam', 'assalam', 'hello')) {
      return 'Halo! Saya Asisten Binar. Saya bisa membantu informasi program kursus, biaya, jadwal, pendaftaran, kuis, dan sertifikat. Mau tanya apa?' + courseLine;
    }
    if (has('biaya', 'harga', 'bayar', 'tarif', 'biaya kursus', 'berapa')) {
      return 'Biaya program kursus aktif saat ini:\n' + listCourses(courses) + '\n\nPendaftaran dilakukan melalui formulir pendaftaran, lalu admin akan menghubungi Anda untuk verifikasi.' + courseLine;
    }
    if (has('jadwal', 'jam', 'hari', 'kapan', 'kelas')) {
      return 'Jadwal kelas tiap program:\n' + courses.map(function (x) {
        return '• ' + x.title + ': ' + (x.scheduleDay || '-') + ', ' + (x.scheduleTime || '-') + ' (' + (x.scheduleMode || '-') + ', ' + (x.room || '-') + ')';
      }).join('\n') + courseLine;
    }
    if (has('daftar', 'pendaftaran', 'registrasi', 'mendaftar', 'cara ikut')) {
      return 'Cara mendaftar:\n1. Buka halaman Pendaftaran (tombol "Daftar Sekarang" di beranda).\n2. Isi nama, email, nomor WhatsApp, dan pilih program kursus.\n3. Klik "Kirim Pendaftaran". Anda akan mendapat kode pendaftaran.\n4. Admin akan menghubungi Anda untuk verifikasi dan membuatkan akun siswa.';
    }
    if (has('sertifikat', 'lulus', 'kelulusan')) {
      return 'Sertifikat kelulusan terbit otomatis setelah dua syarat terpenuhi:\n1. Semua materi pada kursus ditandai selesai.\n2. Kuis kursus lulus dengan nilai minimal KKM (70–75 sesuai kuis).\n\nSetelah itu sertifikat dapat dilihat dan dicetak dari menu Sertifikat di dashboard siswa.';
    }
    if (has('kuis', 'ujian', 'nilai', 'tes', 'soal')) {
      return 'Setiap kursus memiliki kuis pilihan ganda di akhir program. Nilai dihitung otomatis, ada pembahasan jawaban, dan Anda bisa mengerjakan ulang bila belum mencapai KKM. Kuis dapat dikerjakan dari dashboard siswa atau dari halaman materi.';
    }
    if (has('materi', 'video', 'modul', 'belajar')) {
      return 'Materi tersedia dalam bentuk bacaan dan video pembelajaran. Setelah terdaftar di kursus, buka menu "Kursus Saya" di dashboard siswa, lalu klik "Lanjutkan Belajar". Jangan lupa tandai materi selesai setiap kali selesai membaca atau menonton.' + courseLine;
    }
    if (has('alamat', 'lokasi', 'kantor', 'kampus', 'dimana', 'di mana')) {
      return 'LKP Binar Komputer Tegal berlokasi di Jl. Ahmad Yani No. 45, Tegal, Jawa Tengah. Telepon/WhatsApp: 0828-1122-3301. Jam layanan Senin–Sabtu, 08.00–20.00 WIB.';
    }
    if (has('kontak', 'telepon', 'wa', 'whatsapp', 'email', 'hubungi')) {
      return 'Anda dapat menghubungi kami melalui:\n• WhatsApp/Telepon: 0828-1122-3301\n• Email: admin@binarkomputer.sch.id\n• Alamat: Jl. Ahmad Yani No. 45, Tegal, Jawa Tengah';
    }
    if (has('akun', 'login', 'masuk', 'password', 'sandi', 'demo')) {
      return 'Untuk masuk, buka halaman Login dan pilih peran (Siswa/Instruktur/Admin). Akun demo yang bisa dipakai:\n• Siswa: rizky@siswa.binarkomputer.sch.id / siswa123\n• Instruktur: andi@binarkomputer.sch.id / instruktur123\n• Admin: admin@binarkomputer.sch.id / admin123';
    }
    if (has('rekomendasi', 'cocok', 'pilih', 'bingung', 'saran')) {
      return 'Rekomendasi singkat:\n• Ingin cepat kerja administrasi → Microsoft Office & Administrasi Perkantoran\n• Suka visual dan promosi → Desain Grafis dengan Photoshop & Canva\n• Ingin membuat website → Dasar Pemrograman Web\n• Suka perangkat dan jaringan → Teknisi Jaringan Komputer\n• Ingin jualan online → Digital Marketing & Content Creation';
    }
    if (has('microsoft', 'office', 'word', 'excel', 'powerpoint')) {
      const x = courses.find(function (k) { return k.id === 'course-office'; });
      return x ? x.title + ' — ' + x.description + '\nLevel ' + x.level + ', durasi ' + x.duration + ', biaya ' + App.rupiah(x.price) + ', jadwal ' + x.scheduleDay + ' ' + x.scheduleTime + '.' : 'Kursus Microsoft Office sedang tidak aktif.';
    }
    if (has('desain', 'grafis', 'canva', 'photoshop', 'poster')) {
      const x = courses.find(function (k) { return k.id === 'course-design'; });
      return x ? x.title + ' — ' + x.description + '\nLevel ' + x.level + ', durasi ' + x.duration + ', biaya ' + App.rupiah(x.price) + ', jadwal ' + x.scheduleDay + ' ' + x.scheduleTime + '.' : 'Kursus Desain Grafis sedang tidak aktif.';
    }
    if (has('web', 'html', 'css', 'javascript', 'website', 'coding', 'pemrograman')) {
      const x = courses.find(function (k) { return k.id === 'course-web'; });
      return x ? x.title + ' — ' + x.description + '\nLevel ' + x.level + ', durasi ' + x.duration + ', biaya ' + App.rupiah(x.price) + ', jadwal ' + x.scheduleDay + ' ' + x.scheduleTime + '.' : 'Kursus Web sedang tidak aktif.';
    }
    if (has('jaringan', 'mikrotik', 'router', 'lan', 'troubleshooting', 'teknisi')) {
      const x = courses.find(function (k) { return k.id === 'course-network'; });
      return x ? x.title + ' — ' + x.description + '\nLevel ' + x.level + ', durasi ' + x.duration + ', biaya ' + App.rupiah(x.price) + ', jadwal ' + x.scheduleDay + ' ' + x.scheduleTime + '.' : 'Kursus Jaringan sedang tidak aktif.';
    }
    if (has('marketing', 'digital', 'iklan', 'konten', 'sosmed', 'media sosial', 'copywriting')) {
      const x = courses.find(function (k) { return k.id === 'course-digital'; });
      return x ? x.title + ' — ' + x.description + '\nLevel ' + x.level + ', durasi ' + x.duration + ', biaya ' + App.rupiah(x.price) + ', jadwal ' + x.scheduleDay + ' ' + x.scheduleTime + '.' : 'Kursus Digital Marketing sedang tidak aktif.';
    }
    if (has('kursus', 'program', 'katalog', 'pilihan')) {
      return 'Program kursus aktif kami (' + courses.length + '):\n' + listCourses(courses) + '\n\nKetik nama bidangnya (misalnya "web" atau "desain") untuk info lebih lengkap.';
    }
    return 'Maaf, saya belum menemukan jawaban untuk pertanyaan itu. Anda bisa bertanya tentang: biaya, jadwal, program kursus, cara mendaftar, kuis, sertifikat, atau kontak admin.' + courseLine;
  }

  function pushMessage(role, text) {
    messages.push({ role: role, text: text });
    renderMessages();
  }

  function renderMessages() {
    if (!panel) return;
    const body = panel.querySelector('.chat-body');
    if (!body) return;
    body.innerHTML = messages.map(function (m) {
      return '<div class="chat-msg ' + m.role + '">' + App.esc(m.text) + '</div>';
    }).join('');
    body.scrollTop = body.scrollHeight;
  }

  function build() {
    if (panel) return;
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'chat-fab';
    fab.id = 'chatFab';
    fab.setAttribute('aria-label', 'Buka Asisten Binar');
    fab.innerHTML = App.icon('message-circle', 19) + ' <span>Asisten Binar</span>';
    document.body.appendChild(fab);

    panel = document.createElement('section');
    panel.className = 'chat-panel';
    panel.id = 'chatPanel';
    panel.setAttribute('aria-label', 'Asisten Binar');
    panel.hidden = true;
    panel.innerHTML =
      '<div class="chat-head">' +
        '<span class="chat-head-icon">' + App.icon('bot', 20) + '</span>' +
        '<div><strong>Asisten Binar</strong><small>Simulasi tanya jawab — informasi kursus</small></div>' +
        '<button type="button" class="chat-head-close" id="chatClose" aria-label="Tutup chat">' + App.icon('x', 17) + '</button>' +
      '</div>' +
      '<div class="chat-body" id="chatBody" aria-live="polite"></div>' +
      '<div class="chat-quick">' +
        '<button type="button" data-q="Berapa biaya kursus?">Biaya</button>' +
        '<button type="button" data-q="Jadwal kelas apa saja?">Jadwal</button>' +
        '<button type="button" data-q="Bagaimana cara mendaftar?">Cara daftar</button>' +
        '<button type="button" data-q="Bagaimana syarat sertifikat?">Sertifikat</button>' +
      '</div>' +
      '<form class="chat-form" id="chatForm">' +
        '<input type="text" id="chatInput" placeholder="Tulis pertanyaan Anda..." autocomplete="off" aria-label="Pertanyaan untuk Asisten Binar">' +
        '<button type="submit" aria-label="Kirim pertanyaan">' + App.icon('send', 18) + '</button>' +
      '</form>';
    document.body.appendChild(panel);

    fab.addEventListener('click', function () { openChat(); });
    panel.querySelector('#chatClose').addEventListener('click', function () { closeChat(); });
    panel.querySelector('#chatForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const input = panel.querySelector('#chatInput');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      pushMessage('user', text);
      setTimeout(function () { pushMessage('bot', answerFor(text)); }, 220);
    });
    panel.querySelectorAll('.chat-quick button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const text = btn.getAttribute('data-q') || btn.textContent;
        pushMessage('user', text);
        setTimeout(function () { pushMessage('bot', answerFor(text)); }, 220);
      });
    });
  }

  function openChat() {
    build();
    if (!greeted) {
      greeted = true;
      messages.push({ role: 'bot', text: 'Halo! Saya Asisten Binar. Silakan tanya tentang program kursus, biaya, jadwal, pendaftaran, kuis, atau sertifikat.' });
    }
    panel.hidden = false;
    renderMessages();
    const input = panel.querySelector('#chatInput');
    if (input) setTimeout(function () { input.focus(); }, 60);
  }

  function closeChat() { if (panel) panel.hidden = true; }

  function updateContext(next) {
    ctx = Object.assign({}, ctx, next || {});
    if (panel && messages.length) {
      const c = ctx.course;
      if (c) pushMessage('bot', 'Saya melihat Anda sedang membuka kursus "' + c.title + '". Ada yang ingin ditanyakan tentang kursus ini?');
    }
  }

  function init() {
    build();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.BinarChat = { open: openChat, close: closeChat, updateContext: updateContext, ask: answerFor };
})();
