/* Halaman pendaftaran siswa baru */
(function () {
  'use strict';

  function init() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    const courseSelect = document.getElementById('regCourse');
    const alertBox = document.getElementById('registerAlert');
    const card = document.getElementById('registerCard');
    const submitBtn = document.getElementById('registerSubmit');

    function showAlert(kind, text) {
      if (!alertBox) return;
      const icon = kind === 'error' ? 'alert-circle' : kind === 'success' ? 'check-circle' : 'info';
      alertBox.hidden = false;
      alertBox.innerHTML = '<div class="alert alert-' + kind + '">' + App.icon(icon, 17) + '<span>' + App.esc(text) + '</span></div>';
    }
    function clearAlert() { if (alertBox) { alertBox.hidden = true; alertBox.innerHTML = ''; } }

    const db = DB.load();
    const active = db.courses.filter(function (c) { return c.status === 'Aktif'; });
    if (courseSelect) {
      courseSelect.innerHTML = '<option value="">— Pilih program kursus —</option>' + active.map(function (c) {
        return '<option value="' + App.esc(c.id) + '">' + App.esc(c.title) + ' · ' + App.rupiah(c.price) + '</option>';
      }).join('');
      const pre = new URLSearchParams(window.location.search).get('course');
      if (pre && active.some(function (c) { return c.id === pre; })) courseSelect.value = pre;
    }

    function nextCode(fresh) {
      const year = new Date().getFullYear();
      let max = 0;
      fresh.registrations.forEach(function (r) {
        const m = /^REG-\d{4}-(\d+)$/.exec(String(r.code || ''));
        if (m) max = Math.max(max, parseInt(m[1], 10));
      });
      return 'REG-' + year + '-' + String(max + 1).padStart(3, '0');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearAlert();
      const name = document.getElementById('regName').value.trim();
      const phone = document.getElementById('regPhone').value.trim();
      const email = document.getElementById('regEmail').value.trim().toLowerCase();
      const courseId = courseSelect.value;
      const schedulePreference = document.getElementById('regSchedule').value;
      const message = document.getElementById('regMessage').value.trim();

      if (name.length < 3) { showAlert('error', 'Nama lengkap minimal 3 karakter.'); document.getElementById('regName').focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAlert('error', 'Format email belum benar. Contoh: nama@email.com.'); document.getElementById('regEmail').focus(); return; }
      if (phone.replace(/\D/g, '').length < 8) { showAlert('error', 'Nomor WhatsApp/telepon minimal 8 digit angka.'); document.getElementById('regPhone').focus(); return; }
      const chosen = active.find(function (c) { return c.id === courseId; });
      if (!chosen) { showAlert('error', 'Pilih program kursus yang ingin Anda ikuti.'); courseSelect.focus(); return; }

      const fresh = DB.load();
      const duplicate = fresh.registrations.find(function (r) {
        return String(r.email || '').toLowerCase() === email && r.status !== 'Ditolak';
      });
      if (duplicate) {
        showAlert('error', 'Email ini sudah terdaftar dengan kode ' + duplicate.code + ' (status: ' + duplicate.status + '). Hubungi admin bila perlu bantuan.');
        return;
      }
      const userExists = fresh.users.some(function (u) { return String(u.email || '').toLowerCase() === email; });
      if (userExists) {
        showAlert('error', 'Email ini sudah memiliki akun. Silakan masuk melalui halaman login.');
        return;
      }

      if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = App.icon('refresh', 17) + ' Mengirim...'; }
      const record = {
        id: DB.uid('reg'),
        code: nextCode(fresh),
        name: name,
        email: email,
        phone: phone,
        courseId: courseId,
        schedulePreference: schedulePreference,
        message: message,
        status: 'Baru',
        createdAt: new Date().toISOString()
      };
      fresh.registrations.push(record);
      DB.save(fresh);

      if (card) {
        card.innerHTML =
          '<div class="celebrate">' +
            '<span class="celebrate-icon">' + App.icon('check-circle', 36) + '</span>' +
            '<h1>Pendaftaran Terkirim</h1>' +
            '<p>Terima kasih, <strong>' + App.esc(name) + '</strong>. Data Anda sudah kami terima dan akan ditindaklanjuti admin.</p>' +
          '</div>' +
          '<dl class="detail-list" style="margin-top:18px">' +
            '<div><dt>Kode Pendaftaran</dt><dd>' + App.esc(record.code) + '</dd></div>' +
            '<div><dt>Program Kursus</dt><dd>' + App.esc(chosen.title) + '</dd></div>' +
            '<div><dt>Biaya Program</dt><dd>' + App.esc(App.rupiah(chosen.price)) + '</dd></div>' +
            '<div><dt>Jadwal Kelas</dt><dd>' + App.esc(chosen.scheduleDay || '-') + ', ' + App.esc(chosen.scheduleTime || '-') + '</dd></div>' +
            '<div><dt>Status</dt><dd>' + App.badge('Baru', 'info') + '</dd></div>' +
          '</dl>' +
          '<div class="info-box" style="margin-top:16px">' + App.icon('info', 17) + '<span>Simpan kode pendaftaran Anda. Admin akan menghubungi nomor WhatsApp <strong>' + App.esc(phone) + '</strong> untuk verifikasi dan pembuatan akun siswa.</span></div>' +
          '<div style="display:grid;gap:10px;margin-top:18px">' +
            '<a class="btn btn-primary btn-block" href="../index.html">' + App.icon('arrow-left', 16) + ' Kembali ke Beranda</a>' +
            '<a class="btn btn-ghost btn-block" href="courses.html">Lihat Katalog Kursus Lainnya</a>' +
          '</div>' +
          '<p class="auth-foot">Sudah mendapat akun? <a href="login.html">Masuk di sini</a></p>';
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      App.toast('Pendaftaran berhasil dikirim dengan kode ' + record.code + '.', 'success', 'Terima kasih!');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
