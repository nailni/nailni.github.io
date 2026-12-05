/* Nail Ni Manicure — небольшой скрипт сайта */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* Год в подвале */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* Тень у шапки при прокрутке */
  var header = document.getElementById('header');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Видео: играют, только когда видны на экране ---------- */
  var videos = Array.prototype.slice.call(document.querySelectorAll('.js-video'));

  function setButton(video, playing) {
    var btn = video.parentElement.querySelector('.js-video-toggle');
    if (!btn) return;
    btn.classList.toggle('is-paused', !playing);
    btn.setAttribute('aria-label', playing ? 'Остановить видео' : 'Включить видео');
  }

  function tryPlay(video) {
    video.muted = true;
    var p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () { setButton(video, false); });
    }
  }

  videos.forEach(function (video) {
    video.muted = true;
    setButton(video, false);
    video.addEventListener('play', function () { setButton(video, true); });
    video.addEventListener('pause', function () { setButton(video, false); });

    var btn = video.parentElement.querySelector('.js-video-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        if (video.paused) {
          video.dataset.userPaused = '';
          tryPlay(video);
        } else {
          video.dataset.userPaused = '1';
          video.pause();
        }
      });
    }
  });

  if (!reduceMotion) {
    if (hasIO) {
      var videoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var video = entry.target;
          if (entry.isIntersecting) {
            if (video.dataset.userPaused !== '1') tryPlay(video);
          } else if (!video.paused) {
            video.pause();
          }
        });
      }, { threshold: 0.35 });
      videos.forEach(function (v) { videoObserver.observe(v); });
    } else {
      videos.forEach(tryPlay);
    }
  }

  /* ---------- Плавающая кнопка «Записаться» на телефоне ---------- */
  var sticky = document.getElementById('sticky-cta');
  var heroCta = document.getElementById('hero-cta');
  var contacts = document.getElementById('contacts');
  if (sticky && heroCta && contacts && hasIO) {
    var stickyLink = sticky.querySelector('a');
    var heroVisible = true;
    var contactsVisible = false;

    function updateSticky() {
      var pastHero = heroCta.getBoundingClientRect().bottom < 0;
      var show = !heroVisible && !contactsVisible && pastHero;
      sticky.classList.toggle('is-visible', show);
      if (stickyLink) stickyLink.tabIndex = show ? 0 : -1;
    }

    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      updateSticky();
    }).observe(heroCta);

    new IntersectionObserver(function (entries) {
      contactsVisible = entries[0].isIntersecting;
      updateSticky();
    }, { rootMargin: '0px 0px -10% 0px' }).observe(contacts);
  }

  /* ---------- Плавное появление блоков при прокрутке ---------- */
  if (!reduceMotion && hasIO) {
    var items = document.querySelectorAll(
      '.section__head, .price-card, .price-list, .free-card, .work, .step, .contacts__text, .contacts__list'
    );
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    Array.prototype.forEach.call(items, function (el, i) {
      el.classList.add('reveal');
      // лёгкая «лесенка» для карточек в одном ряду
      var siblings = el.parentElement ? el.parentElement.children : [];
      var index = Array.prototype.indexOf.call(siblings, el);
      if (index > 0) el.style.transitionDelay = Math.min(index, 4) * 70 + 'ms';
      revealObserver.observe(el);
    });
  }
})();
