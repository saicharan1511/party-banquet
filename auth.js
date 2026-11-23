/* Aurelia Banquets: Login behaviour (vanilla ES6+) */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { } },
    del: k => { try { localStorage.removeItem(k); } catch { } }
  };

  /* Theme + RTL: same keys as the main site so choices carry across pages */
  root.dataset.theme = store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dir = store.get('dir') || 'ltr';
  $('[data-theme-toggle]').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', root.dataset.theme);
  });
  $('[data-rtl-toggle]').addEventListener('click', () => {
    root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl'; store.set('dir', root.dir);
  });

  /* Password visibility */
  const pw = $('#password'), eye = $('[data-pw-toggle]');
  eye.addEventListener('click', () => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', show);
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  /* Remember email */
  const form = $('#login-form'), email = $('#email'), remember = $('#remember');
  const saved = store.get('aurelia-email');
  if (saved) { email.value = saved; remember.checked = true; }

  /* Validation */
  const setErr = (input, msg) => {
    const f = input.closest('.field');
    f.classList.toggle('is-invalid', !!msg);
    $('.field__err', f).textContent = msg;
    input.setAttribute('aria-invalid', !!msg);
  };
  const validate = () => {
    let ok = true;
    if (!email.value.trim()) { setErr(email, 'Enter your email address.'); ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { setErr(email, 'Enter a valid email, like name@example.com.'); ok = false; }
    else setErr(email, '');
    if (!pw.value) { setErr(pw, 'Enter your password.'); ok = false; }
    else setErr(pw, '');
    return ok;
  };
  [email, pw].forEach(i => i.addEventListener('input', () => i.closest('.field').classList.contains('is-invalid') && validate()));

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) { (form.querySelector('.is-invalid input') || email).focus(); return; }
    remember.checked ? store.set('aurelia-email', email.value.trim()) : store.del('aurelia-email');
    const btn = $('.auth-btn', form);
    btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Logging in…';
    /* TODO: replace with your real authentication call */
    setTimeout(() => { location.href = 'dashboard.html'; }, 700);
  });

  /* Social login: connect your OAuth providers here */
  document.querySelectorAll('[data-provider]').forEach(b =>
    b.addEventListener('click', () => { /* TODO: start ${b.dataset.provider} OAuth flow */ location.href = 'dashboard.html'; }));
})();
