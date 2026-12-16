/* Halaman pengerjaan kuis pilihan ganda untuk siswa */
(function () {
  'use strict';

  let user = null;
  let quiz = null;
  let course = null;
  let questions = [];
  let answers = {};
  let view = 'intro';
  let timerId = null;
  let deadline = 0;
  let resultAttempt = null;
  let resultCert = null;
  let finished = false;
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  function root() { return document.getElementById('quizApp'); }

  function topbarHtml(showTimer) {
    return '<header class="quiz-topbar">' +
      '<div style="display:flex;align-items:center;gap:12px;min-width:0">' +
        '<a class="learn-brand" href="' + App.url('index.html') + '"><img src="' + App.url('assets/images/logo.svg') + '" alt="Logo Binar Komputer" width="34" height="34"><span>Binar Komputer</span></a>' +
        '<span class="learn-topbar-sep" style="width:1px;height:24px;background:var(--border)"></span>' +
        '<a class="learn-back" href="' + App.url('pages/student.html#quizzes') + '" style="display:inline-flex;align-items:center;gap:6px;font-size:.85rem;font-weight:600;color:var(--muted)">' + App.icon('arrow-left', 16) + ' Dashboard</a>' +
      '</div>' +
      '<div class="quiz-topbar-right">' +
        (showTimer ? '<span class="quiz-timer" id="quizTimer" aria-live="off">' + App.icon('timer', 16) + ' <span id="quizTimerText">--:--</span></span>' : '') +
        '<span class="learn-user" style="display:inline-flex;align-items:center;gap:8px;font-size:.84rem;font-weight:600;color:var(--navy)">' + App.avatarHtml(user, 'sm') + '<span>' + App.esc(String(user.name).split(' ')[0]) + '</span></span>' +
      '</div>' +
    '</header>';
  }

  function errorView(iconName, title, text, linkLabel, linkHref) {
    return topbarHtml(false) +
      '<main class="quiz-main"><div class="quiz-card"><div class="empty-state" style="padding:26px 10px">' +
        '<span class="empty-icon">' + App.icon(iconName, 30) + '</span>' +
        '<h1 style="font-size:1.3rem">' + App.esc(title) + '</h1>' +
        '<p>' + App.esc(text) + '</p>' +
        '<a class="btn btn-primary" href="' + linkHref + '">' + App.icon('arrow-left', 16) + ' ' + App.esc(linkLabel) + '</a>' +
      '</div></div></main>';
  }

  function renderIntro() {
    const db = DB.load();
    const best = App.bestAttempt(db, user.id, quiz.id);
    const tries = App.attemptsFor(db, user.id, quiz.id).length;
    const passed = best && best.passed;
    const body = '<main class="quiz-main"><div class="quiz-card">' +
      '<div class="quiz-head">' +
        '<span class="eyebrow">' + App.icon('clipboard-check', 14) + ' Kuis Pilihan Ganda</span>' +
        '<h1>' + App.esc(quiz.title) + '</h1>' +
        '<p>' + App.esc(quiz.description || 'Uji pemahaman Anda pada materi kursus ini.') + '</p>' +
        '<div class="quiz-meta">' +
          App.badge(course.title, 'primary') +
          App.badge(questions.length + ' Soal', 'info') +
          App.badge(quiz.durationMinutes + ' Menit', 'neutral') +
          App.badge('KKM ' + quiz.passingScore, 'warning') +
          (passed ? App.badge('Sudah Lulus', 'success') : best ? App.badge('Belum Lulus', 'danger') : '') +
        '</div>' +
      '</div>' +
      (best ? '<div class="info-box" style="margin-bottom:0">' + App.icon('bar-chart', 17) + '<span>Nilai terbaik Anda: <strong>' + best.score + '</strong> (' + best.correctCount + '/' + best.totalQuestions + ' benar) dari ' + tries + ' percobaan. ' + (passed ? 'Anda tetap dapat mengerjakan ulang untuk memperbaiki nilai.' : 'Anda perlu mencapai nilai minimal ' + quiz.passingScore + ' untuk lulus.') + '</span></div>' : '') +
      '<ul class="quiz-intro-list">' +
        '<li>' + App.icon('check-circle', 17) + '<span>Kerjakan ' + questions.length + ' soal pilihan ganda dalam waktu <strong>' + quiz.durationMinutes + ' menit</strong>. Timer berjalan setelah Anda menekan tombol mulai.</span></li>' +
        '<li>' + App.icon('check-circle', 17) + '<span>Setiap soal memiliki satu jawaban benar. Anda dapat mengubah pilihan sebelum mengirim jawaban.</span></li>' +
        '<li>' + App.icon('check-circle', 17) + '<span>Nilai dan pembahasan langsung tampil setelah jawaban dikirim. Batas lulus (KKM) adalah <strong>' + quiz.passingScore + '</strong>.</span></li>' +
        '<li>' + App.icon('check-circle', 17) + '<span>Waktu habis akan mengirim jawaban secara otomatis. Anda dapat mengerjakan ulang bila belum lulus.</span></li>' +
      '</ul>' +
      '<div class="quiz-submit-bar" style="border-top:0;padding-top:0;margin-top:0">' +
        '<a class="btn btn-ghost" href="' + App.url('pages/student.html#quizzes') + '">' + App.icon('arrow-left', 16) + ' Kembali</a>' +
        '<button type="button" class="btn btn-primary btn-lg" id="startQuiz">' + App.icon('play-circle', 18) + ' Mulai Kuis Sekarang</button>' +
      '</div>' +
    '</div></main>';
    const el = root();
    el.innerHTML = topbarHtml(false) + body;
    const start = document.getElementById('startQuiz');
    if (start) start.addEventListener('click', startQuiz);
  }

  function startQuiz() {
    answers = {};
    finished = false;
    view = 'taking';
    deadline = Date.now() + (Number(quiz.durationMinutes) || 15) * 60000;
    App.toast('Waktu mulai berjalan. Semoga berhasil!', 'info');
    renderTaking();
    startTimer();
  }

  function renderTaking() {
    const el = root();
    el.innerHTML = topbarHtml(true) +
      '<main class="quiz-main">' +
        '<div class="quiz-card" style="padding:22px 26px;margin-bottom:16px">' +
          '<div class="quiz-head" style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:flex-start">' +
            '<div><span class="eyebrow" style="margin-bottom:8px">' + App.icon('clipboard-check', 14) + ' ' + App.esc(course.title) + '</span><h1 style="font-size:1.35rem;margin-bottom:4px">' + App.esc(quiz.title) + '</h1><p style="margin:0">Jawab semua soal, lalu klik "Kirim Jawaban". KKM: <strong>' + quiz.passingScore + '</strong>.</p></div>' +
          '</div>' +
          '<div class="quiz-progress" style="margin:16px 0 0">' +
            '<div class="progress-head"><span id="quizAnsweredCount">0 dari ' + questions.length + ' soal terjawab</span><strong id="quizAnsweredPercent">0%</strong></div>' +
            '<div class="progress"><span id="quizAnsweredBar" style="width:0%"></span></div>' +
          '</div>' +
        '</div>' +
        '<form id="quizForm" novalidate>' +
          questions.map(function (q, idx) {
            return '<div class="question-card" data-qcard="' + App.esc(q.id) + '">' +
              '<div class="question-title"><span class="q-num">' + (idx + 1) + '</span><span>' + App.esc(q.text) + '</span></div>' +
              '<div class="option-list" role="radiogroup" aria-label="Soal ' + (idx + 1) + '">' +
                q.options.map(function (opt, oi) {
                  return '<label class="option-item">' +
                    '<input type="radio" name="q-' + App.esc(q.id) + '" value="' + oi + '" data-qid="' + App.esc(q.id) + '">' +
                    '<span class="option-letter">' + LETTERS[oi] + '</span>' +
                    '<span class="option-text">' + App.esc(opt) + '</span>' +
                  '</label>';
                }).join('') +
              '</div>' +
            '</div>';
          }).join('') +
          '<div class="quiz-submit-bar">' +
            '<span class="quiz-answered-count" id="quizSubmitHint">Masih ada ' + questions.length + ' soal yang belum dijawab.</span>' +
            '<button type="submit" class="btn btn-primary btn-lg" id="submitQuiz">' + App.icon('send', 17) + ' Kirim Jawaban</button>' +
          '</div>' +
        '</form>' +
      '</main>';

    const form = document.getElementById('quizForm');
    if (form) {
      form.addEventListener('change', function (e) {
        const input = e.target;
        if (!input || input.type !== 'radio') return;
        const qid = input.getAttribute('data-qid');
        if (!qid) return;
        answers[qid] = parseInt(input.value, 10);
        const card = form.querySelector('[data-qcard="' + qid + '"]');
        if (card) card.classList.add('answered');
        updateProgress();
      });
      form.addEventListener('submit', function (e) { e.preventDefault(); trySubmit(); });
    }
    updateProgress();
    tickTimer();
  }

  function updateProgress() {
    const answered = Object.keys(answers).length;
    const total = questions.length;
    const percent = total ? Math.round((answered / total) * 100) : 0;
    const count = document.getElementById('quizAnsweredCount');
    const pct = document.getElementById('quizAnsweredPercent');
    const bar = document.getElementById('quizAnsweredBar');
    const hint = document.getElementById('quizSubmitHint');
    if (count) count.textContent = answered + ' dari ' + total + ' soal terjawab';
    if (pct) pct.textContent = percent + '%';
    if (bar) bar.style.width = percent + '%';
    if (hint) {
      const left = total - answered;
      hint.textContent = left ? 'Masih ada ' + left + ' soal yang belum dijawab.' : 'Semua soal sudah dijawab. Periksa kembali sebelum mengirim.';
    }
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      tickTimer();
      if (view === 'taking' && Date.now() >= deadline && !finished) {
        stopTimer();
        App.toast('Waktu habis! Jawaban Anda dikirim otomatis.', 'warning');
        finishQuiz();
      }
    }, 1000);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function tickTimer() {
    const wrap = document.getElementById('quizTimer');
    const text = document.getElementById('quizTimerText');
    if (!wrap || !text) return;
    const remain = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const m = Math.floor(remain / 60), s = remain % 60;
    text.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    wrap.classList.toggle('warning', remain <= 120 && remain > 30);
    wrap.classList.toggle('danger', remain <= 30);
  }

  function trySubmit() {
    if (finished) return;
    const unanswered = questions.filter(function (q) { return answers[q.id] == null; }).length;
    if (!unanswered) { finishQuiz(); return; }
    App.confirm({
      title: 'Masih Ada Soal Kosong',
      message: '<p>Masih ada <strong>' + unanswered + ' soal</strong> yang belum dijawab. Soal kosong dihitung salah.</p><p class="text-muted">Yakin ingin mengirim jawaban sekarang?</p>',
      confirmLabel: 'Kirim Jawaban',
      cancelLabel: 'Kembali Mengerjakan',
      danger: false,
      onConfirm: function () { finishQuiz(); }
    });
  }

  function finishQuiz() {
    if (finished) return;
    finished = true;
    stopTimer();
    const fresh = DB.load();
    const list = questions.map(function (q) {
      const selected = answers[q.id] == null ? null : answers[q.id];
      return { questionId: q.id, selectedIndex: selected, correct: selected === q.correctIndex };
    });
    const correctCount = list.filter(function (a) { return a.correct; }).length;
    const total = questions.length;
    const score = total ? Math.round((correctCount / total) * 100) : 0;
    const passed = score >= (Number(quiz.passingScore) || 0);
    const attempt = {
      id: DB.uid('att'),
      quizId: quiz.id,
      courseId: quiz.courseId,
      studentId: user.id,
      score: score,
      correctCount: correctCount,
      totalQuestions: total,
      passed: passed,
      answers: list,
      submittedAt: new Date().toISOString()
    };
    fresh.attempts.push(attempt);
    let cert = null;
    try { cert = App.issueCertificateIfEligible(fresh, user.id, quiz.courseId); } catch (e) { cert = null; }
    DB.save(fresh);
    resultAttempt = attempt;
    resultCert = cert;
    view = 'result';
    renderResult();
    if (cert) App.toast('Selamat! Sertifikat kelulusan Anda telah terbit.', 'success');
    else if (passed) App.toast('Kuis lulus dengan nilai ' + score + '.', 'success');
    else App.toast('Nilai ' + score + '. Belum mencapai KKM ' + quiz.passingScore + ', silakan coba lagi.', 'warning');
  }

  function renderResult() {
    const a = resultAttempt;
    const passed = a.passed;
    const db = DB.load();
    const passedIds = questions.map(function (q) {
      const ans = (a.answers || []).find(function (x) { return x.questionId === q.id; }) || {};
      return { q: q, ans: ans };
    });
    const el = root();
    el.innerHTML = topbarHtml(false) +
      '<main class="quiz-main"><div class="quiz-card">' +
        '<div class="quiz-result">' +
          '<div class="result-score ' + (passed ? 'passed' : 'failed') + '"><strong>' + a.score + '</strong><small>NILAI</small></div>' +
          '<h1>' + (passed ? 'Selamat, Anda Lulus!' : 'Belum Mencapai KKM') + '</h1>' +
          '<p>' + (passed ? 'Kerja bagus! Anda menjawab ' + a.correctCount + ' dari ' + a.totalQuestions + ' soal dengan benar dan telah memenuhi KKM ' + quiz.passingScore + '.' : 'Anda menjawab ' + a.correctCount + ' dari ' + a.totalQuestions + ' soal dengan benar. Nilai minimal yang dibutuhkan adalah ' + quiz.passingScore + '. Pelajari kembali materi lalu coba lagi.') + '</p>' +
          '<div class="result-facts">' +
            '<div class="result-fact"><small>Nilai</small><strong>' + a.score + '</strong></div>' +
            '<div class="result-fact"><small>Jawaban Benar</small><strong>' + a.correctCount + ' / ' + a.totalQuestions + '</strong></div>' +
            '<div class="result-fact"><small>Status</small><strong>' + (passed ? 'Lulus' : 'Belum Lulus') + '</strong></div>' +
          '</div>' +
          (resultCert ? '<div class="lesson-banner success" style="margin-top:0;text-align:left">' + App.icon('award', 24) + '<div><strong>Sertifikat kelulusan sudah terbit!</strong><p>Semua materi selesai dan seluruh kuis kursus telah lulus. Sertifikat nomor ' + App.esc(resultCert.number) + ' siap dicetak.</p></div><a class="btn btn-primary btn-sm" href="' + App.url('pages/certificate.html?id=' + encodeURIComponent(resultCert.id)) + '" target="_blank" rel="noopener">' + App.icon('printer', 15) + ' Lihat & Cetak Sertifikat</a></div>' : '') +
          '<div class="result-actions">' +
            '<button type="button" class="btn btn-ghost" id="retryQuiz">' + App.icon('refresh', 16) + ' Kerjakan Ulang</button>' +
            '<a class="btn btn-ghost" href="' + App.url('pages/learning.html?course=' + encodeURIComponent(quiz.courseId)) + '">' + App.icon('book-open', 16) + ' Buka Materi Kursus</a>' +
            '<a class="btn btn-primary" href="' + App.url('pages/student.html#quizzes') + '">' + App.icon('layout-dashboard', 16) + ' Kembali ke Dashboard</a>' +
          '</div>' +
        '</div>' +
        '<h2 style="margin-top:26px;font-size:1.1rem">Pembahasan Jawaban</h2>' +
        '<div class="review-list" style="margin-top:12px">' +
          passedIds.map(function (item, idx) {
            const q = item.q, ans = item.ans;
            const selected = ans.selectedIndex;
            const ok = selected === q.correctIndex;
            const selectedText = selected != null && q.options[selected] != null ? LETTERS[selected] + '. ' + q.options[selected] : 'Tidak dijawab';
            return '<div class="review-item ' + (ok ? 'correct' : 'wrong') + '">' +
              '<div class="review-head">' + App.icon(ok ? 'check-circle' : 'alert-circle', 17) + '<span>' + (idx + 1) + '. ' + App.esc(q.text) + '</span></div>' +
              '<div class="review-answers">' +
                '<span class="' + (ok ? 'ok' : 'bad') + '">Jawaban Anda: ' + App.esc(selectedText) + '</span>' +
                (ok ? '' : '<span class="ok">Jawaban benar: ' + App.esc(LETTERS[q.correctIndex] + '. ' + q.options[q.correctIndex]) + '</span>') +
              '</div>' +
              (q.explanation ? '<p class="review-explain"><strong>Pembahasan:</strong> ' + App.esc(q.explanation) + '</p>' : '') +
            '</div>';
          }).join('') +
        '</div>' +
      '</div></main>';

    const retry = document.getElementById('retryQuiz');
    if (retry) retry.addEventListener('click', function () { view = 'intro'; answers = {}; finished = false; resultCert = null; renderIntro(); });
    void db;
  }

  function init() {
    user = Auth.requireRole('student');
    if (!user) return;
    const id = new URLSearchParams(window.location.search).get('id');
    const db = DB.load();
    quiz = db.quizzes.find(function (q) { return q.id === id; }) || null;
    if (!quiz) {
      root().innerHTML = errorView('clipboard-check', 'Kuis tidak ditemukan', 'Kuis yang Anda buka tidak tersedia atau sudah dihapus.', 'Kembali ke Dashboard', App.url('pages/student.html#quizzes'));
      return;
    }
    course = db.courses.find(function (c) { return c.id === quiz.courseId; }) || null;
    if (!course) {
      root().innerHTML = errorView('book-open', 'Kursus tidak ditemukan', 'Kursus untuk kuis ini sudah tidak tersedia.', 'Kembali ke Dashboard', App.url('pages/student.html#quizzes'));
      return;
    }
    const enrolled = db.enrollments.some(function (e) { return e.studentId === user.id && e.courseId === course.id; });
    if (!enrolled) {
      root().innerHTML = errorView('lock', 'Anda belum terdaftar di kursus ini', 'Daftarkan diri Anda terlebih dahulu pada kursus ' + course.title + ' untuk mengerjakan kuis ini.', 'Lihat Detail Kursus', App.url('pages/course-detail.html?id=' + encodeURIComponent(course.id)));
      return;
    }
    questions = App.questionsOf(db, quiz.id);
    if (!questions.length) {
      root().innerHTML = errorView('clipboard-check', 'Soal belum tersedia', 'Kuis ini belum memiliki soal. Silakan hubungi instruktur atau coba lagi nanti.', 'Kembali ke Dashboard', App.url('pages/student.html#quizzes'));
      return;
    }
    document.title = quiz.title + ' — LKP Binar Komputer Tegal';
    renderIntro();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
