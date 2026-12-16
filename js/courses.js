/* Halaman publik kursus, katalog, detail, dan ruang belajar siswa */
(function () {
  'use strict';

  function findCategory(db, id) { return db.categories.find(function (c) { return c.id === id; }) || { name: 'Umum', color: '#64748B', icon: 'book-open' }; }
  function findInstructor(db, id) { return db.users.find(function (u) { return u.id === id; }) || { name: 'Instruktur Binar', title: 'Instruktur' }; }
  function findCourse(db, id) { return db.courses.find(function (c) { return c.id === id; }) || db.courses.find(function (c) { return c.slug === id; }) || null; }

  function enrollmentCount(db, courseId) {
    return db.enrollments.filter(function (e) { return e.courseId === courseId; }).length;
  }

  function courseCard(course, db, user) {
    const cat = findCategory(db, course.categoryId);
    const inst = findInstructor(db, course.instructorId);
    const lessons = App.lessonsOf(db, course.id);
    const quizzes = App.quizzesOf(db, course.id);
    const enrolled = user && user.role === 'student' && db.enrollments.some(function (e) { return e.studentId === user.id && e.courseId === course.id; });
    const href = App.url('pages/course-detail.html?id=' + encodeURIComponent(course.id));
    return '<article class="course-card">' +
      '<a class="course-thumb" href="' + href + '" aria-label="Lihat detail ' + App.esc(course.title) + '">' +
        '<img src="' + App.url(course.thumbnail) + '" alt="Ilustrasi ' + App.esc(course.title) + '" loading="lazy">' +
        '<span class="course-cat-tag" style="background:' + App.esc(cat.color) + '">' + App.esc(cat.name) + '</span>' +
        (enrolled ? '<span class="course-enrolled-tag">' + App.icon('check-circle', 14) + ' Terdaftar</span>' : '') +
      '</a>' +
      '<div class="course-body">' +
        '<div class="course-meta-row"><span>' + App.icon('bar-chart', 15) + ' ' + App.esc(course.level) + '</span><span>' + App.icon('clock', 15) + ' ' + App.esc(course.duration) + '</span></div>' +
        '<h3><a href="' + href + '">' + App.esc(course.title) + '</a></h3>' +
        '<p class="course-desc">' + App.esc(course.description) + '</p>' +
        '<div class="course-inst">' + App.avatarHtml(inst, 'xs') + '<span>' + App.esc(inst.name) + '</span></div>' +
        '<div class="course-foot">' +
          '<div class="course-price"><strong>' + App.rupiah(course.price) + '</strong><span>' + lessons.length + ' materi · ' + quizzes.length + ' kuis</span></div>' +
          '<a class="btn btn-soft btn-sm" href="' + href + '">Lihat Detail ' + App.icon('arrow-right', 15) + '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ===== Beranda ===== */
  function initHome() {
    const grid = document.getElementById('homeCourses');
    if (!grid) return;
    const db = DB.load();
    const user = Auth.currentUser();
    const active = db.courses.filter(function (c) { return c.status === 'Aktif'; }).sort(function (a, b) { return enrollmentCount(db, b.id) - enrollmentCount(db, a.id); });
    grid.innerHTML = active.length ? active.map(function (c) { return courseCard(c, db, user); }).join('') : '<div class="empty-state"><p>Belum ada program kursus yang aktif.</p></div>';
    const countEl = document.querySelector('[data-stat-courses]');
    if (countEl) countEl.textContent = String(active.length);
    const instructorCount = db.users.filter(function (u) { return u.role === 'instructor' && u.status === 'Aktif'; }).length;
    document.querySelectorAll('[data-stat-instructors]').forEach(function (el) { el.textContent = String(instructorCount); });
  }

  /* ===== Katalog ===== */
  function initCatalog() {
    const grid = document.getElementById('catalogGrid');
    if (!grid) return;
    const db = DB.load();
    const user = Auth.currentUser();
    const params = new URLSearchParams(window.location.search);
    const state = {
      q: params.get('q') || '',
      category: params.get('category') || 'all',
      level: 'all',
      sort: 'popular'
    };
    const searchInput = document.getElementById('catalogSearch');
    const levelSelect = document.getElementById('catalogLevel');
    const sortSelect = document.getElementById('catalogSort');
    const chips = document.getElementById('categoryChips');
    const resultCount = document.getElementById('resultCount');
    const empty = document.getElementById('catalogEmpty');
    const active = db.courses.filter(function (c) { return c.status === 'Aktif'; });

    if (searchInput) searchInput.value = state.q;

    function renderChips() {
      if (!chips) return;
      const all = '<button type="button" class="chip' + (state.category === 'all' ? ' active' : '') + '" data-cat="all">Semua <span>' + active.length + '</span></button>';
      chips.innerHTML = all + db.categories.map(function (cat) {
        const count = active.filter(function (c) { return c.categoryId === cat.id; }).length;
        return '<button type="button" class="chip' + (state.category === cat.id ? ' active' : '') + '" data-cat="' + App.esc(cat.id) + '"><span class="chip-dot" style="background:' + App.esc(cat.color) + '"></span>' + App.esc(cat.name) + ' <span>' + count + '</span></button>';
      }).join('');
      chips.querySelectorAll('.chip').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.category = btn.getAttribute('data-cat');
          renderChips();
          render();
        });
      });
    }

    function render() {
      const q = state.q.trim().toLowerCase();
      let list = active.filter(function (c) {
        const cat = findCategory(db, c.categoryId);
        const inst = findInstructor(db, c.instructorId);
        const hay = (c.title + ' ' + c.description + ' ' + cat.name + ' ' + inst.name).toLowerCase();
        const okQ = !q || hay.indexOf(q) !== -1;
        const okCat = state.category === 'all' || c.categoryId === state.category;
        const okLevel = state.level === 'all' || c.level === state.level;
        return okQ && okCat && okLevel;
      });
      list.sort(function (a, b) {
        if (state.sort === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (state.sort === 'price-asc') return (a.price || 0) - (b.price || 0);
        if (state.sort === 'price-desc') return (b.price || 0) - (a.price || 0);
        if (state.sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
        return enrollmentCount(db, b.id) - enrollmentCount(db, a.id);
      });
      grid.innerHTML = list.map(function (c) { return courseCard(c, db, user); }).join('');
      grid.hidden = !list.length;
      if (empty) empty.hidden = list.length > 0;
      if (resultCount) resultCount.textContent = 'Menampilkan ' + list.length + ' dari ' + active.length + ' program kursus';
    }

    if (searchInput) searchInput.addEventListener('input', function () { state.q = searchInput.value; render(); });
    if (levelSelect) levelSelect.addEventListener('change', function () { state.level = levelSelect.value; render(); });
    if (sortSelect) sortSelect.addEventListener('change', function () { state.sort = sortSelect.value; render(); });
    const resetBtn = document.getElementById('resetCatalog');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.q = ''; state.category = 'all'; state.level = 'all'; state.sort = 'popular';
        if (searchInput) searchInput.value = '';
        if (levelSelect) levelSelect.value = 'all';
        if (sortSelect) sortSelect.value = 'popular';
        renderChips(); render();
      });
    }
    renderChips();
    render();
  }

  /* ===== Detail kursus ===== */
  function initDetail() {
    const root = document.getElementById('courseDetail');
    if (!root) return;
    const db = DB.load();
    const user = Auth.currentUser();
    const id = new URLSearchParams(window.location.search).get('id');
    const course = findCourse(db, id);
    if (!course || course.status !== 'Aktif') {
      root.innerHTML = '<section class="section"><div class="container"><div class="empty-state empty-page">' +
        '<span class="empty-icon">' + App.icon('book-open', 32) + '</span>' +
        '<h1>Kursus tidak ditemukan</h1><p>Program yang Anda cari mungkin sudah dihapus atau belum dipublikasikan.</p>' +
        '<a class="btn btn-primary" href="' + App.url('pages/courses.html') + '">' + App.icon('arrow-left', 16) + ' Kembali ke Katalog</a></div></div></section>';
      return;
    }
    document.title = course.title + ' — LKP Binar Komputer Tegal';
    const cat = findCategory(db, course.categoryId);
    const inst = findInstructor(db, course.instructorId);
    const modules = App.modulesOf(db, course.id);
    const lessons = App.lessonsOf(db, course.id);
    const quizzes = App.quizzesOf(db, course.id);
    const prog = user && user.role === 'student' ? App.courseProgress(db, user.id, course.id) : null;
    const enrolled = !!(prog && prog.enrollment);
    const outcomes = Array.isArray(course.outcomes) ? course.outcomes : [];

    let cta = '';
    if (!user) {
      cta = '<a class="btn btn-primary btn-lg btn-block" href="' + App.url('pages/register.html?course=' + encodeURIComponent(course.id)) + '">Daftar Sekarang ' + App.icon('arrow-right', 18) + '</a>' +
        '<a class="btn btn-ghost btn-block" href="' + App.url('pages/login.html') + '">Sudah punya akun? Masuk</a>' +
        '<p class="enroll-note">Isi formulir pendaftaran, lalu admin akan menghubungi Anda untuk verifikasi.</p>';
    } else if (user.role === 'student') {
      if (enrolled) {
        const continueHref = App.url('pages/learning.html?course=' + encodeURIComponent(course.id));
        cta = '<a class="btn btn-primary btn-lg btn-block" href="' + continueHref + '">' + App.icon('play-circle', 19) + ' Lanjutkan Belajar</a>' +
          '<div class="enroll-progress"><div class="progress-head"><span>Progres Anda</span><strong>' + prog.percent + '%</strong></div><div class="progress"><span style="width:' + prog.percent + '%"></span></div><small>' + prog.completed + ' dari ' + prog.total + ' materi selesai</small></div>';
      } else {
        cta = '<button type="button" class="btn btn-primary btn-lg btn-block" id="enrollBtn">Daftarkan Saya ke Kursus Ini ' + App.icon('arrow-right', 18) + '</button>' +
          '<p class="enroll-note">Mode demo: pendaftaran langsung aktif tanpa pembayaran. Materi dapat diakses segera.</p>';
      }
    } else if (user.role === 'admin') {
      cta = '<div class="info-box">' + App.icon('info', 17) + '<span>Anda masuk sebagai Admin. Gunakan akun siswa untuk mencoba alur belajar.</span></div><a class="btn btn-primary btn-block" href="' + App.url('pages/admin.html#courses') + '">Kelola Kursus di Dashboard</a>';
    } else {
      const own = course.instructorId === user.id;
      cta = '<div class="info-box">' + App.icon('info', 17) + '<span>Anda masuk sebagai Instruktur. ' + (own ? 'Kursus ini Anda ampu.' : 'Kursus ini diampu instruktur lain.') + '</span></div>' +
        (own ? '<a class="btn btn-primary btn-block" href="' + App.url('pages/instructor.html#materials') + '">Kelola Materi Kursus</a>' : '<a class="btn btn-ghost btn-block" href="' + App.url('pages/instructor.html') + '">Buka Dashboard Instruktur</a>');
    }

    const curriculum = modules.length ? modules.map(function (mod, idx) {
      const mls = lessons.filter(function (l) { return l.moduleId === mod.id; });
      const rows = mls.length ? mls.map(function (l, i) {
        const inner = '<span class="curr-type">' + App.icon(l.type === 'video' ? 'video' : 'file-text', 17) + '</span>' +
          '<span class="curr-title"><strong>' + App.esc(l.title) + '</strong><small>' + (l.type === 'video' ? 'Video' : 'Materi') + ' · ' + App.esc(l.duration) + '</small></span>';
        return enrolled
          ? '<a class="curr-item curr-link" href="' + App.url('pages/learning.html?course=' + encodeURIComponent(course.id) + '&lesson=' + encodeURIComponent(l.id)) + '">' + inner + App.icon('chevron-right', 16) + '</a>'
          : '<div class="curr-item">' + inner + '<span class="curr-lock">' + App.icon('lock', 14) + '</span></div>';
      }).join('') : '<div class="curr-empty">Belum ada materi pada modul ini.</div>';
      return '<details class="curr-module" ' + (idx === 0 ? 'open' : '') + '>' +
        '<summary><span class="curr-num">' + String(idx + 1).padStart(2, '0') + '</span><span class="curr-mod-title">' + App.esc(mod.title) + '<small>' + mls.length + ' materi</small></span>' + App.icon('chevron-down', 18, 'curr-chev') + '</summary>' +
        '<div class="curr-body">' + rows + '</div>' +
      '</details>';
    }).join('') : '<div class="empty-inline">Kurikulum sedang disusun oleh instruktur.</div>';

    const quizList = quizzes.length ? quizzes.map(function (q) {
      const n = App.questionsOf(db, q.id).length;
      return '<div class="detail-quiz-item"><span class="detail-quiz-icon">' + App.icon('clipboard-check', 19) + '</span><div><strong>' + App.esc(q.title) + '</strong><small>' + n + ' soal · ' + q.durationMinutes + ' menit · KKM ' + q.passingScore + '</small></div></div>';
    }).join('') : '<p class="text-muted">Belum ada kuis untuk kursus ini.</p>';

    const outcomesHtml = outcomes.length ? '<div class="outcome-grid">' + outcomes.map(function (o) {
      return '<div class="outcome-item"><span>' + App.icon('check', 14) + '</span><p>' + App.esc(o) + '</p></div>';
    }).join('') + '</div>' : '<p class="text-muted">Tujuan pembelajaran akan segera dilengkapi.</p>';

    root.innerHTML =
      '<section class="detail-hero"><div class="container">' +
        '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + App.url('index.html') + '">Beranda</a>' + App.icon('chevron-right', 14) + '<a href="' + App.url('pages/courses.html') + '">Katalog Kursus</a>' + App.icon('chevron-right', 14) + '<span>' + App.esc(course.title) + '</span></nav>' +
        '<div class="detail-hero-grid">' +
          '<div class="detail-hero-copy">' +
            '<div class="detail-badges"><span class="tag" style="background:' + App.esc(cat.color) + '">' + App.esc(cat.name) + '</span>' + App.badge(course.level, App.toneFor(course.level)) + '<span class="detail-rating">' + App.icon('star', 15, 'icon-fill') + ' ' + Number(course.rating || 4.8).toFixed(1) + '</span></div>' +
            '<h1>' + App.esc(course.title) + '</h1>' +
            '<p class="detail-lead">' + App.esc(course.description) + '</p>' +
            '<div class="detail-meta-row">' +
              '<div class="detail-meta-item"><span>' + App.icon('layers', 19) + '</span><div><small>Level</small><strong>' + App.esc(course.level) + '</strong></div></div>' +
              '<div class="detail-meta-item"><span>' + App.icon('clock', 19) + '</span><div><small>Durasi</small><strong>' + App.esc(course.duration) + '</strong></div></div>' +
              '<div class="detail-meta-item"><span>' + App.icon('book-open', 19) + '</span><div><small>Materi</small><strong>' + lessons.length + ' materi</strong></div></div>' +
              '<div class="detail-meta-item"><span>' + App.icon('users', 19) + '</span><div><small>Peserta</small><strong>' + enrollmentCount(db, course.id) + ' siswa</strong></div></div>' +
            '</div>' +
            '<div class="detail-inst-line">' + App.avatarHtml(inst, 'md') + '<div><strong>' + App.esc(inst.name) + '</strong><span>' + App.esc(inst.title || 'Instruktur') + '</span></div></div>' +
          '</div>' +
          '<aside class="enroll-card">' +
            '<div class="enroll-thumb"><img src="' + App.url(course.thumbnail) + '" alt="Ilustrasi ' + App.esc(course.title) + '"></div>' +
            '<div class="enroll-body">' +
              '<div class="enroll-price"><span>Biaya program</span><strong>' + App.rupiah(course.price) + '</strong></div>' +
              cta +
              '<ul class="enroll-benefits">' +
                '<li>' + App.icon('check-circle', 16) + ' Akses materi & video pembelajaran</li>' +
                '<li>' + App.icon('check-circle', 16) + ' Kuis pilihan ganda dengan penilaian otomatis</li>' +
                '<li>' + App.icon('check-circle', 16) + 'Sertifikat kelulusan siap cetak</li>' +
                '<li>' + App.icon('check-circle', 16) + ' Pendampingan instruktur di kelas</li>' +
              '</ul>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</div></section>' +
      '<section class="section detail-content-section"><div class="container detail-layout">' +
        '<div class="detail-main">' +
          '<div class="card content-card"><h2>Tentang Kursus</h2><div class="rich-content">' + App.formatContent(course.longDescription) + '</div></div>' +
          '<div class="card content-card"><h2>Yang Akan Anda Pelajari</h2>' + outcomesHtml + '</div>' +
          '<div class="card content-card"><div class="card-head-row"><h2>Kurikulum</h2><span class="muted-pill">' + modules.length + ' modul · ' + lessons.length + ' materi</span></div>' + curriculum + '</div>' +
          '<div class="card content-card"><h2>Evaluasi & Kuis</h2><p class="content-sub">Kerjakan kuis setelah memahami materi untuk mengukur pemahaman Anda.</p>' + quizList + '</div>' +
        '</div>' +
        '<aside class="detail-side">' +
          '<div class="card side-card"><h3>Instruktur Pengampu</h3><div class="side-inst">' + App.avatarHtml(inst, 'lg') + '<div><strong>' + App.esc(inst.name) + '</strong><span>' + App.esc(inst.title || 'Instruktur') + '</span></div></div><p>' + App.esc(inst.bio || 'Instruktur berpengalaman di LKP Binar Komputer Tegal.') + '</p></div>' +
          '<div class="card side-card"><h3>Jadwal Kelas</h3><ul class="side-info-list">' +
            '<li>' + App.icon('calendar', 17) + '<div><small>Hari</small><strong>' + App.esc(course.scheduleDay || '-') + '</strong></div></li>' +
            '<li>' + App.icon('clock', 17) + '<div><small>Waktu</small><strong>' + App.esc(course.scheduleTime || '-') + '</strong></div></li>' +
            '<li>' + App.icon('monitor', 17) + '<div><small>Mode</small><strong>' + App.esc(course.scheduleMode || '-') + '</strong></div></li>' +
            '<li>' + App.icon('map-pin', 17) + '<div><small>Ruang</small><strong>' + App.esc(course.room || '-') + '</strong></div></li>' +
          '</ul></div>' +
          '<div class="card side-card side-help"><span class="side-help-icon">' + App.icon('sparkles', 20) + '</span><h3>Masih ragu memilih kursus?</h3><p>Tanya Asisten Binar tentang program, jadwal, atau biaya. Jawaban berupa simulasi.</p><button type="button" class="btn btn-soft btn-block" id="detailAskBot">' + App.icon('message-circle', 17) + ' Tanya Asisten Binar</button></div>' +
        '</aside>' +
      '</div></section>';

    const enrollBtn = document.getElementById('enrollBtn');
    if (enrollBtn) {
      enrollBtn.addEventListener('click', function () {
        const fresh = DB.load();
        const me = Auth.currentUser();
        if (!me || me.role !== 'student') { App.toast('Masuk sebagai siswa untuk mendaftar kursus.', 'warning'); return; }
        const exists = fresh.enrollments.some(function (e) { return e.studentId === me.id && e.courseId === course.id; });
        if (!exists) {
          fresh.enrollments.push({ id: DB.uid('enr'), studentId: me.id, courseId: course.id, enrolledAt: new Date().toISOString(), completedLessons: [] });
          DB.save(fresh);
        }
        App.toast('Berhasil mendaftar. Selamat belajar!', 'success');
        setTimeout(function () { window.location.href = App.url('pages/learning.html?course=' + encodeURIComponent(course.id)); }, 450);
      });
    }
    const ask = document.getElementById('detailAskBot');
    if (ask) ask.addEventListener('click', function () { if (window.BinarChat && window.BinarChat.open) window.BinarChat.open(); });
  }

  /* ===== Ruang belajar ===== */
  function initLearning() {
    const root = document.getElementById('learningApp');
    if (!root) return;
    const user = Auth.requireRole('student');
    if (!user) return;
    const params = new URLSearchParams(window.location.search);
    const courseId = params.get('course');
    const lessonId = params.get('lesson');
    const db = DB.load();
    const course = findCourse(db, courseId);

    function errorState(title, text, linkLabel, linkHref, iconName) {
      root.innerHTML = '<div class="learn-error-page"><div class="empty-state"><span class="empty-icon">' + App.icon(iconName || 'lock', 32) + '</span><h1>' + App.esc(title) + '</h1><p>' + App.esc(text) + '</p><a class="btn btn-primary" href="' + linkHref + '">' + App.icon('arrow-left', 16) + ' ' + App.esc(linkLabel) + '</a></div></div>';
    }

    if (!course) {
      errorState('Kursus tidak ditemukan', 'Kursus yang Anda buka tidak tersedia atau sudah dihapus.', 'Kembali ke Dashboard', App.url('pages/student.html#courses'), 'book-open');
      return;
    }
    let prog = App.courseProgress(db, user.id, course.id);
    if (!prog.enrollment) {
      errorState('Anda belum terdaftar di kursus ini', 'Daftarkan diri Anda terlebih dahulu melalui halaman detail kursus untuk mengakses materi.', 'Lihat Detail Kursus', App.url('pages/course-detail.html?id=' + encodeURIComponent(course.id)), 'lock');
      return;
    }
    const lessons = prog.lessons;
    if (!lessons.length) {
      errorState('Materi belum tersedia', 'Instruktur belum menambahkan materi untuk kursus ini. Silakan kembali lagi nanti.', 'Kembali ke Dashboard', App.url('pages/student.html#courses'), 'folder-open');
      return;
    }
    let lesson = lessons.find(function (l) { return l.id === lessonId; }) || prog.nextLesson || lessons[0];
    if (!lesson) lesson = lessons[0];
    const modules = App.modulesOf(db, course.id);
    const quizzes = App.quizzesOf(db, course.id);
    const inst = findInstructor(db, course.instructorId);
    const baseLearn = App.url('pages/learning.html?course=' + encodeURIComponent(course.id) + '&lesson=');
    document.title = lesson.title + ' — ' + course.title;
    if (window.BinarChat && window.BinarChat.updateContext) window.BinarChat.updateContext({ page: 'learning', course: course });

    function outlineHtml() {
      const groups = modules.map(function (mod) {
        const mls = lessons.filter(function (l) { return l.moduleId === mod.id; });
        if (!mls.length) return '';
        return '<div class="outline-group"><h4>' + App.esc(mod.title) + '</h4>' + mls.map(function (l) {
          const done = !!prog.doneIds[l.id];
          return '<a class="outline-lesson' + (l.id === lesson.id ? ' current' : '') + (done ? ' done' : '') + '" href="' + baseLearn + encodeURIComponent(l.id) + '">' +
            '<span class="outline-status">' + App.icon(done ? 'check-circle' : 'circle', 17) + '</span>' +
            '<span class="outline-title">' + App.esc(l.title) + '</span>' +
            '<span class="outline-type">' + App.icon(l.type === 'video' ? 'video' : 'file-text', 15) + '</span>' +
          '</a>';
        }).join('') + '</div>';
      }).join('');
      const orphan = lessons.filter(function (l) { return !modules.some(function (m) { return m.id === l.moduleId; }); });
      const orphanHtml = orphan.length ? '<div class="outline-group"><h4>Materi Lainnya</h4>' + orphan.map(function (l) {
        const done = !!prog.doneIds[l.id];
        return '<a class="outline-lesson' + (l.id === lesson.id ? ' current' : '') + (done ? ' done' : '') + '" href="' + baseLearn + encodeURIComponent(l.id) + '"><span class="outline-status">' + App.icon(done ? 'check-circle' : 'circle', 17) + '</span><span class="outline-title">' + App.esc(l.title) + '</span><span class="outline-type">' + App.icon(l.type === 'video' ? 'video' : 'file-text', 15) + '</span></a>';
      }).join('') + '</div>' : '';
      const quizHtml = quizzes.length ? '<div class="outline-quiz"><h4>Kuis Kursus</h4>' + quizzes.map(function (q) {
        const best = App.bestAttempt(db, user.id, q.id);
        const passed = best && best.passed;
        return '<a class="outline-quiz-item" href="' + App.url('pages/quiz.html?id=' + encodeURIComponent(q.id)) + '">' + App.icon('clipboard-check', 17) + '<span><strong>' + App.esc(q.title) + '</strong><small>' + (passed ? 'Lulus · Nilai ' + best.score : best ? 'Belum lulus · Nilai terbaik ' + best.score : 'Belum dikerjakan') + '</small></span>' + App.icon('chevron-right', 15) + '</a>';
      }).join('') + '</div>' : '';
      return groups + orphanHtml + quizHtml;
    }

    function viewHtml() {
      const idx = lessons.indexOf(lesson);
      const prev = idx > 0 ? lessons[idx - 1] : null;
      const next = idx < lessons.length - 1 ? lessons[idx + 1] : null;
      const done = !!prog.doneIds[lesson.id];
      const mod = modules.find(function (m) { return m.id === lesson.moduleId; });
      const isVideo = lesson.type === 'video';
      const cert = db.certificates.find(function (c) { return c.studentId === user.id && c.courseId === course.id; });
      const quizzesPending = quizzes.filter(function (q) { return !App.quizPassed(db, user.id, q.id); });
      let bottomBanner = '';
      if (prog.complete) {
        if (cert) {
          bottomBanner = '<div class="lesson-banner success">' + App.icon('award', 24) + '<div><strong>Selamat! Anda telah menyelesaikan kursus ini.</strong><p>Sertifikat kelulusan Anda sudah terbit dan siap dicetak.</p></div><a class="btn btn-primary btn-sm" href="' + App.url('pages/certificate.html?id=' + encodeURIComponent(cert.id)) + '" target="_blank" rel="noopener">' + App.icon('printer', 15) + ' Lihat Sertifikat</a></div>';
        } else {
          bottomBanner = '<div class="lesson-banner warning">' + App.icon('clipboard-check', 24) + '<div><strong>Semua materi sudah selesai.</strong><p>' + (quizzesPending.length ? 'Selesaikan kuis berikut dengan nilai minimal KKM untuk mendapatkan sertifikat: ' + quizzesPending.map(function (q) { return App.esc(q.title); }).join(', ') + '.' : 'Selesaikan kuis untuk membuka sertifikat.') + '</p></div>' + (quizzesPending.length ? '<a class="btn btn-primary btn-sm" href="' + App.url('pages/quiz.html?id=' + encodeURIComponent(quizzesPending[0].id)) + '">Kerjakan Kuis ' + App.icon('arrow-right', 15) + '</a>' : '') + '</div>';
        }
      }
      let detailButtons = '';
      if (!done) {
        detailButtons = '<button type="button" class="btn btn-primary" id="completeLesson">' + App.icon('check-circle', 18) + ' ' + (next ? 'Tandai Selesai & Lanjut' : 'Tandai Selesai') + '</button>';
      } else {
        detailButtons = '<button type="button" class="btn btn-ghost" id="unmarkLesson">' + App.icon('refresh', 16) + ' Tandai Belum Selesai</button>' +
          (next ? '<a class="btn btn-primary" href="' + baseLearn + encodeURIComponent(next.id) + '">Materi Berikutnya ' + App.icon('arrow-right', 17) + '</a>' : '');
      }
      return '<header class="learn-topbar">' +
          '<div class="learn-topbar-left">' +
            '<button type="button" class="icon-btn learn-outline-toggle" id="outlineToggle" aria-label="Buka daftar materi">' + App.icon('menu', 21) + '</button>' +
            '<a class="learn-brand" href="' + App.url('index.html') + '"><img src="' + App.url('assets/images/logo.svg') + '" alt="Logo Binar Komputer" width="34" height="34"><span>Binar Komputer</span></a>' +
            '<span class="learn-topbar-sep"></span>' +
            '<a class="learn-back" href="' + App.url('pages/student.html#courses') + '">' + App.icon('arrow-left', 16) + ' Dashboard</a>' +
          '</div>' +
          '<div class="learn-topbar-right">' +
            '<div class="learn-top-progress"><span>Progres <strong>' + prog.percent + '%</strong></span><div class="progress"><span style="width:' + prog.percent + '%"></span></div></div>' +
            '<div class="learn-user">' + App.avatarHtml(user, 'sm') + '<span>' + App.esc(String(user.name).split(' ')[0]) + '</span></div>' +
          '</div>' +
        '</header>' +
        '<div class="learn-layout">' +
          '<div class="learn-overlay" id="outlineOverlay"></div>' +
          '<aside class="learn-sidebar" id="learnSidebar" aria-label="Daftar materi kursus">' +
            '<div class="learn-side-head"><span class="learn-side-cat">' + App.esc(findCategory(db, course.categoryId).name) + '</span><h2>' + App.esc(course.title) + '</h2>' +
              '<div class="progress-head"><span>' + prog.completed + ' dari ' + prog.total + ' materi selesai</span><strong>' + prog.percent + '%</strong></div><div class="progress"><span style="width:' + prog.percent + '%"></span></div></div>' +
            '<div class="outline-scroll">' + outlineHtml() + '</div>' +
            '<div class="learn-side-foot"><div class="learn-side-inst">' + App.avatarHtml(inst, 'xs') + '<span>Instruktur: <strong>' + App.esc(inst.name) + '</strong></span></div></div>' +
          '</aside>' +
          '<main class="learn-main" id="learnMain">' +
            '<article class="lesson-card">' +
              '<div class="lesson-breadcrumb">' + App.esc(mod ? mod.title : 'Materi Kursus') + ' <span>•</span> Materi ' + (idx + 1) + ' dari ' + lessons.length + '</div>' +
              '<h1>' + App.esc(lesson.title) + '</h1>' +
              '<div class="lesson-meta">' + App.badge(isVideo ? 'Video Pembelajaran' : 'Materi Bacaan', isVideo ? 'info' : 'primary') + '<span class="lesson-meta-item">' + App.icon('clock', 16) + ' ' + App.esc(lesson.duration || '-') + '</span>' + (done ? App.badge('Selesai', 'success') : App.badge('Belum selesai', 'neutral')) + '</div>' +
              (isVideo ? '<div class="video-frame"><video controls preload="metadata" poster="' + App.url('assets/images/video-poster.svg') + '"><source src="' + App.resolveMedia(lesson.videoUrl) + '">Browser Anda tidak mendukung pemutaran video. <a href="' + App.resolveMedia(lesson.videoUrl) + '">Unduh video demo</a>.</video></div>' + '<p class="video-note">' + App.icon('info', 15) + ' ' + App.esc(lesson.videoNote || 'Video demo pembelajaran. Tekan tombol play untuk memutar.') + '</p>' : '') +
              '<div class="rich-content lesson-content">' + App.formatContent(lesson.content) + '</div>' +
              '<div class="lesson-actions">' +
                '<div class="lesson-nav-buttons">' +
                  (prev ? '<a class="btn btn-ghost" href="' + baseLearn + encodeURIComponent(prev.id) + '">' + App.icon('arrow-left', 17) + ' Sebelumnya</a>' : '<span class="btn btn-ghost is-disabled" aria-disabled="true">' + App.icon('arrow-left', 17) + ' Sebelumnya</span>') +
                '</div>' +
                '<div class="lesson-complete-buttons">' + detailButtons + '</div>' +
              '</div>' +
            '</article>' +
            (next && done ? '<div class="lesson-next-card"><div><small>Materi berikutnya</small><strong>' + App.esc(next.title) + '</strong></div><a class="btn btn-soft btn-sm" href="' + baseLearn + encodeURIComponent(next.id) + '">Buka ' + App.icon('arrow-right', 15) + '</a></div>' : '') +
            bottomBanner +
            '<div class="lesson-foot-note">' + App.icon('info', 15) + ' Progres Anda tersimpan otomatis di browser setelah materi ditandai selesai.</div>' +
          '</main>' +
        '</div>';
    }

    function bind() {
      const toggle = document.getElementById('outlineToggle');
      const overlay = document.getElementById('outlineOverlay');
      if (toggle) toggle.addEventListener('click', function () { document.body.classList.toggle('learn-sidebar-open'); });
      if (overlay) overlay.addEventListener('click', function () { document.body.classList.remove('learn-sidebar-open'); });

      const completeBtn = document.getElementById('completeLesson');
      if (completeBtn) {
        completeBtn.addEventListener('click', function () {
          const fresh = DB.load();
          const enr = fresh.enrollments.find(function (e) { return e.studentId === user.id && e.courseId === course.id; });
          if (!enr) { App.toast('Data pendaftaran tidak ditemukan.', 'error'); return; }
          if (!enr.completedLessons.some(function (c) { return c.lessonId === lesson.id; })) {
            enr.completedLessons.push({ lessonId: lesson.id, completedAt: new Date().toISOString() });
          }
          const cert = App.issueCertificateIfEligible(fresh, user.id, course.id);
          DB.save(fresh);
          const newProg = App.courseProgress(fresh, user.id, course.id);
          const currentIdx = lessons.indexOf(lesson);
          const nextLesson = currentIdx < lessons.length - 1 ? lessons[currentIdx + 1] : null;
          if (cert) {
            prog = newProg; db.certificates = fresh.certificates; render();
            App.openModal({
              title: 'Selamat! Sertifikat Anda Telah Terbit',
              size: 'sm',
              body: '<div class="celebrate"><span class="celebrate-icon">' + App.icon('award', 36) + '</span><h3>' + App.esc(course.title) + '</h3><p>Anda telah menyelesaikan seluruh materi dan lulus kuis. Sertifikat dengan nomor <strong>' + App.esc(cert.number) + '</strong> siap dilihat dan dicetak.</p></div>',
              footerHtml: '<a class="btn btn-primary" href="' + App.url('pages/certificate.html?id=' + encodeURIComponent(cert.id)) + '" target="_blank" rel="noopener">' + App.icon('printer', 16) + ' Lihat & Cetak Sertifikat</a>'
            });
            return;
          }
          if (nextLesson && !newProg.complete) {
            App.toast('Materi ditandai selesai. Lanjut ke materi berikutnya.', 'success');
            setTimeout(function () { window.location.href = baseLearn + encodeURIComponent(nextLesson.id); }, 450);
            return;
          }
          prog = newProg; db.certificates = fresh.certificates; render();
          App.toast(newProg.complete ? 'Semua materi selesai. Periksa syarat sertifikat di bawah.' : 'Materi ditandai selesai.', newProg.complete ? 'info' : 'success');
        });
      }
      const unmarkBtn = document.getElementById('unmarkLesson');
      if (unmarkBtn) {
        unmarkBtn.addEventListener('click', function () {
          const fresh = DB.load();
          const enr = fresh.enrollments.find(function (e) { return e.studentId === user.id && e.courseId === course.id; });
          if (!enr) return;
          enr.completedLessons = enr.completedLessons.filter(function (c) { return c.lessonId !== lesson.id; });
          DB.save(fresh);
          prog = App.courseProgress(fresh, user.id, course.id);
          render();
          App.toast('Tanda selesai materi dibatalkan.', 'info');
        });
      }
    }

    function render() {
      root.innerHTML = viewHtml();
      bind();
      window.scrollTo(0, 0);
    }
    render();
  }

  function init() {
    initHome();
    initCatalog();
    initDetail();
    initLearning();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.Courses = { courseCard: courseCard, findCourse: findCourse, findCategory: findCategory, findInstructor: findInstructor, enrollmentCount: enrollmentCount };
})();
