/* Halaman Login Multi-Role LKP Binar Komputer */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const existing = Auth.getCurrentUser();
    if (existing) {
      window.location.href = Auth.getDashboardUrl(existing.role, true);
      return;
    }

    let selectedRole = 'student';
    const roleButtons = document.querySelectorAll('.role-option');
    const form = document.getElementById('loginForm');
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const togglePass = document.getElementById('togglePassword');
    const errorBox = document.getElementById('loginError');

    function setRole(role) {
      selectedRole = role;
      roleButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn.dataset.role === role);
      });
      errorBox.style.display = 'none';
    }

    roleButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setRole(btn.dataset.role);
      });
    });

    togglePass.addEventListener('click', function () {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
      togglePass.innerHTML = App.icon(isHidden ? 'eyeOff' : 'eye', 18);
    });

    async function doLogin() {
      errorBox.style.display = 'none';
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = App.icon('refresh', 18) + ' Memproses...';
      }

      const result = await Auth.loginAsync(emailInput.value, passwordInput.value, selectedRole);
      if (!result.ok) {
        errorBox.textContent = result.error;
        errorBox.style.display = 'block';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = App.icon('arrowRight', 18) + ' Masuk ke Dashboard';
        }
        return;
      }
      window.location.href = Auth.getDashboardUrl(result.user.role, true);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      doLogin();
    });

    // Tombol login cepat akun demo
    document.querySelectorAll('[data-demo-role]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const role = btn.dataset.demoRole;
        const email = btn.dataset.demoEmail;
        const pass = btn.dataset.demoPass;
        setRole(role);
        emailInput.value = email;
        passwordInput.value = pass;
        doLogin();
      });
    });
  });
})();
