(function () {
  window.__site = true;
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Live clock, Bandung time (WIB, UTC+7) ---------- */
  var clocks = document.querySelectorAll('[data-clock]');
  function tick() {
    var t;
    try {
      t = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Jakarta' }).format(new Date());
    } catch (e) {
      var d = new Date(Date.now() + 7 * 3600e3), h = d.getUTCHours(), m = d.getUTCMinutes();
      t = ('0' + (h % 12 || 12)).slice(-2) + ':' + ('0' + m).slice(-2) + (h < 12 ? ' AM' : ' PM');
    }
    clocks.forEach(function (c) { c.textContent = t; });
  }
  if (clocks.length) { tick(); setInterval(tick, 15000); }

  /* ---------- Page transition: a panel slides across, then the page changes ---------- */
  if (!reduce) {
    root.classList.add('js');
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-t]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      root.classList.add('reset');           // park the panel on the left without animating
      void root.offsetWidth;
      root.classList.remove('reset', 'ready');
      root.classList.add('leave');           // slide it in to cover the screen
      setTimeout(function () { window.location.href = a.href; }, 560);
    });
    // Back/forward cache: make sure a restored page is not left covered.
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { root.classList.remove('leave'); root.classList.add('ready'); }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var rv = document.querySelectorAll('.rv');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Sticky top bar on case pages ---------- */
  var bar = document.querySelector('[data-bar]');
  var hero = document.querySelector('.hero');
  if (bar && hero) {
    var onScroll = function () { bar.classList.toggle('show', window.scrollY > hero.offsetHeight - 60); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Thumbnail loop on hover (mouse devices only) ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('.work .shots').forEach(function (box) {
      var imgs = box.querySelectorAll('img');
      if (imgs.length < 2) return;
      var i = 0, timer = null, card = box.closest('.work');
      function show(n) { imgs[i].classList.remove('on'); i = n; imgs[i].classList.add('on'); }
      card.addEventListener('mouseenter', function () {
        imgs.forEach(function (im) { im.loading = 'eager'; });
        clearInterval(timer);
        timer = setInterval(function () { show((i + 1) % imgs.length); }, 1500);
      });
      card.addEventListener('mouseleave', function () { clearInterval(timer); show(0); });
    });
  }

  /* ---------- Custom cursor ---------- */
  if (fine) {
    var cur = document.createElement('div');
    cur.className = 'cur';
    cur.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cur);
    root.classList.add('has-cur');
    document.addEventListener('mousemove', function (e) {
      cur.style.setProperty('--x', e.clientX + 'px');
      cur.style.setProperty('--y', e.clientY + 'px');
      var t = e.target.closest && e.target.closest('[data-cursor]');
      if (t) { cur.textContent = t.getAttribute('data-cursor'); cur.classList.add('on'); }
      else cur.classList.remove('on');
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
  }
})();
