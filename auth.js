// auth.js - handles signup/login persistence in localStorage
(function () {
  // helpers
  function getUsers() {
    try { return JSON.parse(localStorage.getItem('spotify_users') || '[]'); }
    catch (e) { return []; }
  }
  function saveUsers(users) {
    localStorage.setItem('spotify_users', JSON.stringify(users));
  }
  function setCurrentUser(email) {
    localStorage.setItem('spotify_user', email);
  }
  function getCurrentUser() {
    return localStorage.getItem('spotify_user') || null;
  }
  function logout() {
    localStorage.removeItem('spotify_user');
    // on index page, update UI
    if (location.pathname.endsWith('index.html') || location.pathname === '/' ) {
      window.location.href = 'login.html';
    } else {
      window.location.href = 'login.html';
    }
  }

  // Expose to global for script.js usage
  window.spotifyAuth = {
    getUsers, saveUsers, setCurrentUser, getCurrentUser, logout
  };

  // Signup page behavior
  if (location.pathname.endsWith('signup.html')) {
    const form = document.getElementById('signup-form');
    const err = document.getElementById('signup-error');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;

        const users = getUsers();
        if (users.find(u => u.email === email)) {
          err.textContent = 'Email already registered. Please login.';
          return;
        }
        users.push({ name, email, password });
        saveUsers(users);
        // after signup redirect to login
        window.location.href = 'login.html';
      });
    }
  }

  // Login page behavior
  if (location.pathname.endsWith('login.html')) {
    const form = document.getElementById('login-form');
    const err = document.getElementById('login-error');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) {
          err.textContent = 'Invalid email or password.';
          return;
        }
        setCurrentUser(email);
        // redirect back to index
        window.location.href = 'index.html';
      });
    }
  }

  // For index page: control nav buttons
  if (location.pathname.endsWith('index.html') || location.pathname === '/' ) {
    const loginBtn = document.getElementById('nav-login-btn');
    const signupLink = document.getElementById('nav-username');
    const logoutBtn = document.getElementById('nav-logout-btn');

    const previewSignup = document.getElementById('preview-signup');
    if (previewSignup) previewSignup.addEventListener('click', () => window.location.href = 'signup.html');

    if (loginBtn) {
      loginBtn.addEventListener('click', () => {
        window.location.href = 'login.html';
      });
    }
    if (signupLink) {
      signupLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'signup.html';
      });
    }
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        logout();
      });
    }

    // update nav to show username or login
    const current = getCurrentUser();
    if (current) {
      // get user display name
      const users = getUsers();
      const me = users.find(u => u.email === current);
      const name = me ? me.name.split(' ')[0] : current;
      if (signupLink) signupLink.innerHTML = `<a href="#">${name}</a>`;
      if (loginBtn) loginBtn.style.display = 'none';
      if (logoutBtn) logoutBtn.style.display = 'inline-block';
    } else {
      if (signupLink) signupLink.innerHTML = `<a href="signup.html">Sign Up</a>`;
      if (loginBtn) loginBtn.style.display = 'inline-block';
      if (logoutBtn) logoutBtn.style.display = 'none';
    }
  }

})();
