/* Dashboard admin: pengguna, kursus, kategori, pendaftaran, sertifikat */
(function () {
  'use strict';

  let user = null;
  const PAGES = ['overview', 'users', 'courses', 'categories', 'registrations', 'certificates'];
  const state = {
    userSearch: '', userRole: 'all', userStatus: 'all',
    courseSearch: '', courseStatus: 'all',
    regStatus: 'all', regSearch: ''
  };
  const THUMBNAILS = [
    { value: 'assets/images/course-office.svg', label: 'Ilustrasi Aplikasi Perkantoran' },
    { value: 'assets/images/course-design.svg', label: 'Ilustrasi Desain Grafis' },
    { value: 'assets/images/course-web.svg', label: 'Ilustrasi Web Development' },
    { value: 'assets/images/course-network.svg', label: 'Ilustrasi Jaringan Komputer' },
    { value: 'assets/images/course-digital.svg', label: 'Ilustrasi Digital Marketing' }
  ];
  const CATEGORY_ICONS = ['briefcase', 'palette', 'code', 'network', 'megaphone', 'book-open', 'globe', 'award', 'monitor', 'sparkles'];

  function findUser(db, id) { return db.users.find(function (u) { return u.id === id; }) || null; }
  function findCourse(db, id) { return db.courses.find(function (c) { return c.id === id; }) || null; }
  function findCategory(db, id) { return db.categories.find(function (c) { return c.id === id; }) || null; }
  function regStatusTone(s) { return { 'Baru': 'info', 'Dihubungi': 'warning', 'Terverifikasi': 'success', 'Ditolak': 'danger' }[s] || 'neutral'; }
  function roleBadge(role) { return App.badge(App.roleLabel(role), role === 'admin' ? 'primary' : role === 'instructor' ? 'info' : 'success'); }
  function slugify(text) {
    return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'kursus';
  }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); }

  /* ===== Overview ===== */
  function renderOverview(db) {
    const students = db.users.filter(function (u) { return u.role === 'student'; });
    const instructors = db.users.filter(function (u) { return u.role === 'instructor'; });
    const activeCourses = db.courses.filter(function (c) { return c.status === 'Aktif'; });
    const newRegs = db.registrations.filter(function (r) { return r.status === 'Baru'; });
    const recentRegs = db.registrations.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    const popular = activeCourses.map(function (c) {
      return { course: c, count: db.enrollments.filter(function (e) { return e.courseId === c.id; }).length };
    }).sort(function (a, b) { return b.count - a.count; });
    const maxEnroll = Math.max.apply(null, popular.map(function (p) { return p.count; }).concat([1]));

    let html = '<div class="greeting-banner"><div><h2>Halo, ' + App.esc(String(user.name).split(',')[0]) + '</h2>' +
      '<p>Pantau aktivitas belajar, kelola pengguna, kursus, pendaftaran, dan sertifikat LKP Binar Komputer Tegal.</p></div>' +
      '<button type="button" class="btn btn-ghost" data-goto="registrations">' + App.icon('user-plus', 17) + ' Lihat Pendaftar Baru</button></div>';

    html += '<div class="stat-grid">' +
      '<div class="stat-card"><span class="stat-icon">' + App.icon('graduation-cap', 21) + '</span><div class="stat-meta"><small>Total Siswa</small><strong>' + students.length + '</strong><span>' + students.filter(function (u) { return u.status === 'Aktif'; }).length + ' akun aktif</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-teal">' + App.icon('users', 21) + '</span><div class="stat-meta"><small>Instruktur</small><strong>' + instructors.length + '</strong><span>' + instructors.filter(function (u) { return u.status === 'Aktif'; }).length + ' aktif mengajar</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-purple">' + App.icon('book-open', 21) + '</span><div class="stat-meta"><small>Kursus Aktif</small><strong>' + activeCourses.length + '</strong><span>dari ' + db.courses.length + ' total kursus</span></div></div>' +
      '<div class="stat-card"><span class="stat-icon tone-amber">' + App.icon('clipboard-list', 21) + '</span><div class="stat-meta"><small>Pendaftar Baru</small><strong>' + newRegs.length + '</strong><span>' + db.registrations.length + ' total pendaftaran</span></div></div>' +
    '</div>';

    html += '<div class="dash-grid">' +
      '<div class="panel"><div class="panel-head"><div><h2>Aktivitas Pembelajaran 7 Hari Terakhir</h2><p>Materi yang diselesaikan dan kuis yang dikerjakan seluruh siswa.</p></div></div>' +
        '<div class="chart-wrap" id="adminChart"></div>' +
        '<div class="legend"><span><i style="background:#2563EB"></i> Materi selesai</span><span><i style="background:#38BDF8"></i> Kuis dikerjakan</span></div>' +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div><h3>Kursus Terpopuler</h3><p>Berdasarkan jumlah siswa terdaftar.</p></div></div>' +
        (popular.length ? '<div class="list-rows">' + popular.slice(0, 5).map(function (p) {
          return '<div class="list-row" style="display:block"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:6px"><strong style="font-size:.85rem;color:var(--navy)">' + App.esc(p.course.title) + '</strong><span class="badge badge-primary">' + p.count + ' siswa</span></div><div class="progress"><span style="width:' + Math.round((p.count / maxEnroll) * 100) + '%"></span></div></div>';
        }).join('') + '</div>' : '<div class="table-empty">Belum ada kursus.</div>') +
      '</div>' +
    '</div>';

    html += '<div class="dash-grid even">' +
      '<div class="panel"><div class="panel-head"><div><h3>Pendaftaran Terbaru</h3><p>' + newRegs.length + ' pendaftar menunggu tindak lanjut.</p></div><button type="button" class="link-btn" data-goto="registrations">Kelola pendaftaran</button></div>' +
        (recentRegs.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Pendaftar</th><th>Kursus</th><th>Status</th><th>Waktu</th></tr></thead><tbody>' +
          recentRegs.slice(0, 5).map(function (r) {
            const c = findCourse(db, r.courseId);
            return '<tr><td><strong>' + App.esc(r.name) + '</strong><br><small class="text-muted">' + App.esc(r.code) + '</small></td><td>' + App.esc(c ? c.title : '-') + '</td><td>' + App.badge(r.status, regStatusTone(r.status)) + '</td><td>' + App.timeAgo(r.createdAt) + '</td></tr>';
          }).join('') + '</tbody></table></div>' : '<div class="table-empty">Belum ada pendaftaran.</div>') +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div><h3>Akses Cepat</h3><p>Pintasan pengelolaan data.</p></div></div>' +
        '<div class="quick-actions">' +
          '<button type="button" class="quick-action" data-quick="user">' + App.icon('user-plus', 18) + ' Tambah Pengguna</button>' +
          '<button type="button" class="quick-action" data-quick="course">' + App.icon('book-open', 18) + ' Tambah Kursus</button>' +
          '<button type="button" class="quick-action" data-quick="category">' + App.icon('tags', 18) + ' Tambah Kategori</button>' +
          '<button type="button" class="quick-action" data-goto="certificates">' + App.icon('award', 18) + ' Kelola Sertifikat</button>' +
          '<button type="button" class="quick-action" data-goto="registrations">' + App.icon('clipboard-list', 18) + ' Verifikasi Pendaftar</button>' +
          '<a class="quick-action" href="' + App.url('pages/courses.html') + '" target="_blank" rel="noopener">' + App.icon('globe', 18) + ' Lihat Situs Publik</a>' +
        '</div>' +
        '<div class="stat-grid" style="grid-template-columns:1fr 1fr;margin:16px 0 0">' +
          '<div class="stat-card" style="box-shadow:none;background:#F8FAFC"><span class="stat-icon tone-amber">' + App.icon('award', 21) + '</span><div class="stat-meta"><small>Sertifikat Terbit</small><strong>' + db.certificates.length + '</strong></div></div>' +
          '<div class="stat-card" style="box-shadow:none;background:#F8FAFC"><span class="stat-icon tone-green">' + App.icon('check-circle', 21) + '</span><div class="stat-meta"><small>Pendaftaran Terverifikasi</small><strong>' + db.registrations.filter(function (r) { return r.status === 'Terverifikasi'; }).length + '</strong></div></div>' +
        '</div>' +
      '</div>' +
    '</div>';

    setTimeout(function () {
      const labels = [], aSeries = [], bSeries = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = d.toDateString();
        labels.push({ top: d.toLocaleDateString('id-ID', { weekday: 'short' }), bottom: d.getDate() + '/' + (d.getMonth() + 1), full: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) });
        let a = 0, b = 0;
        db.enrollments.forEach(function (e) { (e.completedLessons || []).forEach(function (x) { if (new Date(x.completedAt).toDateString() === key) a++; }); });
        db.attempts.forEach(function (x) { if (new Date(x.submittedAt).toDateString() === key) b++; });
        aSeries.push(a); bSeries.push(b);
      }
      App.renderActivityChart(document.getElementById('adminChart'), labels, aSeries, bSeries, ['Materi selesai', 'Kuis dikerjakan']);
    }, 0);

    return html;
  }

  /* ===== Pengguna ===== */
  function openUserModal(existing) {
    const db = DB.load();
    App.openModal({
      title: existing ? 'Ubah Pengguna' : 'Tambah Pengguna',
      subtitle: existing ? existing.email : 'Buat akun baru untuk admin, instruktur, atau siswa.',
      size: 'md',
      submitLabel: existing ? 'Simpan Perubahan' : 'Tambah Pengguna',
      body: App.field({ name: 'name', label: 'Nama Lengkap', value: existing ? existing.name : '', required: true, placeholder: 'Contoh: Budi Santoso, S.Kom.', attrs: 'maxlength="100"' }) +
        '<div class="form-row">' +
          App.field({ name: 'email', label: 'Email', type: 'email', value: existing ? existing.email : '', required: true, placeholder: 'nama@email.com' }) +
          App.field({ name: 'phone', label: 'No. Telepon', value: existing ? existing.phone || '' : '', placeholder: '0812-xxxx-xxxx' }) +
        '</div><div class="form-row">' +
          App.field({ name: 'role', label: 'Peran', type: 'select', value: existing ? existing.role : 'student', required: true, options: [{ value: 'student', label: 'Siswa' }, { value: 'instructor', label: 'Instruktur' }, { value: 'admin', label: 'Admin' }] }) +
          App.field({ name: 'status', label: 'Status Akun', type: 'select', value: existing ? existing.status : 'Aktif', required: true, options: ['Aktif', 'Nonaktif'] }) +
        '</div>' +
        App.field({ name: 'title', label: 'Jabatan / Keterangan', value: existing ? existing.title || '' : '', placeholder: 'Contoh: Siswa, Instruktur Web, Administrator' }) +
        App.field({ name: 'password', label: existing ? 'Kata Sandi Baru (opsional)' : 'Kata Sandi', type: 'text', value: '', required: !existing, placeholder: existing ? 'Kosongkan bila tidak diubah' : 'Minimal 6 karakter', hint: existing ? 'Isi hanya jika ingin mengganti kata sandi.' : 'Mode demo: kata sandi tersimpan di LocalStorage.' }),
      onSubmit: function (fd) {
        const name = String(fd.get('name') || '').trim();
        const email = String(fd.get('email') || '').trim().toLowerCase();
        const phone = String(fd.get('phone') || '').trim();
        const role = String(fd.get('role') || 'student');
        const status = String(fd.get('status') || 'Aktif');
        const title = String(fd.get('title') || '').trim() || (role === 'admin' ? 'Administrator Lembaga' : role === 'instructor' ? 'Instruktur' : 'Siswa');
        const password = String(fd.get('password') || '');
        if (name.length < 3) { App.toast('Nama minimal 3 karakter.', 'error'); return false; }
        if (!isEmail(email)) { App.toast('Format email belum benar.', 'error'); return false; }
        if (phone && phone.replace(/\D/g, '').length < 8) { App.toast('Nomor telepon minimal 8 digit angka.', 'error'); return false; }
        if (!existing && password.length < 6) { App.toast('Kata sandi minimal 6 karakter.', 'error'); return false; }
        if (password && password.length < 6) { App.toast('Kata sandi minimal 6 karakter.', 'error'); return false; }
        const fresh = DB.load();
        if (fresh.users.some(function (u) { return u.email.toLowerCase() === email && (!existing || u.id !== existing.id); })) {
          App.toast('Email sudah dipakai oleh pengguna lain.', 'error'); return false;
        }
        if (existing) {
          if (existing.id === user.id && (role !== 'admin' || status !== 'Aktif')) {
            App.toast('Anda tidak dapat menurunkan peran atau menonaktifkan akun Anda sendiri.', 'error'); return false;
          }
          const target = fresh.users.find(function (u) { return u.id === existing.id; });
          if (target) {
            target.name = name; target.email = email; target.phone = phone; target.role = role; target.status = status; target.title = title;
            if (password) target.password = password;
          }
        } else {
          fresh.users.push({ id: DB.uid('u'), name: name, email: email, phone: phone, role: role, status: status, title: title, password: password || 'demo123', joinedAt: new Date().toISOString(), isDemo: false });
        }
        DB.save(fresh);
        App.toast(existing ? 'Data pengguna diperbarui.' : 'Pengguna baru berhasil ditambahkan.', 'success');
        render();
      }
    });
  }

  function deleteUser(target) {
    if (target.id === user.id) { App.toast('Anda tidak dapat menghapus akun Anda sendiri.', 'error'); return; }
    const db = DB.load();
    if (target.role === 'instructor' && db.courses.some(function (c) { return c.instructorId === target.id; })) {
      App.toast('Instruktur ini masih mengampu kursus. Pindahkan kursusnya ke instruktur lain terlebih dahulu.', 'error');
      return;
    }
    App.confirm({
      title: 'Hapus Pengguna?',
      message: '<p>Akun <strong>' + App.esc(target.name) + '</strong> (' + App.esc(target.email) + ') akan dihapus permanen.</p>' +
        (target.role === 'student' ? '<p class="text-muted">Pendaftaran kursus, riwayat kuis, dan sertifikat milik siswa ini juga akan dihapus.</p>' : '<p class="text-muted">Tindakan ini tidak dapat dibatalkan.</p>'),
      confirmLabel: 'Hapus Pengguna',
      onConfirm: function () {
        const fresh = DB.load();
        fresh.users = fresh.users.filter(function (u) { return u.id !== target.id; });
        if (target.role === 'student') {
          fresh.enrollments = fresh.enrollments.filter(function (e) { return e.studentId !== target.id; });
          fresh.attempts = fresh.attempts.filter(function (a) { return a.studentId !== target.id; });
          fresh.certificates = fresh.certificates.filter(function (c) { return c.studentId !== target.id; });
        }
        DB.save(fresh);
        App.toast('Pengguna berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function renderUsers(db) {
    const q = state.userSearch.trim().toLowerCase();
    const list = db.users.filter(function (u) {
      const hay = (u.name + ' ' + u.email + ' ' + (u.phone || '') + ' ' + (u.title || '')).toLowerCase();
      return (!q || hay.indexOf(q) !== -1) && (state.userRole === 'all' || u.role === state.userRole) && (state.userStatus === 'all' || u.status === state.userStatus);
    });
    let html = '<div class="panel"><div class="panel-head"><div><h2>Manajemen Pengguna</h2><p>' + db.users.length + ' akun terdaftar · ' + list.length + ' ditampilkan.</p></div>' +
      '<button type="button" class="btn btn-primary btn-sm" id="addUserBtn">' + App.icon('plus', 15) + ' Tambah Pengguna</button></div>' +
      '<div class="filter-bar">' +
        '<div class="search-box"><span data-icon="search" data-size="17"></span><input class="form-control" type="search" id="userSearch" placeholder="Cari nama, email, telepon..." value="' + App.esc(state.userSearch) + '" aria-label="Cari pengguna"></div>' +
        '<select class="form-control" id="userRole" aria-label="Filter peran"><option value="all">Semua Peran</option><option value="admin"' + (state.userRole === 'admin' ? ' selected' : '') + '>Admin</option><option value="instructor"' + (state.userRole === 'instructor' ? ' selected' : '') + '>Instruktur</option><option value="student"' + (state.userRole === 'student' ? ' selected' : '') + '>Siswa</option></select>' +
        '<select class="form-control" id="userStatus" aria-label="Filter status"><option value="all">Semua Status</option><option value="Aktif"' + (state.userStatus === 'Aktif' ? ' selected' : '') + '>Aktif</option><option value="Nonaktif"' + (state.userStatus === 'Nonaktif' ? ' selected' : '') + '>Nonaktif</option></select>' +
      '</div>';
    if (!list.length) {
      html += '<div class="table-empty">Tidak ada pengguna yang cocok dengan filter.</div>';
    } else {
      html += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Pengguna</th><th>Peran</th><th>Kontak</th><th>Status</th><th>Bergabung</th><th>Aksi</th></tr></thead><tbody>' +
        list.map(function (u) {
          return '<tr><td><div class="cell-user">' + App.avatarHtml(u, 'sm') + '<div><strong>' + App.esc(u.name) + '</strong><small>' + App.esc(u.email) + '</small></div></div></td>' +
            '<td>' + roleBadge(u.role) + '</td>' +
            '<td>' + App.esc(u.phone || '-') + '</td>' +
            '<td>' + App.badge(u.status, App.toneFor(u.status)) + '</td>' +
            '<td>' + App.formatDate(u.joinedAt, 'short') + '</td>' +
            '<td><div class="table-actions"><button type="button" class="icon-btn" data-edit-user="' + App.esc(u.id) + '" aria-label="Ubah pengguna" title="Ubah pengguna">' + App.icon('pencil', 15) + '</button><button type="button" class="icon-btn danger" data-del-user="' + App.esc(u.id) + '" aria-label="Hapus pengguna" title="Hapus pengguna">' + App.icon('trash', 15) + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '</div>';

    setTimeout(function () {
      const search = document.getElementById('userSearch');
      if (search) search.addEventListener('input', function () {
        state.userSearch = search.value;
        const pos = search.selectionStart;
        render();
        const again = document.getElementById('userSearch');
        if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { /* abaikan */ } }
      });
      const roleSel = document.getElementById('userRole');
      if (roleSel) roleSel.addEventListener('change', function () { state.userRole = roleSel.value; render(); });
      const statusSel = document.getElementById('userStatus');
      if (statusSel) statusSel.addEventListener('change', function () { state.userStatus = statusSel.value; render(); });
      const addBtn = document.getElementById('addUserBtn');
      if (addBtn) addBtn.addEventListener('click', function () { openUserModal(null); });
      document.querySelectorAll('[data-edit-user]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const u = db.users.find(function (x) { return x.id === btn.getAttribute('data-edit-user'); });
          if (u) openUserModal(u);
        });
      });
      document.querySelectorAll('[data-del-user]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const u = db.users.find(function (x) { return x.id === btn.getAttribute('data-del-user'); });
          if (u) deleteUser(u);
        });
      });
    }, 0);

    return html;
  }

  /* ===== Kursus ===== */
  function openCourseModal(existing) {
    const db = DB.load();
    const instructors = db.users.filter(function (u) { return u.role === 'instructor' && u.status === 'Aktif'; });
    if (!instructors.length) { App.toast('Tambahkan akun instruktur aktif terlebih dahulu.', 'warning'); return; }
    if (!db.categories.length) { App.toast('Tambahkan kategori kursus terlebih dahulu.', 'warning'); return; }
    App.openModal({
      title: existing ? 'Ubah Kursus' : 'Tambah Kursus',
      subtitle: existing ? existing.title : 'Lengkapi informasi program kursus baru.',
      size: 'lg',
      submitLabel: existing ? 'Simpan Perubahan' : 'Tambah Kursus',
      body: App.field({ name: 'title', label: 'Judul Kursus', value: existing ? existing.title : '', required: true, placeholder: 'Contoh: Microsoft Office & Administrasi Perkantoran', attrs: 'maxlength="140"' }) +
        '<div class="form-row">' +
          App.field({ name: 'categoryId', label: 'Kategori', type: 'select', value: existing ? existing.categoryId : db.categories[0].id, required: true, options: db.categories.map(function (c) { return { value: c.id, label: c.name }; }) }) +
          App.field({ name: 'instructorId', label: 'Instruktur Pengampu', type: 'select', value: existing ? existing.instructorId : instructors[0].id, required: true, options: instructors.map(function (u) { return { value: u.id, label: u.name }; }) }) +
        '</div><div class="form-row">' +
          App.field({ name: 'level', label: 'Level', type: 'select', value: existing ? existing.level : 'Pemula', required: true, options: ['Pemula', 'Menengah', 'Lanjut'] }) +
          App.field({ name: 'duration', label: 'Durasi Program', value: existing ? existing.duration : '8 Minggu', required: true, placeholder: 'Contoh: 8 Minggu' }) +
        '</div><div class="form-row">' +
          App.field({ name: 'price', label: 'Biaya Program (Rp)', type: 'number', value: existing ? existing.price : 450000, required: true, attrs: 'min="0" step="1000"' }) +
          App.field({ name: 'status', label: 'Status Publikasi', type: 'select', value: existing ? existing.status : 'Aktif', required: true, options: ['Aktif', 'Draf'], hint: 'Hanya kursus berstatus Aktif yang tampil di situs publik.' }) +
        '</div><div class="form-row">' +
          App.field({ name: 'rating', label: 'Rating (opsional)', type: 'number', value: existing ? existing.rating || 4.8 : 4.8, attrs: 'min="0" max="5" step="0.1"' }) +
          App.field({ name: 'thumbnail', label: 'Gambar Sampul', type: 'select', value: existing ? existing.thumbnail : THUMBNAILS[0].value, required: true, options: THUMBNAILS }) +
        '</div>' +
        App.field({ name: 'description', label: 'Deskripsi Singkat', type: 'textarea', rows: 2, value: existing ? existing.description : '', required: true, placeholder: 'Ringkasan program dalam 1–2 kalimat', attrs: 'maxlength="240"' }) +
        App.field({ name: 'longDescription', label: 'Deskripsi Lengkap', type: 'textarea', rows: 4, value: existing ? existing.longDescription || '' : '', required: true, placeholder: 'Gunakan baris baru untuk paragraf. Format "## Subjudul" didukung.' }) +
        App.field({ name: 'outcomes', label: 'Tujuan Pembelajaran', type: 'textarea', rows: 4, value: existing && Array.isArray(existing.outcomes) ? existing.outcomes.join('\n') : '', placeholder: 'Satu tujuan per baris', hint: 'Tulis satu tujuan pembelajaran pada setiap baris.' }) +
        '<div class="form-row">' +
          App.field({ name: 'scheduleDay', label: 'Hari Kelas', value: existing ? existing.scheduleDay || '' : '', placeholder: 'Contoh: Senin & Rabu' }) +
          App.field({ name: 'scheduleTime', label: 'Waktu Kelas', value: existing ? existing.scheduleTime || '' : '', placeholder: 'Contoh: 16.00 - 17.30 WIB' }) +
        '</div><div class="form-row">' +
          App.field({ name: 'scheduleMode', label: 'Mode Kelas', type: 'select', value: existing ? existing.scheduleMode || 'Tatap Muka' : 'Tatap Muka', options: ['Tatap Muka', 'Online'] }) +
          App.field({ name: 'room', label: 'Ruang / Media', value: existing ? existing.room || '' : '', placeholder: 'Contoh: Lab Komputer 1 atau Zoom Meeting' }) +
        '</div>',
      onSubmit: function (fd) {
        const title = String(fd.get('title') || '').trim();
        const categoryId = String(fd.get('categoryId') || '');
        const instructorId = String(fd.get('instructorId') || '');
        const level = String(fd.get('level') || 'Pemula');
        const duration = String(fd.get('duration') || '').trim();
        const price = parseInt(fd.get('price'), 10);
        const status = String(fd.get('status') || 'Aktif');
        const rating = Math.max(0, Math.min(5, parseFloat(fd.get('rating')) || 0));
        const thumbnail = String(fd.get('thumbnail') || THUMBNAILS[0].value);
        const description = String(fd.get('description') || '').trim();
        const longDescription = String(fd.get('longDescription') || '').trim();
        const outcomes = String(fd.get('outcomes') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        const scheduleDay = String(fd.get('scheduleDay') || '').trim();
        const scheduleTime = String(fd.get('scheduleTime') || '').trim();
        const scheduleMode = String(fd.get('scheduleMode') || 'Tatap Muka');
        const room = String(fd.get('room') || '').trim();

        if (title.length < 5) { App.toast('Judul kursus minimal 5 karakter.', 'error'); return false; }
        if (!db.categories.some(function (c) { return c.id === categoryId; })) { App.toast('Pilih kategori yang valid.', 'error'); return false; }
        if (!db.users.some(function (u) { return u.id === instructorId && u.role === 'instructor'; })) { App.toast('Pilih instruktur yang valid.', 'error'); return false; }
        if (duration.length < 2) { App.toast('Durasi program wajib diisi.', 'error'); return false; }
        if (isNaN(price) || price < 0) { App.toast('Biaya program harus berupa angka 0 atau lebih.', 'error'); return false; }
        if (description.length < 10) { App.toast('Deskripsi singkat minimal 10 karakter.', 'error'); return false; }
        if (longDescription.length < 20) { App.toast('Deskripsi lengkap minimal 20 karakter.', 'error'); return false; }
        const fresh = DB.load();
        const data = {
          title: title, categoryId: categoryId, instructorId: instructorId, level: level, duration: duration, price: price, status: status,
          rating: rating || 4.8, thumbnail: thumbnail, description: description, longDescription: longDescription, outcomes: outcomes,
          scheduleDay: scheduleDay || '-', scheduleTime: scheduleTime || '-', scheduleMode: scheduleMode, room: room || '-'
        };
        if (existing) {
          const target = fresh.courses.find(function (c) { return c.id === existing.id; });
          if (target) Object.assign(target, data);
        } else {
          fresh.courses.push(Object.assign({ id: DB.uid('course'), slug: slugify(title), createdAt: new Date().toISOString() }, data));
        }
        DB.save(fresh);
        App.toast(existing ? 'Data kursus diperbarui.' : 'Kursus baru berhasil ditambahkan.', 'success');
        render();
      }
    });
  }

  function deleteCourse(course) {
    const db = DB.load();
    const mods = db.modules.filter(function (m) { return m.courseId === course.id; }).length;
    const lessons = db.lessons.filter(function (l) { return l.courseId === course.id; }).length;
    const quizzes = db.quizzes.filter(function (q) { return q.courseId === course.id; }).length;
    const enroll = db.enrollments.filter(function (e) { return e.courseId === course.id; }).length;
    App.confirm({
      title: 'Hapus Kursus?',
      message: '<p>Kursus <strong>' + App.esc(course.title) + '</strong> akan dihapus.</p><p class="text-muted">Termasuk ' + mods + ' modul, ' + lessons + ' materi, ' + quizzes + ' kuis, ' + enroll + ' pendaftaran siswa, hasil kuis, dan sertifikat terkait.</p>',
      confirmLabel: 'Hapus Kursus',
      onConfirm: function () {
        const fresh = DB.load();
        const quizIds = fresh.quizzes.filter(function (q) { return q.courseId === course.id; }).map(function (q) { return q.id; });
        fresh.courses = fresh.courses.filter(function (c) { return c.id !== course.id; });
        fresh.modules = fresh.modules.filter(function (m) { return m.courseId !== course.id; });
        fresh.lessons = fresh.lessons.filter(function (l) { return l.courseId !== course.id; });
        fresh.quizzes = fresh.quizzes.filter(function (q) { return q.courseId !== course.id; });
        fresh.questions = fresh.questions.filter(function (q) { return quizIds.indexOf(q.quizId) === -1; });
        fresh.enrollments = fresh.enrollments.filter(function (e) { return e.courseId !== course.id; });
        fresh.attempts = fresh.attempts.filter(function (a) { return a.courseId !== course.id && quizIds.indexOf(a.quizId) === -1; });
        fresh.certificates = fresh.certificates.filter(function (c) { return c.courseId !== course.id; });
        DB.save(fresh);
        App.toast('Kursus berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function renderCourses(db) {
    const q = state.courseSearch.trim().toLowerCase();
    const list = db.courses.filter(function (c) {
      const cat = findCategory(db, c.categoryId);
      const inst = findUser(db, c.instructorId);
      const hay = (c.title + ' ' + c.description + ' ' + (cat ? cat.name : '') + ' ' + (inst ? inst.name : '')).toLowerCase();
      return (!q || hay.indexOf(q) !== -1) && (state.courseStatus === 'all' || c.status === state.courseStatus);
    });
    let html = '<div class="panel"><div class="panel-head"><div><h2>Manajemen Kursus</h2><p>' + db.courses.length + ' kursus · ' + db.courses.filter(function (c) { return c.status === 'Aktif'; }).length + ' aktif.</p></div>' +
      '<button type="button" class="btn btn-primary btn-sm" id="addCourseBtn">' + App.icon('plus', 15) + ' Tambah Kursus</button></div>' +
      '<div class="filter-bar">' +
        '<div class="search-box"><span data-icon="search" data-size="17"></span><input class="form-control" type="search" id="courseSearch" placeholder="Cari judul, kategori, atau instruktur..." value="' + App.esc(state.courseSearch) + '" aria-label="Cari kursus"></div>' +
        '<select class="form-control" id="courseStatus" aria-label="Filter status"><option value="all">Semua Status</option><option value="Aktif"' + (state.courseStatus === 'Aktif' ? ' selected' : '') + '>Aktif</option><option value="Draf"' + (state.courseStatus === 'Draf' ? ' selected' : '') + '>Draf</option></select>' +
      '</div>';
    if (!list.length) {
      html += '<div class="table-empty">Tidak ada kursus yang cocok dengan filter.</div>';
    } else {
      html += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Kursus</th><th>Kategori</th><th>Instruktur</th><th>Level</th><th>Biaya</th><th>Siswa</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
        list.map(function (c) {
          const cat = findCategory(db, c.categoryId);
          const inst = findUser(db, c.instructorId);
          const enr = db.enrollments.filter(function (e) { return e.courseId === c.id; }).length;
          return '<tr><td><strong>' + App.esc(c.title) + '</strong><br><small class="text-muted">' + App.esc(c.duration) + ' · ' + App.lessonsOf(db, c.id).length + ' materi · ' + App.quizzesOf(db, c.id).length + ' kuis</small></td>' +
            '<td>' + App.esc(cat ? cat.name : 'Umum') + '</td>' +
            '<td>' + App.esc(inst ? inst.name : '-') + '</td>' +
            '<td>' + App.badge(c.level, App.toneFor(c.level)) + '</td>' +
            '<td>' + App.rupiah(c.price) + '</td>' +
            '<td>' + enr + '</td>' +
            '<td>' + App.badge(c.status, App.toneFor(c.status)) + '</td>' +
            '<td><div class="table-actions">' +
              '<button type="button" class="icon-btn" data-edit-course="' + App.esc(c.id) + '" aria-label="Ubah kursus" title="Ubah kursus">' + App.icon('pencil', 15) + '</button>' +
              '<a class="icon-btn" href="' + App.url('pages/course-detail.html?id=' + encodeURIComponent(c.id)) + '" target="_blank" rel="noopener" aria-label="Lihat kursus di situs" title="Lihat di situs">' + App.icon('external-link', 15) + '</a>' +
              '<button type="button" class="icon-btn danger" data-del-course="' + App.esc(c.id) + '" aria-label="Hapus kursus" title="Hapus kursus">' + App.icon('trash', 15) + '</button>' +
            '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '</div>';

    setTimeout(function () {
      const search = document.getElementById('courseSearch');
      if (search) search.addEventListener('input', function () {
        state.courseSearch = search.value;
        const pos = search.selectionStart;
        render();
        const again = document.getElementById('courseSearch');
        if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { /* abaikan */ } }
      });
      const statusSel = document.getElementById('courseStatus');
      if (statusSel) statusSel.addEventListener('change', function () { state.courseStatus = statusSel.value; render(); });
      const addBtn = document.getElementById('addCourseBtn');
      if (addBtn) addBtn.addEventListener('click', function () { openCourseModal(null); });
      document.querySelectorAll('[data-edit-course]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const c = db.courses.find(function (x) { return x.id === btn.getAttribute('data-edit-course'); });
          if (c) openCourseModal(c);
        });
      });
      document.querySelectorAll('[data-del-course]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const c = db.courses.find(function (x) { return x.id === btn.getAttribute('data-del-course'); });
          if (c) deleteCourse(c);
        });
      });
    }, 0);

    return html;
  }

  /* ===== Kategori ===== */
  function openCategoryModal(existing) {
    App.openModal({
      title: existing ? 'Ubah Kategori' : 'Tambah Kategori',
      subtitle: 'Kelompokkan program kursus berdasarkan bidang.',
      size: 'md',
      submitLabel: existing ? 'Simpan Perubahan' : 'Tambah Kategori',
      body: App.field({ name: 'name', label: 'Nama Kategori', value: existing ? existing.name : '', required: true, placeholder: 'Contoh: Aplikasi Perkantoran', attrs: 'maxlength="60"' }) +
        '<div class="form-row">' +
          App.field({ name: 'color', label: 'Warna Label', type: 'color', value: existing ? existing.color : '#2563EB', required: true }) +
          App.field({ name: 'icon', label: 'Ikon', type: 'select', value: existing ? existing.icon : 'book-open', required: true, options: CATEGORY_ICONS.map(function (i) { return { value: i, label: i }; }) }) +
        '</div>' +
        App.field({ name: 'description', label: 'Deskripsi', type: 'textarea', rows: 3, value: existing ? existing.description || '' : '', placeholder: 'Jelaskan singkat bidang keterampilan pada kategori ini' }),
      onSubmit: function (fd) {
        const name = String(fd.get('name') || '').trim();
        const color = String(fd.get('color') || '#2563EB');
        const icon = String(fd.get('icon') || 'book-open');
        const description = String(fd.get('description') || '').trim();
        if (name.length < 3) { App.toast('Nama kategori minimal 3 karakter.', 'error'); return false; }
        if (!/^#[0-9a-fA-F]{6}$/.test(color)) { App.toast('Warna harus dalam format hex, misalnya #2563EB.', 'error'); return false; }
        const fresh = DB.load();
        if (fresh.categories.some(function (c) { return c.name.toLowerCase() === name.toLowerCase() && (!existing || c.id !== existing.id); })) {
          App.toast('Nama kategori sudah digunakan.', 'error'); return false;
        }
        if (existing) {
          const target = fresh.categories.find(function (c) { return c.id === existing.id; });
          if (target) { target.name = name; target.color = color; target.icon = icon; target.description = description; }
        } else {
          fresh.categories.push({ id: DB.uid('cat'), name: name, color: color, icon: icon, description: description });
        }
        DB.save(fresh);
        App.toast(existing ? 'Kategori diperbarui.' : 'Kategori baru ditambahkan.', 'success');
        render();
      }
    });
  }

  function deleteCategory(cat) {
    const db = DB.load();
    const used = db.courses.filter(function (c) { return c.categoryId === cat.id; }).length;
    if (used) { App.toast('Kategori masih dipakai oleh ' + used + ' kursus. Pindahkan kursus ke kategori lain terlebih dahulu.', 'warning'); return; }
    App.confirm({
      title: 'Hapus Kategori?',
      message: '<p>Kategori <strong>' + App.esc(cat.name) + '</strong> akan dihapus permanen.</p>',
      confirmLabel: 'Hapus Kategori',
      onConfirm: function () {
        const fresh = DB.load();
        fresh.categories = fresh.categories.filter(function (c) { return c.id !== cat.id; });
        DB.save(fresh);
        App.toast('Kategori berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function renderCategories(db) {
    let html = '<div class="panel"><div class="panel-head"><div><h2>Manajemen Kategori</h2><p>' + db.categories.length + ' kategori kursus.</p></div>' +
      '<button type="button" class="btn btn-primary btn-sm" id="addCategoryBtn">' + App.icon('plus', 15) + ' Tambah Kategori</button></div>';
    if (!db.categories.length) {
      html += '<div class="table-empty">Belum ada kategori.</div>';
    } else {
      html += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Kategori</th><th>Warna</th><th>Deskripsi</th><th>Jumlah Kursus</th><th>Aksi</th></tr></thead><tbody>' +
        db.categories.map(function (cat) {
          const count = db.courses.filter(function (c) { return c.categoryId === cat.id; }).length;
          return '<tr><td><div class="cell-user"><span class="list-icon" style="width:36px;height:36px;border-radius:10px;background:' + App.esc(cat.color) + ';color:#fff;display:inline-flex;align-items:center;justify-content:center">' + App.icon(cat.icon || 'book-open', 18) + '</span><strong>' + App.esc(cat.name) + '</strong></div></td>' +
            '<td><span class="chip-dot" style="background:' + App.esc(cat.color) + '"></span> <code>' + App.esc(cat.color) + '</code></td>' +
            '<td style="max-width:340px">' + App.esc(cat.description || '-') + '</td>' +
            '<td>' + count + '</td>' +
            '<td><div class="table-actions"><button type="button" class="icon-btn" data-edit-cat="' + App.esc(cat.id) + '" aria-label="Ubah kategori" title="Ubah kategori">' + App.icon('pencil', 15) + '</button><button type="button" class="icon-btn danger" data-del-cat="' + App.esc(cat.id) + '" aria-label="Hapus kategori" title="Hapus kategori">' + App.icon('trash', 15) + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '</div>';

    setTimeout(function () {
      const addBtn = document.getElementById('addCategoryBtn');
      if (addBtn) addBtn.addEventListener('click', function () { openCategoryModal(null); });
      document.querySelectorAll('[data-edit-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const c = db.categories.find(function (x) { return x.id === btn.getAttribute('data-edit-cat'); });
          if (c) openCategoryModal(c);
        });
      });
      document.querySelectorAll('[data-del-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const c = db.categories.find(function (x) { return x.id === btn.getAttribute('data-del-cat'); });
          if (c) deleteCategory(c);
        });
      });
    }, 0);

    return html;
  }

  /* ===== Pendaftaran ===== */
  function setRegStatus(regId, status) {
    const fresh = DB.load();
    const reg = fresh.registrations.find(function (r) { return r.id === regId; });
    if (!reg) return false;
    reg.status = status;
    DB.save(fresh);
    return true;
  }

  function convertRegistration(regId) {
    const fresh = DB.load();
    const reg = fresh.registrations.find(function (r) { return r.id === regId; });
    if (!reg) { App.toast('Data pendaftaran tidak ditemukan.', 'error'); return; }
    const email = String(reg.email || '').trim().toLowerCase();
    if (fresh.users.some(function (u) { return u.email.toLowerCase() === email; })) {
      App.toast('Email pendaftar sudah memiliki akun. Gunakan akun yang ada atau ubah email.', 'error');
      return;
    }
    const course = fresh.courses.find(function (c) { return c.id === reg.courseId; });
    if (!course) { App.toast('Kursus yang dipilih pendaftar sudah tidak tersedia.', 'error'); return; }
    const newUser = {
      id: DB.uid('u'),
      name: reg.name,
      email: email,
      phone: reg.phone || '',
      password: 'siswa123',
      role: 'student',
      status: 'Aktif',
      joinedAt: new Date().toISOString(),
      title: 'Siswa',
      isDemo: false
    };
    fresh.users.push(newUser);
    const alreadyEnrolled = fresh.enrollments.some(function (e) { return e.studentId === newUser.id && e.courseId === course.id; });
    if (!alreadyEnrolled) {
      fresh.enrollments.push({ id: DB.uid('enr'), studentId: newUser.id, courseId: course.id, enrolledAt: new Date().toISOString(), completedLessons: [] });
    }
    reg.status = 'Terverifikasi';
    DB.save(fresh);
    render();
    App.openModal({
      title: 'Akun Siswa Berhasil Dibuat',
      subtitle: reg.name + ' · ' + reg.code,
      size: 'sm',
      body: '<div class="celebrate"><span class="celebrate-icon">' + App.icon('user-plus', 34) + '</span><h3>' + App.esc(reg.name) + '</h3><p>Akun siswa sudah aktif dan langsung terdaftar di kursus <strong>' + App.esc(course.title) + '</strong>.</p></div>' +
        '<dl class="detail-list" style="margin-top:16px">' +
          '<div><dt>Email</dt><dd>' + App.esc(email) + '</dd></div>' +
          '<div><dt>Kata Sandi</dt><dd>siswa123</dd></div>' +
          '<div><dt>Kursus</dt><dd>' + App.esc(course.title) + '</dd></div>' +
        '</dl>' +
        '<div class="info-box">' + App.icon('info', 17) + '<span>Bagikan email dan kata sandi ini kepada siswa. Siswa dapat mengganti kata sandi melalui admin bila diperlukan.</span></div>',
      footerHtml: '<button type="button" class="btn btn-primary" data-modal-close>Tutup</button>'
    });
  }

  function openRegDetail(regId) {
    const db = DB.load();
    const r = db.registrations.find(function (x) { return x.id === regId; });
    if (!r) { App.toast('Pendaftaran tidak ditemukan.', 'error'); return; }
    const c = findCourse(db, r.courseId);
    const existingUser = db.users.find(function (u) { return u.email.toLowerCase() === String(r.email || '').toLowerCase(); });
    let actions = '';
    if (r.status === 'Baru') actions += '<button type="button" class="btn btn-ghost btn-sm" data-reg-action="Dihubungi">' + App.icon('phone', 15) + ' Tandai Dihubungi</button>';
    if (r.status !== 'Terverifikasi') actions += '<button type="button" class="btn btn-ghost btn-sm" data-reg-action="Terverifikasi">' + App.icon('check-circle', 15) + ' Verifikasi</button>';
    if (r.status === 'Terverifikasi') actions += '<button type="button" class="btn btn-primary btn-sm" data-reg-convert="' + App.esc(r.id) + '">' + App.icon('user-plus', 15) + ' Jadikan Siswa</button>';
    if (r.status !== 'Ditolak') actions += '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--red)" data-reg-action="Ditolak">' + App.icon('x', 15) + ' Tolak</button>';
    actions += '<button type="button" class="btn btn-primary btn-sm" data-modal-close>Tutup</button>';
    const body = '<dl class="detail-list">' +
        '<div><dt>Kode Pendaftaran</dt><dd>' + App.esc(r.code) + '</dd></div>' +
        '<div><dt>Nama Lengkap</dt><dd>' + App.esc(r.name) + '</dd></div>' +
        '<div><dt>Email</dt><dd>' + App.esc(r.email) + '</dd></div>' +
        '<div><dt>No. Telepon</dt><dd>' + App.esc(r.phone || '-') + '</dd></div>' +
        '<div><dt>Program Kursus</dt><dd>' + App.esc(c ? c.title : 'Kursus tidak tersedia') + '</dd></div>' +
        '<div><dt>Biaya</dt><dd>' + (c ? App.esc(App.rupiah(c.price)) : '-') + '</dd></div>' +
        '<div><dt>Preferensi Jadwal</dt><dd>' + App.esc(r.schedulePreference || '-') + '</dd></div>' +
        '<div><dt>Waktu Daftar</dt><dd>' + App.formatDateTime(r.createdAt) + '</dd></div>' +
        '<div><dt>Status</dt><dd>' + App.badge(r.status, regStatusTone(r.status)) + '</dd></div>' +
      '</dl>' +
      (r.message ? '<div class="info-box" style="margin-bottom:0">' + App.icon('message-circle', 17) + '<span><strong>Pesan pendaftar:</strong> ' + App.esc(r.message) + '</span></div>' : '') +
      (existingUser ? '<div class="alert alert-info" style="margin:14px 0 0">' + App.icon('info', 17) + '<span>Email ini sudah memiliki akun: <strong>' + App.esc(existingUser.name) + '</strong> (' + App.esc(App.roleLabel(existingUser.role)) + ').</span></div>' : '') +
      (r.status === 'Terverifikasi' ? '<div class="info-box">' + App.icon('check-circle', 17) + '<span>Pendaftaran terverifikasi. Klik "Jadikan Siswa" untuk membuat akun siswa dan mendaftarkannya ke kursus.</span></div>' : '');
    App.openModal({
      title: 'Detail Pendaftaran',
      subtitle: r.code,
      size: 'md',
      body: body,
      footerHtml: actions,
      onOpen: function (root, form, close) {
        root.querySelectorAll('[data-reg-action]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const status = btn.getAttribute('data-reg-action');
            if (setRegStatus(r.id, status)) {
              App.toast('Status pendaftaran diubah menjadi ' + status + '.', 'success');
              close();
              render();
            }
          });
        });
        const convertBtn = root.querySelector('[data-reg-convert]');
        if (convertBtn) convertBtn.addEventListener('click', function () { close(); convertRegistration(r.id); });
      }
    });
  }

  function renderRegistrations(db) {
    const q = state.regSearch.trim().toLowerCase();
    const list = db.registrations.filter(function (r) {
      const c = findCourse(db, r.courseId);
      const hay = (r.code + ' ' + r.name + ' ' + r.email + ' ' + (r.phone || '') + ' ' + (c ? c.title : '')).toLowerCase();
      return (!q || hay.indexOf(q) !== -1) && (state.regStatus === 'all' || r.status === state.regStatus);
    }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    const counts = {};
    db.registrations.forEach(function (r) { counts[r.status] = (counts[r.status] || 0) + 1; });

    let html = '<div class="panel"><div class="panel-head"><div><h2>Manajemen Pendaftaran</h2><p>' + db.registrations.length + ' pendaftar · ' + (counts['Baru'] || 0) + ' baru · ' + (counts['Dihubungi'] || 0) + ' dihubungi · ' + (counts['Terverifikasi'] || 0) + ' terverifikasi.</p></div></div>' +
      '<div class="filter-bar">' +
        '<div class="search-box"><span data-icon="search" data-size="17"></span><input class="form-control" type="search" id="regSearch" placeholder="Cari kode, nama, email, kursus..." value="' + App.esc(state.regSearch) + '" aria-label="Cari pendaftaran"></div>' +
        '<select class="form-control" id="regStatus" aria-label="Filter status pendaftaran">' +
          '<option value="all"' + (state.regStatus === 'all' ? ' selected' : '') + '>Semua Status</option>' +
          ['Baru', 'Dihubungi', 'Terverifikasi', 'Ditolak'].map(function (s) { return '<option value="' + s + '"' + (state.regStatus === s ? ' selected' : '') + '>' + s + ' (' + (counts[s] || 0) + ')</option>'; }).join('') +
        '</select>' +
      '</div>';
    if (!list.length) {
      html += '<div class="table-empty">Tidak ada pendaftaran yang cocok dengan filter.</div>';
    } else {
      html += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Pendaftar</th><th>Kursus</th><th>Preferensi Jadwal</th><th>Status</th><th>Tanggal</th><th>Aksi</th></tr></thead><tbody>' +
        list.map(function (r) {
          const c = findCourse(db, r.courseId);
          const hasUser = db.users.some(function (u) { return u.email.toLowerCase() === String(r.email || '').toLowerCase(); });
          return '<tr><td><div class="cell-user">' + App.avatarHtml({ name: r.name }, 'sm') + '<div><strong>' + App.esc(r.name) + '</strong><small>' + App.esc(r.code) + ' · ' + App.esc(r.email) + '</small></div></div></td>' +
            '<td>' + App.esc(c ? c.title : '-') + '</td>' +
            '<td>' + App.esc(r.schedulePreference || '-') + '</td>' +
            '<td>' + App.badge(r.status, regStatusTone(r.status)) + '</td>' +
            '<td>' + App.formatDateTime(r.createdAt) + '</td>' +
            '<td><div class="table-actions">' +
              '<button type="button" class="btn btn-ghost btn-sm" data-reg-detail="' + App.esc(r.id) + '">' + App.icon('eye', 14) + ' Detail</button>' +
              (r.status === 'Terverifikasi' && !hasUser ? '<button type="button" class="btn btn-primary btn-sm" data-reg-convert="' + App.esc(r.id) + '">' + App.icon('user-plus', 14) + ' Jadikan Siswa</button>' : '') +
            '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '</div>';

    setTimeout(function () {
      const search = document.getElementById('regSearch');
      if (search) search.addEventListener('input', function () {
        state.regSearch = search.value;
        const pos = search.selectionStart;
        render();
        const again = document.getElementById('regSearch');
        if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { /* abaikan */ } }
      });
      const statusSel = document.getElementById('regStatus');
      if (statusSel) statusSel.addEventListener('change', function () { state.regStatus = statusSel.value; render(); });
      document.querySelectorAll('[data-reg-detail]').forEach(function (btn) {
        btn.addEventListener('click', function () { openRegDetail(btn.getAttribute('data-reg-detail')); });
      });
      document.querySelectorAll('[data-reg-convert]').forEach(function (btn) {
        btn.addEventListener('click', function () { convertRegistration(btn.getAttribute('data-reg-convert')); });
      });
    }, 0);

    return html;
  }

  /* ===== Sertifikat ===== */
  function openIssueCertModal() {
    const db = DB.load();
    const students = db.users.filter(function (u) { return u.role === 'student' && u.status === 'Aktif'; });
    if (!students.length) { App.toast('Belum ada akun siswa aktif.', 'warning'); return; }
    App.openModal({
      title: 'Terbitkan Sertifikat',
      subtitle: 'Pilih siswa dan kursus yang telah diselesaikan.',
      size: 'md',
      submitLabel: 'Terbitkan Sertifikat',
      body: App.field({ name: 'studentId', label: 'Siswa', type: 'select', required: true, options: students.map(function (u) { return { value: u.id, label: u.name + ' (' + u.email + ')' }; }) }) +
        App.field({ name: 'courseId', label: 'Kursus', type: 'select', required: true, options: db.courses.map(function (c) { return { value: c.id, label: c.title }; }) }) +
        '<div class="form-info form-hint" id="certEligibility"></div>' +
        '<div class="info-box">' + App.icon('info', 17) + '<span>Sertifikat hanya dapat diterbitkan untuk siswa yang terdaftar di kursus tersebut dan belum memiliki sertifikat pada kursus yang sama. Predikat dihitung dari rata-rata nilai kuis terbaik.</span></div>',
      onOpen: function (root, form) {
        const sSel = root.querySelector('[name="studentId"]');
        const cSel = root.querySelector('[name="courseId"]');
        const info = root.querySelector('#certEligibility');
        function update() {
          if (!info) return;
          const fresh = DB.load();
          const sid = sSel.value, cid = cSel.value;
          const enrolled = fresh.enrollments.some(function (e) { return e.studentId === sid && e.courseId === cid; });
          const hasCert = fresh.certificates.some(function (c) { return c.studentId === sid && c.courseId === cid; });
          const prog = enrolled ? App.courseProgress(fresh, sid, cid) : null;
          let text;
          if (!enrolled) text = '⚠️ Siswa belum terdaftar pada kursus ini.';
          else if (hasCert) text = '⚠️ Siswa sudah memiliki sertifikat untuk kursus ini.';
          else if (prog.complete) text = '✓ Semua materi selesai (' + prog.percent + '%). Siap diterbitkan.';
          else text = 'ℹ️ Progres materi baru ' + prog.percent + '%. Pastikan syarat kelulusan sudah terpenuhi sebelum menerbitkan.';
          info.innerHTML = '<span class="form-hint" style="font-size:.82rem">' + App.esc(text) + '</span>';
        }
        if (sSel) sSel.addEventListener('change', update);
        if (cSel) cSel.addEventListener('change', update);
        update();
      },
      onSubmit: function (fd) {
        const studentId = String(fd.get('studentId') || '');
        const courseId = String(fd.get('courseId') || '');
        const fresh = DB.load();
        const student = fresh.users.find(function (u) { return u.id === studentId && u.role === 'student'; });
        const course = fresh.courses.find(function (c) { return c.id === courseId; });
        if (!student) { App.toast('Pilih siswa yang valid.', 'error'); return false; }
        if (!course) { App.toast('Pilih kursus yang valid.', 'error'); return false; }
        if (!fresh.enrollments.some(function (e) { return e.studentId === studentId && e.courseId === courseId; })) { App.toast('Siswa belum terdaftar pada kursus ini.', 'error'); return false; }
        if (fresh.certificates.some(function (c) { return c.studentId === studentId && c.courseId === courseId; })) { App.toast('Siswa sudah memiliki sertifikat untuk kursus ini.', 'error'); return false; }
        const quizzes = App.quizzesOf(fresh, courseId);
        let sum = 0, n = 0;
        quizzes.forEach(function (q) {
          const best = App.bestAttempt(fresh, studentId, q.id);
          if (best) { sum += best.score; n++; }
        });
        const avg = n ? Math.round(sum / n) : 100;
        fresh.certificates.push({
          id: DB.uid('cert'), number: App.nextCertificateNumber(fresh, new Date()), studentId: studentId, courseId: courseId,
          issuedAt: new Date().toISOString(), grade: App.gradeFromScore(avg)
        });
        DB.save(fresh);
        App.toast('Sertifikat untuk ' + student.name + ' berhasil diterbitkan.', 'success');
        render();
      }
    });
  }

  function deleteCertificate(cert) {
    const db = DB.load();
    const s = findUser(db, cert.studentId);
    const c = findCourse(db, cert.courseId);
    App.confirm({
      title: 'Hapus Sertifikat?',
      message: '<p>Sertifikat <strong>' + App.esc(cert.number) + '</strong> milik ' + App.esc(s ? s.name : 'Siswa') + ' untuk kursus ' + App.esc(c ? c.title : '-') + ' akan dihapus.</p>',
      confirmLabel: 'Hapus Sertifikat',
      onConfirm: function () {
        const fresh = DB.load();
        fresh.certificates = fresh.certificates.filter(function (x) { return x.id !== cert.id; });
        DB.save(fresh);
        App.toast('Sertifikat berhasil dihapus.', 'success');
        render();
      }
    });
  }

  function renderCertificates(db) {
    const list = db.certificates.slice().sort(function (a, b) { return new Date(b.issuedAt) - new Date(a.issuedAt); });
    let html = '<div class="panel"><div class="panel-head"><div><h2>Manajemen Sertifikat</h2><p>' + list.length + ' sertifikat telah diterbitkan.</p></div>' +
      '<button type="button" class="btn btn-primary btn-sm" id="issueCertBtn">' + App.icon('plus', 15) + ' Terbitkan Sertifikat</button></div>';
    if (!list.length) {
      html += '<div class="empty-state"><span class="empty-icon">' + App.icon('award', 30) + '</span><h3>Belum ada sertifikat</h3><p>Sertifikat terbit otomatis saat siswa menyelesaikan materi dan lulus kuis, atau dapat diterbitkan manual oleh admin.</p></div>';
    } else {
      html += '<div class="table-wrap"><table class="data-table"><thead><tr><th>Nomor</th><th>Siswa</th><th>Kursus</th><th>Predikat</th><th>Terbit</th><th>Aksi</th></tr></thead><tbody>' +
        list.map(function (cert) {
          const s = findUser(db, cert.studentId);
          const c = findCourse(db, cert.courseId);
          return '<tr><td><strong>' + App.esc(cert.number) + '</strong></td>' +
            '<td><div class="cell-user">' + App.avatarHtml(s || { name: 'Siswa' }, 'sm') + '<div><strong>' + App.esc(s ? s.name : 'Siswa') + '</strong><small>' + App.esc(s ? s.email : '') + '</small></div></div></td>' +
            '<td>' + App.esc(c ? c.title : '-') + '</td>' +
            '<td>' + App.badge(cert.grade, App.toneFor(cert.grade)) + '</td>' +
            '<td>' + App.formatDate(cert.issuedAt) + '</td>' +
            '<td><div class="table-actions">' +
              '<a class="btn btn-soft btn-sm" href="' + App.url('pages/certificate.html?id=' + encodeURIComponent(cert.id)) + '" target="_blank" rel="noopener">' + App.icon('printer', 14) + ' Lihat & Cetak</a>' +
              '<button type="button" class="icon-btn danger" data-del-cert="' + App.esc(cert.id) + '" aria-label="Hapus sertifikat" title="Hapus sertifikat">' + App.icon('trash', 15) + '</button>' +
            '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '</div>';

    setTimeout(function () {
      const issueBtn = document.getElementById('issueCertBtn');
      if (issueBtn) issueBtn.addEventListener('click', openIssueCertModal);
      document.querySelectorAll('[data-del-cert]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const cert = db.certificates.find(function (x) { return x.id === btn.getAttribute('data-del-cert'); });
          if (cert) deleteCertificate(cert);
        });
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
    else if (key === 'users') el.innerHTML = renderUsers(db);
    else if (key === 'courses') el.innerHTML = renderCourses(db);
    else if (key === 'categories') el.innerHTML = renderCategories(db);
    else if (key === 'registrations') el.innerHTML = renderRegistrations(db);
    else if (key === 'certificates') el.innerHTML = renderCertificates(db);
    App.initIcons(el);

    el.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () { window.location.hash = '#' + btn.getAttribute('data-goto'); });
    });
    el.querySelectorAll('[data-quick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const what = btn.getAttribute('data-quick');
        if (what === 'user') openUserModal(null);
        else if (what === 'course') openCourseModal(null);
        else if (what === 'category') openCategoryModal(null);
      });
    });
  }

  function init() {
    user = Auth.requireRole('admin');
    if (!user) return;
    App.renderShell('admin');
    render();
    window.addEventListener('hashchange', render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
