/* ─── Auth.js ─── */
const API = 'http://127.0.0.1:5000/api';
let selectedRole = 'student';

function switchTab(tab) {
  document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('auth-heading').textContent = tab === 'login' ? 'Welcome Back!' : 'Create Account';
  document.getElementById('auth-subheading').textContent = tab === 'login'
    ? 'Sign in to continue to Royal PG Hostel'
    : 'Join thousands finding their perfect PG';
  hideError();
}

function selectRole(role) {
  selectedRole = role;
  document.getElementById('selected-role').value = role;
  document.getElementById('role-student').classList.toggle('selected', role === 'student');
  document.getElementById('role-owner').classList.toggle('selected', role === 'owner');
  document.getElementById('budget-field').style.display = role === 'student' ? '' : 'none';
}

function togglePassword(fieldId, icon) {
  const field = document.getElementById(fieldId);
  if (field.type === 'password') { field.type = 'text'; icon.textContent = '🙈'; }
  else { field.type = 'password'; icon.textContent = '👁️'; }
}

function showError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.classList.add('show');
}

function hideError() {
  document.getElementById('auth-error').classList.remove('show');
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  btn.disabled = loading;
  btn.style.opacity = loading ? '0.65' : '1';
}

async function handleLogin(e) {
  e.preventDefault();
  hideError();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  if (!email || !password) return showError('Please fill in all fields.');
  setLoading('login-btn', true);
  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { showError(data.error || 'Login failed.'); return; }
    localStorage.setItem('rph_token', data.token);
    localStorage.setItem('rph_user', JSON.stringify(data.user));
    window.location.href = '/home';
  } catch (err) {
    showError('Network error. Please try again.');
  } finally {
    setLoading('login-btn', false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  hideError();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const phone = document.getElementById('reg-phone').value.trim();
  const gender = document.getElementById('reg-gender').value;
  const city = document.getElementById('reg-city').value.trim();
  const budget = document.getElementById('reg-budget').value;

  if (!name || !email || !password) return showError('Name, email and password are required.');
  if (password.length < 6) return showError('Password must be at least 6 characters.');

  setLoading('register-btn', true);
  try {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, phone, gender, city,
        role: selectedRole,
        budget: budget ? parseInt(budget) : null })
    });
    const data = await res.json();
    if (!res.ok) { showError(data.error || 'Registration failed.'); return; }
    localStorage.setItem('rph_token', data.token);
    localStorage.setItem('rph_user', JSON.stringify(data.user));
    window.location.href = '/home';
  } catch (err) {
    showError('Network error. Please try again.');
  } finally {
    setLoading('register-btn', false);
  }
}

// Redirect if already logged in
if (localStorage.getItem('rph_token')) {
  window.location.href = '/home';
}
