const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('submitBtn');
const errorBox = document.getElementById('errorBox');
const signUpBtn = document.getElementById('signUpBtn');
const togglePasswordBtn = document.getElementById('togglePassword');
const eyeIcon = document.getElementById('eyeIcon');

function showError(message) {
  errorBox.textContent = message;
  errorBox.style.display = 'block';
}

function clearError() {
  errorBox.textContent = '';
  errorBox.style.display = 'none';
}

togglePasswordBtn?.addEventListener('click', () => {
  if (!passwordInput) return;

  const showPassword = passwordInput.type === 'password';
  passwordInput.type = showPassword ? 'text' : 'password';

  const label = showPassword ? 'Hide password' : 'Show password';
  togglePasswordBtn.setAttribute('aria-label', label);
  togglePasswordBtn.setAttribute('title', label);
  eyeIcon?.classList.toggle('is-visible', showPassword);
});

async function handleSignIn(email, password) {
  const { supabase } = await import('./supabase.js');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    showError(error.message);
    return;
  }
  try {
    if (data?.session) {
      const s = {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
      };
      localStorage.setItem('cp_session', JSON.stringify(s));
      try {
        const { saveSession } = await import('./js/session_db.js');
        await saveSession(s);
      } catch (e) {
        console.warn('session_db save failed', e);
      }
    }
  } catch (e) {
    console.warn('Failed to persist session', e);
  }
  window.location.href = './index.html';
}

async function handleSignUp(email, password) {
  const { supabase } = await import('./supabase.js');
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    showError(error.message);
    return;
  }
  if (!data.session) {
    showError('Account created — check your email to confirm before signing in.');
    return;
  }
  try {
    if (data?.session) {
      const s = {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
      };
      localStorage.setItem('cp_session', JSON.stringify(s));
      try {
        const { saveSession } = await import('./js/session_db.js');
        await saveSession(s);
      } catch (e) {
        console.warn('session_db save failed', e);
      }
    }
  } catch (e) {
    console.warn('Failed to persist session', e);
  }
  window.location.href = './index.html';
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Signing in...';
  try {
    await handleSignIn(email, password);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Sign In';
  }
});

signUpBtn?.addEventListener('click', async () => {
  clearError();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError('Enter email and password first.');
    return;
  }

  signUpBtn.disabled = true;
  signUpBtn.textContent = 'Creating account...';
  try {
    await handleSignUp(email, password);
  } finally {
    signUpBtn.disabled = false;
    signUpBtn.textContent = 'Create an account';
  }
});
