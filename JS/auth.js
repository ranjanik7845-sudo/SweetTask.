/* ==========================================================================
   SweetTask – Demo LocalStorage Authentication & Session Management
   NOTE: Frontend learning project only. LocalStorage credentials are for
   client-side demo persistence and are not secure production authentication.
   ========================================================================== */

export const STORAGE_KEYS = {
  USERS: 'sweettask_users',
  SESSION: 'sweettask_session',
  REMEMBERED_EMAIL: 'sweettask_remembered_email',
  TASKS_PREFIX: 'sweettask_tasks_',
};

/**
 * Safely reads and parses JSON from window.localStorage.
 */
export function safeReadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === '') {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Safely serializes and writes JSON to window.localStorage.
 */
export function safeWriteJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getUsers() {
  const users = safeReadJSON(STORAGE_KEYS.USERS, []);
  return Array.isArray(users) ? users : [];
}

/**
 * Seeds a convenient demo user if no demo account exists yet.
 */
export function ensureDemoUser() {
  const users = getUsers();
  const demoEmail = 'demo@sweettask.app';
  const existing = users.find((u) => u && u.email && u.email.toLowerCase() === demoEmail);
  if (existing) {
    return existing;
  }
  const demoUser = {
    id: 'demo_user_sweettask',
    fullName: 'Maya Lin',
    email: demoEmail,
    password: 'SweetTask123!',
    createdAt: Date.now(),
  };
  users.push(demoUser);
  safeWriteJSON(STORAGE_KEYS.USERS, users);

  // Seed starter sample tasks only if demo account has none yet
  const demoTasksKey = `${STORAGE_KEYS.TASKS_PREFIX}${demoUser.id}`;
  const existingTasks = safeReadJSON(demoTasksKey, null);
  if (!Array.isArray(existingTasks)) {
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86400000).toISOString().slice(0, 10);
    const todayStr = today.toISOString().slice(0, 10);
    safeWriteJSON(demoTasksKey, [
      {
        id: 'task_demo_1',
        title: 'Outline weekly project priorities',
        description: 'Pick the top three deliverables and break them into calm 25-minute blocks.',
        dueDate: todayStr,
        priority: 'high',
        category: 'Work',
        completed: false,
        createdAt: Date.now() - 3600000,
        updatedAt: Date.now() - 3600000,
      },
      {
        id: 'task_demo_2',
        title: 'Take a 15-minute afternoon tea & stretch break',
        description: 'Step away from screens, hydrate, and reset your posture.',
        dueDate: tomorrow,
        priority: 'medium',
        category: 'Wellness',
        completed: false,
        createdAt: Date.now() - 7200000,
        updatedAt: Date.now() - 7200000,
      },
      {
        id: 'task_demo_3',
        title: 'Organize desk stationery tray',
        description: 'Clear sticky notes and tidy pens for tomorrow morning.',
        dueDate: todayStr,
        priority: 'low',
        category: 'Home',
        completed: true,
        createdAt: Date.now() - 10800000,
        updatedAt: Date.now() - 1800000,
      },
    ]);
  }
  return demoUser;
}

export function getCurrentSession() {
  const session = safeReadJSON(STORAGE_KEYS.SESSION, null);
  if (!session || typeof session !== 'object' || !session.userId || !session.email) {
    return null;
  }
  return session;
}

export function setCurrentSession(user, rememberMe) {
  const session = {
    userId: user.id,
    fullName: user.fullName,
    email: user.email,
    rememberMe: Boolean(rememberMe),
    loggedInAt: Date.now(),
  };
  safeWriteJSON(STORAGE_KEYS.SESSION, session);
  if (rememberMe) {
    window.localStorage.setItem(STORAGE_KEYS.REMEMBERED_EMAIL, user.email);
  } else {
    window.localStorage.removeItem(STORAGE_KEYS.REMEMBERED_EMAIL);
  }
  return session;
}

export function logoutUser() {
  window.localStorage.removeItem(STORAGE_KEYS.SESSION);
  window.location.href = 'login.html';
}

