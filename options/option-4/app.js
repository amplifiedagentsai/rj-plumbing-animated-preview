(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Mobile Navigation */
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

  /* 2. Dark Obsidian Interactive Service Stage */
  var stageData = [
    {
      img: '../../assets/pnw-water-heater.jpg?v=19',
      alt: 'Realistic 50-gallon residential gas water heater with seismic straps and expansion tank',
      tag: '01 · WATER HEATERS',
      jobImg: '../../assets/client-copper-recirc.jpg?v=19',
      jobAlt: 'Real RJ Plumbing Services soldered copper and recirculation pump installation'
    },
    {
      img: '../../assets/pnw-drain-sewer.jpg?v=19',
      alt: 'Local Vancouver plumber clearing a residential outdoor sewer cleanout with a drain auger',
      tag: '02 · DRAINS & SEWER',
      jobImg: '../../assets/client-slab-trench.jpg?v=19',
      jobAlt: 'Real RJ Plumbing Services underground ABS drain and sewer trenching'
    },
    {
      img: '../../assets/pnw-repipe-pex.jpg?v=19',
      alt: 'Modern residential red and blue PEX supply lines and white PVC drain piping',
      tag: '03 · LEAKS & REPIPING',
      jobImg: '../../assets/client-shower-roughin.jpg?v=19',
      jobAlt: 'Real RJ Plumbing Services in-wall copper and PEX shower valve rough-in'
    },
    {
      img: '../../assets/pnw-bathroom-fixture.jpg?v=19',
      alt: 'Modern Pacific Northwest bathroom vanity and brushed-nickel fixture installation',
      tag: '04 · FIXTURES & FILTRATION',
      jobImg: '../../assets/client-pedestal-sink.jpg?v=19',
      jobAlt: 'Real RJ Plumbing Services pedestal sink and faucet installation'
    }
  ];

  var railItems = Array.prototype.slice.call(document.querySelectorAll('.rail-item'));
  var mobPills = Array.prototype.slice.call(document.querySelectorAll('.stage-pill'));
  var stageFrame = document.getElementById('stage-frame');
  var stageImg = document.getElementById('stage-img');
  var stageTag = document.getElementById('stage-tag');
  var stageJobImg = document.getElementById('stage-job-img');
  var activeStage = 0;
  var swapTimer = null;

  function setStage(idx) {
    if (idx < 0 || idx >= stageData.length || idx === activeStage) return;
    activeStage = idx;
    var d = stageData[idx];
    railItems.forEach(function (it, i) {
      var cur = i === idx;
      it.classList.toggle('active', cur);
      var b = it.querySelector('.rail-btn');
      if (b) b.setAttribute('aria-selected', String(cur));
    });
    mobPills.forEach(function (p, i) {
      var cur = i === idx;
      p.classList.toggle('active', cur);
      p.setAttribute('aria-selected', String(cur));
    });
    if (stageFrame) stageFrame.classList.add('is-swapping');
    clearTimeout(swapTimer);
    swapTimer = setTimeout(function () {
      if (stageImg) { stageImg.src = d.img; stageImg.alt = d.alt; }
      if (stageTag) stageTag.textContent = d.tag;
      if (stageJobImg) { stageJobImg.src = d.jobImg; stageJobImg.alt = d.jobAlt; }
      if (stageFrame) stageFrame.classList.remove('is-swapping');
    }, 110);
  }

  railItems.forEach(function (it, i) {
    var b = it.querySelector('.rail-btn');
    if (b) {
      b.addEventListener('click', function () { setStage(i); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setStage((i + 1) % stageData.length); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setStage((i - 1 + stageData.length) % stageData.length); }
      });
    }
  });
  mobPills.forEach(function (p, i) {
    p.addEventListener('click', function () { setStage(i); });
  });

  /* Pre-fill service dropdown from dark stage CTAs */
  var reqService = document.getElementById('req-service');
  document.querySelectorAll('[data-service]').forEach(function (el) {
    el.addEventListener('click', function () {
      var val = el.getAttribute('data-service');
      if (!reqService || !val) return;
      Array.prototype.forEach.call(reqService.options, function (opt) {
        if (opt.value === val) reqService.value = opt.value;
      });
    });
  });

  /* 3. Verified Neighbor Reviews Switcher */
  var revTabs = document.querySelectorAll('.rev-tab');
  var revPanels = document.querySelectorAll('.rev-panel');
  revTabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      revTabs.forEach(function (t, j) {
        t.classList.toggle('active', j === i);
        t.setAttribute('aria-selected', String(j === i));
      });
      revPanels.forEach(function (p, j) {
        p.classList.toggle('active', j === i);
      });
    });
  });

  /* 4. Interactive Clark & Cowlitz Coverage Map (Leaflet) */
  var mapEl = document.getElementById('service-area-map');
  if (mapEl && typeof window.L !== 'undefined') {
    var cities = {
      'Vancouver':      { lat: 45.6387, lng: -122.6615, hq: true,  county: 'Clark County, WA', zips: ['98660','98661','98662','98663','98664','98665','98682','98683','98684','98685','98686'] },
      'Camas':          { lat: 45.5871, lng: -122.3995, hq: false, county: 'Clark County, WA', zips: ['98607'] },
      'Washougal':      { lat: 45.5826, lng: -122.3534, hq: false, county: 'Clark County, WA', zips: ['98671'] },
      'Battle Ground':  { lat: 45.7809, lng: -122.5334, hq: false, county: 'Clark County, WA', zips: ['98604'] },
      'Ridgefield':     { lat: 45.8151, lng: -122.7426, hq: false, county: 'Clark County, WA', zips: ['98642'] },
      'Salmon Creek':   { lat: 45.7126, lng: -122.6540, hq: false, county: 'Clark County, WA', zips: ['98686'] },
      'Woodland':       { lat: 45.9046, lng: -122.7439, hq: false, county: 'Cowlitz County, WA', zips: ['98674'] },
      'La Center':      { lat: 45.8626, lng: -122.6704, hq: false, county: 'Clark County, WA', zips: ['98629'] },
      'Kelso/Longview': { lat: 46.1382, lng: -122.9382, hq: false, county: 'Cowlitz County, WA', zips: ['98626','98632'] }
    };

    var map = L.map(mapEl, { scrollWheelZoom: false }).setView([45.78, -122.65], 9);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var zone = [
      [46.18, -123.02], [46.18, -122.76], [45.93, -122.43],
      [45.55, -122.30], [45.55, -122.72], [45.85, -122.84]
    ];
    L.polygon(zone, { color: '#0EA5E9', weight: 2, dashArray: '6,5', fillColor: '#0EA5E9', fillOpacity: 0.13 }).addTo(map);

    var markers = {};
    var statusEl = document.getElementById('city-status');
    var chips = document.querySelectorAll('.m-chip');

    function selectCity(name) {
      var c = cities[name];
      if (!c) return;
      chips.forEach(function (ch) { ch.classList.toggle('active', ch.getAttribute('data-city') === name); });
      map.flyTo([c.lat, c.lng], 11, { duration: 0.65 });
      if (markers[name]) markers[name].openPopup();
      if (statusEl) {
        statusEl.innerHTML = '<strong>Yes &mdash; we serve homes in ' + name + '!</strong> ' + c.county + ' &middot; Mon&ndash;Fri, 8am&ndash;5pm';
      }
    }

    Object.keys(cities).forEach(function (name) {
      var c = cities[name];
      var m = L.circleMarker([c.lat, c.lng], {
        radius: c.hq ? 8.5 : 6,
        color: '#FFFFFF',
        weight: 2,
        fillColor: c.hq ? '#DE9D3D' : '#0EA5E9',
        fillOpacity: 1
      }).addTo(map);
      m.bindPopup('<strong>' + name + (c.hq ? ' (HQ)' : '') + '</strong><br>' + c.county);
      m.on('click', function () { selectCity(name); });
      markers[name] = m;
    });

    chips.forEach(function (ch) {
      ch.addEventListener('click', function () { selectCity(ch.getAttribute('data-city')); });
    });
    var resetBtn = document.getElementById('map-reset-btn');
    if (resetBtn) resetBtn.addEventListener('click', function () { map.flyTo([45.78, -122.65], 9, { duration: 0.6 }); map.closePopup(); });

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
      if (found) selectCity(found);
      else if (statusEl) statusEl.innerHTML = 'Not sure about <strong>' + q.replace(/</g, '') + '</strong>? Call <a href="tel:+13609546893"><strong>(360) 954-6893</strong></a> and we&rsquo;ll check right away.';
    }
    if (searchBtn) searchBtn.addEventListener('click', runLookup);
    if (searchIn) searchIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); runLookup(); } });
  }

  /* 5. Live Vancouver, WA NWS Weather & Pipe Watch + Hero Live Chip */
  var wx = document.querySelector('.wx');
  var heroChip = document.getElementById('hero-wx-chip');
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
        if (heroChip) heroChip.textContent = cur.temperature + '°F Vancouver, WA';

        if (tipEl) {
          var tLow = (cur.shortForecast || '').toLowerCase();
          if (cur.temperature <= 34 || tLow.indexOf('freez') !== -1 || tLow.indexOf('snow') !== -1) {
            tipEl.textContent = 'Freezing temps in Vancouver — disconnect outdoor hoses & insulate exposed pipes.';
          } else if (tLow.indexOf('rain') !== -1 || tLow.indexOf('shower') !== -1) {
            tipEl.textContent = 'Wet Pacific NW weather — watch for slow drains, sump pump strain, or sewer backups.';
          } else {
            tipEl.textContent = 'Mild Vancouver weather — great time to check your water heater & main shutoff valve.';
          }
        }

        var dayCards = periods.filter(function (p) { return p.isDaytime; }).slice(0, 3);
        if (daysEl && dayCards.length) {
          daysEl.innerHTML = dayCards.map(function (d, idx) {
            var lbl = idx === 0 ? 'Today' : idx === 1 ? 'Tmrw' : d.name.slice(0, 3);
            return '<div class="wx-day"><small>' + lbl + '</small><span>' + wxEmoji(d.shortForecast) + '</span><b>' + d.temperature + '°</b></div>';
          }).join('');
        }
      })
      .catch(function () {
        if (tempEl) tempEl.textContent = '50°';
        if (descEl) descEl.textContent = 'Vancouver, WA Forecast';
        if (tipEl) tipEl.textContent = 'Notice a slow drain or lukewarm shower? Call our local Vancouver crew anytime M–F, 8am–5pm.';
      });
  }

  /* 6. Callback Form Confirmation */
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

  /* 7. Scroll Reveals + Count-Up */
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

    document.querySelectorAll('.count-up').forEach(function (el) {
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
  }

  /* 8. Desktop Retina Beaver Cursor + Silky Aqua Water Flow Trail */
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var beaverEl = document.getElementById('beaver-cursor-el');
  var canvas = document.getElementById('cursor-water-canvas');
  if (finePointer && beaverEl && canvas && !reduced) {
    document.body.classList.add('beaver-active');
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var trail = [];

    function resize() {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      beaverEl.classList.add('visible');
      beaverEl.style.transform = 'translate3d(' + (e.clientX - 12) + 'px,' + (e.clientY - 28) + 'px,0)';
      var interactive = e.target && e.target.closest && e.target.closest('a,button,input,select,.rail-btn,.m-chip,.rev-tab');
      beaverEl.classList.toggle('is-hover', Boolean(interactive));
      trail.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trail.length > 26) trail.shift();
    }, { passive: true });

    document.addEventListener('mouseleave', function () { beaverEl.classList.remove('visible'); });

    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (trail.length > 1) {
        for (var i = 1; i < trail.length; i++) {
          var p0 = trail[i - 1], p1 = trail[i];
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = 'rgba(56, 189, 248, ' + (p1.life * 0.42).toFixed(2) + ')';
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
