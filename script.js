(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Custom cursor
     --------------------------------------------------------------------- */
  var cursor = document.getElementById('cursorDot');
  var hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursor && hasFinePointer) {
    window.addEventListener('mousemove', function (e) {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    });

    var interactive = document.querySelectorAll('a, button');
    interactive.forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursor.classList.add('is-active'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('is-active'); });
    });
  }

  /* ---------------------------------------------------------------------
     Mobile nav toggle
     --------------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    siteNav.querySelectorAll('[data-close]').forEach(function (link) {
      link.addEventListener('click', function () {
        siteNav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          setTimeout(function () {
            entry.target.classList.add('is-visible');
          }, i * 60);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------------------
     Ember particles (hero canvas)
     --------------------------------------------------------------------- */
  var canvas = document.getElementById('emberCanvas');

  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var hero = canvas.closest('.hero');
    var particles = [];
    var w, h;
    var colors = ['#ff4419', '#ff8a3d', '#c8944f'];

    function resize() {
      w = canvas.width = hero.offsetWidth;
      h = canvas.height = hero.offsetHeight;
    }

    function spawn() {
      return {
        x: Math.random() * w,
        y: h + 10,
        r: 1 + Math.random() * 2.2,
        speed: 0.35 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.6,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.15 + Math.random() * 0.5,
        flicker: Math.random() * Math.PI * 2
      };
    }

    var count = window.innerWidth < 720 ? 26 : 46;

    function init() {
      resize();
      particles = [];
      for (var i = 0; i < count; i++) {
        var p = spawn();
        p.y = Math.random() * h;
        particles.push(p);
      }
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y -= p.speed;
        p.x += p.drift;
        p.flicker += 0.06;

        var a = p.alpha * (0.6 + 0.4 * Math.sin(p.flicker));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(a, 0);
        ctx.fill();

        if (p.y < -10) {
          particles[i] = spawn();
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }

    init();
    tick();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(init, 200);
    });
  }

})();
document.addEventListener('DOMContentLoaded', () => {
  const portraitContainer = document.querySelector('.hero-portrait');
  const portraitImg = document.querySelector('.hero-portrait img');
  const portraitFrame = document.querySelector('.portrait-frame');

  if (!portraitContainer || !portraitImg) return;

  portraitContainer.addEventListener('mousemove', (e) => {
    const rect = portraitContainer.getBoundingClientRect();
    
    // Calculate cursor position relative to the element center (-1 to 1)
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Tilt calculations
    const rotateX = ((y - centerY) / centerY) * -12; // Max 12deg vertical tilt
    const rotateY = ((x - centerX) / centerX) * 12;  // Max 12deg horizontal tilt

    // Apply 3D transform to image
    portraitImg.style.transform = `scale(1.04) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    
    // Counter-tilt for the frame to give a depth layer/parallax effect
    if (portraitFrame) {
      portraitFrame.style.transform = `translate(${rotateY * -0.8}px, ${rotateX * 0.8}px)`;
    }
  });

  portraitContainer.addEventListener('mouseleave', () => {
    // Reset positions on leave
    portraitImg.style.transform = 'scale(1) rotateX(0deg) rotateY(0deg)';
    if (portraitFrame) {
      portraitFrame.style.transform = 'translate(0px, 0px)';
    }
  });
});