export function requireAuth() {
  const session = getCurrentSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  return session;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showAlert(alertEl, message, type) {
  if (!alertEl) return;
  alertEl.textContent = message;
  alertEl.className = `auth-alert is-visible auth-alert--${type}`;
}

function hideAlert(alertEl) {
  if (!alertEl) return;
  alertEl.textContent = '';
  alertEl.className = 'auth-alert';
}

function setFieldError(inputEl, errorEl, message) {
  if (inputEl) {
    inputEl.classList.toggle('is-invalid', Boolean(message));
  }
  if (errorEl) {
    errorEl.textContent = message || '';
    errorEl.classList.toggle('is-visible', Boolean(message));
  }
}

const EYE_OPEN_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';

const EYE_CLOSED_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

function initPasswordToggles() {
  document.addEventListener('click', (event) => {
    const toggleBtn = event.target.closest('[data-toggle-password]');
    if (!toggleBtn) return;

    const targetId = toggleBtn.getAttribute('data-toggle-password');
    const input = document.getElementById(targetId);
    if (!input) return;

    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    toggleBtn.setAttribute('aria-pressed', String(!showing));
    toggleBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    toggleBtn.innerHTML = showing ? EYE_OPEN_SVG : EYE_CLOSED_SVG;
  });
}

function initLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;

  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const rememberCheckbox = document.getElementById('remember-me');
  const alertBox = document.getElementById('login-alert');
  const emailError = document.getElementById('login-email-error');
  const passwordError = document.getElementById('login-password-error');
  const demoBtn = document.getElementById('demo-login-btn');

  // Check URL params for newly registered message or prefilled email
  const params = new URLSearchParams(window.location.search);
  const prefillEmail = params.get('email');
  if (params.get('registered') === '1') {
    showAlert(
      alertBox,
      'Your demo account is ready! Please sign in with your new email and password.',
      'success'
    );
  }

  const rememberedEmail = window.localStorage.getItem(STORAGE_KEYS.REMEMBERED_EMAIL);
  if (prefillEmail) {
    emailInput.value = prefillEmail;
  } else if (rememberedEmail) {
    emailInput.value = rememberedEmail;
    if (rememberCheckbox) rememberCheckbox.checked = true;
  }

  emailInput.addEventListener('input', () => {
    setFieldError(emailInput, emailError, '');
    hideAlert(alertBox);
  });
  passwordInput.addEventListener('input', () => {
    setFieldError(passwordInput, passwordError, '');
    hideAlert(alertBox);
  });

  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      const demoUser = ensureDemoUser();
      emailInput.value = demoUser.email;
      passwordInput.value = demoUser.password;
      if (rememberCheckbox) rememberCheckbox.checked = true;
      setFieldError(emailInput, emailError, '');
      setFieldError(passwordInput, passwordError, '');
      showAlert(
        alertBox,
        'Demo credentials filled in! Click "Sign In" to open Maya\'s sample workspace.',
        'success'
      );
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    hideAlert(alertBox);

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    let valid = true;

    if (!email) {
      setFieldError(emailInput, emailError, 'Please enter your email address.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(emailInput, emailError, 'Please enter a valid email format (e.g., name@example.com).');
      valid = false;
    } else {
      setFieldError(emailInput, emailError, '');
    }

    if (!password) {
      setFieldError(passwordInput, passwordError, 'Please enter your password.');
      valid = false;
    } else {
      setFieldError(passwordInput, passwordError, '');
    }

    if (!valid) return;

    const users = getUsers();
    const matchedUser = users.find(
      (u) => u && u.email && u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!matchedUser) {
      showAlert(
        alertBox,
        'Invalid email or password. Double-check your credentials or register a new demo account.',
        'error'
      );
      return;
    }

    setCurrentSession(matchedUser, rememberCheckbox ? rememberCheckbox.checked : false);
    window.location.href = 'dashboard.html';
  });
}

function initRegisterPage() {
  const form = document.getElementById('register-form');
  if (!form) return;

  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const passwordInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-confirm-password');
  const alertBox = document.getElementById('register-alert');

  const nameError = document.getElementById('reg-name-error');
  const emailError = document.getElementById('reg-email-error');
  const passwordError = document.getElementById('reg-password-error');
  const confirmError = document.getElementById('reg-confirm-error');

  [
    [nameInput, nameError],
    [emailInput, emailError],
    [passwordInput, passwordError],
    [confirmInput, confirmError],
  ].forEach(([input, err]) => {
    input.addEventListener('input', () => {
      setFieldError(input, err, '');
      hideAlert(alertBox);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    hideAlert(alertBox);

    const fullName = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;
    let valid = true;

    if (!fullName) {
      setFieldError(nameInput, nameError, 'Please enter your full name.');
      valid = false;
    } else if (fullName.length < 2) {
      setFieldError(nameInput, nameError, 'Name must be at least 2 characters.');
      valid = false;
    } else {
      setFieldError(nameInput, nameError, '');
    }

    if (!email) {
      setFieldError(emailInput, emailError, 'Please enter your email address.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(emailInput, emailError, 'Please enter a valid email address.');
      valid = false;
    } else {
      setFieldError(emailInput, emailError, '');
    }

    if (!password) {
      setFieldError(passwordInput, passwordError, 'Please create a password.');
      valid = false;
    } else if (password.length < 6) {
      setFieldError(passwordInput, passwordError, 'Password must be at least 6 characters long.');
      valid = false;
    } else {
      setFieldError(passwordInput, passwordError, '');
    }

    if (!confirmPassword) {
      setFieldError(confirmInput, confirmError, 'Please confirm your password.');
      valid = false;
    } else if (confirmPassword !== password) {
      setFieldError(confirmInput, confirmError, 'Passwords do not match. Please check both fields.');
      valid = false;
    } else {
      setFieldError(confirmInput, confirmError, '');
    }

    if (!valid) return;

    const users = getUsers();
    const duplicate = users.find((u) => u && u.email && u.email.toLowerCase() === email.toLowerCase());
    if (duplicate) {
      setFieldError(emailInput, emailError, 'This email is already registered.');
      showAlert(
        alertBox,
        'An account with this email already exists. Try signing in instead!',
        'error'
      );
      return;
    }

    const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const newUser = {
      id: userId,
      fullName,
      email,
      password,
      createdAt: Date.now(),
    };

    users.push(newUser);
    safeWriteJSON(STORAGE_KEYS.USERS, users);
    safeWriteJSON(`${STORAGE_KEYS.TASKS_PREFIX}${userId}`, []);

    const encodedEmail = encodeURIComponent(email);
    window.location.href = `login.html?registered=1&email=${encodedEmail}`;
  });
}

// Auto-initialize auth page behaviors when DOM is ready
if (typeof document !== 'undefined') {
  initPasswordToggles();
  initLoginPage();
  initRegisterPage();
}
