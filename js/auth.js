/* Autentikasi demo berbasis LocalStorage (bukan keamanan produksi) */
(function () {
  'use strict';

  const DASHBOARD = {
    admin: 'pages/admin.html',
    instructor: 'pages/instructor.html',
    student: 'pages/student.html'
  };

  function base() {
    return (document.body && document.body.dataset.base) || '';
  }

  function currentUser() {
    const session = DB.session();
    if (!session || !session.userId) return null;
    const db = DB.load();
    const user = db.users.find(function (u) { return u.id === session.userId; });
    if (!user || user.status !== 'Aktif') return null;
    return user;
  }

  function login(email, password, role) {
    const db = DB.load();
    const mail = String(email || '').trim().toLowerCase();
    if (!mail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      return { ok: false, error: 'Masukkan alamat email yang valid.' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, error: 'Password minimal 6 karakter.' };
    }
    const user = db.users.find(function (u) { return u.email.toLowerCase() === mail; });
    if (!user) {
      return { ok: false, error: 'Email belum terdaftar. Periksa kembali atau gunakan akun demo.' };
    }
    if (user.password !== password) {
      return { ok: false, error: 'Password tidak sesuai. Silakan coba lagi.' };
    }
    if (role && user.role !== role) {
      const labels = { admin: 'Admin', instructor: 'Instruktur', student: 'Siswa' };
      return { ok: false, error: 'Akun ini terdaftar sebagai ' + labels[user.role] + '. Pilih peran ' + labels[user.role] + ' untuk masuk.' };
    }
    if (user.status !== 'Aktif') {
      return { ok: false, error: 'Akun Anda sedang dinonaktifkan. Hubungi admin LKP Binar Komputer.' };
    }
    DB.saveSession({ userId: user.id, loginAt: new Date().toISOString() });
    return { ok: true, user: user };
  }

  function logout() {
    DB.clearSession();
    window.location.href = base() + 'index.html';
  }

  function dashboardPath(role) {
    return DASHBOARD[role] || 'index.html';
  }

  function goToDashboard(role) {
    window.location.href = base() + dashboardPath(role || (currentUser() && currentUser().role) || 'student');
  }

  function requireRole(roles) {
    const allowed = Array.isArray(roles) ? roles : [roles];
    const user = currentUser();
    if (!user) {
      const rel = window.location.pathname.split('/').slice(-2).join('/') + window.location.search + window.location.hash;
      const next = rel.indexOf('pages/') === 0 ? rel : 'pages/' + window.location.pathname.split('/').pop() + window.location.search;
      window.location.replace(base() + 'pages/login.html?next=' + encodeURIComponent(next));
      return null;
    }
    if (allowed.indexOf(user.role) === -1) {
      window.location.replace(base() + dashboardPath(user.role));
      return null;
    }
    return user;
  }

  function logoutAndGoLogin() {
    DB.clearSession();
    window.location.href = base() + 'pages/login.html';
  }

  window.Auth = {
    currentUser: currentUser,
    login: login,
    logout: logout,
    logoutAndGoLogin: logoutAndGoLogin,
    dashboardPath: dashboardPath,
    goToDashboard: goToDashboard,
    requireRole: requireRole
  };
})();
