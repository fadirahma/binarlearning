/* Utilitas bersama, komponen UI, dan kerangka dashboard */
(function () {
  'use strict';

  const NAV = {
    admin: [
      { key: 'overview', label: 'Dashboard', icon: 'layout-dashboard', title: 'Dashboard Admin', subtitle: 'Ringkasan aktivitas belajar LKP Binar Komputer Tegal.' },
      { key: 'users', label: 'Manajemen Pengguna', icon: 'users', title: 'Manajemen Pengguna', subtitle: 'Kelola akun admin, instruktur, dan siswa.' },
      { key: 'courses', label: 'Manajemen Kursus', icon: 'book-open', title: 'Manajemen Kursus', subtitle: 'Tambah, ubah, dan atur program kursus.' },
      { key: 'categories', label: 'Manajemen Kategori', icon: 'tags', title: 'Manajemen Kategori', subtitle: 'Kelompokkan program kursus berdasarkan bidang.' },
      { key: 'registrations', label: 'Manajemen Pendaftaran', icon: 'clipboard-list', title: 'Manajemen Pendaftaran', subtitle: 'Tindak lanjuti pendaftar baru dan jadikan siswa.' },
      { key: 'certificates', label: 'Manajemen Sertifikat', icon: 'award', title: 'Manajemen Sertifikat', subtitle: 'Terbitkan dan kelola sertifikat kelulusan siswa.' },
      { key: 'catalog', label: 'Katalog Kursus', icon: 'globe', type: 'link', href: 'pages/courses.html' }
    ],
    instructor: [
      { key: 'overview', label: 'Dashboard', icon: 'layout-dashboard', title: 'Dashboard Instruktur', subtitle: 'Pantau kursus dan aktivitas siswa yang Anda ampu.' },
      { key: 'courses', label: 'Kursus Saya', icon: 'book-open', title: 'Kursus yang Diampu', subtitle: 'Daftar kursus dan siswa yang menjadi tanggung jawab Anda.' },
      { key: 'materials', label: 'Materi & Video', icon: 'folder-open', title: 'Materi & Video Pembelajaran', subtitle: 'Kelola modul, materi bacaan, dan video untuk kursus Anda.' },
      { key: 'quizzes', label: 'Manajemen Kuis', icon: 'clipboard-check', title: 'Manajemen Kuis', subtitle: 'Buat dan atur kuis pilihan ganda untuk kursus Anda.' },
      { key: 'results', label: 'Hasil Kuis', icon: 'bar-chart', title: 'Hasil Pengerjaan Kuis', subtitle: 'Lihat nilai dan jawaban siswa pada kursus Anda.' },
      { key: 'catalog', label: 'Katalog Kursus', icon: 'globe', type: 'link', href: 'pages/courses.html' }
    ],
    student: [
      { key: 'overview', label: 'Dashboard', icon: 'layout-dashboard', title: 'Dashboard Siswa', subtitle: 'Pantau progres belajar dan capaian Anda.' },
      { key: 'courses', label: 'Kursus Saya', icon: 'book-open', title: 'Kursus yang Diikuti', subtitle: 'Lanjutkan pembelajaran dan pantau progres Anda.' },
      { key: 'quizzes', label: 'Kuis & Nilai', icon: 'clipboard-check', title: 'Kuis & Nilai', subtitle: 'Kerjakan kuis dan lihat riwayat nilai Anda.' },
      { key: 'certificates', label: 'Sertifikat', icon: 'award', title: 'Sertifikat Saya', subtitle: 'Lihat dan cetak sertifikat kelulusan Anda.' },
      { key: 'catalog', label: 'Katalog Kursus', icon: 'globe', type: 'link', href: 'pages/courses.html' }
    ]
  };

  const ROLE_LABEL = { admin: 'Admin', instructor: 'Instruktur', student: 'Siswa' };
  const AVATAR_COLORS = ['#2563EB', '#0EA5E9', '#7C3AED', '#0D9488', '#EA580C', '#DB2777', '#4F46E5', '#059669'];

  let shellRole = null;
  let modalKeyHandler = null;

  function base() {
    return (document.body && document.body.dataset.base) || '';
  }

  function url(path) {
    if (path == null) return '';
    const s = String(path);
    if (/^(https?:|mailto:|tel:|#|blob:|data:)/i.test(s)) return s;
    return base() + s.replace(/^\/+/, '');
  }

  function resolveMedia(u) {
    const s = (u || '').trim() || 'assets/videos/demo-lesson.mp4';
    if (/^(https?:|blob:|data:)/i.test(s)) return s;
    return url(s);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function icon(name, size, cls) {
    return Icons.svg(name, size || 18, cls || '');
  }

  function initIcons(root) {
    Icons.hydrate(root || document);
  }

  function roleLabel(role) {
    return ROLE_LABEL[role] || role || '-';
  }

  function initials(name) {
    const clean = String(name || '?').replace(/,.*$/, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function colorFor(str) {
    let sum = 0;
    String(str || '').split('').forEach(function (ch) { sum += ch.charCodeAt(0); });
    return AVATAR_COLORS[sum % AVATAR_COLORS.length];
  }

  function avatarHtml(user, size) {
    const name = user && user.name ? user.name : '?';
    return '<span class="avatar avatar-' + (size || 'md') + '" style="background:' + colorFor(name) + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
  }

  function badge(text, tone) {
    return '<span class="badge badge-' + (tone || 'neutral') + '">' + esc(text) + '</span>';
  }

  function toneFor(value) {
    const map = {
      'Aktif': 'success', 'Terverifikasi': 'success', 'Lulus': 'success', 'Sangat Baik': 'success',
      'Baik': 'primary', 'Cukup': 'warning', 'Dihubungi': 'warning', 'Menengah': 'warning',
      'Draf': 'neutral', 'Baru': 'info', 'Pemula': 'info',
      'Nonaktif': 'danger', 'Ditolak': 'danger', 'Tidak Lulus': 'danger', 'Perlu Perbaikan': 'danger', 'Lanjut': 'danger'
    };
    return map[value] || 'neutral';
  }

  function toDate(value) {
    if (!value) return null;
    const d = value instanceof Date ? value : new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  function formatDate(value, style) {
    const d = toDate(value);
    if (!d) return '-';
    const opt = style === 'short'
      ? { day: 'numeric', month: 'short', year: 'numeric' }
      : style === 'month'
        ? { month: 'long', year: 'numeric' }
        : { day: 'numeric', month: 'long', year: 'numeric' };
    return d.toLocaleDateString('id-ID', opt);
  }

  function formatDateTime(value) {
    const d = toDate(value);
    if (!d) return '-';
    const date = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
    return date + ', ' + time;
  }

  function timeAgo(value) {
    const d = toDate(value);
    if (!d) return '-';
    const diff = Math.max(0, Date.now() - d.getTime());
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Baru saja';
    if (mins < 60) return mins + ' menit lalu';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + ' jam lalu';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + ' hari lalu';
    return formatDate(d, 'short');
  }

  function rupiah(num) {
    const n = Number(num) || 0;
    return 'Rp' + n.toLocaleString('id-ID');
  }

  function todayInput() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  /* ===== Format konten materi ===== */
  function formatContent(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let para = [];
    let list = [];

    function inline(t) {
      return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    }
    function flushPara() {
      if (para.length) { html += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; }
    }
    function flushList() {
      if (list.length) { html += '<ul>' + list.map(function (li) { return '<li>' + inline(li) + '</li>'; }).join('') + '</ul>'; list = []; }
    }
    lines.forEach(function (raw) {
      const line = raw.trim();
      if (!line) { flushPara(); flushList(); return; }
      if (line.indexOf('## ') === 0) {
        flushPara(); flushList();
        html += '<h3>' + inline(line.slice(3)) + '</h3>';
      } else if (line.indexOf('- ') === 0) {
        flushPara();
        list.push(line.slice(2));
      } else {
        flushList();
        para.push(line);
      }
    });
    flushPara(); flushList();
    return html || '<p>Materi belum memiliki konten.</p>';
  }

  function plainContent(text, limit) {
    let plain = String(text || '').replace(/^##\s+/gm, '').replace(/^-\s+/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    if (limit && plain.length > limit) plain = plain.slice(0, limit).trim() + '…';
    return plain;
  }

  /* ===== Toast ===== */
  function toast(message, type, title) {
    const root = document.getElementById('toastRoot') || (function () {
      const r = document.createElement('div'); r.id = 'toastRoot'; r.className = 'toast-root'; document.body.appendChild(r); return r;
    })();
    const kind = type || 'success';
    const iconName = { success: 'check-circle', error: 'alert-circle', info: 'info', warning: 'alert-triangle' }[kind] || 'info';
    const el = document.createElement('div');
    el.className = 'toast toast-' + kind;
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="toast-icon">' + icon(iconName, 20) + '</span><div class="toast-body">' +
      (title ? '<strong>' + esc(title) + '</strong>' : '') + '<span>' + esc(message) + '</span></div>' +
      '<button type="button" class="toast-close" aria-label="Tutup notifikasi">' + icon('x', 15) + '</button>';
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    const close = function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 260); };
    el.querySelector('.toast-close').addEventListener('click', close);
    setTimeout(close, 4500);
  }

  /* ===== Modal ===== */
  function modalRoot() {
    let root = document.getElementById('modalRoot');
    if (!root) { root = document.createElement('div'); root.id = 'modalRoot'; document.body.appendChild(root); }
    return root;
  }

  function closeModal() {
    const root = modalRoot();
    const backdrop = root.querySelector('.modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    document.body.classList.remove('modal-open');
    if (modalKeyHandler) { document.removeEventListener('keydown', modalKeyHandler); modalKeyHandler = null; }
    setTimeout(function () { if (root.contains(backdrop) && !backdrop.classList.contains('open')) root.innerHTML = ''; }, 180);
  }

  function openModal(opts) {
    const o = opts || {};
    closeModal();
    const root = modalRoot();
    const hasForm = typeof o.onSubmit === 'function';
    const size = o.size || 'md';
    const title = o.title || 'Detail';
    const footer = hasForm
      ? '<button type="button" class="btn btn-ghost" data-modal-close>' + esc(o.cancelLabel || 'Batal') + '</button>' +
        '<button type="submit" class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" id="modalSubmit">' + icon(o.danger ? 'trash' : 'check', 16) + ' ' + esc(o.submitLabel || 'Simpan') + '</button>'
      : (o.footerHtml || '') + '<button type="button" class="btn btn-primary" data-modal-close>Tutup</button>';
    const inner = hasForm ? 'form' : 'div';
    const innerAttrs = hasForm ? ' class="modal-inner" id="modalForm" novalidate' : ' class="modal-inner"';
    root.innerHTML =
      '<div class="modal-backdrop" id="modalBackdrop">' +
        '<div class="modal-card modal-' + size + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' +
          '<' + inner + innerAttrs + '>' +
            '<div class="modal-header">' +
              '<div><h2 id="modalTitle">' + esc(title) + '</h2>' + (o.subtitle ? '<p>' + esc(o.subtitle) + '</p>' : '') + '</div>' +
              '<button type="button" class="icon-btn modal-x" data-modal-close aria-label="Tutup dialog">' + icon('x', 19) + '</button>' +
            '</div>' +
            '<div class="modal-body">' + (o.body || '') + '</div>' +
            '<div class="modal-footer">' + footer + '</div>' +
          '</' + inner + '>' +
        '</div>' +
      '</div>';
    initIcons(root);
    const backdrop = root.querySelector('.modal-backdrop');
    const form = root.querySelector('#modalForm');
    document.body.classList.add('modal-open');

    root.querySelectorAll('[data-modal-close]').forEach(function (btn) { btn.addEventListener('click', closeModal); });
    backdrop.addEventListener('mousedown', function (e) { if (e.target === backdrop) closeModal(); });
    modalKeyHandler = function (e) { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', modalKeyHandler);

    if (hasForm && form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.classList.add('was-validated');
          if (form.reportValidity) form.reportValidity();
          return;
        }
        const result = o.onSubmit(new FormData(form), form);
        if (result === false) return;
        closeModal();
      });
    }
    requestAnimationFrame(function () { backdrop.classList.add('open'); });
    setTimeout(function () {
      const focusEl = root.querySelector('.modal-body input:not([type=hidden]):not([disabled]), .modal-body select, .modal-body textarea, .modal-footer [data-modal-close]');
      if (focusEl) focusEl.focus();
      if (typeof o.onOpen === 'function') o.onOpen(root, form, closeModal);
    }, 40);
  }

  function confirmDialog(opts) {
    const o = opts || {};
    openModal({
      title: o.title || 'Konfirmasi',
      size: 'sm',
      danger: o.danger !== false,
      submitLabel: o.confirmLabel || 'Hapus',
      cancelLabel: o.cancelLabel || 'Batal',
      body: '<div class="confirm-body"><div class="confirm-icon ' + (o.danger === false ? '' : 'danger') + '">' + icon(o.danger === false ? 'help-circle' : 'alert-triangle', 24) + '</div><div>' + (o.message || '') + '</div></div>',
      onSubmit: function () { if (typeof o.onConfirm === 'function') o.onConfirm(); }
    });
  }

  function field(o) {
    const id = o.id || ('f-' + o.name);
    const type = o.type || 'text';
    const req = o.required ? ' required' : '';
    const attrs = o.attrs || '';
    let control = '';
    if (type === 'select') {
      control = '<select class="form-control" id="' + esc(id) + '" name="' + esc(o.name) + '"' + req + ' ' + attrs + '>' +
        (o.options || []).map(function (op) {
          const val = typeof op === 'object' ? op.value : op;
          const label = typeof op === 'object' ? op.label : op;
          return '<option value="' + esc(val) + '"' + (String(val) === String(o.value == null ? '' : o.value) ? ' selected' : '') + '>' + esc(label) + '</option>';
        }).join('') + '</select>';
    } else if (type === 'textarea') {
      control = '<textarea class="form-control" id="' + esc(id) + '" name="' + esc(o.name) + '" rows="' + (o.rows || 3) + '" placeholder="' + esc(o.placeholder || '') + '"' + req + ' ' + attrs + '>' + esc(o.value == null ? '' : o.value) + '</textarea>';
    } else {
      control = '<input class="form-control" type="' + esc(type) + '" id="' + esc(id) + '" name="' + esc(o.name) + '" value="' + esc(o.value == null ? '' : o.value) + '" placeholder="' + esc(o.placeholder || '') + '"' + req + ' ' + attrs + '>';
    }
    return '<div class="form-group ' + (o.className || '') + '">' +
      '<label for="' + esc(id) + '">' + esc(o.label) + (o.required ? ' <span class="req">*</span>' : '') + '</label>' + control +
      (o.hint ? '<small class="form-hint">' + o.hint + '</small>' : '') + '</div>';
  }

  /* ===== Data dan progres ===== */
  function modulesOf(db, courseId) {
    return db.modules.filter(function (m) { return m.courseId === courseId; }).sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); });
  }

  function lessonsOf(db, courseId) {
    const mods = modulesOf(db, courseId);
    const modIndex = {};
    mods.forEach(function (m, i) { modIndex[m.id] = i; });
    return db.lessons.filter(function (l) { return l.courseId === courseId; }).sort(function (a, b) {
      const ma = modIndex[a.moduleId] == null ? 999 : modIndex[a.moduleId];
      const mb = modIndex[b.moduleId] == null ? 999 : modIndex[b.moduleId];
      if (ma !== mb) return ma - mb;
      return (Number(a.order) || 0) - (Number(b.order) || 0);
    });
  }

  function quizzesOf(db, courseId) {
    return db.quizzes.filter(function (q) { return q.courseId === courseId; }).sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); });
  }

  function questionsOf(db, quizId) {
    return db.questions.filter(function (q) { return q.quizId === quizId; });
  }

  function courseProgress(db, studentId, courseId) {
    const enrollment = db.enrollments.find(function (e) { return e.studentId === studentId && e.courseId === courseId; }) || null;
    const doneIds = {};
    (enrollment ? enrollment.completedLessons : []).forEach(function (c) { doneIds[c.lessonId] = true; });
    const lessons = lessonsOf(db, courseId);
    const completed = lessons.filter(function (l) { return !!doneIds[l.id]; }).length;
    const total = lessons.length;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    return {
      enrollment: enrollment,
      lessons: lessons,
      doneIds: doneIds,
      total: total,
      completed: completed,
      percent: percent,
      complete: total > 0 && completed === total,
      nextLesson: lessons.find(function (l) { return !doneIds[l.id]; }) || null
    };
  }

  function attemptsFor(db, studentId, quizId) {
    return db.attempts.filter(function (a) { return a.studentId === studentId && a.quizId === quizId; }).sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); });
  }

  function bestAttempt(db, studentId, quizId) {
    const list = attemptsFor(db, studentId, quizId);
    if (!list.length) return null;
    return list.slice().sort(function (a, b) { return b.score - a.score; })[0];
  }

  function quizPassed(db, studentId, quizId) {
    return db.attempts.some(function (a) { return a.studentId === studentId && a.quizId === quizId && a.passed; });
  }

  function gradeFromScore(score) {
    const s = Number(score) || 0;
    if (s >= 90) return 'Sangat Baik';
    if (s >= 80) return 'Baik';
    if (s >= 70) return 'Cukup';
    return 'Perlu Perbaikan';
  }

  function nextCertificateNumber(db, when) {
    const year = (toDate(when) || new Date()).getFullYear();
    let max = 0;
    db.certificates.forEach(function (c) {
      const m = /\/\s*(\d+)\s*$/.exec(String(c.number || ''));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    let seq = max + 1;
    let number;
    do {
      number = 'BKT/' + year + '/' + String(seq).padStart(3, '0');
      seq++;
    } while (db.certificates.some(function (c) { return c.number === number; }));
    return number;
  }

  function issueCertificateIfEligible(db, studentId, courseId) {
    const prog = courseProgress(db, studentId, courseId);
    if (!prog.enrollment || !prog.complete) return null;
    const exists = db.certificates.find(function (c) { return c.studentId === studentId && c.courseId === courseId; });
    if (exists) return null;
    const quizzes = quizzesOf(db, courseId);
    let sum = 0;
    for (let i = 0; i < quizzes.length; i++) {
      const best = bestAttempt(db, studentId, quizzes[i].id);
      if (!best || !quizPassed(db, studentId, quizzes[i].id)) return null;
      sum += best.score;
    }
    const avg = quizzes.length ? Math.round(sum / quizzes.length) : 100;
    const cert = {
      id: DB.uid('cert'),
      number: nextCertificateNumber(db, new Date()),
      studentId: studentId,
      courseId: courseId,
      issuedAt: new Date().toISOString(),
      grade: gradeFromScore(avg)
    };
    db.certificates.push(cert);
    return cert;
  }

  /* ===== Notifikasi ===== */
  function notificationsFor(db, user) {
    const list = [];
    const fullCourse = function (id) { return db.courses.find(function (c) { return c.id === id; }); };
    const fullUser = function (id) { return db.users.find(function (u) { return u.id === id; }); };
    if (user.role === 'admin') {
      db.registrations.filter(function (r) { return r.status === 'Baru'; }).forEach(function (r) {
        const c = fullCourse(r.courseId);
        list.push({ id: 'reg-baru-' + r.id, title: 'Pendaftaran baru', text: r.name + ' mendaftar ' + (c ? c.title : 'program kursus') + '.', time: r.createdAt, icon: 'user-plus', tone: 'blue', href: '#registrations' });
      });
      db.certificates.filter(function (c) { return Date.now() - new Date(c.issuedAt).getTime() < 14 * 86400000; }).forEach(function (c) {
        const s = fullUser(c.studentId); const co = fullCourse(c.courseId);
        list.push({ id: 'cert-notif-' + c.id, title: 'Sertifikat diterbitkan', text: (s ? s.name : 'Siswa') + ' · ' + (co ? co.title : 'Kursus'), time: c.issuedAt, icon: 'award', tone: 'green', href: '#certificates' });
      });
    } else if (user.role === 'instructor') {
      const ownIds = db.courses.filter(function (c) { return c.instructorId === user.id; }).map(function (c) { return c.id; });
      db.attempts.slice().sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); }).forEach(function (a) {
        if (ownIds.indexOf(a.courseId) === -1) return;
        const s = fullUser(a.studentId); const q = db.quizzes.find(function (x) { return x.id === a.quizId; });
        list.push({ id: 'att-notif-' + a.id, title: 'Hasil kuis masuk', text: (s ? s.name : 'Siswa') + ' · ' + (q ? q.title : 'Kuis') + ' · Nilai ' + a.score, time: a.submittedAt, icon: 'clipboard-check', tone: a.passed ? 'green' : 'amber', href: '#results' });
      });
      db.enrollments.slice().sort(function (a, b) { return new Date(b.enrolledAt) - new Date(a.enrolledAt); }).forEach(function (e) {
        if (ownIds.indexOf(e.courseId) === -1) return;
        const s = fullUser(e.studentId); const c = fullCourse(e.courseId);
        list.push({ id: 'enr-notif-' + e.id, title: 'Siswa baru di kursus', text: (s ? s.name : 'Siswa') + ' bergabung di ' + (c ? c.title : 'kursus') + '.', time: e.enrolledAt, icon: 'user-plus', tone: 'blue', href: '#courses' });
      });
      list.splice(6);
    } else {
      db.attempts.filter(function (a) { return a.studentId === user.id; }).sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); }).slice(0, 3).forEach(function (a) {
        const q = db.quizzes.find(function (x) { return x.id === a.quizId; });
        list.push({ id: 'att-notif-' + a.id, title: 'Nilai kuis tersedia', text: (q ? q.title : 'Kuis') + ': ' + a.score + ' · ' + (a.passed ? 'Lulus' : 'Belum lulus'), time: a.submittedAt, icon: 'clipboard-check', tone: a.passed ? 'green' : 'amber', href: '#quizzes' });
      });
      db.certificates.filter(function (c) { return c.studentId === user.id; }).sort(function (a, b) { return new Date(b.issuedAt) - new Date(a.issuedAt); }).slice(0, 2).forEach(function (c) {
        const co = fullCourse(c.courseId);
        list.push({ id: 'cert-notif-' + c.id, title: 'Sertifikat diterbitkan', text: 'Sertifikat ' + (co ? co.title : 'kursus') + ' siap dicetak.', time: c.issuedAt, icon: 'award', tone: 'green', href: '#certificates' });
      });
    }
    return list.sort(function (a, b) { return new Date(b.time) - new Date(a.time); });
  }

  function notifReadTime(userId) {
    try { return Number(localStorage.getItem('binar_lms_notif_' + userId) || 0) || 0; } catch (e) { return 0; }
  }

  /* ===== Kerangka dashboard ===== */
  function navItemFor(role, key) {
    const items = NAV[role] || [];
    for (let i = 0; i < items.length; i++) if (items[i].key === key) return items[i];
    return null;
  }

  function closeAllPopovers() {
    document.querySelectorAll('.popover').forEach(function (p) { p.hidden = true; });
    document.querySelectorAll('[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function topbarHtml(user, db) {
    const notes = notificationsFor(db, user);
    const readAt = notifReadTime(user.id);
    const unread = notes.filter(function (n) { return new Date(n.time).getTime() > readAt; });
    const items = notes.length
      ? notes.map(function (n) {
          return '<a class="notif-item" href="' + n.href + '">' +
            '<span class="notif-icon tone-' + n.tone + '">' + icon(n.icon, 17) + '</span>' +
            '<span class="notif-content"><strong>' + esc(n.title) + '</strong><span>' + esc(n.text) + '</span><small>' + timeAgo(n.time) + '</small></span>' +
          '</a>';
        }).join('')
      : '<div class="popover-empty">' + icon('bell', 24) + '<p>Belum ada notifikasi untuk Anda.</p></div>';
    const first = String(user.name || '').split(',')[0];
    return '<button class="icon-btn topbar-menu" id="sidebarToggle" aria-label="Buka menu navigasi">' + icon('menu', 22) + '</button>' +
      '<div class="topbar-heading"><h1 id="topbarTitle">Dashboard</h1><p id="topbarSubtitle"></p></div>' +
      '<div class="topbar-actions">' +
        '<a class="btn btn-ghost btn-sm topbar-site" href="' + url('index.html') + '" target="_blank" rel="noopener">' + icon('globe', 16) + ' <span>Lihat Situs</span></a>' +
        '<div class="popover-wrap">' +
          '<button class="icon-btn notif-btn" id="notifToggle" aria-label="Notifikasi" aria-expanded="false">' + icon('bell', 20) + (unread.length ? '<span class="notif-count">' + (unread.length > 9 ? '9+' : unread.length) + '</span>' : '') + '</button>' +
          '<div class="popover notif-panel" id="notifPanel" hidden>' +
            '<div class="popover-head"><div><strong>Notifikasi</strong><span>' + (unread.length ? unread.length + ' belum dibaca' : 'Semua sudah dibaca') + '</span></div>' + (notes.length ? '<button type="button" class="link-btn" id="markAllRead">Tandai semua dibaca</button>' : '') + '</div>' +
            '<div class="notif-list">' + items + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="popover-wrap">' +
          '<button class="profile-btn" id="profileToggle" aria-label="Menu profil" aria-expanded="false">' +
            avatarHtml(user, 'sm') +
            '<span class="profile-meta"><strong>' + esc(first) + '</strong><small>' + esc(roleLabel(user.role)) + '</small></span>' +
            icon('chevron-down', 15) +
          '</button>' +
          '<div class="popover profile-menu" id="profileMenu" hidden>' +
            '<div class="profile-menu-head">' + avatarHtml(user, 'md') + '<div><strong>' + esc(user.name) + '</strong><span>' + esc(user.email) + '</span>' + badge(roleLabel(user.role), user.role === 'admin' ? 'primary' : user.role === 'instructor' ? 'info' : 'success') + '</div></div>' +
            '<button type="button" class="menu-item" data-action="profile">' + icon('user', 17) + ' Profil Saya</button>' +
            (user.role === 'admin' ? '<button type="button" class="menu-item" data-action="reset">' + icon('refresh', 17) + ' Reset Data Demo</button>' : '') +
            '<div class="menu-sep"></div>' +
            '<button type="button" class="menu-item danger" data-action="logout">' + icon('log-out', 17) + ' Keluar</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function bindTopbar(user) {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebarToggle) sidebarToggle.addEventListener('click', function () { document.body.classList.toggle('sidebar-open'); });
    if (overlay) overlay.addEventListener('click', function () { document.body.classList.remove('sidebar-open'); });

    const notifToggle = document.getElementById('notifToggle');
    const notifPanel = document.getElementById('notifPanel');
    if (notifToggle && notifPanel) {
      notifToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        const willOpen = notifPanel.hidden;
        closeAllPopovers();
        if (willOpen) { notifPanel.hidden = false; notifToggle.setAttribute('aria-expanded', 'true'); }
      });
    }
    const profileToggle = document.getElementById('profileToggle');
    const profileMenu = document.getElementById('profileMenu');
    if (profileToggle && profileMenu) {
      profileToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        const willOpen = profileMenu.hidden;
        closeAllPopovers();
        if (willOpen) { profileMenu.hidden = false; profileToggle.setAttribute('aria-expanded', 'true'); }
      });
    }
    const markAll = document.getElementById('markAllRead');
    if (markAll) {
      markAll.addEventListener('click', function () {
        try { localStorage.setItem('binar_lms_notif_' + user.id, String(Date.now())); } catch (e) { /* abaikan */ }
        refreshTopbar();
        toast('Semua notifikasi ditandai sudah dibaca.', 'info');
      });
    }
    document.querySelectorAll('.notif-item').forEach(function (a) { a.addEventListener('click', closeAllPopovers); });
    if (profileMenu) {
      profileMenu.querySelectorAll('[data-action]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const action = btn.getAttribute('data-action');
          closeAllPopovers();
          if (action === 'logout') { Auth.logout(); return; }
          if (action === 'profile') { openProfileModal(user); return; }
          if (action === 'reset') {
            confirmDialog({
              title: 'Reset Data Demo?',
              message: '<p>Semua perubahan yang Anda buat pada data demo akan hilang dan diganti dengan data awal.</p><p class="text-muted">Akun demo tetap dapat digunakan setelah halaman dimuat ulang.</p>',
              confirmLabel: 'Ya, Reset Data',
              onConfirm: function () {
                DB.reset();
                toast('Data demo berhasil dikembalikan ke kondisi awal.', 'success');
                setTimeout(function () { window.location.reload(); }, 700);
              }
            });
          }
        });
      });
    }
  }

  function openProfileModal(user) {
    openModal({
      title: 'Profil Saya',
      size: 'sm',
      body: '<div class="profile-modal">' +
        '<div class="profile-modal-head">' + avatarHtml(user, 'xl') + '<h3>' + esc(user.name) + '</h3><p>' + esc(user.title || roleLabel(user.role)) + '</p>' + badge(roleLabel(user.role), 'primary') + '</div>' +
        '<dl class="detail-list">' +
          '<div><dt>Email</dt><dd>' + esc(user.email) + '</dd></div>' +
          '<div><dt>No. Telepon</dt><dd>' + esc(user.phone || '-') + '</dd></div>' +
          '<div><dt>Status Akun</dt><dd>' + badge(user.status, toneFor(user.status)) + '</dd></div>' +
          '<div><dt>Bergabung</dt><dd>' + formatDate(user.joinedAt) + '</dd></div>' +
        '</dl>' +
        '<div class="info-box">' + icon('info', 17) + '<span>Mode demo: akun dan kata sandi tersimpan di LocalStorage browser, bukan sistem autentikasi produksi.</span></div>' +
      '</div>',
      footerHtml: '<button type="button" class="btn btn-ghost" data-modal-close>' + icon('x', 16) + ' Tutup</button>'
    });
  }

  function refreshTopbar() {
    const user = Auth.currentUser();
    if (!user || !shellRole) return;
    const db = DB.load();
    const topbar = document.getElementById('topbar');
    if (!topbar) return;
    topbar.innerHTML = topbarHtml(user, db);
    bindTopbar(user);
  }

  function renderShell(role) {
    const user = Auth.currentUser();
    if (!user) return;
    shellRole = role;
    const nav = NAV[role] || [];
    const sidebar = document.getElementById('sidebar');
    const topbar = document.getElementById('topbar');
    if (sidebar) {
      const links = nav.map(function (item) {
        if (item.type === 'link') {
          return '<a class="nav-link nav-link-external" href="' + url(item.href) + '" target="_blank" rel="noopener">' + icon(item.icon, 19) + '<span>' + esc(item.label) + '</span>' + icon('arrow-up-right', 14, 'nav-ext') + '</a>';
        }
        return '<a class="nav-link" href="#' + item.key + '" data-section="' + item.key + '">' + icon(item.icon, 19) + '<span>' + esc(item.label) + '</span></a>';
      }).join('');
      sidebar.innerHTML =
        '<a class="sidebar-brand" href="' + url('index.html') + '">' +
          '<img src="' + url('assets/images/logo.svg') + '" alt="Logo Binar Komputer" width="42" height="42">' +
          '<span><strong>Binar Komputer</strong><small>LKP Tegal · LMS</small></span>' +
        '</a>' +
        '<div class="sidebar-role">' + icon('shield-check', 15) + '<span>Area ' + esc(roleLabel(role)) + '</span><em>Demo</em></div>' +
        '<nav class="sidebar-nav" aria-label="Navigasi utama">' + links + '</nav>' +
        '<div class="sidebar-bottom">' +
          '<div class="sidebar-help"><span class="sidebar-help-icon">' + icon('sparkles', 18) + '</span><div><strong>Butuh bantuan?</strong><span>Tanya Asisten Binar di kanan bawah.</span></div></div>' +
          '<button type="button" class="sidebar-logout" id="sidebarLogout">' + icon('log-out', 18) + '<span>Keluar dari akun</span></button>' +
        '</div>';
      const logoutBtn = document.getElementById('sidebarLogout');
      if (logoutBtn) logoutBtn.addEventListener('click', function () { Auth.logout(); });
      sidebar.querySelectorAll('.nav-link').forEach(function (link) {
        link.addEventListener('click', function () { if (link.dataset.section) document.body.classList.remove('sidebar-open'); });
      });
    }
    if (topbar) {
      topbar.innerHTML = topbarHtml(user, DB.load());
      bindTopbar(user);
    }
  }

  function setActive(key) {
    if (!shellRole) return;
    const nav = NAV[shellRole] || [];
    const item = navItemFor(shellRole, key) || nav[0];
    if (!item) return;
    document.querySelectorAll('.sidebar-nav .nav-link[data-section]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-section') === item.key);
    });
    const title = document.getElementById('topbarTitle');
    const subtitle = document.getElementById('topbarSubtitle');
    if (title) title.textContent = item.title || '';
    if (subtitle) subtitle.textContent = item.subtitle || '';
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');
    document.body.classList.remove('sidebar-open');
    closeAllPopovers();
  }

  /* ===== Navigasi publik ===== */
  function initPublicNav() {
    const user = Auth.currentUser();
    const navAuth = document.getElementById('navAuth');
    const mobileAuth = document.getElementById('mobileNavAuth');
    if (navAuth) {
      if (user) {
        const href = url(Auth.dashboardPath(user.role));
        navAuth.innerHTML = '<a class="nav-account" href="' + href + '">' + avatarHtml(user, 'sm') + '<span>' + esc(String(user.name).split(',')[0]) + '</span></a>' +
          '<a class="btn btn-primary btn-sm" href="' + href + '">Dashboard ' + icon('arrow-right', 15) + '</a>';
      } else {
        navAuth.innerHTML = '<a class="btn btn-ghost btn-sm" href="' + url('pages/login.html') + '">Masuk</a>' +
          '<a class="btn btn-primary btn-sm" href="' + url('pages/register.html') + '">Daftar Sekarang</a>';
      }
    }
    if (mobileAuth) {
      if (user) {
        const href = url(Auth.dashboardPath(user.role));
        mobileAuth.innerHTML = '<a class="btn btn-primary btn-block" href="' + href + '">Buka Dashboard ' + icon('arrow-right', 16) + '</a>' +
          '<button type="button" class="btn btn-ghost btn-block" id="mobileLogout">' + icon('log-out', 16) + ' Keluar</button>';
        const ml = document.getElementById('mobileLogout');
        if (ml) ml.addEventListener('click', function () { Auth.logout(); });
      } else {
        mobileAuth.innerHTML = '<a class="btn btn-primary btn-block" href="' + url('pages/register.html') + '">Daftar Sekarang</a>' +
          '<a class="btn btn-ghost btn-block" href="' + url('pages/login.html') + '">Masuk ke Akun</a>';
      }
    }
    document.querySelectorAll('[data-nav-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const menu = document.getElementById('navMenu');
        if (!menu) return;
        const open = menu.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('nav-open', open);
      });
    });
    document.querySelectorAll('#navMenu a').forEach(function (a) {
      a.addEventListener('click', function () {
        const menu = document.getElementById('navMenu');
        if (menu) menu.classList.remove('open');
        document.body.classList.remove('nav-open');
        const btn = document.querySelector('[data-nav-toggle]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    });
    const header = document.querySelector('.site-header');
    if (header) {
      const onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 12); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
    document.querySelectorAll('[data-current-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  /* ===== Grafik aktivitas ===== */
  function renderActivityChart(container, labels, seriesA, seriesB, names) {
    if (!container) return;
    const all = seriesA.concat(seriesB);
    const maxVal = Math.max.apply(null, all.concat([0]));
    const top = Math.max(4, Math.ceil(maxVal / 4) * 4);
    const W = 680, H = 260, left = 36, right = 16, topPad = 14, bottom = 38;
    const chartW = W - left - right, chartH = H - topPad - bottom;
    const n = labels.length || 1;
    const groupW = chartW / n;
    const barW = Math.min(18, Math.max(8, groupW * 0.2));
    const gap = 5;
    let svg = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik aktivitas pembelajaran tujuh hari terakhir" preserveAspectRatio="xMidYMid meet">' +
      '<defs><linearGradient id="barBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#2563EB"/></linearGradient>' +
      '<linearGradient id="barSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="#38BDF8"/></linearGradient></defs>';
    for (let i = 0; i <= 4; i++) {
      const val = (top / 4) * i;
      const y = topPad + chartH - (val / top) * chartH;
      svg += '<line x1="' + left + '" x2="' + (W - right) + '" y1="' + y + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="' + (i === 0 ? '0' : '4 5') + '"/>';
      svg += '<text x="' + (left - 9) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#94A3B8" font-family="inherit">' + Math.round(val) + '</text>';
    }
    labels.forEach(function (lab, i) {
      const cx = left + groupW * i + groupW / 2;
      const a = seriesA[i] || 0, b = seriesB[i] || 0;
      const hA = (a / top) * chartH, hB = (b / top) * chartH;
      const xA = cx - barW - gap / 2, xB = cx + gap / 2;
      const yA = topPad + chartH - hA, yB = topPad + chartH - hB;
      svg += '<rect class="chart-bar" x="' + xA.toFixed(1) + '" y="' + yA.toFixed(1) + '" width="' + barW + '" height="' + hA.toFixed(1) + '" rx="5" fill="url(#barBlue)"><title>' + esc(lab.full || lab.top) + ' — ' + esc(names[0]) + ': ' + a + '</title></rect>';
      svg += '<rect class="chart-bar" x="' + xB.toFixed(1) + '" y="' + yB.toFixed(1) + '" width="' + barW + '" height="' + hB.toFixed(1) + '" rx="5" fill="url(#barSky)"><title>' + esc(lab.full || lab.top) + ' — ' + esc(names[1]) + ': ' + b + '</title></rect>';
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="#64748B" font-family="inherit">' + esc(lab.top) + '</text>';
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="10.5" fill="#94A3B8" font-family="inherit">' + esc(lab.bottom || '') + '</text>';
    });
    svg += '</svg>';
    container.innerHTML = svg;
  }

  /* ===== Inisialisasi global ===== */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.popover-wrap')) closeAllPopovers();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAllPopovers();
      document.body.classList.remove('sidebar-open');
      const navMenu = document.getElementById('navMenu');
      if (navMenu) navMenu.classList.remove('open');
    }
  });
  document.addEventListener('DOMContentLoaded', function () {
    initIcons(document);
    initPublicNav();
  });

  window.App = {
    NAV: NAV,
    url: url,
    resolveMedia: resolveMedia,
    esc: esc,
    icon: icon,
    initIcons: initIcons,
    roleLabel: roleLabel,
    initials: initials,
    avatarHtml: avatarHtml,
    badge: badge,
    toneFor: toneFor,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    timeAgo: timeAgo,
    rupiah: rupiah,
    todayInput: todayInput,
    formatContent: formatContent,
    plainContent: plainContent,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirmDialog,
    field: field,
    modulesOf: modulesOf,
    lessonsOf: lessonsOf,
    quizzesOf: quizzesOf,
    questionsOf: questionsOf,
    courseProgress: courseProgress,
    attemptsFor: attemptsFor,
    bestAttempt: bestAttempt,
    quizPassed: quizPassed,
    gradeFromScore: gradeFromScore,
    nextCertificateNumber: nextCertificateNumber,
    issueCertificateIfEligible: issueCertificateIfEligible,
    notificationsFor: notificationsFor,
    renderShell: renderShell,
    refreshTopbar: refreshTopbar,
    setActive: setActive,
    renderActivityChart: renderActivityChart,
    closeAllPopovers: closeAllPopovers
  };
})();
