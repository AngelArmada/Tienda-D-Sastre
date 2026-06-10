/* ============================================================
   D-SASTRE – auth.js
   Sistema de Autenticación Local (sin Firebase)
   
   TECNOLOGÍA: Web Crypto API (SHA-256) + localStorage
   - Registro con nombre, email y contraseña
   - Login con email y contraseña
   - Sesión persistente (sessionStorage / localStorage)
   - Contraseñas hasheadas con SHA-256 (nunca en claro)
   - Mensajes de error en español
   - Validaciones en tiempo real
   ============================================================ */

(function () {
  'use strict';

  /* ================================================================
     1. UTILIDADES CRYPTO & STORAGE
     ================================================================ */

  /**
   * Hashea un string con SHA-256 usando la Web Crypto API nativa.
   * Retorna una promesa con el hash en hexadecimal.
   */
  async function sha256(message) {
    const msgBuffer  = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray  = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /* ── Claves de localStorage ── */
  const USERS_KEY   = 'dsastre_users';      // Array de usuarios registrados
  const SESSION_KEY = 'dsastre_session';    // Usuario con sesión activa

  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
    catch { return null; }
  }

  function saveSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  /* ================================================================
     2. ELEMENTOS DEL DOM
     ================================================================ */
  const overlay       = document.getElementById('authOverlay');
  const btnOpenLogin  = document.getElementById('btnOpenLogin');
  const authClose     = document.getElementById('authClose');
  const btnLogout     = document.getElementById('btnLogout');
  const navUser       = document.getElementById('navUser');
  const navUserName   = document.getElementById('navUserName');
  const navUserAvatar = document.getElementById('navUserAvatar');
  const authToast     = document.getElementById('authToast');

  /* Tabs */
  const tabLogin      = document.getElementById('tabLogin');
  const tabRegister   = document.getElementById('tabRegister');
  const panelLogin    = document.getElementById('panelLogin');
  const panelRegister = document.getElementById('panelRegister');

  /* Login form */
  const formLogin      = document.getElementById('formLogin');
  const loginEmail     = document.getElementById('loginEmail');
  const loginPassword  = document.getElementById('loginPassword');
  const submitLogin    = document.getElementById('submitLogin');
  const alertLogin     = document.getElementById('alertLogin');
  const errLoginEmail  = document.getElementById('errLoginEmail');
  const errLoginPass   = document.getElementById('errLoginPass');

  /* Register form */
  const formRegister   = document.getElementById('formRegister');
  const regName        = document.getElementById('regName');
  const regEmail       = document.getElementById('regEmail');
  const regPassword    = document.getElementById('regPassword');
  const regConfirm     = document.getElementById('regConfirm');
  const submitRegister = document.getElementById('submitRegister');
  const alertRegister  = document.getElementById('alertRegister');
  const errRegName     = document.getElementById('errRegName');
  const errRegEmail    = document.getElementById('errRegEmail');
  const errRegPass     = document.getElementById('errRegPass');
  const errRegConfirm  = document.getElementById('errRegConfirm');
  const strengthFill   = document.getElementById('strengthFill');
  const strengthLabel  = document.getElementById('strengthLabel');

  /* Switch buttons */
  const switchToRegister = document.getElementById('switchToRegister');
  const switchToLogin    = document.getElementById('switchToLogin');

  /* ================================================================
     3. ABRIR / CERRAR MODAL
     ================================================================ */
  function openModal(tab) {
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => { overlay.style.opacity = '1'; });
    switchTab(tab === 'register' ? 'register' : 'login');
    setTimeout(() => {
      const first = overlay.querySelector('.auth-input');
      if (first) first.focus();
    }, 350);
  }

  function closeModal() {
    overlay.style.display = 'none';
    document.body.style.overflow = '';
    resetForms();
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.style.display !== 'none') closeModal();
  });

  if (btnOpenLogin) btnOpenLogin.addEventListener('click', () => openModal('login'));
  if (authClose)    authClose.addEventListener('click', closeModal);

  /* ================================================================
     4. TABS
     ================================================================ */
  function switchTab(tab) {
    if (tab === 'login') {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      tabLogin.setAttribute('aria-selected', 'true');
      tabRegister.setAttribute('aria-selected', 'false');
      panelLogin.classList.add('active');
      panelRegister.classList.remove('active');
    } else {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      tabRegister.setAttribute('aria-selected', 'true');
      tabLogin.setAttribute('aria-selected', 'false');
      panelRegister.classList.add('active');
      panelLogin.classList.remove('active');
    }
    clearErrors();
  }

  tabLogin.addEventListener('click',           () => switchTab('login'));
  tabRegister.addEventListener('click',        () => switchTab('register'));
  switchToRegister.addEventListener('click',   () => switchTab('register'));
  switchToLogin.addEventListener('click',      () => switchTab('login'));

  /* ================================================================
     5. TOAST NOTIFICATIONS
     ================================================================ */
  let toastTimer;
  function showToast(msg, type = 'success') {
    authToast.textContent = msg;
    authToast.className = `auth-toast toast-${type} show`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      authToast.classList.remove('show');
    }, 3500);
  }

  /* ================================================================
     6. HELPERS DE VALIDACIÓN
     ================================================================ */
  function setFieldError(field, errEl, msg) {
    field && field.classList.add('has-error');
    field && field.classList.remove('has-success');
    if (errEl) { errEl.textContent = msg; errEl.style.display = 'flex'; }
  }

  function setFieldSuccess(field) {
    field && field.classList.remove('has-error');
    field && field.classList.add('has-success');
  }

  function clearFieldError(field, errEl) {
    field && field.classList.remove('has-error', 'has-success');
    if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
  }

  function clearErrors() {
    clearFieldError(document.getElementById('fieldLoginEmail'), errLoginEmail);
    clearFieldError(document.getElementById('fieldLoginPass'),  errLoginPass);
    hideAlert(alertLogin);
    clearFieldError(document.getElementById('fieldRegName'),    errRegName);
    clearFieldError(document.getElementById('fieldRegEmail'),   errRegEmail);
    clearFieldError(document.getElementById('fieldRegPass'),    errRegPass);
    clearFieldError(document.getElementById('fieldRegConfirm'), errRegConfirm);
    hideAlert(alertRegister);
  }

  function resetForms() {
    if (formLogin)    formLogin.reset();
    if (formRegister) formRegister.reset();
    clearErrors();
    if (strengthFill)  { strengthFill.className = 'auth-strength-bar'; strengthFill.style.width = '0'; }
    if (strengthLabel) { strengthLabel.textContent = ''; strengthLabel.className = 'auth-strength-label'; }
  }

  function showAlert(el, msg, type = 'error') {
    if (!el) return;
    el.textContent = msg;
    el.className = type === 'success' ? 'auth-alert success' : 'auth-alert';
    el.style.display = 'block';
  }

  function hideAlert(el) {
    if (!el) return;
    el.style.display = 'none';
    el.textContent = '';
  }

  function setSubmitLoading(btn, loading) {
    if (!btn) return;
    if (loading) { btn.classList.add('loading'); btn.disabled = true; }
    else         { btn.classList.remove('loading'); btn.disabled = false; }
  }

  function isValidEmail(email) {
    // Expresión regular más estricta para asegurar un formato de correo real
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email.trim());
  }

  function checkPasswordStrength(password) {
    let score = 0;
    if (password.length >= 8)              score++;
    if (password.length >= 12)             score++;
    if (/[A-Z]/.test(password))            score++;
    if (/[0-9]/.test(password))            score++;
    if (/[^A-Za-z0-9]/.test(password))    score++;

    let level, label;
    if (score <= 2)      { level = 'weak';   label = 'Débil'; }
    else if (score <= 3) { level = 'medium'; label = 'Media'; }
    else                 { level = 'strong'; label = 'Fuerte'; }

    return { level, label };
  }

  /* ================================================================
     7. VALIDACIONES EN TIEMPO REAL
     ================================================================ */

  loginEmail && loginEmail.addEventListener('blur', () => {
    if (!loginEmail.value.trim()) {
      setFieldError(document.getElementById('fieldLoginEmail'), errLoginEmail, 'El correo es obligatorio.');
    } else if (!isValidEmail(loginEmail.value)) {
      setFieldError(document.getElementById('fieldLoginEmail'), errLoginEmail, 'El formato del correo no es válido.');
    } else {
      clearFieldError(document.getElementById('fieldLoginEmail'), errLoginEmail);
      setFieldSuccess(document.getElementById('fieldLoginEmail'));
    }
  });

  loginPassword && loginPassword.addEventListener('blur', () => {
    if (!loginPassword.value) {
      setFieldError(document.getElementById('fieldLoginPass'), errLoginPass, 'La contraseña es obligatoria.');
    } else {
      clearFieldError(document.getElementById('fieldLoginPass'), errLoginPass);
      setFieldSuccess(document.getElementById('fieldLoginPass'));
    }
  });

  regName && regName.addEventListener('input', () => {
    const v = regName.value.trim();
    if (v.length < 2) {
      setFieldError(document.getElementById('fieldRegName'), errRegName, 'El nombre debe tener al menos 2 caracteres.');
    } else {
      clearFieldError(document.getElementById('fieldRegName'), errRegName);
      setFieldSuccess(document.getElementById('fieldRegName'));
    }
  });

  regEmail && regEmail.addEventListener('blur', () => {
    if (!regEmail.value.trim()) {
      setFieldError(document.getElementById('fieldRegEmail'), errRegEmail, 'El correo es obligatorio.');
    } else if (!isValidEmail(regEmail.value)) {
      setFieldError(document.getElementById('fieldRegEmail'), errRegEmail, 'El formato del correo no es válido.');
    } else {
      clearFieldError(document.getElementById('fieldRegEmail'), errRegEmail);
      setFieldSuccess(document.getElementById('fieldRegEmail'));
    }
  });

  regPassword && regPassword.addEventListener('input', () => {
    const pass = regPassword.value;
    if (!pass) {
      if (strengthFill)  strengthFill.className = 'auth-strength-bar';
      if (strengthLabel) { strengthLabel.textContent = ''; strengthLabel.className = 'auth-strength-label'; }
      return;
    }
    const { level, label } = checkPasswordStrength(pass);
    if (strengthFill)  strengthFill.className = `auth-strength-bar ${level}`;
    if (strengthLabel) { strengthLabel.textContent = label; strengthLabel.className = `auth-strength-label ${level}`; }

    if (pass.length < 8) {
      setFieldError(document.getElementById('fieldRegPass'), errRegPass, 'La contraseña debe tener mínimo 8 caracteres.');
    } else {
      clearFieldError(document.getElementById('fieldRegPass'), errRegPass);
      setFieldSuccess(document.getElementById('fieldRegPass'));
    }
    if (regConfirm.value) checkConfirmMatch();
  });

  function checkConfirmMatch() {
    if (regConfirm.value !== regPassword.value) {
      setFieldError(document.getElementById('fieldRegConfirm'), errRegConfirm, 'Las contraseñas no coinciden.');
    } else {
      clearFieldError(document.getElementById('fieldRegConfirm'), errRegConfirm);
      setFieldSuccess(document.getElementById('fieldRegConfirm'));
    }
  }
  regConfirm && regConfirm.addEventListener('input', checkConfirmMatch);

  /* ================================================================
     8. MOSTRAR/OCULTAR CONTRASEÑA
     ================================================================ */
  document.querySelectorAll('.auth-eye').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.getAttribute('data-target'));
      if (!input) return;
      const isPass = input.type === 'password';
      input.type = isPass ? 'text' : 'password';
      btn.innerHTML = isPass
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2"/>
            <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
          </svg>`;
    });
  });

  /* ================================================================
     9. FORMULARIO REGISTRO
     ================================================================ */
  formRegister && formRegister.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(alertRegister);
    clearErrors();

    const name    = regName.value.trim();
    const email   = regEmail.value.trim().toLowerCase();
    const pass    = regPassword.value;
    const confirm = regConfirm.value;

    /* Validación frontend */
    let valid = true;
    if (!name || name.length < 2) {
      setFieldError(document.getElementById('fieldRegName'), errRegName, 'El nombre debe tener al menos 2 caracteres.');
      valid = false;
    }
    if (!email) {
      setFieldError(document.getElementById('fieldRegEmail'), errRegEmail, 'El correo es obligatorio.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(document.getElementById('fieldRegEmail'), errRegEmail, 'El formato del correo no es válido.');
      valid = false;
    }
    if (!pass) {
      setFieldError(document.getElementById('fieldRegPass'), errRegPass, 'La contraseña es obligatoria.');
      valid = false;
    } else if (pass.length < 8) {
      setFieldError(document.getElementById('fieldRegPass'), errRegPass, 'La contraseña debe tener mínimo 8 caracteres.');
      valid = false;
    }
    if (!confirm) {
      setFieldError(document.getElementById('fieldRegConfirm'), errRegConfirm, 'Confirma tu contraseña.');
      valid = false;
    } else if (pass !== confirm) {
      setFieldError(document.getElementById('fieldRegConfirm'), errRegConfirm, 'Las contraseñas no coinciden.');
      valid = false;
    }
    if (!valid) return;

    setSubmitLoading(submitRegister, true);

    try {
      /* Comprobar si el email ya existe */
      const users = getUsers();
      const exists = users.find(u => u.email === email);
      if (exists) {
        setFieldError(document.getElementById('fieldRegEmail'), errRegEmail, 'Este correo ya está registrado. Inicia sesión.');
        showAlert(alertRegister, 'Este correo ya está registrado. Inicia sesión.');
        return;
      }

      /* Hashear contraseña */
      const passwordHash = await sha256(pass);

      /* Crear usuario */
      const newUser = {
        uid:          crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2),
        name:         name,
        email:        email,
        passwordHash: passwordHash,
        createdAt:    new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);

      /* Iniciar sesión automáticamente */
      const sessionUser = { uid: newUser.uid, name: newUser.name, email: newUser.email };
      saveSession(sessionUser);
      updateNavUI(sessionUser);

      closeModal();
      showToast(`¡Cuenta creada! Bienvenido/a, ${name} 🎉`, 'success');

    } catch (err) {
      console.error('[Auth] Register error:', err);
      showAlert(alertRegister, 'Ha ocurrido un error inesperado. Inténtalo de nuevo.');
    } finally {
      setSubmitLoading(submitRegister, false);
    }
  });

  /* ================================================================
     10. FORMULARIO LOGIN
     ================================================================ */
  formLogin && formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(alertLogin);
    clearErrors();

    const email = loginEmail.value.trim().toLowerCase();
    const pass  = loginPassword.value;

    /* Validación frontend */
    let valid = true;
    if (!email) {
      setFieldError(document.getElementById('fieldLoginEmail'), errLoginEmail, 'El correo es obligatorio.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(document.getElementById('fieldLoginEmail'), errLoginEmail, 'El formato del correo no es válido.');
      valid = false;
    }
    if (!pass) {
      setFieldError(document.getElementById('fieldLoginPass'), errLoginPass, 'La contraseña es obligatoria.');
      valid = false;
    }
    if (!valid) return;

    setSubmitLoading(submitLogin, true);

    try {
      const users = getUsers();
      const user  = users.find(u => u.email === email);

      if (!user) {
        setFieldError(document.getElementById('fieldLoginEmail'), errLoginEmail, 'No existe ninguna cuenta con este correo.');
        showAlert(alertLogin, 'No existe ninguna cuenta con este correo electrónico.');
        return;
      }

      /* Verificar contraseña */
      const passwordHash = await sha256(pass);
      if (passwordHash !== user.passwordHash) {
        setFieldError(document.getElementById('fieldLoginPass'), errLoginPass, 'La contraseña es incorrecta.');
        showAlert(alertLogin, 'La contraseña es incorrecta. Inténtalo de nuevo.');
        return;
      }

      /* Sesión correcta */
      const sessionUser = { uid: user.uid, name: user.name, email: user.email };
      saveSession(sessionUser);
      updateNavUI(sessionUser);

      closeModal();
      showToast(`¡Bienvenido/a de nuevo, ${user.name}! 👋`, 'success');

    } catch (err) {
      console.error('[Auth] Login error:', err);
      showAlert(alertLogin, 'Ha ocurrido un error inesperado. Inténtalo de nuevo.');
    } finally {
      setSubmitLoading(submitLogin, false);
    }
  });

  /* ================================================================
     11. LOGOUT
     ================================================================ */
  btnLogout && btnLogout.addEventListener('click', () => {
    clearSession();
    updateNavUI(null);
    showToast('Sesión cerrada correctamente.', 'info');
  });

  /* ================================================================
     12. ACTUALIZAR UI DE NAVEGACIÓN
     ================================================================ */
  function updateNavUI(user) {
    if (!btnOpenLogin || !navUser) return;

    if (user) {
      const displayName = user.name || user.email.split('@')[0];
      const initial     = displayName.charAt(0).toUpperCase();

      btnOpenLogin.style.display = 'none';
      navUser.style.display      = 'flex';
      if (navUserName)   navUserName.textContent   = displayName;
      if (navUserAvatar) navUserAvatar.textContent = initial;
    } else {
      btnOpenLogin.style.display = 'inline-flex';
      navUser.style.display      = 'none';
    }
  }

  /* ================================================================
     13. INICIALIZACIÓN — restaurar sesión al cargar la página
     ================================================================ */
  (function init() {
    const session = getSession();
    updateNavUI(session);
  })();

})();
