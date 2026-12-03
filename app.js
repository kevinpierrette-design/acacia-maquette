(function () {
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var root = $('top');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noMotion = false;

  // Menu sur téléphone
  var header = document.querySelector('.site-header'), menuBtn = $('menuBtn');
  if (header && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = !header.classList.contains('open');
      header.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    all('#site-nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Panneau « Affichage » (taille du texte, contraste, animations)
  var prefsBtn = $('prefsBtn'), prefs = $('prefs');
  if (prefsBtn && prefs) {
    prefsBtn.addEventListener('click', function () {
      var open = prefs.hidden;
      prefs.hidden = !open;
      prefsBtn.setAttribute('aria-expanded', String(open));
    });
    var sizes = [18, 20.5, 23], sizeBtns = all('[data-size]');
    sizeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        root.style.fontSize = sizes[+b.getAttribute('data-size')] + 'px';
        sizeBtns.forEach(function (o) {
          var on = o === b;
          o.setAttribute('aria-pressed', String(on));
          o.style.background = on ? '#196974' : '#FFFFFF';
          o.style.color = on ? '#FFFFFF' : '#0E4A52';
        });
      });
    });
    var hc = false;
    $('hcBtn').addEventListener('click', function () {
      hc = !hc;
      root.style.setProperty('--ink', hc ? '#000000' : '#263D42');
      root.style.setProperty('--line', hc ? '#0E4A52' : 'transparent');
      this.setAttribute('aria-pressed', String(hc));
      $('hcLabel').textContent = hc ? 'activé' : 'désactivé';
    });
    $('motionBtn').addEventListener('click', function () {
      noMotion = !noMotion;
      root.classList.toggle('nomo', noMotion);
      this.setAttribute('aria-pressed', String(noMotion));
      $('motionLabel').textContent = noMotion ? 'désactivées' : 'activées';
    });
  }

  // Diaporama du haut de page (accueil)
  var slides = all('[data-slide]'), dots = all('[data-dot]');
  if (slides.length) {
    var cur = 0, paused = false;
    var show = function (i) {
      cur = i;
      slides.forEach(function (s, k) { s.hidden = k !== i; });
      dots.forEach(function (d, k) {
        var on = k === i, bar = d.firstElementChild;
        d.setAttribute('aria-current', String(on));
        bar.style.width = on ? '34px' : '10px';
        bar.style.background = on ? '#F4B9A4' : 'rgba(255,255,255,0.55)';
      });
    };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    $('pauseBtn').addEventListener('click', function () {
      paused = !paused;
      this.textContent = paused ? 'Lecture' : 'Pause';
    });
    setInterval(function () {
      if (!paused && !noMotion && !reduce) show((cur + 1) % slides.length);
    }, 5000);
  }

  // « Vous cherchez de l'aide pour… » (accueil)
  var needBtns = all('[data-need]'), panels = all('[data-panel]');
  needBtns.forEach(function (b, k) {
    b.addEventListener('click', function () {
      needBtns.forEach(function (o, j) {
        var on = j === k;
        o.setAttribute('aria-pressed', String(on));
        o.style.background = on ? '#196974' : '#FFFFFF';
        o.style.color = on ? '#FFFFFF' : '#0E4A52';
        o.style.borderColor = on ? '#196974' : '#D5E5E3';
        o.style.transform = on ? 'translateX(8px)' : 'none';
        o.querySelector('.need-ic').style.background = on ? 'rgba(255,255,255,0.16)' : '#E3F1F0';
      });
      panels.forEach(function (p, j) { p.hidden = j !== k; });
    });
  });

  // Calculateur de reste à charge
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

  // Avis (accueil)
  var revs = all('[data-rev]');
  if (revs.length) {
    var r = 0;
    var showRev = function (i) {
      r = (i + revs.length) % revs.length;
      revs.forEach(function (f, k) { f.hidden = k !== r; });
      $('revPos').textContent = (r + 1) + ' / ' + revs.length;
    };
    $('prevRev').addEventListener('click', function () { showRev(r - 1); });
    $('nextRev').addEventListener('click', function () { showRev(r + 1); });
  }

  // Questions fréquentes
  var items = all('[data-faq]'), open = 0;
  items.forEach(function (it, k) {
    it.querySelector('button').addEventListener('click', function () {
      open = open === k ? -1 : k;
      items.forEach(function (x, j) {
        var on = j === open, sign = x.querySelector('.faq-sign');
        x.style.background = on ? '#E3F1F0' : '#F7F3ED';
        x.querySelector('button').setAttribute('aria-expanded', String(on));
        sign.textContent = on ? '−' : '+';
        sign.style.background = on ? '#196974' : '#FFFFFF';
        sign.style.color = on ? '#FFFFFF' : '#196974';
        x.querySelector('.faq-a').hidden = !on;
      });
    });
  });

  // « Vérifier mes droits » (page Aides financières)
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
        all('[data-q="' + q + '"]').forEach(function (o) {
          var on = o === b;
          o.setAttribute('aria-pressed', String(on));
          o.style.background = on ? '#196974' : '#FFFFFF';
          o.style.color = on ? '#FFFFFF' : '#0E4A52';
          o.style.borderColor = on ? '#196974' : '#D5E5E3';
        });
        update();
      });
    });
  }

  // Filtre des articles (page Conseils)
  var filters = all('[data-filter]');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.getAttribute('data-filter');
      filters.forEach(function (o) {
        var on = o === f;
        o.setAttribute('aria-pressed', String(on));
        o.style.background = on ? '#196974' : '#FFFFFF';
        o.style.color = on ? '#FFFFFF' : '#0E4A52';
        o.style.borderColor = on ? '#196974' : '#D5E5E3';
      });
      all('[data-cat]').forEach(function (c) { c.hidden = cat !== 'tous' && c.getAttribute('data-cat') !== cat; });
    });
  });

  // Bouton « Postuler » : choisit le poste dans le formulaire (page Recrutement)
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
      if (ok) { ok.hidden = false; ok.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
      form.reset();
      if (besoin && form.contains(besoin)) besoin.selectedIndex = 0;
    });
  });
})();
