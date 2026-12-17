(function () {
  'use strict';

  /* 1. Mobile Nav Toggle */
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        var f = link.getAttribute('data-filter');
        if (f) activateServiceTab(f);
      });
    });
  }

  /* 2. Scroll Reveal Observer */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { revObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* 3. Interactive Services Tabs & Expandable Cards */
  var tabBtns = document.querySelectorAll('.tab-btn');
  var serviceCards = document.querySelectorAll('.service-card');

  function activateServiceTab(cat) {
    tabBtns.forEach(function (b) {
      var match = b.getAttribute('data-cat') === cat;
      b.classList.toggle('active', match);
      b.setAttribute('aria-selected', String(match));
    });
    serviceCards.forEach(function (card) {
      var c = card.getAttribute('data-cat');
      var show = cat === 'all' || c === cat;
      card.classList.toggle('hidden-card', !show);
      if (show) card.classList.add('in-view');
    });
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activateServiceTab(btn.getAttribute('data-cat'));
    });
  });

  document.querySelectorAll('.toggle-more').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var body = btn.closest('.service-body');
      var more = body && body.querySelector('.service-more');
      if (!more) return;
      var expanded = !more.hidden;
      more.hidden = expanded;
      btn.setAttribute('aria-expanded', String(!expanded));
      btn.innerHTML = expanded ? 'Learn more &darr;' : 'Hide details &uarr;';
    });
  });

  var reqService = document.getElementById('req-service');
  document.querySelectorAll('[data-service]').forEach(function (el) {
    el.addEventListener('click', function () {
      var svc = el.getAttribute('data-service');
      if (reqService && svc) {
        Array.prototype.forEach.call(reqService.options, function (opt) {
          if (opt.text === svc) reqService.value = opt.value;
        });
      }
    });
  });

  /* 4. Interactive Homeowner Problem Finder */
  var symptoms = {
    hotwater: {
      badge: 'Recommended Service',
      title: 'Water Heater Services',
      desc: "Whether you have a tank or tankless unit, gas or electric, we inspect it, explain what's going on in plain English, and give you a clear up-front quote before touching anything.",
      tip: 'Check if the breaker tripped (electric) or pilot light is out (gas) — and if you see pooling water around the tank, turn off the cold-water shutoff valve on top.',
      service: 'Water Heater Services'
    },
    drain: {
      badge: 'Recommended Service',
      title: 'Drain Cleaning & Sewer Care',
      desc: "Slow sinks, clogged tubs, and backed-up floor drains cleared without guesswork. We find what's causing the clog so it doesn't come right back.",
      tip: 'Avoid pouring harsh chemical drain cleaners down the pipe — they can damage older joints and make clearing the blockage harder.',
      service: 'Drain Cleaning'
    },
    leak: {
      badge: 'Recommended Service',
      title: 'Leak Detection & Repair',
      desc: 'A spiking water bill, warm or damp floor spots, or the sound of running water when everything is off? We pinpoint hidden leaks, including slab leaks, and fix them cleanly.',
      tip: 'Turn off all faucets and check your water meter outside — if the small flow indicator is still spinning, you likely have a hidden leak.',
      service: 'Leak Detection & Repair'
    },
    fixture: {
      badge: 'Recommended Service',
      title: 'Faucets & Fixtures',
      desc: "Leaky faucets, wobbly toilets, and worn-out shower valves repaired or replaced with fixtures you'll love — and we leave your bathroom or kitchen cleaner than we found it.",
      tip: 'A running toilet can waste hundreds of gallons a week. Turning the small oval shutoff valve behind the toilet stops the waste until we arrive.',
      service: 'Faucets & Fixtures'
    },
    hardwater: {
      badge: 'Recommended Service',
      title: 'Water Softeners & Treatment',
      desc: 'Hard water leaves spots, scale, and dry skin behind. A whole-home water softener protects your pipes, fixtures, and water heater for years to come.',
      tip: 'White crusty buildup around showerheads and faucets is a classic sign of mineral scale building up inside your water heater too.',
      service: 'Water Softeners'
    },
    flooding: {
      badge: 'Urgent Guidance · Mon–Fri 8am–5pm',
      title: 'Shut Off Your Main Valve & Call Us',
      desc: "If you have a burst pipe or overflowing toilet during business hours (Mon–Fri, 8am–5pm), call (360) 954-6893 and we'll get to you as fast as we can.",
      tip: 'If water is flooding your home after hours, shut off your main water valve right away and call us first thing in the morning at (360) 954-6893.',
      service: 'Leak Detection & Repair'
    }
  };

  var chipsWrap = document.getElementById('symptom-chips');
  if (chipsWrap) {
    chipsWrap.querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        chipsWrap.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        var data = symptoms[chip.getAttribute('data-symptom')];
        if (!data) return;
        document.getElementById('finder-badge').textContent = data.badge;
        document.getElementById('finder-title').textContent = data.title;
        document.getElementById('finder-desc').textContent = data.desc;
        document.getElementById('finder-tip-text').textContent = data.tip;
        var bookBtn = document.getElementById('finder-book-btn');
        if (bookBtn) bookBtn.setAttribute('data-service', data.service);
      });
    });
  }

  /* 5. Interactive Service Area Map (Leaflet) + Two-Way City Pill & ZIP Sync */
  var cityStatus = document.getElementById('city-status');
  var reqCity = document.getElementById('req-city');
  var mapEl = document.getElementById('service-area-map');
  var mapResetBtn = document.getElementById('map-reset-btn');
  var zipForm = document.getElementById('zip-lookup-form');
  var zipInput = document.getElementById('zip-lookup-input');

  var serviceCities = [
    { name: 'Vancouver', county: 'Clark County, WA', lat: 45.6387, lon: -122.6615, hq: true, zips: ['98660','98661','98662','98663','98664','98665','98666','98668','98682','98683','98684','98685','98686','98687'], note: 'Home base for RJ Plumbing Services — serving all Vancouver neighborhoods.' },
    { name: 'Battle Ground', county: 'Clark County, WA', lat: 45.7809, lon: -122.5334, zips: ['98604'], note: 'Full residential plumbing, water heaters, drains & repiping.' },
    { name: 'Ridgefield', county: 'Clark County, WA', lat: 45.8151, lon: -122.7426, zips: ['98642'], note: 'Local home plumbers serving Ridgefield neighborhoods & acreage.' },
    { name: 'Woodland', county: 'Cowlitz / Clark County, WA', lat: 45.9046, lon: -122.7440, zips: ['98674'], note: 'Serving Woodland homes along I-5 and the Lewis River valley.' },
    { name: 'Camas', county: 'Clark County, WA', lat: 45.5871, lon: -122.3995, zips: ['98607'], note: 'Water heaters, leak detection, remodels & drain cleaning in Camas.' },
    { name: 'Washougal', county: 'Clark County, WA', lat: 45.5826, lon: -122.3534, zips: ['98671'], note: 'Honest residential plumbing across Washougal & east Clark County.' },
    { name: 'La Center', county: 'Clark County, WA', lat: 45.8629, lon: -122.6712, zips: ['98629'], note: 'Residential plumbing & water line service for La Center homes.' },
    { name: 'Brush Prairie', county: 'Clark County, WA', lat: 45.7337, lon: -122.5487, zips: ['98606'], note: 'Water softeners, water heaters & home plumbing in Brush Prairie.' },
    { name: 'Hockinson', county: 'Clark County, WA', lat: 45.7376, lon: -122.4676, zips: ['98606'], note: 'Trusted home plumbers serving Hockinson & surrounding rural homes.' },
    { name: 'Salmon Creek', county: 'Clark County, WA', lat: 45.7165, lon: -122.6659, zips: ['98686'], note: 'Fast local service for Salmon Creek homeowners.' },
    { name: 'Hazel Dell', county: 'Clark County, WA', lat: 45.6807, lon: -122.6673, zips: ['98665'], note: 'Drain cleaning, fixtures & water heater repair in Hazel Dell.' },
    { name: 'Felida', county: 'Clark County, WA', lat: 45.7118, lon: -122.7048, zips: ['98685'], note: 'Residential plumbing & leak detection throughout Felida.' },
    { name: 'Orchards', county: 'Clark County, WA', lat: 45.6676, lon: -122.5637, zips: ['98682'], note: 'Same friendly Vancouver team serving Orchards homes.' },
    { name: 'Amboy', county: 'Clark County, WA', lat: 45.9107, lon: -122.4448, zips: ['98601'], note: 'We travel out to Amboy homes — clear quotes before any work starts.' },
    { name: 'Yacolt', county: 'Clark County, WA', lat: 45.8662, lon: -122.4054, zips: ['98675'], note: 'Serving Yacolt & north Clark County homeowners Mon–Fri, 8am–5pm.' }
  ];

  var cityByName = {};
  serviceCities.forEach(function (c) { cityByName[c.name.toLowerCase()] = c; });

  var map = null;
  var markersByName = {};
  var defaultBounds = null;

  function setStatus(htmlStr, isWarn) {
    if (!cityStatus) return;
    cityStatus.classList.toggle('warn', Boolean(isWarn));
    cityStatus.innerHTML = htmlStr;
  }

  function selectCity(cityName, shouldFly) {
    var city = cityByName[cityName.toLowerCase()];
    if (!city) return;

    document.querySelectorAll('.city-pill').forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-city').toLowerCase() === city.name.toLowerCase());
    });

    setStatus(
      '<span class="status-check">&#10003;</span>' +
      '<span><strong>Yes — we serve homes in ' + city.name + '!</strong> ' + city.county + ' &middot; Mon–Fri, 8am–5pm &middot; <a href="tel:3609546893">(360) 954-6893</a></span>',
      false
    );

    if (reqCity) reqCity.value = city.name + ', WA';

    if (map && markersByName[city.name]) {
      Object.keys(markersByName).forEach(function (k) {
        var el = markersByName[k].getElement();
        var pin = el && el.querySelector('.rj-pin');
        if (pin) pin.classList.toggle('active', k === city.name);
      });
      if (shouldFly !== false) {
        map.flyTo([city.lat, city.lon], 12, { duration: 0.7 });
      }
      markersByName[city.name].openPopup();
    }
  }

  if (mapEl && window.L) {
    map = L.map(mapEl, {
      center: [45.735, -122.565],
      zoom: 10,
      scrollWheelZoom: false,
      zoomControl: true
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      maxZoom: 18
    }).addTo(map);

    /* Highlighted Clark & Woodland/Cowlitz service area polygon */
    var coverageCoords = [
      [45.555, -122.735],
      [45.640, -122.780],
      [45.795, -122.805],
      [45.945, -122.800],
      [45.955, -122.420],
      [45.885, -122.345],
      [45.660, -122.300],
      [45.545, -122.310],
      [45.545, -122.530]
    ];
    var coveragePoly = L.polygon(coverageCoords, {
      color: '#0EA5E9',
      weight: 2.5,
      dashArray: '6 5',
      fillColor: '#38BDF8',
      fillOpacity: 0.14
    }).addTo(map);

    defaultBounds = coveragePoly.getBounds().pad(0.08);
    map.fitBounds(defaultBounds);

    serviceCities.forEach(function (city) {
      var icon = L.divIcon({
        className: 'rj-pin-wrap',
        html: '<div class="rj-pin' + (city.hq ? ' hq active' : '') + '">' + (city.hq ? '★' : '') + '</div>',
        iconSize: city.hq ? [30, 30] : [24, 24],
        iconAnchor: city.hq ? [15, 15] : [12, 12],
        popupAnchor: [0, -14]
      });

      var popupHtml =
        '<div class="rj-popup">' +
        '<h4>' + city.name + (city.hq ? ' (HQ)' : '') + '</h4>' +
        '<div class="pop-county">' + city.county + '</div>' +
        '<p>' + city.note + '</p>' +
        '<div class="pop-actions">' +
        '<a class="pop-call" href="tel:3609546893">Call (360) 954-6893</a>' +
        '<a class="pop-book" href="#book">Book</a>' +
        '</div></div>';

      var marker = L.marker([city.lat, city.lon], { icon: icon }).addTo(map).bindPopup(popupHtml);
      marker.on('click', function () {
        selectCity(city.name, false);
      });
      markersByName[city.name] = marker;
    });

    if (mapResetBtn) {
      mapResetBtn.addEventListener('click', function () {
        map.closePopup();
        map.flyToBounds(defaultBounds, { duration: 0.7 });
      });
    }
  }

  document.querySelectorAll('.city-pill').forEach(function (pill) {
    pill.addEventListener('click', function () {
      selectCity(pill.getAttribute('data-city'), true);
    });
  });

  if (zipForm && zipInput) {
    zipForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = (zipInput.value || '').trim().toLowerCase();
      if (!q) return;
      var match = serviceCities.find(function (c) {
        return c.name.toLowerCase().indexOf(q) >= 0 || c.zips.indexOf(q) >= 0;
      });
      if (match) {
        selectCity(match.name, true);
      } else {
        setStatus(
          '<span class="status-check">?</span>' +
          '<span><strong>Not listed? Just ask!</strong> We serve homes across Clark &amp; Cowlitz Counties — call <a href="tel:3609546893">(360) 954-6893</a> to check your address.</span>',
          true
        );
      }
    });
  }

  /* 6. Preview Booking Form */
  var bookForm = document.getElementById('preview-book-form');
  var formThanks = document.getElementById('form-thanks');
  if (bookForm && formThanks) {
    bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      formThanks.hidden = false;
      triggerMascotSplash("Request ready! We'll take great care of your home.");
    });
  }

  /* 7. Scroll-Linked House Mascot + Animated Water Trail */
  var canvas = document.getElementById('water-trail-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var mascotWrap = document.getElementById('house-mascot-wrap');
  var mascotBubbleText = document.querySelector('.mascot-bubble-text');
  var scrollWaterFill = document.getElementById('scroll-water-fill');
  var processTrack = document.getElementById('process-track');
  var processPipeFill = document.getElementById('process-pipe-fill');
  var heroBg = document.querySelector('.hero-bg');

  var W = window.innerWidth;
  var H = window.innerHeight;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    W = window.innerWidth;
    H = window.innerHeight;
    if (!canvas || !ctx) return;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  var trailPoints = [];
  var droplets = [];
  var ripples = [];
  var maxTrailPoints = 72;
  var targetX = W - 64;
  var targetY = H * 0.2;
  var curX = targetX;
  var curY = targetY;
  var lastScrollY = window.scrollY;
  var scrollVel = 0;
  var bubbleTimer = null;
  var activeSectionId = '';

  var funTips = [
    "Your home's in good hands!",
    'Homes only, always — never commercial!',
    'Clear quote up front before we start.',
    'Need a hand? Call (360) 954-6893!',
    'Serving Vancouver & Clark County!',
    'We leave your home cleaner than we found it!'
  ];
  var tipIdx = 0;

  function showMascotBubble(msg, duration) {
    if (!mascotWrap || !mascotBubbleText) return;
    mascotBubbleText.textContent = msg;
    mascotWrap.classList.add('show-bubble');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () {
      mascotWrap.classList.remove('show-bubble');
    }, duration || 3000);
  }

  function spawnDroplets(x, y, count, boost) {
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var spd = (0.7 + Math.random() * 2.2) * (boost || 1);
      droplets.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - (boost > 1 ? 1.4 : 0.4),
        r: 2.2 + Math.random() * (boost > 1 ? 4.4 : 3.2),
        life: 1,
        decay: 0.018 + Math.random() * 0.02,
        isBubble: Math.random() > 0.62
      });
    }
    if (droplets.length > 140) droplets.splice(0, droplets.length - 140);
  }

  function spawnRipple(x, y, maxR) {
    ripples.push({ x: x, y: y, r: 10, maxR: maxR || 58, life: 1 });
  }

  function triggerMascotSplash(customMsg) {
    if (!mascotWrap) return;
    mascotWrap.classList.remove('splash-pop', 'ripple-active');
    void mascotWrap.offsetWidth;
    mascotWrap.classList.add('splash-pop', 'ripple-active');
    spawnDroplets(curX, curY + 8, 22, 2.2);
    spawnRipple(curX, curY + 8, 72);
    var msg = customMsg || funTips[tipIdx++ % funTips.length];
    showMascotBubble(msg, 3400);
  }

  if (mascotWrap) {
    mascotWrap.addEventListener('click', function () { triggerMascotSplash(); });
    mascotWrap.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerMascotSplash();
      }
    });
  }

  /* Section observer to update mascot speech bubble & trigger gentle splash */
  var sections = document.querySelectorAll('section[data-section-id]');
  if ('IntersectionObserver' in window && sections.length) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute('data-section-id');
          if (id && id !== activeSectionId) {
            activeSectionId = id;
            var label = entry.target.getAttribute('data-section-name');
            if (window.scrollY > 120 && label) {
              if (mascotBubbleText) mascotBubbleText.textContent = label;
              spawnRipple(curX, curY + 10, 54);
              spawnDroplets(curX, curY + 6, 10, 1.4);
            }
          }
        }
      });
    }, { threshold: 0.35 });
    sections.forEach(function (s) { secObs.observe(s); });
  }

  function updateScrollTargets() {
    var docH = Math.max(1, document.documentElement.scrollHeight - H);
    var sy = window.scrollY;
    var progress = Math.min(1, Math.max(0, sy / docH));
    scrollVel = sy - lastScrollY;
    lastScrollY = sy;

    if (scrollWaterFill) {
      scrollWaterFill.style.width = (progress * 100).toFixed(2) + '%';
    }

    /* Subtle hero parallax */
    if (heroBg && sy < 800) {
      heroBg.style.transform = 'scale(1.04) translate3d(0, ' + (sy * 0.14).toFixed(1) + 'px, 0)';
    }

    /* Process water pipe fill */
    if (processTrack && processPipeFill) {
      var rect = processTrack.getBoundingClientRect();
      var pProg = Math.min(1, Math.max(0, (H * 0.78 - rect.top) / (rect.height + H * 0.25)));
      processPipeFill.style.width = (pProg * 100).toFixed(1) + '%';
    }

    /* House mascot path in the right gutter — never blocks content */
    var isMobile = W <= 768;
    var rightBase = isMobile ? W - 34 : W - 64;
    var swayAmp = isMobile ? 6 : 20;
    var minY = isMobile ? 148 : 215;
    var maxY = H - (isMobile ? 96 : 118);

    targetY = minY + progress * Math.max(100, maxY - minY);
    targetX = rightBase + Math.sin(progress * Math.PI * 5.5) * swayAmp;

    var absV = Math.abs(scrollVel);
    if (absV > 3) {
      spawnDroplets(curX, curY + (scrollVel > 0 ? -18 : 18), Math.min(6, Math.ceil(absV / 14)), 1 + Math.min(1.2, absV / 45));
    }
  }

  window.addEventListener('scroll', updateScrollTargets, { passive: true });
  updateScrollTargets();

  /* Seed initial gentle water trail above mascot so it looks alive on first view */
  for (var s = 0; s < 28; s++) {
    trailPoints.push({
      x: targetX + Math.sin((28 - s) * 0.22) * 10,
      y: targetY - (28 - s) * 6.5
    });
  }

  var frame = 0;
  function tick() {
    frame++;
    curX += (targetX - curX) * 0.14;
    curY += (targetY - curY) * 0.14;

    var bobY = Math.sin(frame * 0.055) * 3.5;
    var tilt = Math.max(-10, Math.min(10, (targetX - curX) * 0.35 + scrollVel * 0.06));
    scrollVel *= 0.88;

    if (mascotWrap) {
      var hw = mascotWrap.offsetWidth / 2;
      var hh = mascotWrap.offsetHeight / 2;
      mascotWrap.style.transform =
        'translate3d(' + (curX - hw).toFixed(1) + 'px, ' + (curY + bobY - hh).toFixed(1) + 'px, 0) rotate(' + tilt.toFixed(1) + 'deg)';
    }

    /* Record trail point & gently drift older points upward like flowing water behind him */
    trailPoints.push({ x: curX, y: curY + bobY });
    if (trailPoints.length > maxTrailPoints) trailPoints.shift();
    for (var i = 0; i < trailPoints.length - 1; i++) {
      var p = trailPoints[i];
      p.y -= 2.75;
      p.x += Math.sin(frame * 0.06 + i * 0.28) * 0.55;
    }

    if (frame % 7 === 0) {
      spawnDroplets(curX, curY - 12, 1, 0.7);
    }

    /* Draw water trail ribbon, ripples & droplets */
    if (ctx) {
      ctx.clearRect(0, 0, W, H);

      if (trailPoints.length > 3) {
        var layers = [
          { width: 28, color: 'rgba(14, 165, 233, 0.16)' },
          { width: 16, color: 'rgba(2, 132, 199, 0.36)' },
          { width: 9,  color: 'rgba(56, 189, 248, 0.78)' },
          { width: 3.5, color: 'rgba(224, 242, 254, 0.92)' }
        ];

        layers.forEach(function (layer) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (var j = 1; j < trailPoints.length; j++) {
            var frac = j / trailPoints.length;
            var p0 = trailPoints[j - 1];
            var p1 = trailPoints[j];
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = layer.color;
            ctx.globalAlpha = Math.pow(frac, 1.35);
            ctx.lineWidth = Math.max(1, layer.width * (0.2 + 0.8 * frac));
            ctx.stroke();
          }
        });
        ctx.globalAlpha = 1;
      }

      /* Ripples */
      for (var r = ripples.length - 1; r >= 0; r--) {
        var rp = ripples[r];
        rp.r += (rp.maxR - rp.r) * 0.08 + 0.7;
        rp.life -= 0.025;
        if (rp.life <= 0) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, ' + (rp.life * 0.7).toFixed(2) + ')';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      /* Droplets & Bubbles */
      for (var d = droplets.length - 1; d >= 0; d--) {
        var dp = droplets[d];
        dp.x += dp.vx;
        dp.y += dp.vy;
        dp.vy += dp.isBubble ? -0.02 : 0.05;
        dp.life -= dp.decay;
        if (dp.life <= 0) {
          droplets.splice(d, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, dp.r * dp.life, 0, Math.PI * 2);
        if (dp.isBubble) {
          ctx.strokeStyle = 'rgba(224, 242, 254, ' + (dp.life * 0.85).toFixed(2) + ')';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(56, 189, 248, ' + (dp.life * 0.82).toFixed(2) + ')';
          ctx.fill();
        }
      }
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* 8. Bottom Local Weather Widget (Olive Branch Plumbing pattern, localized to Vancouver, WA) */
  (function () {
    var w = document.querySelector('.wx');
    if (!w) return;
    var done = false;

    function ico(t) {
      t = (t || '').toLowerCase();
      if (/thunder/.test(t)) return '⛈️';
      if (/snow|flurr|sleet|wintry/.test(t)) return '🌨️';
      if (/freezing|ice/.test(t)) return '🧊';
      if (/rain|shower|drizzle/.test(t)) return '🌧️';
      if (/fog|haze|smoke/.test(t)) return '🌫️';
      if (/partly|mostly sunny|mostly clear/.test(t)) return '⛅';
      if (/cloud|overcast/.test(t)) return '☁️';
      if (/sunny|clear/.test(t)) return '☀️';
      return '🌡️';
    }

    function plumbingTip(tempF, forecast) {
      var t = (forecast || '').toLowerCase();
      if (typeof tempF === 'number' && tempF <= 34 || /freez|ice|snow/.test(t)) {
        return 'Freeze risk in Clark County — disconnect hoses & insulate exposed pipes.';
      }
      if (/rain|shower|drizzle|storm/.test(t)) {
        return 'Wet Pacific NW weather — watch for slow drains & sewer line backups.';
      }
      return 'Weather turning? Frozen pipes, drain backups or water heater trouble?';
    }

    function q(s) { return w.querySelector(s); }

    function paint(f, sourceLabel) {
      var ps = f.properties.periods;
      var n = ps[0];
      q('.wx-ico').textContent = ico(n.shortForecast);
      q('.wx-temp').textContent = n.temperature + '°' + (n.temperatureUnit || 'F');
      q('.wx-desc').textContent = n.name + ': ' + n.shortForecast;
      var tipEl = q('.wx-tip');
      if (tipEl) tipEl.textContent = plumbingTip(n.temperature, n.shortForecast);
      if (sourceLabel && q('.wx-src')) q('.wx-src').textContent = sourceLabel;

      var d = ps.filter(function (x) { return x.isDaytime; }).slice(n.isDaytime ? 1 : 0).slice(0, 3);
      var h = '';
      d.forEach(function (x) {
        h += '<div class="wx-day"><b>' + x.name.slice(0, 3) + '</b><span aria-hidden="true">' + ico(x.shortForecast) + '</span><em>' + x.temperature + '°</em><span class="sr">' + x.shortForecast + '</span></div>';
      });
      q('.wx-days').innerHTML = h;
    }

    function wmoText(code) {
      if (code === 0) return 'Clear';
      if (code <= 2) return 'Partly Cloudy';
      if (code === 3) return 'Cloudy';
      if (code === 45 || code === 48) return 'Fog';
      if (code >= 51 && code <= 67) return 'Rain Showers';
      if (code >= 71 && code <= 77) return 'Snow';
      if (code >= 80 && code <= 82) return 'Rain Showers';
      if (code >= 95) return 'Thunderstorms';
      return 'Cloudy';
    }

    function fallbackOpenMeteo() {
      var lat = w.dataset.lat;
      var lon = w.dataset.lon;
      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max&temperature_unit=fahrenheit&timezone=America%2FLos_Angeles&forecast_days=4';
      return fetch(url)
        .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
        .then(function (data) {
          var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          var periods = [{
            name: 'Now',
            isDaytime: true,
            temperature: Math.round(data.current.temperature_2m),
            temperatureUnit: 'F',
            shortForecast: wmoText(data.current.weather_code)
          }];
          for (var i = 1; i <= 3 && i < data.daily.time.length; i++) {
            var dt = new Date(data.daily.time[i] + 'T12:00:00');
            periods.push({
              name: days[dt.getDay()],
              isDaytime: true,
              temperature: Math.round(data.daily.temperature_2m_max[i]),
              temperatureUnit: 'F',
              shortForecast: wmoText(data.daily.weather_code[i])
            });
          }
          paint({ properties: { periods: periods } }, 'Forecast: Open-Meteo · Vancouver, WA');
        });
    }

    function fail() {
      q('.wx-desc').textContent = 'Forecast unavailable right now';
      q('.wx-temp').textContent = '';
    }

    function j(u) {
      return fetch(u, { headers: { 'Accept': 'application/geo+json' } }).then(function (r) {
        if (!r.ok) throw r.status;
        return r.json();
      });
    }

    function load() {
      if (done) return;
      done = true;
      var k = 'rjwx:' + w.dataset.lat + ',' + w.dataset.lon;
      var c = null;
      try { c = JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) {}
      if (c && Date.now() - c.t < 1800000) {
        paint(c.f);
        return;
      }
      j('https://api.weather.gov/points/' + w.dataset.lat + ',' + w.dataset.lon)
        .then(function (p) { return j(p.properties.forecast); })
        .then(function (f) {
          paint(f, 'Forecast: National Weather Service');
          try {
            sessionStorage.setItem(k, JSON.stringify({
              t: Date.now(),
              f: { properties: { periods: f.properties.periods.slice(0, 8) } }
            }));
          } catch (e) {}
        })
        .catch(function () {
          fallbackOpenMeteo().catch(fail);
        });
    }

    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) {
          o.disconnect();
          load();
        }
      }, { rootMargin: '500px' });
      o.observe(w);
    } else {
      window.addEventListener('load', function () { setTimeout(load, 800); });
    }
  })();
})();
