// ---------- Small message at the bottom of the screen ----------
function showToast(text) {
  var box = document.querySelector('.toast');
  if (!box) {
    box = document.createElement('div');
    box.className = 'toast';
    box.setAttribute('role', 'status');
    document.body.appendChild(box);
  }
  box.textContent = text;
  void box.offsetWidth;   // let the browser draw it hidden first, so it can fade in
  box.classList.add('show');
  clearTimeout(box.timer);
  box.timer = setTimeout(function () { box.classList.remove('show'); }, 4000);
}

// ---------- Email button: opens the mail app and copies the address ----------
document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText('isac.lainez@upr.edu').then(function () {
      showToast('Email address copied');
    }).catch(function () {});
  });
});

// ---------- Footer year ----------
document.querySelectorAll('[data-year]').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

// ---------- Local time in Mayagüez (useful for scheduling calls) ----------
(function () {
  function tick() {
    var el = document.getElementById('localTime');   // looked up each time: the translation can rebuild it
    if (!el) return;
    el.textContent = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric', minute: '2-digit', timeZone: 'America/Puerto_Rico'
    });
  }
  tick();
  setInterval(tick, 30000);
})();

// ---------- Pulses in the banner: pause while off screen, to save battery ----------
(function () {
  var pulse = document.querySelector('.pulse');
  if (!pulse || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    pulse.classList.toggle('offscreen', !entries[0].isIntersecting);
  }).observe(pulse);
})();

// ---------- Talks and posters filter ----------
(function () {
  var buttons = document.querySelectorAll('[data-show]');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var show = btn.getAttribute('data-show');
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
      document.querySelectorAll('[data-kind]').forEach(function (item) {
        item.hidden = show !== 'all' && item.getAttribute('data-kind') !== show;
      });
    });
  });
})();

// ---------- Sections: gentle entrance, and the current one marked in the menu ----------
(function () {
  if (!('IntersectionObserver' in window)) return;

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var entrance = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        entrance.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.section-grid > :not(.section-title), .poster-card').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;   // already on screen
      el.classList.add('reveal');
      entrance.observe(el);
    });
  }

  var links = document.querySelectorAll('.nav-links a[href^="#"]');
  if (!links.length) return;
  var middle = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -54% 0px' });   // a thin line across the middle of the screen
  document.querySelectorAll('.hero, .section').forEach(function (section) { middle.observe(section); });
})();

// ---------- Martian: walks along the menu, waves, hides and has a secret (see style.css) ----------
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var SPEED = 30;   // pixels per second

  var path = document.createElement('div');
  path.className = 'martian-path';
  path.setAttribute('aria-hidden', 'true');
  path.innerHTML = '<div class="martian"><b class="saucer"></b><i></i></div>';
  nav.appendChild(path);

  // one lap = across the menu and back
  var martian = path.firstChild;
  var lap = Math.round((nav.offsetWidth + 32) * 2 / SPEED);
  martian.style.animationDuration = lap + 's';

  var walk = martian.getAnimations && martian.getAnimations()[0];
  if (!walk) return;   // no animation: the visitor asked for less motion

  // he starts next to the name, and keeps his place when you change pages
  var place = null;
  try { place = sessionStorage.getItem('martian'); } catch (e) {}
  walk.currentTime = Number(place) || lap * 1000 * 0.12;
  window.addEventListener('pagehide', function () {
    try { sessionStorage.setItem('martian', walk.currentTime); } catch (e) {}
  });

  // he hides when you click him, and now and then just because
  function hide() {
    if (martian.classList.contains('hide') || martian.classList.contains('taken')) return;
    martian.classList.add('hide');
    setTimeout(function () { martian.classList.remove('hide'); }, 5000);
  }
  function hideSometimes() {
    hide();
    setTimeout(hideSometimes, 15000 + Math.random() * 15000);
  }
  setTimeout(hideSometimes, 8000);

  // the secret: click him three times in a row and a flying saucer takes him for a ride
  var clicks = 0, forget;
  martian.addEventListener('click', function () {
    if (martian.classList.contains('taken')) return;
    clicks += 1;
    clearTimeout(forget);
    forget = setTimeout(function () { clicks = 0; }, 1500);
    if (clicks < 3) { hide(); return; }
    clicks = 0;
    martian.classList.remove('hide');
    martian.classList.add('taken');
    setTimeout(function () { martian.classList.remove('taken'); }, 9000);
  });
})();

// ---------- Mobile navigation ----------
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var toggle = nav.querySelector('.nav-toggle');
  if (!toggle) return;

  function label() {
    var open = nav.classList.contains('open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { nav.classList.toggle('open'); label(); });
  nav.querySelectorAll('.nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); label(); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
    nav.classList.remove('open');
    label();
    toggle.focus();
  });
  label();
})();

