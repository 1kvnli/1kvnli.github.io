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

  // Radar displays (still frame when motion is off)
  initRadars();

  if (!MOTION) return;

  // Stats count up when they come into view
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, end = +el.getAttribute('data-count');
        var delay = el.closest('#top') ? 900 : 0, dur = 1400, t0 = null;
        el.textContent = '0';
        setTimeout(function () {
          requestAnimationFrame(function step(t) {
            if (t0 === null) t0 = t;
            var k = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - k, 3);
            el.textContent = String(Math.round(end * eased));
            if (k < 1) requestAnimationFrame(step);
          });
        }, delay);
      });
    }, { threshold: 0.4 });
    Array.prototype.forEach.call(counters, function (c) { cio.observe(c); });
  }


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

// Radar: a recreation of the ultrasonic scanner's screen
function initRadars() {
  var canvases = document.querySelectorAll('canvas[data-radar]');
  if (!canvases.length) return;
  var objects = [ { a: 38, d: 0.58 }, { a: 72, d: 0.82 }, { a: 108, d: 0.34 }, { a: 148, d: 0.62 } ];
  var PERIOD = 3800; // ms for one pass from 15 to 165 degrees

  Array.prototype.forEach.call(canvases, function (cv) {
    var full = cv.getAttribute('data-radar') === 'full';
    var ctx = cv.getContext('2d');
    var glow = objects.map(function () { return 0; });
    var visible = false, running = false, last = null, dpr = 1;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return false;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      }
      return true;
    }
    function angleAt(t) {
      var p = (t % (2 * PERIOD)) / PERIOD;          // 0..2
      var tri = p < 1 ? p : 2 - p;                  // ping-pong 0..1
      return { a: 15 + 150 * tri, dir: p < 1 ? 1 : -1 };
    }
    function draw(t, dt) {
      if (!size()) return;
      var W = cv.width, H = cv.height;
      var cx = W / 2, cy = H * (full ? 0.9 : 0.94);
      var R = Math.min(W * 0.46, H * (full ? 0.8 : 0.86));
      var lw = Math.max(1, dpr * (full ? 1.2 : 0.8));
      ctx.fillStyle = '#070b08'; ctx.fillRect(0, 0, W, H);

      // grid
      ctx.lineWidth = lw;
      for (var i = 1; i <= 4; i++) {
        ctx.strokeStyle = i === 4 ? 'rgba(70,230,120,.75)' : 'rgba(70,230,120,.25)';
        ctx.beginPath(); ctx.arc(cx, cy, R * i / 4, Math.PI, 2 * Math.PI); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(70,230,120,.18)';
      for (var g = 30; g < 180; g += 30) {
        var ra = -g * Math.PI / 180;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ra) * R, cy + Math.sin(ra) * R); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(70,230,120,.6)';
      ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.stroke();

      if (full) {
        ctx.fillStyle = 'rgba(90,235,135,.75)';
        ctx.font = (11 * dpr) + 'px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        for (var L = 30; L < 180; L += 30) {
          var la = -L * Math.PI / 180;
          ctx.fillText(L + '°', cx + Math.cos(la) * (R + 14 * dpr), cy + Math.sin(la) * (R + 14 * dpr) + 6 * dpr);
        }
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        for (var k = 1; k <= 3; k++) ctx.fillText((k * 10) + ' cm', cx + 4 * dpr, cy - R * k / 4 - 7 * dpr);
      }

      // beam and fading trail
      var s = angleAt(t);
      for (var j = 22; j >= 0; j--) {
        var aa = s.a - s.dir * j * 0.9;
        if (aa < 0 || aa > 180) continue;
        var r2 = -aa * Math.PI / 180;
        ctx.strokeStyle = j === 0 ? 'rgba(170,255,190,.95)' : 'rgba(70,230,120,' + (0.32 * (1 - j / 23)).toFixed(3) + ')';
        ctx.lineWidth = j === 0 ? lw * 1.8 : lw * 2.2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(r2) * R, cy + Math.sin(r2) * R); ctx.stroke();
      }

      // detected objects light up as the beam passes, then fade
      objects.forEach(function (o, n) {
        if (Math.abs(s.a - o.a) < 2.5) glow[n] = 1;
        else glow[n] = Math.max(0.22, glow[n] - dt / 2600);
        var oa = -o.a * Math.PI / 180, ox = cx + Math.cos(oa) * R * o.d, oy = cy + Math.sin(oa) * R * o.d;
        var rr = (full ? 6 : 3.2) * dpr;
        ctx.fillStyle = 'rgba(255,70,70,' + (0.25 * glow[n]).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(ox, oy, rr * 2.2, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = 'rgba(255,80,80,' + (0.35 + 0.65 * glow[n]).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(ox, oy, rr, 0, 2 * Math.PI); ctx.fill();
      });
    }
    function loop(t) {
      if (!visible) { running = false; last = null; return; }
      draw(t, last === null ? 16 : Math.min(t - last, 100));
      last = t;
      requestAnimationFrame(loop);
    }
    if (!MOTION) {
      // one still frame, beam at 120 degrees
      glow = objects.map(function (o) { return o.a <= 120 ? 1 : 0.22; });
      var still = function () { draw(PERIOD * 0.7, 0); };
      still(); window.addEventListener('resize', still);
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (e[0].isIntersecting) still(); }).observe(cv);
      return;
    }
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !running) { running = true; requestAnimationFrame(loop); }
    }).observe(cv);
  });
}
