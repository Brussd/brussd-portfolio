/* brussd: optional effects on top of the finished page.
   Without this file every page is complete and usable. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var lenis = null;

  /* ---------- 1. Smooth wheel scrolling (mouse devices only) ---------- */
  var ua = navigator.userAgent;
  var safari = /Safari/.test(ua) && !/Chrome|Chromium|Android/.test(ua);
  var viewer = document.querySelector('.lb');
  var panel = document.querySelector('.panel');

  var wantsSmooth = function () { return fine.matches && !reduced.matches && !safari; };

  var startSmooth = function () {
    if (lenis || !window.Lenis || !wantsSmooth()) return;
    lenis = new window.Lenis({ autoRaf: true });
    if (viewer && viewer.open) lenis.stop();
  };

  var syncSmooth = function () {
    if (!wantsSmooth()) {
      if (lenis) lenis.destroy();
      lenis = null;
    } else if (window.Lenis) {
      startSmooth();
    } else if (!document.querySelector('script[data-lenis]')) {
      var script = document.createElement('script');
      script.src = 'assets/vendor/lenis-1.3.30.min.js';
      script.setAttribute('data-lenis', '');
      script.onload = startSmooth;
      document.head.append(script);
    }
  };

  /* Scrolling areas inside the page keep their own native scroll. */
  if (panel) panel.setAttribute('data-lenis-prevent', '');
  if (viewer) {
    viewer.setAttribute('data-lenis-prevent', '');
    new MutationObserver(function () {
      if (lenis) lenis[viewer.open ? 'stop' : 'start']();
    }).observe(viewer, { attributes: true, attributeFilter: ['open'] });
  }

  /* A scrolling key ends the glide, then the browser handles the key as usual. */
  var SCROLL_KEYS = ['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'];
  window.addEventListener('keydown', function (e) {
    if (lenis && lenis.isScrolling === 'smooth' && SCROLL_KEYS.indexOf(e.key) !== -1) lenis.reset();
  }, true);

  /* Links to the top of the page scroll up without leaving #top in the address bar. */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest('a[href="#top"]');
    var top = link && document.getElementById('top');
    if (!top) return;
    e.preventDefault();
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    if (!top.hasAttribute('tabindex')) {
      top.setAttribute('tabindex', '-1');
      top.setAttribute('data-jumped', '');
      top.addEventListener('blur', function () {
        top.removeAttribute('tabindex');
        top.removeAttribute('data-jumped');
      }, { once: true });
    }
    top.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
  });

  /* Same-page links glide to their target and move keyboard focus there. */
  document.addEventListener('click', function (e) {
    if (!lenis || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest('a[href^="#"]');
    var id = link && link.getAttribute('href').slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
      target.setAttribute('data-jumped', '');
      target.addEventListener('blur', function () {
        target.removeAttribute('tabindex');
        target.removeAttribute('data-jumped');
      }, { once: true });
    }
    target.focus({ preventScroll: true });
    lenis.scrollTo(target);
  });

  /* ---------- 2. Section markers on the right edge ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  var header = document.querySelector('.site-header');
  if (header && sections.length > 1) {
    var rail = document.createElement('nav');
    rail.className = 'markers';
    rail.setAttribute('aria-label', 'Page sections');
    var markers = sections.map(function (section, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'marker';
      button.setAttribute('aria-label', section.dataset.section);
      var name = document.createElement('span');
      name.className = 'tag';
      name.setAttribute('aria-hidden', 'true');
      name.textContent = section.dataset.section;
      button.append(name);
      button.addEventListener('click', function () {
        /* The first marker goes to the very top, header included. */
        var target = index ? section : document.body;
        button.classList.remove('is-dismissed');
        if (lenis) lenis.scrollTo(target);
        else target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
      });
      /* Escape hides the name tag without moving focus. */
      button.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') button.classList.add('is-dismissed');
      });
      ['blur', 'pointerleave'].forEach(function (type) {
        button.addEventListener(type, function () { button.classList.remove('is-dismissed'); });
      });
      rail.append(button);
      return button;
    });
    header.after(rail);

    var markQueued = false;
    var mark = function () {
      markQueued = false;
      var line = window.innerHeight * 0.4;
      var current = 0;
      sections.forEach(function (section, index) {
        if (section.getBoundingClientRect().top <= line) current = index;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = sections.length - 1;
      }
      markers.forEach(function (button, index) {
        if (index === current) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
    };
    var queueMark = function () {
      if (!markQueued) {
        markQueued = true;
        window.requestAnimationFrame(mark);
      }
    };
    window.addEventListener('scroll', queueMark, { passive: true });
    window.addEventListener('resize', queueMark);
    mark();
  }

  /* ---------- 3 + 4. Wipe-in reveals and staggered cards ---------- */
  /* One observer and one animation per element, so no two effects can fight.
     The header is never touched. On a page open (html.fx, set by the inline script in <head>) the
     top block plays a CSS-only animation; whatever else is on screen is played here, in reading
     order, after it. Keep these lists in step with the html.fx rule in styles.css. */
  var REVEALS = {
    'rv-x': '.work-head h2, .section-head > .tag, .section-title, .about-copy > .tag, .about-copy > .tags, ' +
      '.contact-copy > .tag, .contact-copy > h2, .featured-head > .tag, .featured-head > h2, .group-head, .cta-row h2',
    'rv-y': '.project-copy, .flow, .project-shot, .featured-shot, .featured-head > p, .about .portrait, .about-copy > p, .contact-copy > p, .contact-side, .work-head p, .gallery-note, .cta-row .btn, .automations-note',
    'rv-card': '.cards > .card, .rows > .work-row, .branches > li'
  };
  var root = document.documentElement;
  var observer = null;
  var waiting = [];

  var settle = function (node) {
    node.classList.remove('rv', 'rv-in', 'rv-open', 'rv-x', 'rv-y', 'rv-card');
    node.style.removeProperty('--rv-delay');
  };
  var reveal = function (node, delay) {
    observer.unobserve(node);
    node.style.setProperty('--rv-delay', delay + 'ms');
    node.classList.add('rv-in');
  };

  var startReveals = function () {
    var opening = root.classList.contains('fx-hold');
    if (reduced.matches || !('IntersectionObserver' in window)) {
      root.classList.remove('fx', 'fx-hold');
      return;
    }
    observer = new IntersectionObserver(function (entries) {
      var card = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var isCard = entry.target.classList.contains('rv-card');
        reveal(entry.target, isCard ? Math.min(card++ * 60, 600) : 0);
      });
    }, { threshold: 0.15 });

    /* Opening a #link: the hero is off screen, so start at once. Otherwise follow the hero. */
    var played = 0;
    var base = window.location.hash ? 0 : 350;
    var kinds = Object.keys(REVEALS);
    document.querySelectorAll(kinds.map(function (kind) { return REVEALS[kind]; }).join(',')).forEach(function (node) {
      var kind = kinds.filter(function (k) { return node.matches(REVEALS[k]); })[0];
      var box = node.getBoundingClientRect();
      if (box.top < window.innerHeight) {
        /* On screen: play it on a page open, otherwise (reload, back) leave it as it is. */
        if (opening && box.bottom > 0) {
          node.classList.add('rv', kind, 'rv-in', 'rv-open');
          node.style.setProperty('--rv-delay', Math.min(base + played++ * 90, 1100) + 'ms');
        }
        return;
      }
      node.classList.add('rv', kind);
      waiting.push(node);
      observer.observe(node);
    });
    /* Same frame as the classes above, so nothing flashes. html.fx stays: the top block is still animating. */
    root.classList.remove('fx-hold');
  };

  var showAll = function () {
    if (observer) observer.disconnect();
    document.querySelectorAll('.rv').forEach(settle);
    waiting = [];
  };

  document.addEventListener('animationend', function (e) {
    if (e.target.classList.contains('rv-in')) settle(e.target);
  });
  /* Keyboard focus never lands on something still hidden. */
  document.addEventListener('focusin', function (e) {
    var hidden = e.target.closest('.rv:not(.rv-in)');
    if (hidden) {
      observer.unobserve(hidden);
      settle(hidden);
    }
  });
  window.addEventListener('beforeprint', showAll);
  reduced.addEventListener('change', function () { if (reduced.matches) showAll(); });

  /* A page open without a #link starts at once. A #link, reload or back waits for load, so the
     scroll position is already in place. */
  var whenReady = function () { window.requestAnimationFrame(startReveals); };
  if (root.classList.contains('fx-hold') && !window.location.hash) startReveals();
  else if (document.readyState === 'complete') whenReady();
  else window.addEventListener('load', whenReady, { once: true });

  /* ---------- 5. Dots light up around the pointer (mouse devices only) ---------- */
  var page = document.querySelector('.page');
  if (page) {
    var DARK = '.contact, .featured, .project-dark, .cta-band';
    var spot = document.createElement('span');
    spot.className = 'spot';
    spot.setAttribute('aria-hidden', 'true');
    page.classList.add('has-spot');
    document.querySelectorAll(DARK).forEach(function (node) { node.classList.add('has-spot'); });

    var pointer = null;
    var spotQueued = false;
    var drawSpot = function () {
      spotQueued = false;
      if (!pointer) {
        spot.remove();
        return;
      }
      var under = document.elementFromPoint(pointer.x, pointer.y);
      if (!under) return;
      var host = under.closest(DARK) || page;
      if (spot.parentNode !== host) host.append(spot);
      var box = host.getBoundingClientRect();
      var left = Math.round(pointer.x - box.left) - host.clientLeft - 70;
      var top = Math.round(pointer.y - box.top) - host.clientTop - 70;
      /* Shift the patch's own dots so they sit exactly on the dots underneath. */
      var grid = host === page ? 14 : 6;
      spot.style.setProperty('--x', left + 'px');
      spot.style.setProperty('--y', top + 'px');
      spot.style.setProperty('--gx', -(left % grid) + 'px');
      spot.style.setProperty('--gy', -(top % grid) + 'px');
    };
    var queueSpot = function () {
      if (!spotQueued) {
        spotQueued = true;
        window.requestAnimationFrame(drawSpot);
      }
    };
    var dropSpot = function () {
      pointer = null;
      queueSpot();
    };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !fine.matches || reduced.matches) return;
      pointer = { x: e.clientX, y: e.clientY };
      queueSpot();
    }, { passive: true });
    window.addEventListener('scroll', function () { if (pointer) queueSpot(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', dropSpot);
    reduced.addEventListener('change', dropSpot);
    fine.addEventListener('change', dropSpot);
  }

  fine.addEventListener('change', syncSmooth);
  reduced.addEventListener('change', syncSmooth);
  syncSmooth();
})();
