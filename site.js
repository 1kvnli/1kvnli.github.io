// Tailwind settings shared by every page (load right after the Tailwind CDN script)
window.tailwind = window.tailwind || {};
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

// Turn on motion unless the visitor prefers reduced motion
var MOTION = false;
try {
  MOTION = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window && !!Element.prototype.animate;
} catch (e) {}
if (MOTION) document.documentElement.classList.add('motion');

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
      if (MOTION) {
        document.documentElement.classList.add('theme-anim');
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { document.documentElement.classList.remove('theme-anim'); }, 500);
      }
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
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      var wasHidden = panel.hidden;
      panel.hidden = !on;
      if (on && wasHidden && MOTION) panel.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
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

  if (!MOTION) return;

  // Scroll reveal
  var targets = document.querySelectorAll(
    'main section:not(#top) h2, main section:not(#top) h2 + p, main section:not(#top) h3, ' +
    'details.proj, #experience [role="tablist"], #experience [role="tabpanel"] li, ' +
    '#about figure, #about .prose-roomy, #contact h2, #contact h2 ~ *'
  );
  Array.prototype.forEach.call(targets, function (el) { el.classList.add('rv'); });
  var io = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (e) { return e.isIntersecting; });
    batch.forEach(function (e, i) {
      e.target.style.setProperty('--d', Math.min(i * 70, 350) + 'ms');
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
  Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  // Anything a link jumps to should show at once
  window.addEventListener('hashchange', function () {
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.classList.contains('rv')) el.classList.add('in');
  });

  // Smooth open and close for project entries and position papers
  Array.prototype.forEach.call(document.querySelectorAll('details'), function (d) {
    var summary = d.querySelector(':scope > summary');
    var body = summary && summary.nextElementSibling;
    if (!body) return;
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (d._anim) return;
      var opening = !d.open;
      if (opening) d.open = true;
      var full = body.scrollHeight;
      body.style.overflow = 'hidden';
      var frames = opening
        ? [{ height: '0px', opacity: 0, transform: 'translateY(-6px)' }, { height: full + 'px', opacity: 1, transform: 'none' }]
        : [{ height: full + 'px', opacity: 1 }, { height: '0px', opacity: 0 }];
      d._anim = body.animate(frames, {
        duration: opening ? Math.min(380 + full * 0.08, 650) : 300,
        easing: opening ? 'cubic-bezier(.2,.7,.2,1)' : 'cubic-bezier(.4,0,.6,1)'
      });
      d._anim.onfinish = d._anim.oncancel = function () {
        if (!opening) d.open = false;
        body.style.overflow = '';
        d._anim = null;
      };
    });
  });

  // Photos inside entries fade in when they load
  Array.prototype.forEach.call(document.querySelectorAll('details figure img, details .space-y-4 img'), function (img) {
    img.classList.add('fade-img');
    var done = function () { img.classList.add('loaded'); };
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener('load', done); img.addEventListener('error', done); }
  });
});
