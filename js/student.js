/* Dashboard siswa */
(function () {
  'use strict';

  let user = null;

  const PAGES = ['overview', 'courses', 'quizzes', 'certificates'];

  function courseById(db, id) { return db.courses.find(function (c) { return c.id === id; }) || null; }
  function quizById(db, id) { return db.quizzes.find(function (q) { return q.id === id; }) || null; }

  function myEnrollments(db) {
    return db.enrollments.filter(function (e) { return e.studentId === user.id; });
  }

  function myCourses(db) {
    return myEnrollments(db).map(function (e) {
      const course = courseById(db, e.courseId);
      if (!course) return null;
      return { course: course, prog: App.courseProgress(db, user.id, e.courseId), enrolledAt: e.enrolledAt };
    }).filter(Boolean);
  }

  function myCertificates(db) {
    return db.certificates.filter(function (c) { return c.studentId === user.id; }).sort(function (a, b) { return new Date(b.issuedAt) - new Date(a.issuedAt); });
  }

  function myAttempts(db) {
    return db.attempts.filter(function (a) { return a.studentId === user.id; }).sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); });
  }

  function continueItemHtml(row) {
    const c = row.course, p = row.prog;
    const href = App.url('pages/learning.html?course=' + encodeURIComponent(c.id) + (p.nextLesson ? '&lesson=' + encodeURIComponent(p.nextLesson.id) : ''));
    return '<div class="continue-item">' +
      '<img src="' + App.url(c.thumbnail) + '" alt="Ilustrasi ' + App.esc(c.title) + '" loading="lazy">' +
      '<div class="continue-info">' +
        '<strong>' + App.esc(c.title) + '</strong>' +
        '<div class="progress-head"><span>' + p.completed + ' dari ' + p.total + ' materi</span><strong>' + p.percent + '%</strong></div>' +
        '<div class="progress"><span style="width:' + p.percent + '%"></span></div>' +
      '</div>' +
      '<div class="continue-side">' +
        '<a class="btn btn-primary btn-sm" href="' + href + '">' + App.icon(p.completed ? 'play-circle' : 'book-open', 15) + ' ' + (p.complete ? 'Ulangi Materi' : p.completed ? 'Lanjutkan' : 'Mulai Belajar') + '</a>' +
        (p.nextLesson ? '<small>Berikutnya: ' + App.esc(p.nextLesson.title) + '</small>' : '<small>Semua materi selesai</small>') +
      '</div>' +
    '</div>';
  }

  /* ===== Overview ===== */
  function renderOverview(db) {
    const rows = myCourses(db);
    const certs = myCertificates(db);
    const attempts = myAttempts(db);
    const totalLessonsDone = rows.reduce(function (n, r) { return n + r.prog.completed; }, 0);
    const quizIds = {};
    rows.forEach(function (r) { App.quizzesOf(db, r.course.id).forEach(function (q) { quizIds[q.id] = true; }); });
    const passedCount = Object.keys(quizIds).filter(function (id) { return App.quizPassed(db, user.id, id); }).length;
    const activeRows = rows.slice().sort(function (a, b) {
      if (a.prog.complete !== b.prog.complete) return a.prog.complete ? 1 : -1;
      return new Date(b.enrolledAt) - new Date(a.enrolledAt);
    });
    const first = activeRows[0];
    const firstHref = first ? App.url('pages/learning.html?course=' + encodeURIComponent(first.course.id) + (first.prog.nextLesson ? '&lesson=' + encodeURIComponent(first.prog.nextLesson.id) : '')) : App.url('pages/courses.html');

    const pendingQuizzes = [];
    rows.forEach(function (r) {
      App.quizzesOf(db, r.course.id).forEach(function (q) {
        const best = App.bestAttempt(db, user.id, q.id);
        if (!best || !best.passed) pendingQuizzes.push({ quiz: q, course: r.course, best: best });
      });
    });

    let html = '<div class="greeting-banner">' +
      '<div><h2>Halo, ' + App.esc(String(user.name).split(',')[0]) + ' 👋</h2>' +
      '<p>' + (first ? (first.prog.complete ? 'Anda sudah menyelesaikan materi ' + App.esc(first.course.title) + '. Periksa kuis atau sertifikat Anda.' : 'Lanjutkan belajar ' + App.esc(first.course.title) + '. Progres Anda saat ini ' + first.prog.percent + '%.') : 'Anda belum terdaftar di kursus mana pun. Jelajahi katalog dan pilih program yang sesuai minat Anda.') + '</p></div>' +
      '<a class="btn btn-ghost" href="' + firstHref + '">' + App.icon('play-circle', 17) + ' ' + (first ? 'Lanjutkan Belajar' : 'Lihat Katalog Kursus') + '</a>' +
    '</div>';

    html += '<div class="stat-grid">' +
      '<div class="stat-card"><span class="stat-icon">' + App.icon('book-open', 21) + '</span><div class="stat-meta"><small>Kursus Diikuti</small><strong>' + rows.length + '</strong><span>' + rows.filter(function (r) { return r.prog.complete; }).length + ' kursus selesai materi</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-green">' + App.icon('check-circle', 21) + '</span><div class="stat-meta"><small>Materi Selesai</small><strong>' + totalLessonsDone + '</strong><span>Seluruh kursus Anda</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-amber">' + App.icon('clipboard-check', 21) + '</span><div class="stat-meta"><small>Kuis Lulus</small><strong>' + passedCount + '</strong><span>dari ' + Object.keys(quizIds).length + ' kuis tersedia</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-purple">' + App.icon('award', 21) + '</span><div class="stat-meta"><small>Sertifikat</small><strong>' + certs.length + '</strong><span>Siap dilihat & dicetak</span></div></div>' +
    '</div>';

    html += '<div class="dash-grid">' +
      '<div class="panel"><div class="panel-head"><div><h2>Lanjutkan Belajar</h2><p>Kursus yang sedang Anda ikuti beserta progresnya.</p></div>' + (rows.length ? '<a class="btn btn-soft btn-sm" href="' + App.url('pages/courses.html') + '">Tambah Kursus ' + App.icon('plus', 14) + '</a>' : '') + '</div>' +
        (rows.length ? '<div class="continue-list">' + activeRows.map(continueItemHtml).join('') + '</div>' : '<div class="empty-state"><span class="empty-icon">' + App.icon('book-open', 30) + '</span><h3>Belum ada kursus</h3><p>Anda belum terdaftar di kursus mana pun. Pilih program di katalog lalu daftar untuk mulai belajar.</p><a class="btn btn-primary" href="' + App.url('pages/courses.html') + '">Buka Katalog Kursus</a></div>') +
      '</div>' +
      '<div class="dash-stack">' +
        '<div class="panel"><div class="panel-head"><h3>Kuis Perlu Dikerjakan</h3></div>' +
          (pendingQuizzes.length ? '<div class="list-rows">' + pendingQuizzes.map(function (x) {
            return '<div class="list-row"><span class="list-icon">' + App.icon('clipboard-check', 18) + '</span><div class="list-main"><strong>' + App.esc(x.quiz.title) + '</strong><small>' + (x.best ? 'Nilai terbaik ' + x.best.score + ' · belum lulus' : 'Belum dikerjakan') + ' · KKM ' + x.quiz.passingScore + '</small></div><a class="btn btn-soft btn-sm" href="' + App.url('pages/quiz.html?id=' + encodeURIComponent(x.quiz.id)) + '">Kerjakan</a></div>';
          }).join('') + '</div>' : '<div class="empty-state" style="padding:18px"><p style="margin:0">' + (rows.length ? 'Semua kuis yang tersedia sudah lulus. Kerja bagus!' : 'Kuis akan muncul setelah Anda terdaftar di kursus.') + '</p></div>') +
        '</div>' +
        '<div class="panel"><div class="panel-head"><h3>Sertifikat Terbaru</h3>' + (certs.length ? '<button type="button" class="link-btn" data-goto="certificates">Lihat semua</button>' : '') + '</div>' +
          (certs.length ? '<div class="list-rows">' + certs.slice(0, 2).map(function (c) {
            const co = courseById(db, c.courseId);
            return '<div class="list-row"><span class="list-icon tone-amber" style="background:var(--amber-soft);color:var(--amber)">' + App.icon('award', 18) + '</span><div class="list-main"><strong>' + App.esc(co ? co.title : 'Kursus') + '</strong><small>' + App.esc(c.number) + ' · ' + App.formatDate(c.issuedAt, 'short') + '</small></div><a class="btn btn-ghost btn-sm" href="' + App.url('pages/certificate.html?id=' + encodeURIComponent(c.id)) + '" target="_blank" rel="noopener">Lihat</a></div>';
          }).join('') + '</div>' : '<div class="empty-state" style="padding:18px"><p style="margin:0">Belum ada sertifikat. Selesaikan semua materi dan lulus kuis untuk mendapatkan sertifikat.</p></div>') +
        '</div>' +
      '</div>' +
    '</div>';

    return html;
  }

  /* ===== Kursus Saya ===== */
  function renderCourses(db) {
    const rows = myCourses(db);
    let html = '<div class="panel"><div class="panel-head"><div><h2>Kursus yang Diikuti</h2><p>' + rows.length + ' kursus terdaftar di akun Anda.</p></div><a class="btn btn-soft btn-sm" href="' + App.url('pages/courses.html') + '">' + App.icon('plus', 14) + ' Cari Kursus Baru</a></div>';
    if (!rows.length) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('book-open', 30) + '</span><h3>Belum terdaftar di kursus</h3><p>Buka katalog kursus, pilih program yang Anda minati, lalu klik tombol daftar pada halaman detail kursus.</p><a class="btn btn-primary" href="' + App.url('pages/courses.html') + '">Buka Katalog Kursus</a></div>';
    } else {
      html += '<div class="continue-list">' + rows.map(function (row) {
        const c = row.course, p = row.prog;
        const href = App.url('pages/learning.html?course=' + encodeURIComponent(c.id) + (p.nextLesson ? '&lesson=' + encodeURIComponent(p.nextLesson.id) : ''));
        const quizCount = App.quizzesOf(db, c.id).length;
        return '<div class="continue-item">' +
          '<img src="' + App.url(c.thumbnail) + '" alt="Ilustrasi ' + App.esc(c.title) + '">' +
          '<div class="continue-info">' +
            '<strong>' + App.esc(c.title) + '</strong>' +
            '<div class="progress-head"><span>' + p.completed + '/' + p.total + ' materi · ' + quizCount + ' kuis</span><strong>' + p.percent + '%</strong></div>' +
            '<div class="progress"><span style="width:' + p.percent + '%"></span></div>' +
            '<small style="display:block;margin-top:6px;color:var(--muted);font-size:.78rem">' + (p.nextLesson ? 'Materi berikutnya: ' + App.esc(p.nextLesson.title) : 'Semua materi sudah selesai') + '</small>' +
          '</div>' +
          '<div class="continue-side">' +
            '<a class="btn btn-primary btn-sm" href="' + href + '">' + App.icon('play-circle', 15) + ' ' + (p.complete ? 'Buka Materi' : 'Lanjutkan Belajar') + '</a>' +
            '<a class="btn btn-ghost btn-sm" href="' + App.url('pages/course-detail.html?id=' + encodeURIComponent(c.id)) + '">Detail Kursus</a>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    }
    return html + '</div>';
  }

  /* ===== Kuis & Nilai ===== */
  function renderQuizzes(db) {
    const rows = myCourses(db);
    const attempts = myAttempts(db);

    let quizHtml = '';
    rows.forEach(function (row) {
      const qs = App.quizzesOf(db, row.course.id);
      if (!qs.length) return;
      quizHtml += '<div class="panel" style="margin-bottom:16px"><div class="panel-head"><div><h3>' + App.esc(row.course.title) + '</h3><p>Kuis untuk kursus ini</p></div></div><div class="list-rows">' +
        qs.map(function (q) {
          const best = App.bestAttempt(db, user.id, q.id);
          const passed = best && best.passed;
          const info = best ? 'Nilai terbaik ' + best.score + ' · ' + (passed ? 'Lulus' : 'Belum lulus') : 'Belum dikerjakan';
          return '<div class="list-row"><span class="list-icon' + (passed ? ' tone-green' : '') + '">' + App.icon(passed ? 'check-circle' : 'clipboard-check', 18) + '</span>' +
            '<div class="list-main"><strong>' + App.esc(q.title) + '</strong><small>' + App.questionsOf(db, q.id).length + ' soal · ' + q.durationMinutes + ' menit · KKM ' + q.passingScore + ' · ' + info + '</small></div>' +
            App.badge(passed ? 'Lulus' : best ? 'Belum Lulus' : 'Belum Dikerjakan', passed ? 'success' : best ? 'danger' : 'neutral') +
            '<a class="btn ' + (passed ? 'btn-ghost' : 'btn-primary') + ' btn-sm" href="' + App.url('pages/quiz.html?id=' + encodeURIComponent(q.id)) + '">' + (best ? 'Kerjakan Ulang' : 'Kerjakan') + '</a></div>';
        }).join('') + '</div></div>';
    });
    if (!quizHtml) {
      quizHtml = '<div class="panel"><div class="empty-state"><span class="empty-icon">' + App.icon('clipboard-check', 30) + '</span><h3>Belum ada kuis</h3><p>Kuis akan muncul di sini setelah Anda terdaftar pada kursus yang memiliki kuis.</p><a class="btn btn-primary" href="' + App.url('pages/courses.html') + '">Lihat Katalog Kursus</a></div></div>';
    }

    let historyHtml = '<div class="panel" style="margin-top:20px"><div class="panel-head"><div><h2>Riwayat Pengerjaan Kuis</h2><p>' + attempts.length + ' percobaan tercatat.</p></div></div>';
    if (!attempts.length) {
      historyHtml += '<div class="table-empty">Belum ada riwayat pengerjaan kuis.</div>';
    } else {
      historyHtml += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Kuis</th><th>Kursus</th><th>Nilai</th><th>Status</th><th>Tanggal</th><th></th></tr></thead><tbody>' +
        attempts.map(function (a) {
          const q = quizById(db, a.quizId);
          const c = courseById(db, a.courseId);
          return '<tr><td><strong>' + App.esc(q ? q.title : 'Kuis') + '</strong></td><td>' + App.esc(c ? c.title : '-') + '</td><td><strong>' + a.score + '</strong> <small class="text-muted">(' + a.correctCount + '/' + a.totalQuestions + ')</small></td><td>' + App.badge(a.passed ? 'Lulus' : 'Tidak Lulus', a.passed ? 'success' : 'danger') + '</td><td>' + App.formatDateTime(a.submittedAt) + '</td><td><div class="table-actions"><button type="button" class="btn btn-ghost btn-sm" data-attempt="' + App.esc(a.id) + '">' + App.icon('eye', 14) + ' Detail</button></div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    historyHtml += '</div>';

    return quizHtml + historyHtml;
  }

  function openAttemptModal(attemptId) {
    const db = DB.load();
    const a = db.attempts.find(function (x) { return x.id === attemptId && x.studentId === user.id; });
    if (!a) { App.toast('Data percobaan tidak ditemukan.', 'error'); return; }
    const q = quizById(db, a.quizId);
    const questions = App.questionsOf(db, a.quizId);
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const body = '<div class="info-box" style="margin-top:0">' + App.icon('info', 17) + '<span>Nilai <strong>' + a.score + '</strong> · ' + a.correctCount + ' benar dari ' + a.totalQuestions + ' soal · ' + App.badge(a.passed ? 'Lulus' : 'Tidak Lulus', a.passed ? 'success' : 'danger') + '</span></div>' +
      '<div class="review-list">' + questions.map(function (question, idx) {
        const ans = (a.answers || []).find(function (x) { return x.questionId === question.id; }) || {};
        const selected = ans.selectedIndex;
        const ok = !!ans.correct;
        const selectedText = selected != null && question.options[selected] != null ? letters[selected] + '. ' + question.options[selected] : 'Tidak dijawab';
        const correctText = letters[question.correctIndex] + '. ' + question.options[question.correctIndex];
        return '<div class="review-item ' + (ok ? 'correct' : 'wrong') + '">' +
          '<div class="review-head">' + App.icon(ok ? 'check-circle' : 'alert-circle', 17) + '<span>' + (idx + 1) + '. ' + App.esc(question.text) + '</span></div>' +
          '<div class="review-answers">' +
            '<span class="' + (ok ? 'ok' : 'bad') + '">Jawaban Anda: ' + App.esc(selectedText) + '</span>' +
            (ok ? '' : '<span class="ok">Jawaban benar: ' + App.esc(correctText) + '</span>') +
            '<span>Pembahasan: ' + App.esc(question.explanation || '-') + '</span>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    App.openModal({
      title: q ? q.title : 'Detail Kuis',
      subtitle: 'Dikerjakan ' + App.formatDateTime(a.submittedAt),
      size: 'lg',
      body: body,
      footerHtml: '<button type="button" class="btn btn-primary" data-modal-close>Tutup</button>'
    });
  }

  /* ===== Sertifikat ===== */
  function renderCertificates(db) {
    const certs = myCertificates(db);
    let html = '<div class="panel"><div class="panel-head"><div><h2>Sertifikat Saya</h2><p>Sertifikat terbit otomatis setelah semua materi selesai dan kuis lulus.</p></div></div>';
    if (!certs.length) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('award', 30) + '</span><h3>Belum ada sertifikat</h3><p>Selesaikan seluruh materi pada kursus Anda, lalu kerjakan kuis dengan nilai minimal KKM. Sertifikat akan langsung terbit.</p><a class="btn btn-primary" href="' + App.url('pages/student.html#courses') + '">Lihat Kursus Saya</a></div>';
    } else {
      html += '<div class="list-rows">' + certs.map(function (c) {
        const co = courseById(db, c.courseId);
        return '<div class="list-row">' +
          '<span class="list-icon" style="background:var(--amber-soft);color:var(--amber)">' + App.icon('award', 19) + '</span>' +
          '<div class="list-main"><strong>' + App.esc(co ? co.title : 'Kursus') + '</strong><small>No. ' + App.esc(c.number) + ' · Terbit ' + App.formatDate(c.issuedAt) + ' · Predikat ' + App.esc(c.grade) + '</small></div>' +
          App.badge('Terverifikasi', 'success') +
          '<a class="btn btn-primary btn-sm" href="' + App.url('pages/certificate.html?id=' + encodeURIComponent(c.id)) + '" target="_blank" rel="noopener">' + App.icon('printer', 15) + ' Lihat & Cetak</a>' +
        '</div>';
      }).join('') + '</div>';
    }
    return html + '</div>';
  }

  function render() {
    const db = DB.load();
    const key = PAGES.indexOf((window.location.hash || '').replace('#', '')) !== -1 ? window.location.hash.replace('#', '') : 'overview';
    document.querySelectorAll('.dash-page').forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-page') === key);
    });
    App.setActive(key);
    const el = document.getElementById('page-' + key);
    if (!el) return;
    if (key === 'overview') el.innerHTML = renderOverview(db);
    else if (key === 'courses') el.innerHTML = renderCourses(db);
    else if (key === 'quizzes') el.innerHTML = renderQuizzes(db);
    else if (key === 'certificates') el.innerHTML = renderCertificates(db);
    App.initIcons(el);
    el.querySelectorAll('[data-attempt]').forEach(function (btn) {
      btn.addEventListener('click', function () { openAttemptModal(btn.getAttribute('data-attempt')); });
    });
    el.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () { window.location.hash = '#' + btn.getAttribute('data-goto'); });
    });
  }

  function init() {
    user = Auth.requireRole('student');
    if (!user) return;
    App.renderShell('student');
    render();
    window.addEventListener('hashchange', render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
