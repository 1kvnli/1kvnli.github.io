// Tailwind settings shared by every page (load right after the Tailwind CDN script)
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['"Instrument Sans"', '"Instrument Sans Variable"', '"Helvetica Neue"', 'Arial', 'sans-serif'], serif: ['"Instrument Sans"', '"Instrument Sans Variable"', '"Helvetica Neue"', 'Arial', 'sans-serif'] },
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        soft: 'rgb(var(--soft) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)'
      }
    }
  }
};

// Remember light/dark choice (light is the default)
(function () {
  var t = null;
  try { t = localStorage.getItem('theme'); } catch (e) {}
  if (t === 'dark') document.documentElement.classList.add('dark');
})();

document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('themeToggle');
  if (btn) {
    var sync = function () {
      var dark = document.documentElement.classList.contains('dark');
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    btn.addEventListener('click', function () {
      var dark = document.documentElement.classList.toggle('dark');
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
      sync();
    });
    sync();
  }

  // Timeline tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('bg-paper', on);
      t.classList.toggle('shadow-sm', on);
      t.classList.toggle('text-muted', !on);
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(n); n.focus(); e.preventDefault();
      }
    });
  });
  if (tabs.length) select(tabs[0]);

  // Copy email
  var c = document.getElementById('copyEmail'), s = document.getElementById('copyStatus');
  if (c) c.addEventListener('click', function () {
    var email = 'kevinljh0618@gmail.com';
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(function () { s.textContent = 'Copied.'; }, function () { s.textContent = email; });
    else s.textContent = email;
  });
});
