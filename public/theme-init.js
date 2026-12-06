// Apply the saved theme before first paint so dark-mode users get no white flash.
// Mirrors getInitialDarkMode() in src/store/uiStore.js and applyDarkMode() in App.jsx.
// A file, not an inline <script>, so the Content-Security-Policy needs no hash.
(function () {
  try {
    if (JSON.parse(localStorage.getItem('flowdesk-dark-mode')) === true) {
      var root = document.documentElement;
      root.classList.add('dark');
      root.style.backgroundColor = '#030712';
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (el) {
        el.setAttribute('content', '#030712');
      });
    }
  } catch (e) {}
})();
