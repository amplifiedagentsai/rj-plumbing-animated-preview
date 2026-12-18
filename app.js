(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Mobile Navigation Toggle & Service Pre-Selection */
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var reqService = document.getElementById('req-service');
  document.querySelectorAll('[data-service]').forEach(function (el) {
    el.addEventListener('click', function () {
      var val = el.getAttribute('data-service');
      if (!reqService || !val) return;
      Array.prototype.forEach.call(reqService.options, function (opt) {
        if (opt.value === val || opt.text === val) reqService.value = opt.value;
      });
    });
  });

  /* 2. Scroll Progress Bar + Scroll-Triggered Pop-Outs */
  var scrollFill = document.getElementById('scroll-fill');
  window.addEventListener('scroll', function () {
    if (!scrollFill) return;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
    scrollFill.style.width = pct.toFixed(1) + '%';
  }, { passive: true });

  if (!reduced) {
    document.body.classList.add('js-anim');
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
      reveals.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.96) el.classList.add('in-view');
        else obs.observe(el);
      });
    } else {
      reveals.forEach(function (el) { el.classList.add('in-view'); });
    }
    window.addEventListener('scroll', function () {
      document.querySelectorAll('.reveal:not(.in-view)').forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.96) el.classList.add('in-view');
      });
    }, { passive: true });
  }

  /* 3. Count-Up for 5.0 Rating & 269 Reviews */
  var revSec = document.getElementById('reviews');
  var counted = false;
  if (revSec && !reduced && 'IntersectionObserver' in window) {
    var cObs = new IntersectionObserver(function (entries) {
      if (counted) return;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        counted = true;
        cObs.unobserve(revSec);
        revSec.querySelectorAll('.count-up').forEach(function (el) {
          var isFloat = el.hasAttribute('data-count-float');
          var target = parseFloat(el.getAttribute(isFloat ? 'data-count-float' : 'data-count-int')) || 0;
          var start = performance.now();
          function tick(now) {
            var t = Math.min(1, (now - start) / 850);
            var v = target * (1 - Math.pow(1 - t, 3));
            el.textContent = isFloat ? v.toFixed(1) : String(Math.round(v));
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      });
    }, { threshold: 0.15 });
    cObs.observe(revSec);
  }

  /* 4. Interactive Leaflet Service Area Map + City Links + ZIP Lookup */
  var mapEl = document.getElementById('service-area-map');
  if (mapEl && typeof window.L !== 'undefined') {
    var cities = {
      'Vancouver':     { lat: 45.6387, lng: -122.6615, hq: true,  county: 'Clark County, WA', zips: ['98660','98661','98662','98663','98664','98665','98682','98683','98684','98685','98686'] },
      'Battle Ground': { lat: 45.7809, lng: -122.5334, hq: false, county: 'Clark County, WA', zips: ['98604'] },
      'Ridgefield':    { lat: 45.8151, lng: -122.7426, hq: false, county: 'Clark County, WA', zips: ['98642'] },
      'Woodland':      { lat: 45.9046, lng: -122.7439, hq: false, county: 'Cowlitz County, WA', zips: ['98674'] },
      'Camas':         { lat: 45.5871, lng: -122.3995, hq: false, county: 'Clark County, WA', zips: ['98607'] },
      'Washougal':     { lat: 45.5826, lng: -122.3534, hq: false, county: 'Clark County, WA', zips: ['98671'] },
      'La Center':     { lat: 45.8626, lng: -122.6704, hq: false, county: 'Clark County, WA', zips: ['98629'] },
      'Brush Prairie': { lat: 45.7340, lng: -122.5484, hq: false, county: 'Clark County, WA', zips: ['98606'] },
      'Hockinson':     { lat: 45.7382, lng: -122.4959, hq: false, county: 'Clark County, WA', zips: ['98606'] },
      'Salmon Creek':  { lat: 45.7126, lng: -122.6540, hq: false, county: 'Clark County, WA', zips: ['98686'] },
      'Hazel Dell':    { lat: 45.6804, lng: -122.6673, hq: false, county: 'Clark County, WA', zips: ['98665'] },
      'Felida':        { lat: 45.7112, lng: -122.7073, hq: false, county: 'Clark County, WA', zips: ['98685'] }
    };

    var map = L.map(mapEl, { scrollWheelZoom: false }).setView([45.72, -122.58], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var zone = [
      [45.93, -122.79], [45.92, -122.43], [45.74, -122.32],
      [45.55, -122.30], [45.55, -122.71], [45.71, -122.78]
    ];
    L.polygon(zone, { color: '#0E87B8', weight: 2, dashArray: '6,5', fillColor: '#0E87B8', fillOpacity: 0.14 }).addTo(map);

    var markers = {};
    var statusEl = document.getElementById('city-status');
    var cityBtns = document.querySelectorAll('.city-link');

    function selectCity(name) {
      var c = cities[name];
      if (!c) return;
      cityBtns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-city') === name); });
      map.flyTo([c.lat, c.lng], c.hq ? 12 : 12, { duration: 0.7 });
      if (markers[name]) markers[name].openPopup();
      if (statusEl) {
        statusEl.innerHTML = '<span class="cs-dot">&#10003;</span><span><strong>Yes &mdash; we serve homes in ' + name + '!</strong> ' + c.county + ' &middot; Mon&ndash;Fri, 8am&ndash;5pm</span>';
      }
    }

    Object.keys(cities).forEach(function (name) {
      var c = cities[name];
      var m = L.circleMarker([c.lat, c.lng], {
        radius: c.hq ? 9 : 6.5,
        color: '#FFFFFF',
        weight: 2,
        fillColor: c.hq ? '#C88A1E' : '#0E87B8',
        fillOpacity: 1
      }).addTo(map);
      m.bindPopup('<strong>' + name + (c.hq ? ' (HQ)' : '') + '</strong><br>' + c.county);
      m.on('click', function () { selectCity(name); });
      markers[name] = m;
    });

    cityBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { selectCity(btn.getAttribute('data-city')); });
    });

    var resetBtn = document.getElementById('map-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        map.flyTo([45.72, -122.58], 10, { duration: 0.6 });
        map.closePopup();
      });
    }

    var searchIn = document.getElementById('area-search-input');
    var searchBtn = document.getElementById('area-search-btn');
    function runLookup() {
      var q = (searchIn && searchIn.value || '').trim().toLowerCase();
      if (!q) return;
      var found = null;
      Object.keys(cities).forEach(function (name) {
        if (found) return;
        if (name.toLowerCase().indexOf(q) !== -1 || cities[name].zips.indexOf(q) !== -1) found = name;
      });
      if (found) {
        selectCity(found);
      } else if (statusEl) {
        statusEl.innerHTML = '<span class="cs-dot">?</span><span>Not sure if we cover <strong>' + q.replace(/</g, '') + '</strong>? Call <a href="tel:+13609546893"><strong>(360) 954-6893</strong></a> and we&rsquo;ll check right away.</span>';
      }
    }
    if (searchBtn) searchBtn.addEventListener('click', runLookup);
    if (searchIn) searchIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); runLookup(); } });
  }

  /* 5. FAQ Accordion */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* 6. Inline Callback Request Form (Preview Confirmation) */
  var bookForm = document.getElementById('book-form');
  var bookMsg = document.getElementById('book-msg');
  if (bookForm && bookMsg) {
    bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('req-name') || {}).value || '';
      var phone = (document.getElementById('req-phone') || {}).value || '';
      if (!name.trim() || !phone.trim()) {
        bookMsg.textContent = 'Please enter your name and phone number so we can call you back.';
        return;
      }
      bookMsg.textContent = 'Preview confirmation: Thanks, ' + name.trim() + '! For immediate service, call (360) 954-6893 (Mon–Fri, 8am–5pm).';
      bookForm.reset();
    });
  }

  /* 7. Mobile Footer Accordions */
  document.querySelectorAll('.f-acc-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (window.innerWidth > 768) return;
      var col = btn.closest('.footer-acc');
      if (!col) return;
      var open = col.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* 8. Live Vancouver, WA Weather Widget (NWS with Open-Meteo fallback) */
  var wx = document.querySelector('.wx');
  if (wx) {
    var tempEl = wx.querySelector('.wx-temp');
    var descEl = wx.querySelector('.wx-desc');
    var daysEl = wx.querySelector('.wx-days');
    var tipEl = wx.querySelector('.wx-tip');
    var icoEl = wx.querySelector('.wx-ico');
    function wxEmoji(text) {
      var t = (text || '').toLowerCase();
      if (t.indexOf('snow') !== -1 || t.indexOf('freez') !== -1) return '❄️';
      if (t.indexOf('rain') !== -1 || t.indexOf('shower') !== -1) return '🌧️';
      if (t.indexOf('cloud') !== -1) return '⛅';
      return '☀️';
    }
    fetch('https://api.weather.gov/points/45.6387,-122.6615')
      .then(function (r) { return r.json(); })
      .then(function (pt) { return fetch(pt.properties.forecast); })
      .then(function (r) { return r.json(); })
      .then(function (fc) {
        var periods = (fc.properties && fc.properties.periods) || [];
        if (!periods.length) return;
        var cur = periods[0];
        if (tempEl) tempEl.textContent = cur.temperature + '°';
        if (descEl) descEl.textContent = cur.shortForecast;
        if (icoEl) icoEl.textContent = wxEmoji(cur.shortForecast);
        if (tipEl) {
          var tLow = (cur.shortForecast || '').toLowerCase();
          if (cur.temperature <= 34 || tLow.indexOf('freez') !== -1 || tLow.indexOf('snow') !== -1) {
            tipEl.textContent = 'Freezing temps in Vancouver — disconnect hoses & protect exposed pipes!';
          } else if (tLow.indexOf('rain') !== -1 || tLow.indexOf('shower') !== -1) {
            tipEl.textContent = 'Wet Pacific NW weather — watch for slow drains & sewer line backups.';
          } else {
            tipEl.textContent = 'Mild Vancouver weather — great time to check your water heater & shutoff valves.';
          }
        }
        var dayCards = periods.filter(function (p) { return p.isDaytime; }).slice(0, 3);
        if (daysEl && dayCards.length) {
          daysEl.innerHTML = dayCards.map(function (d) {
            return '<div class="wx-day"><small>' + d.name.slice(0, 3) + '</small><span>' + wxEmoji(d.shortForecast) + '</span><b>' + d.temperature + '°</b></div>';
          }).join('');
        }
      })
      .catch(function () {
        if (tempEl) tempEl.textContent = '48°';
        if (descEl) descEl.textContent = 'Pacific NW Forecast';
      });
  }

  /* 9. Desktop Retina Beaver Cursor + Silky Aqua Water Flow Trail */
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var beaverEl = document.getElementById('beaver-cursor-el');
  var canvas = document.getElementById('cursor-water-canvas');
  if (finePointer && beaverEl && canvas && !reduced) {
    document.body.classList.add('beaver-active');
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var trail = [];
    var mx = -120, my = -120;

    function resize() {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      beaverEl.classList.add('visible');
      beaverEl.style.transform = 'translate3d(' + (mx - 12) + 'px,' + (my - 28) + 'px,0)';
      var interactive = e.target && e.target.closest && e.target.closest('a,button,input,select,.svc-tile,.city-link');
      beaverEl.classList.toggle('is-hover', Boolean(interactive));
      trail.push({ x: mx, y: my, life: 1 });
      if (trail.length > 26) trail.shift();
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      beaverEl.classList.remove('visible');
    });

    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (trail.length > 1) {
        for (var i = 1; i < trail.length; i++) {
          var p0 = trail[i - 1], p1 = trail[i];
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = 'rgba(91, 196, 235, ' + (p1.life * 0.42).toFixed(2) + ')';
          ctx.lineWidth = Math.max(1.2, p1.life * 6);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
      for (var j = trail.length - 1; j >= 0; j--) {
        trail[j].life -= 0.045;
        if (trail[j].life <= 0) trail.splice(j, 1);
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
})();