// ---------- Carousel ----------
(function () {
  var root = document.querySelector('.carousel');
  if (!root) return;

  var DELAY = 6000;
  var track = root.querySelector('.carousel-track');
  var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
  var dotsWrap = root.querySelector('.dots');
  var count = root.querySelector('.count');
  var toggle = root.querySelector('[data-toggle]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var index = 0;
  var timer = null;
  var userPaused = reduce;   // no autoplay for people who prefer reduced motion
  var hovering = false;
  var focused = false;

  root.style.setProperty('--delay', DELAY + 'ms');

  slides.forEach(function (slide, i) {
    slide.setAttribute('aria-roledescription', 'slide');
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.addEventListener('click', function () { go(i); });
    dotsWrap.appendChild(dot);
  });
  var dots = Array.prototype.slice.call(dotsWrap.children);

  function labels() {
    slides.forEach(function (s, i) { s.setAttribute('aria-label', (i + 1) + ' of ' + slides.length); });
    dots.forEach(function (d, i) { d.setAttribute('aria-label', 'Show slide' + ' ' + (i + 1)); });
    if (toggle) toggle.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
  }

  function isPlaying() {
    return !userPaused && !hovering && !focused && !document.hidden;
  }

  function schedule() {
    clearTimeout(timer);
    root.classList.remove('playing');
    void root.offsetWidth; // restart the progress animation
    if (isPlaying()) {
      root.classList.add('playing');
      timer = setTimeout(function () { go(index + 1); }, DELAY);
    }
  }

  function render() {
    dots.forEach(function (d, i) { d.setAttribute('aria-current', i === index ? 'true' : 'false'); });
    if (count) count.textContent = (index + 1) + ' / ' + slides.length;
    schedule();
  }

  function go(i, instant) {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: index * track.clientWidth, behavior: instant ? 'auto' : 'smooth' });
    render();
  }

  // keep index in sync when someone swipes or scrolls the track
  var scrollTimer;
  track.addEventListener('scroll', function () {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index) { index = i; render(); }
    }, 80);
  }, { passive: true });

  root.querySelector('[data-prev]').addEventListener('click', function () { go(index - 1); });
  root.querySelector('[data-next]').addEventListener('click', function () { go(index + 1); });

  function updateToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', userPaused ? 'false' : 'true');
    toggle.querySelector('.icon-pause').style.display = userPaused ? 'none' : '';
    toggle.querySelector('.icon-play').style.display = userPaused ? '' : 'none';
    labels();
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      userPaused = !userPaused;
      updateToggle();
      schedule();
    });
  }

  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
  });

  // pause while someone is looking at or interacting with it
  root.addEventListener('mouseenter', function () { hovering = true; schedule(); });
  root.addEventListener('mouseleave', function () { hovering = false; schedule(); });
  root.addEventListener('focusin', function () { focused = true; schedule(); });
  root.addEventListener('focusout', function (e) {
    if (!root.contains(e.relatedTarget)) { focused = false; schedule(); }
  });
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('resize', function () { go(index, true); });

  updateToggle();
  render();
})();

// ---------- Photo strip: the photo you point at opens and develops (photography page) ----------
(function () {
  var strip = document.querySelector('.film');
  if (!strip) return;
  var photos = Array.prototype.slice.call(strip.querySelectorAll('.photo'));
  var phone = window.matchMedia('(max-width: 719px)');

  function open(photo) {
    photos.forEach(function (p) { p.classList.toggle('open', p === photo); });
  }
  photos.forEach(function (p) {
    p.addEventListener('mouseenter', function () { if (!phone.matches) open(p); });
    p.addEventListener('focus', function () { if (!phone.matches) open(p); });
  });

  // on a big touch screen the first tap opens the photo and the second one shows it full size
  var ready = true;
  strip.addEventListener('pointerdown', function (e) {
    var p = e.target.closest('.photo');
    ready = phone.matches || !p || p.classList.contains('open');
  });
  strip.addEventListener('click', function (e) {
    if (!ready) e.stopPropagation();
    ready = true;
  }, true);

  // when you arrive the strip develops its second photo, the VLA; on a phone, each one as it reaches the middle
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      if (phone.matches) entry.target.classList.add('open');
      else if (!strip.querySelector('.open')) open(photos[1] || photos[0]);
    });
  }, { rootMargin: '-35% 0px -35% 0px' });
  photos.forEach(function (p) { seen.observe(p); });
})();

// ---------- Photo lightbox (photography page) ----------
(function () {
  var box = document.getElementById('lightbox');
  if (!box) return;
  var photos = Array.prototype.slice.call(document.querySelectorAll('.photo'));
  var img = box.querySelector('img');
  var cap = box.querySelector('.lightbox-caption');
  var current = 0;

  function show(i) {
    current = (i + photos.length) % photos.length;
    var p = photos[current];
    var thumb = p.querySelector('img');
    img.src = thumb.getAttribute('src');
    img.alt = thumb.getAttribute('alt');
    cap.innerHTML = '';
    var meta = document.createElement('small');
    meta.textContent = p.getAttribute('data-meta') || '';
    cap.appendChild(meta);
    cap.appendChild(document.createTextNode(p.getAttribute('data-caption') || thumb.alt));
  }

  photos.forEach(function (p, i) {
    p.addEventListener('click', function () {
      show(i);
      if (typeof box.showModal === 'function') box.showModal();
      else box.setAttribute('open', '');
    });
  });

  box.querySelector('[data-prev]').addEventListener('click', function () { show(current - 1); });
  box.querySelector('[data-next]').addEventListener('click', function () { show(current + 1); });
  box.querySelector('[data-close]').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
})();
