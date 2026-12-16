/* Dashboard instruktur: kursus, materi, kuis, hasil */
(function () {
  'use strict';

  let user = null;
  let state = { materialCourse: '', quizCourse: '', resultCourse: 'all' };
  const PAGES = ['overview', 'courses', 'materials', 'quizzes', 'results'];
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  function myCourses(db) {
    return db.courses.filter(function (c) { return c.instructorId === user.id; });
  }
  function myCourseIds(db) {
    return myCourses(db).map(function (c) { return c.id; });
  }
  function courseOf(db) { return db.courses.find(function (c) { return c.id === state.materialCourse; }) || null; }
  function quizCourseOf(db) { return db.courses.find(function (c) { return c.id === state.quizCourse; }) || null; }
  function courseName(db, id) { const c = db.courses.find(function (x) { return x.id === id; }); return c ? c.title : '-'; }
  function userName(db, id) { const u = db.users.find(function (x) { return x.id === id; }); return u ? u.name : 'Siswa'; }
  function quizName(db, id) { const q = db.quizzes.find(function (x) { return x.id === id; }); return q ? q.title : 'Kuis'; }
  function query(sel, root) { return (root || document).querySelector(sel); }

  function ensureSelections(db) {
    const courses = myCourses(db);
    const ids = courses.map(function (c) { return c.id; });
    if (ids.indexOf(state.materialCourse) === -1) state.materialCourse = ids[0] || '';
    if (ids.indexOf(state.quizCourse) === -1) state.quizCourse = ids[0] || '';
    if (state.resultCourse !== 'all' && ids.indexOf(state.resultCourse) === -1) state.resultCourse = 'all';
  }

  function courseSelectHtml(db, id, selected, extraAll) {
    const courses = myCourses(db);
    if (!courses.length) return '<select class="form-control" id="' + id + '" disabled><option>Belum ada kursus</option></select>';
    return '<select class="form-control" id="' + id + '">' +
      (extraAll ? '<option value="all"' + (selected === 'all' ? ' selected' : '') + '>Semua Kursus Saya</option>' : '') +
      courses.map(function (c) {
        return '<option value="' + App.esc(c.id) + '"' + (c.id === selected ? ' selected' : '') + '>' + App.esc(c.title) + '</option>';
      }).join('') + '</select>';
  }

  /* ===== Overview ===== */
  function renderOverview(db) {
    const courses = myCourses(db);
    const ids = myCourseIds(db);
    const enrollments = db.enrollments.filter(function (e) { return ids.indexOf(e.courseId) !== -1; });
    const lessons = db.lessons.filter(function (l) { return ids.indexOf(l.courseId) !== -1; });
    const quizzes = db.quizzes.filter(function (q) { return ids.indexOf(q.courseId) !== -1; });
    const attempts = db.attempts.filter(function (a) { return ids.indexOf(a.courseId) !== -1; }).sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); });

    let html = '<div class="greeting-banner"><div><h2>Selamat datang, ' + App.esc(String(user.name).split(',')[0]) + '</h2>' +
      '<p>Kelola materi dan kuis untuk ' + courses.length + ' kursus yang Anda ampu, serta pantau hasil belajar siswa.</p></div>' +
      '<a class="btn btn-ghost" href="' + App.url('pages/instructor.html#materials') + '">' + App.icon('folder-open', 17) + ' Kelola Materi</a></div>';

    html += '<div class="stat-grid">' +
      '<div class="stat-card"><span class="stat-icon">' + App.icon('book-open', 21) + '</span><div class="stat-meta"><small>Kursus Diampu</small><strong>' + courses.length + '</strong><span>' + courses.filter(function (c) { return c.status === 'Aktif'; }).length + ' aktif</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-green">' + App.icon('users', 21) + '</span><div class="stat-meta"><small>Siswa Terdaftar</small><strong>' + enrollments.length + '</strong><span>' + new Set(enrollments.map(function (e) { return e.studentId; })).size + ' siswa unik</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-amber">' + App.icon('file-text', 21) + '</span><div class="stat-meta"><small>Materi & Video</small><strong>' + lessons.length + '</strong><span>' + lessons.filter(function (l) { return l.type === 'video'; }).length + ' video pembelajaran</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-purple">' + App.icon('clipboard-check', 21) + '</span><div class="stat-meta"><small>Kuis & Hasil</small><strong>' + quizzes.length + '</strong><span>' + attempts.length + ' hasil pengerjaan</span></div></div>' +
    '</div>';

    html += '<div class="dash-grid">' +
      '<div class="panel"><div class="panel-head"><div><h2>Aktivitas Belajar 7 Hari Terakhir</h2><p>Materi yang ditandai selesai dan kuis yang dikerjakan siswa Anda.</p></div></div>' +
      '<div class="chart-wrap" id="instChart"></div>' +
      '<div class="legend"><span><i style="background:#2563EB"></i> Materi selesai</span><span><i style="background:#38BDF8"></i> Kuis dikerjakan</span></div></div>' +
      '<div class="dash-stack">' +
        '<div class="panel"><div class="panel-head"><h3>Kursus Saya</h3><button type="button" class="link-btn" data-goto="courses">Lihat semua</button></div>' +
          (courses.length ? '<div class="list-rows">' + courses.map(function (c) {
            const enr = db.enrollments.filter(function (e) { return e.courseId === c.id; });
            const doneLessons = enr.reduce(function (n, e) { return n + (e.completedLessons || []).length; }, 0);
            return '<div class="list-row"><span class="list-icon">' + App.icon('book-open', 18) + '</span><div class="list-main"><strong>' + App.esc(c.title) + '</strong><small>' + enr.length + ' siswa · ' + App.lessonsOf(db, c.id).length + ' materi · ' + App.quizzesOf(db, c.id).length + ' kuis</small></div>' + App.badge(c.status, App.toneFor(c.status)) + '</div>';
          }).join('') + '</div>' : '<div class="table-empty">Anda belum mengampu kursus.</div>') +
        '</div>' +
        '<div class="panel"><div class="panel-head"><h3>Hasil Kuis Terbaru</h3><button type="button" class="link-btn" data-goto="results">Semua hasil</button></div>' +
          (attempts.length ? '<div class="list-rows">' + attempts.slice(0, 5).map(function (a) {
            return '<div class="list-row"><span class="list-icon ' + (a.passed ? 'tone-green' : 'tone-red') + '" style="background:' + (a.passed ? 'var(--green-soft)' : 'var(--red-soft)') + ';color:' + (a.passed ? 'var(--green)' : 'var(--red)') + '">' + App.icon('clipboard-check', 18) + '</span><div class="list-main"><strong>' + App.esc(userName(db, a.studentId)) + '</strong><small>' + App.esc(quizName(db, a.quizId)) + ' · ' + App.timeAgo(a.submittedAt) + '</small></div><strong>' + a.score + '</strong></div>';
          }).join('') + '</div>' : '<div class="table-empty">Belum ada hasil kuis.</div>') +
        '</div>' +
      '</div>' +
    '</div>';

    /* chart data */
    setTimeout(function () {
      const labels = [];
      const aSeries = [], bSeries = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = d.toDateString();
        labels.push({ top: d.toLocaleDateString('id-ID', { weekday: 'short' }), bottom: d.getDate() + '/' + (d.getMonth() + 1), full: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) });
        let a = 0, b = 0;
        enrollments.forEach(function (e) {
          if (ids.indexOf(e.courseId) === -1) return;
          (e.completedLessons || []).forEach(function (x) { if (new Date(x.completedAt).toDateString() === key) a++; });
        });
        attempts.forEach(function (x) { if (new Date(x.submittedAt).toDateString() === key) b++; });
        aSeries.push(a); bSeries.push(b);
      }
      App.renderActivityChart(document.getElementById('instChart'), labels, aSeries, bSeries, ['Materi selesai', 'Kuis dikerjakan']);
    }, 0);

    return html;
  }

  /* ===== Kursus Saya ===== */
  function renderCourses(db) {
    const courses = myCourses(db);
    let html = '<div class="panel"><div class="panel-head"><div><h2>Kursus yang Diampu</h2><p>' + courses.length + ' kursus menjadi tanggung jawab Anda.</p></div></div>';
    if (!courses.length) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('book-open', 30) + '</span><h3>Belum ada kursus</h3><p>Admin belum menugaskan kursus kepada Anda. Hubungi admin bila ini keliru.</p></div>';
    } else {
      html += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Kursus</th><th>Kategori</th><th>Level</th><th>Siswa</th><th>Materi</th><th>Kuis</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
        courses.map(function (c) {
          const cat = db.categories.find(function (x) { return x.id === c.categoryId; });
          const enr = db.enrollments.filter(function (e) { return e.courseId === c.id; }).length;
          return '<tr>' +
            '<td><strong>' + App.esc(c.title) + '</strong><br><small class="text-muted">' + App.rupiah(c.price) + ' · ' + App.esc(c.duration) + '</small></td>' +
            '<td>' + App.esc(cat ? cat.name : 'Umum') + '</td>' +
            '<td>' + App.badge(c.level, App.toneFor(c.level)) + '</td>' +
            '<td>' + enr + '</td>' +
            '<td>' + App.lessonsOf(db, c.id).length + '</td>' +
            '<td>' + App.quizzesOf(db, c.id).length + '</td>' +
            '<td>' + App.badge(c.status, App.toneFor(c.status)) + '</td>' +
            '<td><div class="table-actions">' +
              '<button type="button" class="btn btn-soft btn-sm" data-manage="materials" data-course="' + App.esc(c.id) + '">' + App.icon('folder-open', 14) + ' Materi</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-manage="quizzes" data-course="' + App.esc(c.id) + '">' + App.icon('clipboard-check', 14) + ' Kuis</button>' +
              '<a class="icon-btn" href="' + App.url('pages/course-detail.html?id=' + encodeURIComponent(c.id)) + '" target="_blank" rel="noopener" aria-label="Lihat halaman kursus" title="Lihat halaman kursus">' + App.icon('external-link', 15) + '</a>' +
            '</div></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    return html + '</div>';
  }

  /* ===== Materi & Video ===== */
  function openModuleModal(courseId, module) {
    const db = DB.load();
    const mods = App.modulesOf(db, courseId);
    App.openModal({
      title: module ? 'Ubah Modul' : 'Tambah Modul',
      subtitle: courseName(db, courseId),
      size: 'md',
      submitLabel: module ? 'Simpan Perubahan' : 'Tambah Modul',
      body: App.field({ name: 'title', label: 'Judul Modul', value: module ? module.title : '', required: true, placeholder: 'Contoh: Modul 1 — Dasar-dasar', attrs: 'maxlength="120"' }) +
        App.field({ name: 'order', label: 'Urutan', type: 'number', value: module ? module.order : mods.length + 1, attrs: 'min="1" step="1"' }),
      onSubmit: function (fd) {
        const title = String(fd.get('title') || '').trim();
        const order = parseInt(fd.get('order'), 10) || (mods.length + 1);
        if (title.length < 3) { App.toast('Judul modul minimal 3 karakter.', 'error'); return false; }
        const fresh = DB.load();
        if (module) {
          const target = fresh.modules.find(function (m) { return m.id === module.id; });
          if (target) { target.title = title; target.order = order; }
        } else {
          fresh.modules.push({ id: DB.uid('mod'), courseId: courseId, title: title, order: order });
        }
        DB.save(fresh);
        App.toast(module ? 'Modul diperbarui.' : 'Modul baru ditambahkan.', 'success');
        render();
      }
    });
  }

  function openLessonModal(courseId, lesson, presetModuleId) {
    const db = DB.load();
    const mods = App.modulesOf(db, courseId);
    if (!mods.length) { App.toast('Buat modul terlebih dahulu sebelum menambah materi.', 'warning'); return; }
    const lessons = App.lessonsOf(db, courseId);
    App.openModal({
      title: lesson ? 'Ubah Materi' : 'Tambah Materi',
      subtitle: courseName(db, courseId),
      size: 'lg',
      submitLabel: lesson ? 'Simpan Perubahan' : 'Tambah Materi',
      body: '<div class="form-row">' +
          App.field({ name: 'title', label: 'Judul Materi', value: lesson ? lesson.title : '', required: true, placeholder: 'Judul materi atau video', attrs: 'maxlength="160"' }) +
          App.field({ name: 'moduleId', label: 'Modul', type: 'select', value: lesson ? lesson.moduleId : (presetModuleId || mods[0].id), required: true, options: mods.map(function (m) { return { value: m.id, label: m.title }; }) }) +
        '</div><div class="form-row">' +
          App.field({ name: 'type', label: 'Jenis Materi', type: 'select', value: lesson ? lesson.type : 'material', required: true, options: [{ value: 'material', label: 'Materi Bacaan' }, { value: 'video', label: 'Video Pembelajaran' }] }) +
          App.field({ name: 'duration', label: 'Estimasi Durasi', value: lesson ? lesson.duration : '10 menit', required: true, placeholder: 'Contoh: 12 menit' }) +
        '</div>' +
        App.field({ name: 'order', label: 'Urutan dalam Modul', type: 'number', value: lesson ? lesson.order : '', attrs: 'min="1" step="1"', hint: 'Kosongkan untuk menaruh di urutan terakhir.' }) +
        '<div class="form-row">' +
          App.field({ name: 'videoUrl', label: 'URL Video (khusus tipe Video)', value: lesson ? (lesson.videoUrl || '') : '', placeholder: 'assets/videos/demo-lesson.mp4', hint: 'Kosongkan untuk memakai video demo bawaan.' }) +
          App.field({ name: 'videoNote', label: 'Catatan Video', value: lesson ? (lesson.videoNote || '') : '', placeholder: 'Petunjuk singkat yang tampil di bawah video' }) +
        '</div>' +
        App.field({ name: 'content', label: 'Konten Materi', type: 'textarea', rows: 9, value: lesson ? lesson.content || '' : '', required: true, placeholder: 'Tulis materi di sini. Gunakan "## Judul" untuk subjudul dan "- " untuk poin daftar. **teks** untuk huruf tebal.', hint: 'Format sederhana: ## Subjudul, - daftar poin, **teks tebal**, dan baris kosong untuk paragraf baru.' }),
      onSubmit: function (fd) {
        const title = String(fd.get('title') || '').trim();
        const moduleId = String(fd.get('moduleId') || '');
        const type = String(fd.get('type') || 'material');
        const duration = String(fd.get('duration') || '').trim();
        const content = String(fd.get('content') || '').trim();
        if (title.length < 3) { App.toast('Judul materi minimal 3 karakter.', 'error'); return false; }
        if (!mods.some(function (m) { return m.id === moduleId; })) { App.toast('Pilih modul yang valid.', 'error'); return false; }
        if (content.length < 10) { App.toast('Konten materi minimal 10 karakter.', 'error'); return false; }
        const fresh = DB.load();
        let order = parseInt(fd.get('order'), 10);
        if (!order || order < 1) {
          const siblings = fresh.lessons.filter(function (l) { return l.moduleId === moduleId && (!lesson || l.id !== lesson.id); });
          order = siblings.reduce(function (max, l) { return Math.max(max, Number(l.order) || 0); }, 0) + 1;
        }
        const data = {
          courseId: courseId, moduleId: moduleId, order: order, type: type,
          title: title, duration: duration || '10 menit', content: content,
          videoUrl: type === 'video' ? (String(fd.get('videoUrl') || '').trim() || 'assets/videos/demo-lesson.mp4') : '',
          videoNote: type === 'video' ? (String(fd.get('videoNote') || '').trim() || 'Video demo pembelajaran. Tekan tombol play untuk memutar.') : ''
        };
        if (lesson) {
          const target = fresh.lessons.find(function (l) { return l.id === lesson.id; });
          if (target) Object.assign(target, data);
        } else {
          fresh.lessons.push(Object.assign({ id: DB.uid('les') }, data));
        }
        DB.save(fresh);
        App.toast(lesson ? 'Materi diperbarui.' : 'Materi baru ditambahkan.', 'success');
        render();
      }
    });
  }

  function deleteModule(module) {
    App.confirm({
      title: 'Hapus Modul?',
      message: '<p>Modul <strong>' + App.esc(module.title) + '</strong> akan dihapus.</p><p class="text-muted">Semua materi di dalam modul ini juga akan dihapus.</p>',
      confirmLabel: 'Hapus Modul',
      onConfirm: function () {
        const fresh = DB.load();
        const lessonIds = fresh.lessons.filter(function (l) { return l.moduleId === module.id; }).map(function (l) { return l.id; });
        fresh.lessons = fresh.lessons.filter(function (l) { return l.moduleId !== module.id; });
        fresh.modules = fresh.modules.filter(function (m) { return m.id !== module.id; });
        if (lessonIds.length) {
          fresh.enrollments.forEach(function (e) {
            e.completedLessons = (e.completedLessons || []).filter(function (c) { return lessonIds.indexOf(c.lessonId) === -1; });
          });
        }
        DB.save(fresh);
        App.toast('Modul berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function deleteLesson(lesson) {
    App.confirm({
      title: 'Hapus Materi?',
      message: '<p>Materi <strong>' + App.esc(lesson.title) + '</strong> akan dihapus dari kursus.</p><p class="text-muted">Progres siswa pada materi ini juga akan dihapus.</p>',
      confirmLabel: 'Hapus Materi',
      onConfirm: function () {
        const fresh = DB.load();
        fresh.lessons = fresh.lessons.filter(function (l) { return l.id !== lesson.id; });
        fresh.enrollments.forEach(function (e) {
          e.completedLessons = (e.completedLessons || []).filter(function (c) { return c.lessonId !== lesson.id; });
        });
        DB.save(fresh);
        App.toast('Materi berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function renderMaterials(db) {
    ensureSelections(db);
    const course = courseOf(db);
    let html = '<div class="panel"><div class="panel-head"><div><h2>Materi &amp; Video Pembelajaran</h2><p>Kelola modul dan materi untuk kursus yang Anda ampu.</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + courseSelectHtml(db, 'materialCourse', state.materialCourse) +
      (course ? '<button type="button" class="btn btn-ghost btn-sm" id="addModuleBtn">' + App.icon('plus', 15) + ' Modul</button><button type="button" class="btn btn-primary btn-sm" id="addLessonBtn">' + App.icon('plus', 15) + ' Materi</button>' : '') +
      '</div></div>';

    if (!course) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('folder-open', 30) + '</span><h3>Belum ada kursus</h3><p>Anda belum mengampu kursus sehingga belum bisa mengelola materi.</p></div></div>';
      return html;
    }

    const mods = App.modulesOf(db, course.id);
    const lessons = App.lessonsOf(db, course.id);
    html += '<div class="info-box" style="margin-top:0">' + App.icon('info', 17) + '<span>' + App.esc(course.title) + ' · <strong>' + mods.length + ' modul</strong> · <strong>' + lessons.length + ' materi</strong> (' + lessons.filter(function (l) { return l.type === 'video'; }).length + ' video)</span></div>';

    if (!mods.length) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('folder-open', 30) + '</span><h3>Belum ada modul</h3><p>Mulai dengan membuat modul, lalu tambahkan materi bacaan atau video ke dalamnya.</p><button type="button" class="btn btn-primary" id="emptyAddModule">' + App.icon('plus', 16) + ' Tambah Modul Pertama</button></div>';
    } else {
      html += '<div style="display:grid;gap:14px">' + mods.map(function (mod, idx) {
        const mls = lessons.filter(function (l) { return l.moduleId === mod.id; });
        return '<div class="panel" style="padding:16px 18px;box-shadow:none;background:#FAFBFD">' +
          '<div class="panel-head" style="margin-bottom:' + (mls.length ? '12px' : '0') + '">' +
            '<div style="display:flex;align-items:center;gap:11px;min-width:0"><span class="curr-num">' + String(idx + 1).padStart(2, '0') + '</span><div><h3 style="font-size:1rem;margin:0">' + App.esc(mod.title) + '</h3><p>Urutan ' + (Number(mod.order) || idx + 1) + ' · ' + mls.length + ' materi</p></div></div>' +
            '<div class="table-actions">' +
              '<button type="button" class="btn btn-soft btn-sm" data-add-lesson="' + App.esc(mod.id) + '">' + App.icon('plus', 14) + ' Materi</button>' +
              '<button type="button" class="icon-btn" data-edit-module="' + App.esc(mod.id) + '" aria-label="Ubah modul" title="Ubah modul">' + App.icon('pencil', 15) + '</button>' +
              '<button type="button" class="icon-btn danger" data-del-module="' + App.esc(mod.id) + '" aria-label="Hapus modul" title="Hapus modul">' + App.icon('trash', 15) + '</button>' +
            '</div>' +
          '</div>' +
          (mls.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>#</th><th>Judul Materi</th><th>Jenis</th><th>Durasi</th><th>Aksi</th></tr></thead><tbody>' +
            mls.map(function (l) {
              return '<tr><td>' + (Number(l.order) || '-') + '</td><td><strong>' + App.esc(l.title) + '</strong></td><td>' + App.badge(l.type === 'video' ? 'Video' : 'Materi', l.type === 'video' ? 'info' : 'primary') + '</td><td>' + App.esc(l.duration || '-') + '</td>' +
                '<td><div class="table-actions"><button type="button" class="icon-btn" data-edit-lesson="' + App.esc(l.id) + '" aria-label="Ubah materi" title="Ubah materi">' + App.icon('pencil', 15) + '</button><button type="button" class="icon-btn danger" data-del-lesson="' + App.esc(l.id) + '" aria-label="Hapus materi" title="Hapus materi">' + App.icon('trash', 15) + '</button></div></td></tr>';
            }).join('') + '</tbody></table></div>' : '<div class="empty-inline">Belum ada materi di modul ini. Klik "+ Materi" untuk menambahkan.</div>') +
        '</div>';
      }).join('') + '</div>';
    }
    html += '</div>';

    setTimeout(function () {
      const sel = document.getElementById('materialCourse');
      if (sel) sel.addEventListener('change', function () { state.materialCourse = sel.value; render(); });
      const addMod = document.getElementById('addModuleBtn');
      if (addMod) addMod.addEventListener('click', function () { openModuleModal(course.id, null); });
      const emptyAdd = document.getElementById('emptyAddModule');
      if (emptyAdd) emptyAdd.addEventListener('click', function () { openModuleModal(course.id, null); });
      const addLes = document.getElementById('addLessonBtn');
      if (addLes) addLes.addEventListener('click', function () { openLessonModal(course.id, null); });
      document.querySelectorAll('[data-add-lesson]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openLessonModal(course.id, null, btn.getAttribute('data-add-lesson'));
        });
      });
      document.querySelectorAll('[data-edit-module]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const m = db.modules.find(function (x) { return x.id === btn.getAttribute('data-edit-module'); });
          if (m) openModuleModal(course.id, m);
        });
      });
      document.querySelectorAll('[data-del-module]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const m = db.modules.find(function (x) { return x.id === btn.getAttribute('data-del-module'); });
          if (m) deleteModule(m);
        });
      });
      document.querySelectorAll('[data-edit-lesson]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const l = db.lessons.find(function (x) { return x.id === btn.getAttribute('data-edit-lesson'); });
          if (l) openLessonModal(course.id, l);
        });
      });
      document.querySelectorAll('[data-del-lesson]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const l = db.lessons.find(function (x) { return x.id === btn.getAttribute('data-del-lesson'); });
          if (l) deleteLesson(l);
        });
      });
    }, 0);

    return html;
  }

  /* ===== Kuis ===== */
  function openQuizModal(courseId, quiz) {
    const db = DB.load();
    const quizzes = App.quizzesOf(db, courseId);
    App.openModal({
      title: quiz ? 'Ubah Kuis' : 'Tambah Kuis',
      subtitle: courseName(db, courseId),
      size: 'md',
      submitLabel: quiz ? 'Simpan Perubahan' : 'Tambah Kuis',
      body: App.field({ name: 'title', label: 'Judul Kuis', value: quiz ? quiz.title : '', required: true, placeholder: 'Contoh: Kuis Akhir Microsoft Office', attrs: 'maxlength="140"' }) +
        App.field({ name: 'description', label: 'Deskripsi', type: 'textarea', rows: 2, value: quiz ? quiz.description || '' : '', placeholder: 'Ringkasan materi yang diujikan' }) +
        '<div class="form-row">' +
          App.field({ name: 'durationMinutes', label: 'Durasi (menit)', type: 'number', value: quiz ? quiz.durationMinutes : 15, required: true, attrs: 'min="1" max="180"' }) +
          App.field({ name: 'passingScore', label: 'KKM / Nilai Lulus', type: 'number', value: quiz ? quiz.passingScore : 70, required: true, attrs: 'min="0" max="100"', hint: 'Skala 0–100.' }) +
        '</div>' +
        App.field({ name: 'order', label: 'Urutan', type: 'number', value: quiz ? quiz.order : quizzes.length + 1, attrs: 'min="1" step="1"' }),
      onSubmit: function (fd) {
        const title = String(fd.get('title') || '').trim();
        const duration = parseInt(fd.get('durationMinutes'), 10);
        const passing = parseInt(fd.get('passingScore'), 10);
        const order = parseInt(fd.get('order'), 10) || quizzes.length + 1;
        if (title.length < 3) { App.toast('Judul kuis minimal 3 karakter.', 'error'); return false; }
        if (!duration || duration < 1) { App.toast('Durasi kuis minimal 1 menit.', 'error'); return false; }
        if (isNaN(passing) || passing < 0 || passing > 100) { App.toast('KKM harus antara 0 sampai 100.', 'error'); return false; }
        const fresh = DB.load();
        if (quiz) {
          const target = fresh.quizzes.find(function (q) { return q.id === quiz.id; });
          if (target) { target.title = title; target.description = String(fd.get('description') || '').trim(); target.durationMinutes = duration; target.passingScore = passing; target.order = order; }
        } else {
          fresh.quizzes.push({ id: DB.uid('quiz'), courseId: courseId, title: title, description: String(fd.get('description') || '').trim(), durationMinutes: duration, passingScore: passing, order: order });
        }
        DB.save(fresh);
        App.toast(quiz ? 'Kuis diperbarui.' : 'Kuis baru ditambahkan.', 'success');
        render();
      }
    });
  }

  function openQuestionModal(courseId, quizId, question) {
    const db = DB.load();
    const quizzes = App.quizzesOf(db, courseId);
    if (!quizzes.length) { App.toast('Buat kuis terlebih dahulu.', 'warning'); return; }
    const opts = question ? question.options : ['', '', '', ''];
    while (opts.length < 4) opts.push('');
    App.openModal({
      title: question ? 'Ubah Soal' : 'Tambah Soal',
      subtitle: courseName(db, courseId),
      size: 'lg',
      submitLabel: question ? 'Simpan Perubahan' : 'Tambah Soal',
      body: App.field({ name: 'quizId', label: 'Kuis', type: 'select', value: quizId, required: true, options: quizzes.map(function (q) { return { value: q.id, label: q.title }; }) }) +
        App.field({ name: 'text', label: 'Pertanyaan', type: 'textarea', rows: 3, value: question ? question.text : '', required: true, placeholder: 'Tulis pertanyaan pilihan ganda di sini' }) +
        '<div class="form-row">' +
          App.field({ name: 'opt0', label: 'Pilihan A', value: opts[0], required: true, placeholder: 'Jawaban A' }) +
          App.field({ name: 'opt1', label: 'Pilihan B', value: opts[1], required: true, placeholder: 'Jawaban B' }) +
        '</div><div class="form-row">' +
          App.field({ name: 'opt2', label: 'Pilihan C', value: opts[2], required: true, placeholder: 'Jawaban C' }) +
          App.field({ name: 'opt3', label: 'Pilihan D', value: opts[3], required: true, placeholder: 'Jawaban D' }) +
        '</div>' +
        App.field({ name: 'correctIndex', label: 'Jawaban Benar', type: 'select', value: question ? question.correctIndex : 0, required: true, options: [{ value: 0, label: 'A' }, { value: 1, label: 'B' }, { value: 2, label: 'C' }, { value: 3, label: 'D' }] }) +
        App.field({ name: 'explanation', label: 'Pembahasan Jawaban', type: 'textarea', rows: 3, value: question ? question.explanation || '' : '', placeholder: 'Jelaskan mengapa jawaban tersebut benar' }),
      onSubmit: function (fd) {
        const targetQuiz = String(fd.get('quizId') || '');
        const text = String(fd.get('text') || '').trim();
        const options = [0, 1, 2, 3].map(function (i) { return String(fd.get('opt' + i) || '').trim(); });
        const correctIndex = parseInt(fd.get('correctIndex'), 10);
        if (!quizzes.some(function (q) { return q.id === targetQuiz; })) { App.toast('Pilih kuis yang valid.', 'error'); return false; }
        if (text.length < 5) { App.toast('Teks pertanyaan minimal 5 karakter.', 'error'); return false; }
        if (options.some(function (o) { return !o; })) { App.toast('Semua pilihan jawaban A sampai D wajib diisi.', 'error'); return false; }
        if (new Set(options.map(function (o) { return o.toLowerCase(); })).size < 4) { App.toast('Keempat pilihan jawaban harus berbeda.', 'error'); return false; }
        if (isNaN(correctIndex) || correctIndex < 0 || correctIndex > 3) { App.toast('Pilih jawaban benar yang valid.', 'error'); return false; }
        const fresh = DB.load();
        const data = { quizId: targetQuiz, text: text, options: options, correctIndex: correctIndex, explanation: String(fd.get('explanation') || '').trim() };
        if (question) {
          const target = fresh.questions.find(function (q) { return q.id === question.id; });
          if (target) Object.assign(target, data);
        } else {
          fresh.questions.push(Object.assign({ id: DB.uid('q') }, data));
        }
        DB.save(fresh);
        App.toast(question ? 'Soal diperbarui.' : 'Soal baru ditambahkan.', 'success');
        render();
      }
    });
  }

  function deleteQuiz(quiz) {
    const db = DB.load();
    const qCount = App.questionsOf(db, quiz.id).length;
    const attemptCount = db.attempts.filter(function (a) { return a.quizId === quiz.id; }).length;
    App.confirm({
      title: 'Hapus Kuis?',
      message: '<p>Kuis <strong>' + App.esc(quiz.title) + '</strong> akan dihapus beserta ' + qCount + ' soal dan ' + attemptCount + ' hasil pengerjaan siswa.</p><p class="text-muted">Tindakan ini tidak dapat dibatalkan.</p>',
      confirmLabel: 'Hapus Kuis',
      onConfirm: function () {
        const fresh = DB.load();
        fresh.quizzes = fresh.quizzes.filter(function (q) { return q.id !== quiz.id; });
        fresh.questions = fresh.questions.filter(function (q) { return q.quizId !== quiz.id; });
        fresh.attempts = fresh.attempts.filter(function (a) { return a.quizId !== quiz.id; });
        DB.save(fresh);
        App.toast('Kuis berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function deleteQuestion(question) {
    App.confirm({
      title: 'Hapus Soal?',
      message: '<p>Soal berikut akan dihapus dari kuis:</p><p class="text-muted">' + App.esc(question.text) + '</p>',
      confirmLabel: 'Hapus Soal',
      onConfirm: function () {
        const fresh = DB.load();
        fresh.questions = fresh.questions.filter(function (q) { return q.id !== question.id; });
        DB.save(fresh);
        App.toast('Soal berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function renderQuizzes(db) {
    ensureSelections(db);
    const course = quizCourseOf(db);
    let html = '<div class="panel"><div class="panel-head"><div><h2>Manajemen Kuis</h2><p>Buat kuis pilihan ganda dan kelola soal untuk kursus Anda.</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + courseSelectHtml(db, 'quizCourse', state.quizCourse) +
      (course ? '<button type="button" class="btn btn-primary btn-sm" id="addQuizBtn">' + App.icon('plus', 15) + ' Kuis</button>' : '') +
      '</div></div>';

    if (!course) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('clipboard-check', 30) + '</span><h3>Belum ada kursus</h3><p>Anda belum mengampu kursus sehingga belum bisa mengelola kuis.</p></div></div>';
      return html;
    }

    const quizzes = App.quizzesOf(db, course.id);
    if (!quizzes.length) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('clipboard-check', 30) + '</span><h3>Belum ada kuis</h3><p>Tambahkan kuis akhir untuk mengukur pemahaman siswa pada kursus ini.</p><button type="button" class="btn btn-primary" id="emptyAddQuiz">' + App.icon('plus', 16) + ' Tambah Kuis Pertama</button></div></div>';
    } else {
      html += '<div style="display:grid;gap:16px">' + quizzes.map(function (q) {
        const qs = App.questionsOf(db, q.id);
        return '<div class="panel" style="padding:18px 20px;box-shadow:none;background:#FAFBFD">' +
          '<div class="panel-head" style="margin-bottom:' + (qs.length ? '12px' : '0') + '">' +
            '<div><h3 style="font-size:1.02rem;margin:0">' + App.esc(q.title) + '</h3>' +
            '<p>' + App.esc(q.description || 'Tanpa deskripsi') + ' · ' + q.durationMinutes + ' menit · KKM ' + q.passingScore + ' · ' + qs.length + ' soal</p></div>' +
            '<div class="table-actions">' +
              '<button type="button" class="btn btn-soft btn-sm" data-add-question="' + App.esc(q.id) + '">' + App.icon('plus', 14) + ' Soal</button>' +
              '<button type="button" class="icon-btn" data-edit-quiz="' + App.esc(q.id) + '" aria-label="Ubah kuis" title="Ubah kuis">' + App.icon('pencil', 15) + '</button>' +
              '<button type="button" class="icon-btn danger" data-del-quiz="' + App.esc(q.id) + '" aria-label="Hapus kuis" title="Hapus kuis">' + App.icon('trash', 15) + '</button>' +
            '</div>' +
          '</div>' +
          (qs.length ? '<div style="display:grid;gap:10px">' + qs.map(function (question, i) {
            return '<div class="question-card" style="margin:0;padding:14px 16px;background:#fff">' +
              '<div class="question-title" style="margin-bottom:8px"><span class="q-num">' + (i + 1) + '</span><span>' + App.esc(question.text) + '</span></div>' +
              '<div style="display:grid;gap:4px;font-size:.82rem;color:var(--text-2);margin-bottom:10px">' + question.options.map(function (o, oi) {
                const ok = oi === question.correctIndex;
                return '<span style="padding:5px 9px;border-radius:8px;background:' + (ok ? 'var(--green-soft)' : '#F8FAFC') + ';color:' + (ok ? '#047857' : 'var(--text-2)') + ';font-weight:' + (ok ? '600' : '400') + '">' + LETTERS[oi] + '. ' + App.esc(o) + (ok ? ' ✓' : '') + '</span>';
              }).join('') + '</div>' +
              (question.explanation ? '<p class="text-muted" style="font-size:.8rem;margin:0 0 10px"><strong>Pembahasan:</strong> ' + App.esc(question.explanation) + '</p>' : '') +
              '<div class="table-actions"><button type="button" class="btn btn-ghost btn-sm" data-edit-question="' + App.esc(question.id) + '">' + App.icon('pencil', 14) + ' Ubah</button><button type="button" class="btn btn-ghost btn-sm" data-del-question="' + App.esc(question.id) + '" style="color:var(--red)">' + App.icon('trash', 14) + ' Hapus</button></div>' +
            '</div>';
          }).join('') + '</div>' : '<div class="empty-inline">Belum ada soal. Klik "+ Soal" untuk menambahkan pertanyaan pilihan ganda.</div>') +
        '</div>';
      }).join('') + '</div></div>';
    }

    setTimeout(function () {
      const sel = document.getElementById('quizCourse');
      if (sel) sel.addEventListener('change', function () { state.quizCourse = sel.value; render(); });
      const addQuiz = document.getElementById('addQuizBtn');
      if (addQuiz) addQuiz.addEventListener('click', function () { openQuizModal(course.id, null); });
      const emptyAddQuiz = document.getElementById('emptyAddQuiz');
      if (emptyAddQuiz) emptyAddQuiz.addEventListener('click', function () { openQuizModal(course.id, null); });
      document.querySelectorAll('[data-add-question]').forEach(function (btn) {
        btn.addEventListener('click', function () { openQuestionModal(course.id, btn.getAttribute('data-add-question'), null); });
      });
      document.querySelectorAll('[data-edit-quiz]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const q = db.quizzes.find(function (x) { return x.id === btn.getAttribute('data-edit-quiz'); });
          if (q) openQuizModal(course.id, q);
        });
      });
      document.querySelectorAll('[data-del-quiz]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const q = db.quizzes.find(function (x) { return x.id === btn.getAttribute('data-del-quiz'); });
          if (q) deleteQuiz(q);
        });
      });
      document.querySelectorAll('[data-edit-question]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const q = db.questions.find(function (x) { return x.id === btn.getAttribute('data-edit-question'); });
          if (q) openQuestionModal(course.id, q.quizId, q);
        });
      });
      document.querySelectorAll('[data-del-question]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const q = db.questions.find(function (x) { return x.id === btn.getAttribute('data-del-question'); });
          if (q) deleteQuestion(q);
        });
      });
    }, 0);

    return html;
  }

  /* ===== Hasil Kuis ===== */
  function openResultModal(attemptId) {
    const db = DB.load();
    const a = db.attempts.find(function (x) { return x.id === attemptId; });
    const ids = myCourseIds(db);
    if (!a || ids.indexOf(a.courseId) === -1) { App.toast('Hasil tidak ditemukan.', 'error'); return; }
    const questions = App.questionsOf(db, a.quizId);
    const body = '<div class="info-box" style="margin-top:0">' + App.icon('info', 17) + '<span>Siswa: <strong>' + App.esc(userName(db, a.studentId)) + '</strong> · Nilai <strong>' + a.score + '</strong> (' + a.correctCount + '/' + a.totalQuestions + ') · ' + App.badge(a.passed ? 'Lulus' : 'Tidak Lulus', a.passed ? 'success' : 'danger') + '</span></div>' +
      '<div class="review-list" style="margin-top:0">' + questions.map(function (question, idx) {
        const ans = (a.answers || []).find(function (x) { return x.questionId === question.id; }) || {};
        const ok = !!ans.correct;
        const sel = ans.selectedIndex;
        return '<div class="review-item ' + (ok ? 'correct' : 'wrong') + '">' +
          '<div class="review-head">' + App.icon(ok ? 'check-circle' : 'alert-circle', 17) + '<span>' + (idx + 1) + '. ' + App.esc(question.text) + '</span></div>' +
          '<div class="review-answers">' +
            '<span class="' + (ok ? 'ok' : 'bad') + '">Jawaban siswa: ' + App.esc(sel != null && question.options[sel] != null ? LETTERS[sel] + '. ' + question.options[sel] : 'Tidak dijawab') + '</span>' +
            (ok ? '' : '<span class="ok">Jawaban benar: ' + App.esc(LETTERS[question.correctIndex] + '. ' + question.options[question.correctIndex]) + '</span>') +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    App.openModal({
      title: quizName(db, a.quizId),
      subtitle: 'Dikerjakan ' + App.formatDateTime(a.submittedAt),
      size: 'lg',
      body: body,
      footerHtml: '<button type="button" class="btn btn-primary" data-modal-close>Tutup</button>'
    });
  }

  function renderResults(db) {
    ensureSelections(db);
    const ids = state.resultCourse === 'all' ? myCourseIds(db) : [state.resultCourse];
    const attempts = db.attempts.filter(function (a) { return ids.indexOf(a.courseId) !== -1; }).sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); });
    const avg = attempts.length ? Math.round(attempts.reduce(function (n, a) { return n + a.score; }, 0) / attempts.length) : 0;
    const passed = attempts.filter(function (a) { return a.passed; }).length;

    let html = '<div class="panel"><div class="panel-head"><div><h2>Hasil Pengerjaan Kuis</h2><p>' + attempts.length + ' hasil · rata-rata nilai ' + avg + ' · ' + (attempts.length ? Math.round((passed / attempts.length) * 100) : 0) + '% lulus.</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + courseSelectHtml(db, 'resultCourse', state.resultCourse, true) + '</div></div>';

    if (!attempts.length) {
      html += '<div class="table-empty">Belum ada hasil pengerjaan kuis untuk pilihan ini.</div>';
    } else {
      html += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Siswa</th><th>Kursus</th><th>Kuis</th><th>Nilai</th><th>Status</th><th>Tanggal</th><th></th></tr></thead><tbody>' +
        attempts.map(function (a) {
          return '<tr>' +
            '<td><div class="cell-user">' + App.avatarHtml({ name: userName(db, a.studentId) }, 'sm') + '<div><strong>' + App.esc(userName(db, a.studentId)) + '</strong><small>' + App.esc((db.users.find(function (u) { return u.id === a.studentId; }) || {}).email || '') + '</small></div></div></td>' +
            '<td>' + App.esc(courseName(db, a.courseId)) + '</td>' +
            '<td>' + App.esc(quizName(db, a.quizId)) + '</td>' +
            '<td><strong>' + a.score + '</strong> <small class="text-muted">(' + a.correctCount + '/' + a.totalQuestions + ')</small></td>' +
            '<td>' + App.badge(a.passed ? 'Lulus' : 'Tidak Lulus', a.passed ? 'success' : 'danger') + '</td>' +
            '<td>' + App.formatDateTime(a.submittedAt) + '</td>' +
            '<td><div class="table-actions"><button type="button" class="btn btn-ghost btn-sm" data-result="' + App.esc(a.id) + '">' + App.icon('eye', 14) + ' Detail</button></div></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '</div>';

    setTimeout(function () {
      const sel = document.getElementById('resultCourse');
      if (sel) sel.addEventListener('change', function () { state.resultCourse = sel.value; render(); });
      document.querySelectorAll('[data-result]').forEach(function (btn) {
        btn.addEventListener('click', function () { openResultModal(btn.getAttribute('data-result')); });
      });
    }, 0);

    return html;
  }

  /* ===== Router ===== */
  function render() {
    const db = DB.load();
    const key = PAGES.indexOf((window.location.hash || '').replace('#', '')) !== -1 ? window.location.hash.replace('#', '') : 'overview';
    document.querySelectorAll('.dash-page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === key); });
    App.setActive(key);
    const el = document.getElementById('page-' + key);
    if (!el) return;
    if (key === 'overview') el.innerHTML = renderOverview(db);
    else if (key === 'courses') el.innerHTML = renderCourses(db);
    else if (key === 'materials') el.innerHTML = renderMaterials(db);
    else if (key === 'quizzes') el.innerHTML = renderQuizzes(db);
    else if (key === 'results') el.innerHTML = renderResults(db);
    App.initIcons(el);

    el.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () { window.location.hash = '#' + btn.getAttribute('data-goto'); });
    });
    el.querySelectorAll('[data-manage]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-manage');
        const courseId = btn.getAttribute('data-course');
        if (target === 'materials') state.materialCourse = courseId;
        if (target === 'quizzes') state.quizCourse = courseId;
        if (window.location.hash === '#' + target) render();
        else window.location.hash = '#' + target;
      });
    });
  }

  function init() {
    user = Auth.requireRole('instructor');
    if (!user) return;
    App.renderShell('instructor');
    render();
    window.addEventListener('hashchange', render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
