/* Manajemen Autentikasi & Hak Akses LKP Binar Komputer */
(function () {
  'use strict';

  const DASHBOARD_MAP = {
    admin: 'admin.html',
    instructor: 'instructor.html',
    student: 'student.html'
  };

  function getCurrentUser() {
    const session = DB.getSession();
    if (!session || !session.userId) return null;
    const db = DB.load();
    const user = db.users.find(function (u) { return u.id === session.userId; });
    if (!user || user.status !== 'Aktif') {
      DB.saveSession(null);
      return null;
    }
    return user;
  }

  function login(email, password, role) {
    const mail = String(email || '').trim().toLowerCase();
    if (!mail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      return { ok: false, error: 'Masukkan alamat email yang valid.' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, error: 'Password minimal 6 karakter.' };
    }
    const db = DB.load();
    const user = db.users.find(function (u) {
      return u.email.toLowerCase() === mail;
    });
    if (!user) {
      return { ok: false, error: 'Email tidak terdaftar pada sistem LKP Binar Komputer.' };
    }
    if (user.password && user.password !== password) {
      return { ok: false, error: 'Password yang Anda masukkan tidak sesuai.' };
    }
    if (role && user.role !== role) {
      const labels = { admin: 'Admin', instructor: 'Instruktur', student: 'Siswa' };
      return { ok: false, error: 'Akun ini terdaftar sebagai ' + labels[user.role] + '. Pilih peran yang sesuai.' };
    }
    if (user.status !== 'Aktif') {
      return { ok: false, error: 'Akun Anda berstatus Nonaktif. Silakan hubungi Admin LKP.' };
    }

    DB.saveSession({
      userId: user.id,
      loginAt: new Date().toISOString()
    });
    return { ok: true, user: user };
  }

  async function loginAsync(email, password, role) {
    const mail = String(email || '').trim().toLowerCase();
    if (!mail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      return { ok: false, error: 'Masukkan alamat email yang valid.' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, error: 'Password minimal 6 karakter.' };
    }

    // 1. Coba login via Supabase Auth terlebih dahulu
    if (window.sb) {
      const { data, error } = await window.sb.auth.signInWithPassword({
        email: mail,
        password: password
      });

      if (!error && data.user) {
        const { data: profile } = await window.sb
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();

        const userRole = (profile && profile.role) || (data.user.user_metadata && data.user.user_metadata.role) || 'student';
        if (role && userRole !== role) {
          await window.sb.auth.signOut();
          const labels = { admin: 'Admin', instructor: 'Instruktur', student: 'Siswa' };
          return { ok: false, error: 'Akun ini terdaftar sebagai ' + labels[userRole] + '. Pilih peran yang sesuai.' };
        }

        const userStatus = (profile && profile.status) || 'Aktif';
        if (userStatus !== 'Aktif') {
          await window.sb.auth.signOut();
          return { ok: false, error: 'Akun Anda berstatus Nonaktif. Silakan hubungi Admin LKP.' };
        }

        const userObj = {
          id: data.user.id,
          name: (profile && profile.name) || (data.user.user_metadata && data.user.user_metadata.name) || mail.split('@')[0],
          email: mail,
          role: userRole,
          phone: (profile && profile.phone) || '-',
          status: userStatus,
          joinedAt: (profile && profile.joined_at) || new Date().toISOString().slice(0, 10),
          title: (profile && profile.title) || 'Pengguna',
          bio: (profile && profile.bio) || ''
        };

        // Sinkronkan profil user ke cache lokal agar dashboard mengenalinya
        const db = DB.load();
        const idx = db.users.findIndex(function (u) { return u.id === userObj.id || u.email.toLowerCase() === mail; });
        if (idx === -1) db.users.push(userObj);
        else db.users[idx] = Object.assign(db.users[idx], userObj);
        localStorage.setItem(DB.KEY, JSON.stringify(db));

        DB.saveSession({
          userId: userObj.id,
          loginAt: new Date().toISOString()
        });

        if (typeof DB.syncFromCloud === 'function') {
          await DB.syncFromCloud();
        }
        return { ok: true, user: userObj };
      }
    }

    // 2. Fallback ke akun demo lokal jika bukan akun Supabase
    return login(email, password, role);
  }

  function logout(redirectUrl) {
    DB.saveSession(null);
    if (window.sb) {
      window.sb.auth.signOut().catch(function () {});
    }
    const target = redirectUrl || (window.location.pathname.indexOf('/pages/') !== -1 ? 'login.html' : 'pages/login.html');
    window.location.href = target;
  }

  function getDashboardUrl(role, fromPagesDir) {
    const file = DASHBOARD_MAP[role] || 'login.html';
    return fromPagesDir ? file : 'pages/' + file;
  }

  function requireAuth(allowedRoles) {
    const user = getCurrentUser();
    const inPages = window.location.pathname.indexOf('/pages/') !== -1;
    if (!user) {
      window.location.href = inPages ? 'login.html' : 'pages/login.html';
      return null;
    }
    if (Array.isArray(allowedRoles) && allowedRoles.indexOf(user.role) === -1) {
      window.location.href = getDashboardUrl(user.role, inPages);
      return null;
    }
    return user;
  }

  window.Auth = {
    getCurrentUser: getCurrentUser,
    login: login,
    loginAsync: loginAsync,
    logout: logout,
    getDashboardUrl: getDashboardUrl,
    requireAuth: requireAuth
  };
})();
