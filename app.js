(function () {
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noMotion = false;

  // En-tête : ombre au défilement et menu sur téléphone
  var header = document.querySelector('.header');
  var onScroll = function () { if (header) header.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  var menuBtn = $('menuBtn');
  if (header && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = !header.classList.contains('open');
      header.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    all('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Réglages d'affichage : taille du texte, contraste, animations
  var prefsBtn = $('prefsBtn'), prefs = $('prefs');
  if (prefsBtn && prefs) {
    prefsBtn.addEventListener('click', function () {
      var open = prefs.hidden;
      prefs.hidden = !open;
      prefsBtn.setAttribute('aria-expanded', String(open));
    });
    var sizes = ['18px', '20px', '22px'], sizeBtns = all('[data-size]');
    sizeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        document.documentElement.style.fontSize = sizes[+b.getAttribute('data-size')];
        sizeBtns.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
    });
    $('hcBtn').addEventListener('click', function () {
      var on = !document.body.classList.contains('hc');
      document.body.classList.toggle('hc', on);
      this.setAttribute('aria-pressed', String(on));
      $('hcLabel').textContent = on ? 'activé' : 'désactivé';
    });
    $('motionBtn').addEventListener('click', function () {
      noMotion = !noMotion;
      document.body.classList.toggle('nomo', noMotion);
      this.setAttribute('aria-pressed', String(noMotion));
      $('motionLabel').textContent = noMotion ? 'désactivées' : 'activées';
    });
  }

  // Photos du haut de page qui se succèdent en fondu
  var slides = all('[data-slide]'), dots = all('[data-dot]');
  if (slides.length > 1) {
    var cur = 0, paused = false;
    var show = function (i) {
      cur = i;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-active', k === i);
        d.setAttribute('aria-current', String(k === i));
      });
    };
    var timer = null;
    var start = function () {
      clearInterval(timer);
      timer = setInterval(function () {
        if (!paused && !noMotion && !reduce) show((cur + 1) % slides.length);
      }, 6000);
    };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); start(); }); });
    var pauseBtn = $('pauseBtn');
    if (pauseBtn) pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Lecture' : 'Pause';
    });
    start();
  }

  // Onglets « Vous cherchez de l'aide pour… »
  var tabs = all('[role="tab"]'), panels = all('[role="tabpanel"]');
  var pick = function (k, focus) {
    tabs.forEach(function (t, j) {
      t.setAttribute('aria-selected', String(j === k));
      t.tabIndex = j === k ? 0 : -1;
    });
    panels.forEach(function (p, j) { p.hidden = j !== k; });
    if (focus) tabs[k].focus();
  };
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { pick(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') pick((k + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') pick((k - 1 + tabs.length) % tabs.length, true);
    });
  });

  // Simulateur de reste à charge
  var range = $('montant');
  if (range) {
    var fmt = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    range.addEventListener('input', function () {
      var a = +range.value;
      $('amountTxt').textContent = fmt(a);
      $('creditTxt').textContent = fmt(a / 2);
      $('resteTxt').textContent = fmt(a / 2);
    });
  }

  // « Vérifier mes droits »
  var qBtns = all('[data-q]');
  if (qBtns.length) {
    var ans = {};
    var update = function () {
      var ready = ans.age && ans.sit;
      $('droitsHint').hidden = !!ready;
      $('droitsList').hidden = !ready;
      if (!ready) return;
      var vis = {
        apa: ans.age === 'oui' && (ans.sit === 'autonomie' || ans.sit === 'handicap'),
        pch: ans.sit === 'handicap',
        retraite: ans.retraite === 'oui' && (ans.sit === 'hopital' || ans.sit === 'ponctuel'),
        mutuelle: ans.sit === 'hopital',
        credit: true
      };
      all('[data-aid]').forEach(function (li) { li.hidden = !vis[li.getAttribute('data-aid')]; });
    };
    qBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var q = b.getAttribute('data-q');
        ans[q] = b.getAttribute('data-v');
        all('[data-q="' + q + '"]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        update();
      });
    });
  }

  // Filtre des articles
  var filters = all('[data-filter]');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.getAttribute('data-filter');
      filters.forEach(function (o) { o.setAttribute('aria-pressed', String(o === f)); });
      all('[data-cat]').forEach(function (c) { c.hidden = cat !== 'tous' && c.getAttribute('data-cat') !== cat; });
    });
  });

  // « Postuler » choisit le poste dans le formulaire
  var poste = $('poste');
  all('[data-poste]').forEach(function (a) {
    a.addEventListener('click', function () { if (poste) poste.value = a.getAttribute('data-poste'); });
  });

  // Formulaire de contact pré-rempli selon le bouton cliqué (?besoin=...)
  var besoin = $('besoin');
  if (besoin) {
    var key = new URLSearchParams(window.location.search).get('besoin');
    var opt = key && besoin.querySelector('option[data-key="' + key + '"]');
    if (opt) opt.selected = true;
  }

  // Formulaires de la maquette : rien n'est envoyé, on affiche une confirmation
  all('form[data-mock-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = form.querySelector('.form-ok');
      form.reset();
      if (ok) {
        ok.hidden = false;
        ok.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  });
})();

// Mini-série : une seule vidéo à la fois
document.addEventListener('play', e => {
  document.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); });
}, true);
