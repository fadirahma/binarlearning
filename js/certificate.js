/* Halaman sertifikat kelulusan (lihat & cetak) */
(function () {
  'use strict';

  function errorView(title, text, linkLabel, linkHref) {
    return '<div class="cert-page"><div class="empty-state empty-page" style="background:#fff;border-radius:20px;max-width:640px;margin:40px auto">' +
      '<span class="empty-icon">' + App.icon('award', 32) + '</span>' +
      '<h1 style="font-size:1.4rem">' + App.esc(title) + '</h1>' +
      '<p>' + App.esc(text) + '</p>' +
      '<a class="btn btn-primary" href="' + linkHref + '">' + App.icon('arrow-left', 16) + ' ' + App.esc(linkLabel) + '</a>' +
    '</div></div>';
  }

  function init() {
    const root = document.getElementById('certApp');
    if (!root) return;
    const user = Auth.requireRole(['student', 'admin', 'instructor']);
    if (!user) return;

    const id = new URLSearchParams(window.location.search).get('id');
    const db = DB.load();
    const cert = db.certificates.find(function (c) { return c.id === id; }) || null;
    const dash = App.url(Auth.dashboardPath(user.role) + '#certificates');

    if (!cert) {
      root.innerHTML = errorView('Sertifikat tidak ditemukan', 'Sertifikat yang Anda buka tidak tersedia atau sudah dihapus.', 'Kembali ke Dashboard', dash);
      return;
    }
    const student = db.users.find(function (u) { return u.id === cert.studentId; });
    const course = db.courses.find(function (c) { return c.id === cert.courseId; });
    const instructor = course ? db.users.find(function (u) { return u.id === course.instructorId; }) : null;
    const admin = db.users.find(function (u) { return u.role === 'admin'; });

    if (user.role === 'student' && cert.studentId !== user.id) {
      root.innerHTML = errorView('Akses ditolak', 'Sertifikat ini milik siswa lain dan tidak dapat Anda buka.', 'Kembali ke Dashboard', dash);
      return;
    }
    if (user.role === 'instructor' && (!course || course.instructorId !== user.id)) {
      root.innerHTML = errorView('Akses ditolak', 'Sertifikat ini bukan untuk kursus yang Anda ampu.', 'Kembali ke Dashboard', dash);
      return;
    }

    document.title = 'Sertifikat ' + (student ? student.name : 'Siswa') + ' — LKP Binar Komputer Tegal';

    root.innerHTML =
      '<div class="cert-page">' +
        '<div class="cert-toolbar no-print">' +
          '<div class="cert-toolbar-left">' +
            '<a class="btn btn-ghost btn-sm" href="' + dash + '">' + App.icon('arrow-left', 15) + ' Kembali ke Dashboard</a>' +
            '<span class="badge badge-success">' + App.icon('check-circle', 13) + ' Sertifikat Terverifikasi</span>' +
          '</div>' +
          '<div class="cert-toolbar-left">' +
            '<span class="text-muted" style="font-size:.8rem">No. ' + App.esc(cert.number) + '</span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="printCert">' + App.icon('printer', 15) + ' Cetak / Simpan PDF</button>' +
          '</div>' +
        '</div>' +
        '<div class="cert-sheet" id="certSheet">' +
          '<div class="cert-frame">' +
            '<div class="cert-top">' +
              '<div class="cert-brand">' +
                '<img src="' + App.url('assets/images/logo.svg') + '" alt="Logo Binar Komputer">' +
                '<div><strong>LKP Binar Komputer Tegal</strong><small>Lembaga Kursus &amp; Pelatihan Komputer</small></div>' +
              '</div>' +
              '<div class="cert-no">Nomor Sertifikat<strong>' + App.esc(cert.number) + '</strong></div>' +
            '</div>' +
            '<div class="cert-center">' +
              '<div class="cert-kicker">Sertifikat Kelulusan</div>' +
              '<h1 class="cert-title">SERTIFIKAT</h1>' +
              '<p class="cert-sub">Dengan bangga diberikan kepada</p>' +
              '<div class="cert-name">' + App.esc(student ? student.name : 'Siswa') + '</div>' +
              '<p class="cert-desc">atas keberhasilan menyelesaikan seluruh materi pembelajaran dan lulus evaluasi kuis pada program kursus</p>' +
              '<p class="cert-course">' + App.esc(course ? course.title : 'Program Kursus') + '</p>' +
              '<p class="cert-grade">Predikat: <strong>' + App.esc(cert.grade || 'Baik') + '</strong> &nbsp;·&nbsp; Diterbitkan pada ' + App.formatDate(cert.issuedAt) + '</p>' +
            '</div>' +
            '<div class="cert-bottom">' +
              '<div class="cert-sign">' +
                '<div class="cert-sign-line">' + App.esc(admin ? admin.name : 'Administrator Lembaga') + '</div>' +
                '<small>Administrator Lembaga</small>' +
              '</div>' +
              '<div class="cert-seal">' +
                '<span class="seal-ring">' + App.icon('award', 32) + '</span>' +
                '<small>Binar Komputer</small>' +
              '</div>' +
              '<div class="cert-sign">' +
                '<div class="cert-sign-line">' + App.esc(instructor ? instructor.name : 'Instruktur Pengampu') + '</div>' +
                '<small>Instruktur Pengampu</small>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="text-center text-muted no-print" style="font-size:.78rem;margin:16px auto 0;max-width:640px">Mode demo: sertifikat ini dihasilkan dari data LocalStorage browser. Gunakan tombol Cetak atau Ctrl+P untuk menyimpan sebagai PDF (disarankan orientasi lanskap, ukuran A4).</p>' +
      '</div>';

    const printBtn = document.getElementById('printCert');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
