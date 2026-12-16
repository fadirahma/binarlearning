/* Halaman masuk */
(function () {
  'use strict';

  function init() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const existing = Auth.currentUser();
    if (existing) {
      window.location.replace(App.url(Auth.dashboardPath(existing.role)));
      return;
    }

    const roleInput = document.getElementById('loginRole');
    const tabs = document.querySelectorAll('#roleTabs .role-tab');
    const alertBox = document.getElementById('loginAlert');
    const emailInput = document.getElementById('loginEmail');
    const passInput = document.getElementById('loginPassword');
    const toggle = document.getElementById('togglePassword');
    const submitBtn = document.getElementById('loginSubmit');

    function showAlert(kind, text) {
      if (!alertBox) return;
      const icon = kind === 'error' ? 'alert-circle' : kind === 'success' ? 'check-circle' : 'info';
      alertBox.hidden = false;
      alertBox.innerHTML = '<div class="alert alert-' + kind + '">' + App.icon(icon, 17) + '<span>' + App.esc(text) + '</span></div>';
    }
    function clearAlert() { if (alertBox) { alertBox.hidden = true; alertBox.innerHTML = ''; } }

    function setRole(role) {
      if (roleInput) roleInput.value = role;
      tabs.forEach(function (tab) {
        const active = tab.getAttribute('data-role') === role;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        setRole(tab.getAttribute('data-role'));
        clearAlert();
      });
    });

    if (toggle && passInput) {
      toggle.addEventListener('click', function () {
        const show = passInput.type === 'password';
        passInput.type = show ? 'text' : 'password';
        toggle.innerHTML = App.icon(show ? 'eye-off' : 'eye', 18);
        toggle.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
      });
    }

    function nextUrl() {
      const next = new URLSearchParams(window.location.search).get('next');
      if (next && /^pages\/[a-z0-9-]+\.html(\?[^#]*)?(#[a-z0-9-]+)?$/i.test(next)) return App.url(next);
      return '';
    }

    function doLogin() {
      clearAlert();
      const email = emailInput.value.trim();
      const password = passInput.value;
      const role = roleInput ? roleInput.value : 'student';
      if (!email) { showAlert('error', 'Masukkan alamat email Anda.'); emailInput.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAlert('error', 'Format email belum benar. Contoh: nama@email.com.'); emailInput.focus(); return; }
      if (!password) { showAlert('error', 'Masukkan kata sandi Anda.'); passInput.focus(); return; }
      if (password.length < 6) { showAlert('error', 'Password minimal 6 karakter.'); passInput.focus(); return; }

      if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = App.icon('refresh', 18) + ' Memeriksa akun...'; }
      const result = Auth.login(email, password, role);
      if (!result.ok) {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = App.icon('log-out', 18) + ' Masuk ke Dashboard'; }
        showAlert('error', result.error);
        passInput.focus();
        passInput.select();
        return;
      }
      showAlert('success', 'Login berhasil. Membuka dashboard...');
      const target = nextUrl() || App.url(Auth.dashboardPath(result.user.role));
      setTimeout(function () { window.location.href = target; }, 250);
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); doLogin(); });

    document.querySelectorAll('.demo-account').forEach(function (btn) {
      btn.addEventListener('click', function () {
        emailInput.value = btn.getAttribute('data-email') || '';
        passInput.value = btn.getAttribute('data-password') || '';
        setRole(btn.getAttribute('data-role') || 'student');
        doLogin();
      });
    });

    const prefill = new URLSearchParams(window.location.search).get('role');
    if (prefill && ['student', 'instructor', 'admin'].indexOf(prefill) !== -1) setRole(prefill);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
