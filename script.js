/* ==========================================================================
   Servicios Legales en Reynosa — «El expediente en equilibrio»
   JS propio, sin dependencias (Lenis opcional desde jsDelivr).
   ========================================================================== */

// Único lugar donde vive el número de WhatsApp (formato internacional, sin +).
const WHATSAPP = "528121794857";

(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var body = document.body;
  var html = document.documentElement;
  var vh = function () { return window.innerHeight; };
  var isDesk = function () { return window.innerWidth >= 1024; };

  /* ---------- WhatsApp: todos los CTA salen de la constante ---------- */
  function waUrl(msg) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg); }
  if (!WHATSAPP) {
    $$('[data-wa]').forEach(function (a) { a.style.display = 'none'; });
    var wf = $('#waFloat'); if (wf) wf.classList.add('hide');
    var sb = $('#fSubmit'); if (sb) sb.hidden = true;
  } else {
    $$('[data-wa]').forEach(function (a) {
      a.href = waUrl(a.getAttribute('data-msg') || 'Hola, quiero hablar con un abogado.');
      a.target = '_blank'; a.rel = 'noopener';
    });
    $$('[data-tel]').forEach(function (a) { a.href = 'tel:+' + WHATSAPP; });
  }

  /* ---------- Cargador ---------- */
  var loader = $('#loader');
  var ldNum = $('#ldNum');
  var opened = false;
  function openDoors() {
    if (opened) return; opened = true;
    if (loader) loader.classList.add('open');
    setTimeout(function () { body.classList.add('ready'); }, 250);
    setTimeout(function () { if (loader) loader.classList.add('gone'); }, 900);
  }
  (function runLoader() {
    if (!loader) { body.classList.add('ready'); return; }
    if (RM) { setTimeout(openDoors, 200); return; }
    var t0 = performance.now(), DUR = 1400;
    (function count(now) {
      var p = clamp((now - t0) / DUR);
      if (ldNum) ldNum.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(count);
      else { loader.classList.add('pulse'); setTimeout(openDoors, 280); }
    })(t0);
    setTimeout(openDoors, 2000);
  })();
  setTimeout(function () { body.classList.add('ready'); }, 2600);

  /* ---------- Revelados con IntersectionObserver + respaldo por geometría ---------- */
  var revealEls = $$('.reveal, .draw');
  function show(el) { el.classList.add('in'); }
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(show); }
  function geoReveal() {
    var h = vh();
    revealEls.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if ((r.top < h * 0.94 && r.bottom > 0) || r.bottom <= 0) show(el);
    });
  }
  var geoQueued = false;
  function queueGeo() {
    if (geoQueued) return; geoQueued = true;
    requestAnimationFrame(function () { geoQueued = false; geoReveal(); });
  }
  window.addEventListener('scroll', queueGeo, { passive: true });
  window.addEventListener('resize', queueGeo);
  setTimeout(geoReveal, 2000);
  setTimeout(geoReveal, 3800);
  window.addEventListener('load', function () { setTimeout(geoReveal, 400); });
  if (RM) revealEls.forEach(show);

  /* ---------- Scroll suave opcional (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !RM && FINE) {
    try { lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false }); } catch (e) { lenis = null; }
  }
  function scrollToEl(target) {
    if (lenis) lenis.scrollTo(target, { offset: -64, duration: 1.4 });
    else target.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var t = $(id);
    if (!t) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(t);
  });
  var toTop = $('#toTop');
  if (toTop) toTop.addEventListener('click', function () {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  });

  /* ---------- Menú móvil ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open'); html.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menú'); menu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = !menu.classList.contains('open');
      if (!open) { closeMenu(); return; }
      menu.classList.add('open'); html.classList.add('menu-open');
      burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Cerrar menú'); menu.setAttribute('aria-hidden', 'false');
      if (lenis) lenis.stop();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', function () { if (isDesk()) closeMenu(); });
  }

  /* ---------- Manifiesto: palabras ---------- */
  var mText = $('#manifestText');
  var mWords = [];
  if (mText && !RM) {
    var raw = mText.textContent.trim().split(/\s+/);
    mText.setAttribute('aria-label', mText.textContent.trim());
    mText.innerHTML = raw.map(function (w) {
      var clean = w.toLowerCase().replace(/[^a-záéíóúñ]/g, '');
      var am = (clean === 'preparación' || clean === 'documentos' || clean === 'abogado') ? ' am' : '';
      return '<span class="w' + am + '" aria-hidden="true">' + w + '</span>';
    }).join(' ');
    mWords = $$('.w', mText);
  }

  /* ---------- Elementos del scroll ---------- */
  var header = $('#header'), progress = $('#progress');
  var hero = $('#inicio'), heroText = $('#heroText'), statueWrap = $('#statueWrap');
  var manifest = $('#manifiesto');
  var cards = $$('[data-card]');
  var eye = $('#ojo'), iris = $('#iris');
  var eyeT = $$('.eye-t');
  var method = $('#metodo'), steps = $$('.step'), stepsBox = $('#steps'), lineFill = $('#lineFill'), bnTrack = $('#bnTrack');
  var scaleSec = $('#balanza'), viga = $('#viga'), platoL = $('#platoL'), platoR = $('#platoR');
  var loseLi = $$('#loseList li'), winLi = $$('#winList li'), scaleEnd = $('#scaleEnd'), scaleFig = $('.scale-fig');
  var frame = $('#frame'), cine = $('#cine');
  var band = $('.band'), bandTrack = $('#bandTrack');
  var wordmark = $('#wordmark');
  var mLit = -1, eyePh = -1, stepAct = -1, balP = 0, balVis = false, bandVis = false;
  var heroDone = false;

  if (!RM && winLi.length) winLi.forEach(function (li) { li.classList.remove('on'); });

  function secProgress(sec) {
    var r = sec.getBoundingClientRect();
    var span = r.height - vh();
    return { r: r, p: span > 0 ? clamp(-r.top / span) : 0 };
  }

  var lastY = -1, forceUpdate = true, vel = 0;

  function update(y) {
    var h = vh();

    // Cabecera + progreso
    header.classList.toggle('scrolled', y > 40);
    var maxS = Math.max(1, html.scrollHeight - h);
    progress.style.transform = 'scaleX(' + clamp(y / maxS).toFixed(4) + ')';

    // Hero: salida por scroll
    if (!RM && hero) {
      var hr = hero.getBoundingClientRect();
      var hp = clamp(-hr.top / (hr.height * 0.9));
      if (hp < 1 || !heroDone) {
        heroDone = hp >= 1;
        if (heroText) { heroText.style.transform = 'translate3d(0,' + (-hr.top * 0.4).toFixed(1) + 'px,0)'; heroText.style.opacity = (1 - clamp(hp * 1.25)).toFixed(3); }
        if (statueWrap) { statueWrap.style.transform = 'scale(' + (1 + 0.12 * hp).toFixed(4) + ')'; statueWrap.style.opacity = (1 - hp).toFixed(3); }
      }
    }

    // Manifiesto
    if (mWords.length && manifest) {
      var mp = secProgress(manifest).p;
      var n = Math.round(mp * mWords.length * 1.08);
      if (n !== mLit) {
        mLit = n;
        for (var i = 0; i < mWords.length; i++) mWords[i].classList.toggle('on', i < n);
      }
    }

    // Tarjetas carpeta
    if (cards.length && !RM) {
      for (var c = 0; c < cards.length; c++) {
        var card = cards[c];
        var cr = card.getBoundingClientRect();
        if (cr.bottom < -200 && c < cards.length - 1) { /* ya detrás: mantener último estado */ }
        var k = 0;
        var next = cards[c + 1];
        if (next) {
          var nr = next.getBoundingClientRect();
          var stickNext = 84 + (c + 1) * 14;
          k = 1 - clamp((nr.top - stickNext) / (h * 0.7));
        }
        var rot0 = parseFloat(getComputedStyle(card).getPropertyValue('--rot')) || 0;
        var rot = rot0 * (1 - clamp((h - cr.top) / (h * 0.55)));
        card.style.transform = 'rotate(' + rot.toFixed(3) + 'deg) scale(' + (1 - 0.05 * k).toFixed(4) + ')';
        var veil = card.firstElementChild && card.querySelector('.card-veil');
        if (veil) veil.style.opacity = (k * 0.6).toFixed(3);
      }
    }

    // Ojo vigilante
    if (eye && iris && !RM) {
      var ep = secProgress(eye).p;
      var rad = 7 + 71 * easeOut(clamp(ep / 0.7));
      iris.style.setProperty('--r', rad.toFixed(2) + '%');
      var ph = ep < 0.3 ? 0 : (ep < 0.65 ? 1 : 2);
      if (ph !== eyePh) { eyePh = ph; eyeT.forEach(function (t, i) { t.classList.toggle('on', i === ph); }); }
    }

    // Método
    if (method && steps.length) {
      var best = 0, bd = 1e9, target = h * 0.45;
      steps.forEach(function (s, i) {
        var sr = s.getBoundingClientRect();
        var d = Math.abs(sr.top + sr.height / 2 - target);
        if (d < bd) { bd = d; best = i; }
      });
      if (best !== stepAct) {
        stepAct = best;
        steps.forEach(function (s, i) { s.classList.toggle('act', i === best); });
        if (bnTrack) bnTrack.style.setProperty('--s', best);
      }
      if (stepsBox && lineFill) {
        var sbr = stepsBox.getBoundingClientRect();
        lineFill.style.transform = 'scaleY(' + clamp((h * 0.5 - sbr.top) / sbr.height).toFixed(4) + ')';
      }
    }

    // Balanza (progreso; el ángulo se aplica en el bucle continuo)
    if (scaleSec) {
      var sp = secProgress(scaleSec);
      balP = sp.p;
      balVis = sp.r.bottom > 0 && sp.r.top < h;
      if (!RM) {
        var cnt = Math.min(4, Math.floor(balP / 0.2));
        winLi.forEach(function (li, i) { li.classList.toggle('on', i < cnt); });
        loseLi.forEach(function (li, i) { li.classList.toggle('dim', i < cnt); });
        if (scaleEnd) scaleEnd.classList.toggle('show', balP > 0.9);
        if (scaleFig) scaleFig.classList.toggle('settled', balP > 0.8);
      }
    }

    // Ciudad Judicial: apertura cinematográfica
    if (frame && cine && !RM) {
      var fr = frame.getBoundingClientRect();
      var jp = clamp((h - fr.top) / (h * 0.9));
      var e1 = easeOut(clamp(jp / 0.8));
      cine.style.setProperty('--cx', (30 * (1 - e1)).toFixed(2) + '%');
      cine.style.setProperty('--sc', (1.28 - 0.28 * easeOut(jp)).toFixed(4));
      cine.style.setProperty('--tx', ((0.5 - jp) * 4).toFixed(2) + '%');
    }

    // Banda: visibilidad
    if (band) { var br = band.getBoundingClientRect(); bandVis = br.bottom > 0 && br.top < h; }

    // Wordmark del pie
    if (wordmark && !RM) {
      var wr = wordmark.parentElement.getBoundingClientRect();
      var wp = clamp((h - wr.top) / (h + wr.height));
      var over = wordmark.offsetWidth - wordmark.parentElement.clientWidth;
      wordmark.style.setProperty('--wx', (-wp * Math.max(0, over) * 1.0).toFixed(1) + 'px');
    }
  }

  /* ---------- Bucle continuo ---------- */
  var mouse = { x: -100, y: -100, nx: 0, ny: 0 };
  var cur = { x: -100, y: -100, nx: 0, ny: 0 };
  var cursorEl = $('#cursor');
  var depthEls = $$('[data-depth]');
  var bandPos = 0;

  function applyBalance(t) {
    if (!viga) return;
    var q = clamp(balP / 0.85);
    var osc = RM ? 0 : 0.6 * Math.sin(t / 6000 * Math.PI * 2);
    var a = RM ? 0 : (-13 * (1 - easeOut(q)) + 3 * Math.sin(q * 16) * Math.pow(1 - q, 2));
    a += osc;
    var rad = a * Math.PI / 180, R = 190;
    viga.setAttribute('transform', 'rotate(' + a.toFixed(3) + ' 300 84)');
    platoL.setAttribute('transform', 'translate(' + (300 - R * Math.cos(rad)).toFixed(2) + ' ' + (84 - R * Math.sin(rad)).toFixed(2) + ')');
    platoR.setAttribute('transform', 'translate(' + (300 + R * Math.cos(rad)).toFixed(2) + ' ' + (84 + R * Math.sin(rad)).toFixed(2) + ')');
  }
  applyBalance(0);

  function loop(t) {
    var y = window.scrollY || window.pageYOffset;
    if (lenis) lenis.raf(t);
    var dy = y - (lastY < 0 ? y : lastY);
    vel = lerp(vel, dy, 0.12);
    if (y !== lastY || forceUpdate) { update(y); lastY = y; forceUpdate = false; }

    if (!RM) {
      // Balanza: oscilación constante
      if (balVis) applyBalance(t);

      // Banda: velocidad + dirección según scroll
      if (bandTrack && bandVis) {
        if (!bandTrack.classList.contains('drive')) bandTrack.classList.add('drive');
        var w = bandTrack.children[0].offsetWidth || 1;
        var dir = vel < -0.2 ? -1 : 1;
        bandPos += dir * (1.1 + Math.abs(vel) * 0.45);
        var off = ((bandPos % w) + w) % w;
        var skew = clamp(vel * 0.35, -6, 6);
        bandTrack.style.transform = 'translate3d(' + (-off).toFixed(1) + 'px,0,0) skewX(' + (-skew).toFixed(2) + 'deg)';
      }

      // Cursor y parallax del puntero
      if (FINE) {
        cur.x = lerp(cur.x, mouse.x, 0.2); cur.y = lerp(cur.y, mouse.y, 0.2);
        if (cursorEl) cursorEl.style.transform = 'translate3d(' + cur.x.toFixed(1) + 'px,' + cur.y.toFixed(1) + 'px,0)';
        if (isDesk() && y < vh() * 1.2) {
          cur.nx = lerp(cur.nx, mouse.nx, 0.06); cur.ny = lerp(cur.ny, mouse.ny, 0.06);
          depthEls.forEach(function (el) {
            var d = parseFloat(el.getAttribute('data-depth')) || 0;
            el.style.transform = 'translate3d(' + (cur.nx * d).toFixed(2) + 'px,' + (cur.ny * d).toFixed(2) + 'px,0)';
          });
        }
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.addEventListener('resize', function () { forceUpdate = true; });

  /* ---------- Cursor, magnético y tilt ---------- */
  if (FINE && !RM) {
    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY;
      mouse.nx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ny = (e.clientY / window.innerHeight - 0.5) * 2;
      if (cursorEl) cursorEl.classList.add('on');
    }, { passive: true });
    document.addEventListener('mouseleave', function () { if (cursorEl) cursorEl.classList.remove('on'); });
    document.addEventListener('mouseover', function (e) {
      if (!cursorEl) return;
      var big = e.target.closest('[data-hover]');
      var btn = e.target.closest('a, button');
      cursorEl.classList.toggle('big', !!big && !btn);
      cursorEl.classList.toggle('amber', !!btn);
    });

    $$('.mag').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        el.style.transform = 'translate(' + (dx * 8).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });

    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (!isDesk() || e.pointerType === 'touch') return;
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (px * r.width).toFixed(0) + 'px');
        el.style.setProperty('--my', (py * r.height).toFixed(0) + 'px');
        el.style.transition = 'transform .12s linear';
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 10).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 10).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform .6s cubic-bezier(.2,.7,.1,1), opacity .9s ease';
        el.style.transform = '';
        setTimeout(function () { el.style.transition = ''; }, 650);
      });
    });
  }

  /* ---------- Brasas (canvas) ---------- */
  function embers(cv, nDesk, nMob) {
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var w = 0, h = 0, dpr = 1, ps = [], raf = 0, running = false, last = 0, visible = true;
    var cols = ['245,138,31', '227,178,122'];
    function mk(init) {
      return {
        x: Math.random() * w, y: init ? Math.random() * h : h + 10,
        r: 0.6 + Math.random() * 1.6, v: 8 + Math.random() * 22, ph: Math.random() * 6.28,
        fr: 0.5 + Math.random() * 1.2, amp: 6 + Math.random() * 16, c: cols[Math.random() < 0.65 ? 0 : 1]
      };
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = w < 700 ? nMob : nDesk;
      ps = []; for (var i = 0; i < n; i++) ps.push(mk(true));
    }
    function draw(t, dt) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        p.y -= p.v * dt;
        if (p.y < -10) { ps[i] = p = mk(false); }
        var x = p.x + Math.sin(t * 0.001 * p.fr + p.ph) * p.amp;
        var a = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.002 * p.fr + p.ph));
        ctx.fillStyle = 'rgba(' + p.c + ',' + (a * 0.14).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, p.y, p.r * 3.2, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    function step(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      draw(t, dt);
      raf = requestAnimationFrame(step);
    }
    function start() { if (running || RM) return; running = true; last = performance.now(); raf = requestAnimationFrame(step); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size();
    if (RM) { draw(1000, 0); } else {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !document.hidden) start(); else stop(); }, { threshold: 0 }).observe(cv);
      } else start();
      document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (visible) start(); });
    }
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (RM) draw(1000, 0); }, 200); });
  }
  embers($('#brasas'), 80, 36);
  embers($('#brasas2'), 40, 18);

  /* ---------- Preguntas frecuentes ---------- */
  var qas = $$('.qa');
  qas.forEach(function (qa) {
    var btn = $('.q', qa);
    btn.addEventListener('click', function () {
      var open = !qa.classList.contains('open');
      qas.forEach(function (o) { o.classList.remove('open'); $('.q', o).setAttribute('aria-expanded', 'false'); });
      if (open) { qa.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  if (qas[0] && !RM) { qas[0].classList.add('open'); $('.q', qas[0]).setAttribute('aria-expanded', 'true'); }
  if (RM) qas.forEach(function (qa) { $('.q', qa).setAttribute('aria-expanded', 'true'); });

  /* ---------- Formulario → WhatsApp ---------- */
  var form = $('#form');
  if (form) {
    var errs = {
      nombre: 'Cuéntanos cómo te llamas.',
      tipo: 'Elige el tipo de caso.',
      caso: 'Escribe brevemente qué está pasando.'
    };
    $$('.f', form).forEach(function (f) {
      var m = document.createElement('span'); m.className = 'msg'; m.setAttribute('role', 'alert'); f.appendChild(m);
      var field = $('input, select, textarea', f);
      field.addEventListener('input', function () { f.classList.remove('err'); });
      field.addEventListener('change', function () { f.classList.remove('err'); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      $$('.f', form).forEach(function (f) {
        var field = $('input, select, textarea', f);
        var bad = !field.value.trim();
        f.classList.toggle('err', bad);
        if (bad) { $('.msg', f).textContent = errs[field.name] || 'Este campo es necesario.'; if (!firstBad) firstBad = field; }
      });
      if (firstBad) { firstBad.focus(); return; }
      if (!WHATSAPP) return;
      var nombre = form.nombre.value.trim(), tipo = form.tipo.value, caso = form.caso.value.trim();
      var url = waUrl('Hola, soy ' + nombre + '. Me interesa: ' + tipo + '. Mi caso: ' + caso);
      var win = window.open(url, '_blank', 'noopener');
      if (!win) window.location.href = url;
      var st = $('#stamp');
      if (st) { st.classList.remove('show'); void st.offsetWidth; st.classList.add('show'); setTimeout(function () { st.classList.remove('show'); form.reset(); }, 4200); }
    });
  }

  /* ---------- Globo del WhatsApp flotante ---------- */
  var waF = $('#waFloat');
  if (waF && isDesk() && !RM) {
    setTimeout(function () { waF.classList.add('bubble'); }, 4000);
    setTimeout(function () { waF.classList.remove('bubble'); }, 12000);
  }

  /* ---------- Inicio ---------- */
  update(window.scrollY || 0);
  geoReveal();
})();
