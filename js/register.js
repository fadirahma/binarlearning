/* Halaman Pendaftaran Calon Siswa */
(function () {
  'use strict';

  function nextCode(db) {
    const num = (db.registrations ? db.registrations.length : 0) + 1;
    const year = new Date().getFullYear();
    return 'REG-' + year + '-' + String(num).padStart(3, '0');
  }

  document.addEventListener('DOMContentLoaded', function () {
    const db = DB.load();
    const courseSelect = document.getElementById('regCourse');
    const summaryEl = document.getElementById('selectedCourseSummary');
    const form = document.getElementById('registerForm');
    const errorEl = document.getElementById('regError');
    const successEl = document.getElementById('regSuccess');
    const params = App.getParams();

    const activeCourses = db.courses.filter(function (c) { return c.status === 'Aktif'; });
    courseSelect.innerHTML = '<option value="">-- Pilih Program Kursus --</option>' +
      activeCourses.map(function (c) {
        return '<option value="' + c.id + '">' + App.escapeHtml(c.title) + ' (' + App.escapeHtml(c.level) + ' · ' + App.formatRupiah(c.price) + ')</option>';
      }).join('');

    function updateCourseSummary() {
      const id = courseSelect.value;
      const c = db.courses.find(function (item) { return item.id === id; });
      if (!c) {
        summaryEl.style.display = 'none';
        return;
      }
      summaryEl.style.display = 'block';
      summaryEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">' +
          '<div>' +
            '<div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--primary-700);font-weight:700">' + App.escapeHtml(c.category) + ' · ' + App.escapeHtml(c.level) + '</div>' +
            '<div style="font-weight:700;color:var(--slate-900);margin-top:2px">' + App.escapeHtml(c.title) + '</div>' +
            '<div style="font-size:0.8125rem;color:var(--slate-600);margin-top:4px">' + App.escapeHtml(c.duration) + ' · ' + App.escapeHtml(c.schedule) + '</div>' +
          '</div>' +
          '<div style="font-weight:800;color:var(--primary-700);font-size:1.05rem">' + App.formatRupiah(c.price) + '</div>' +
        '</div>';
    }

    if (params.course) {
      courseSelect.value = params.course;
    }
    updateCourseSummary();
    courseSelect.addEventListener('change', updateCourseSummary);

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      errorEl.style.display = 'none';

      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const phone = document.getElementById('regPhone').value.trim();
      const courseId = courseSelect.value;
      const schedulePreference = document.getElementById('regSchedule').value;
      const message = document.getElementById('regMessage').value.trim();
      const agree = document.getElementById('regAgree').checked;

      if (name.length < 3) {
        errorEl.textContent = 'Nama lengkap minimal 3 karakter.';
        errorEl.style.display = 'block';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorEl.textContent = 'Format email tidak valid.';
        errorEl.style.display = 'block';
        return;
      }
      if (phone.replace(/\D/g, '').length < 9) {
        errorEl.textContent = 'Nomor WhatsApp/HP minimal 9 digit angka.';
        errorEl.style.display = 'block';
        return;
      }
      if (!courseId) {
        errorEl.textContent = 'Silakan pilih program kursus yang diminati.';
        errorEl.style.display = 'block';
        return;
      }
      if (!agree) {
        errorEl.textContent = 'Harap centang persetujuan data pendaftaran terlebih dahulu.';
        errorEl.style.display = 'block';
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = App.icon('refresh', 17) + ' Mengirim...';
      }

      const fresh = DB.load();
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

      // Kirim ke Supabase jika terkoneksi
      if (window.sb) {
        const { error: sbError } = await window.sb.from('registrations').insert([{
          id: record.id,
          code: record.code,
          name: record.name,
          email: record.email,
          phone: record.phone,
          course_id: record.courseId,
          schedule_preference: record.schedulePreference,
          message: record.message,
          status: record.status
        }]);

        if (sbError) {
          console.error('Supabase insert error:', sbError.message);
          errorEl.textContent = 'Gagal mengirim pendaftaran ke server: ' + sbError.message;
          errorEl.style.display = 'block';
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = App.icon('send', 17) + ' Kirim Pendaftaran';
          }
          return;
        }
      }

      fresh.registrations.push(record);
      DB.save(fresh);

      const course = fresh.courses.find(function (c) { return c.id === courseId; });
      form.style.display = 'none';
      successEl.style.display = 'block';
      successEl.innerHTML =
        '<div class="alert alert-success" style="align-items:flex-start">' +
          App.icon('checkCircle', 22) +
          '<div>' +
            '<strong style="display:block;font-size:1rem;margin-bottom:4px">Pendaftaran Berhasil Dikirim!</strong>' +
            '<span>Terima kasih <strong>' + App.escapeHtml(name) + '</strong>. Kode pendaftaran Anda adalah <strong>' + App.escapeHtml(record.code) + '</strong> untuk program <strong>' + App.escapeHtml(course ? course.title : '') + '</strong>.</span>' +
          '</div>' +
        '</div>' +
        '<div class="card" style="margin-top:16px">' +
          '<div class="card-body">' +
            '<h3 style="font-size:0.95rem;margin-bottom:8px">Langkah Selanjutnya</h3>' +
            '<ol style="padding-left:18px;font-size:0.875rem;color:var(--slate-600);display:flex;flex-direction:column;gap:6px">' +
              '<li>Tim Admin LKP Binar Komputer akan menghubungi Anda melalui WhatsApp (<strong>' + App.escapeHtml(phone) + '</strong>) untuk konfirmasi jadwal dan pembayaran.</li>' +
              '<li>Setelah terverifikasi, Admin akan membuatkan akun siswa Anda untuk login ke dashboard pembelajaran.</li>' +
              '<li>Sambil menunggu, Anda dapat mencoba simulasi akun siswa menggunakan fitur Akun Demo di halaman Login.</li>' +
            '</ol>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
              '<a href="login.html" class="btn btn-primary">Ke Halaman Login</a>' +
              '<a href="../index.html" class="btn btn-outline">Kembali ke Beranda</a>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
  });
})();
