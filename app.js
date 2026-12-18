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
      warn: 'Aging or rumbling tank water heaters often fail without warning—catching a weak element, valve, or slow tank seep early can prevent a flooded garage or utility room.',
      tip: 'Check if the breaker tripped (electric) or pilot light is out (gas) — and if you see pooling water around the tank, turn off the cold-water shutoff valve on top.',
      service: 'Water Heater Services'
    },
    drain: {
      badge: 'Recommended Service',
      title: 'Drain Cleaning & Sewer Care',
      desc: "Slow sinks, clogged tubs, and backed-up floor drains cleared without guesswork. We find what's causing the clog so it doesn't come right back.",
      warn: 'A slow drain rarely clears on its own—buildup or root intrusion can turn a minor slowdown into a messy tub or floor-drain backup right before company arrives.',
      tip: 'Avoid pouring harsh chemical drain cleaners down the pipe — they can damage older joints and make clearing the blockage harder.',
      service: 'Drain Cleaning'
    },
    leak: {
      badge: 'Recommended Service',
      title: 'Leak Detection & Repair',
      desc: 'A spiking water bill, warm or damp floor spots, or the sound of running water when everything is off? We pinpoint hidden leaks, including slab leaks, and fix them cleanly.',
      warn: 'Even a pinhole pipe leak behind a wall or under a slab can soak framing, warp flooring, and quietly run up your water bill every day it sits.',
      tip: 'Turn off all faucets and check your water meter outside — if the small flow indicator is still spinning, you likely have a hidden leak.',
      service: 'Leak Detection & Repair'
    },
    fixture: {
      badge: 'Recommended Service',
      title: 'Faucets & Fixtures',
      desc: "Leaky faucets, wobbly toilets, and worn-out shower valves repaired or replaced with fixtures you'll love — and we leave your bathroom or kitchen cleaner than we found it.",
      warn: 'A wobbly toilet can break its wax seal and leak unseen into your subfloor, while a running toilet or dripping valve wastes hundreds of gallons a month.',
      tip: 'Turning the small oval shutoff valve behind a running toilet stops the water waste until we arrive.',
      service: 'Faucets & Fixtures'
    },
    hardwater: {
      badge: 'Recommended Service',
      title: 'Water Softeners & Treatment',
      desc: 'Hard water leaves spots, scale, and dry skin behind. A whole-home water softener protects your pipes, fixtures, and water heater for years to come.',
      warn: 'Mineral scale builds up silently inside water heaters, dishwashers, and shutoff valves—shortening appliance lifespan and lowering water flow over time.',
      tip: 'White crusty buildup around showerheads and faucets is a classic sign of mineral scale building up inside your water heater too.',
      service: 'Water Softeners'
    },
    flooding: {
      badge: 'Urgent Guidance · Mon–Fri 8am–5pm',
      title: 'Shut Off Your Main Valve & Call Us',
      desc: "If you have a burst pipe or overflowing toilet during business hours (Mon–Fri, 8am–5pm), call (360) 954-6893 and we'll get to you as fast as we can.",
      warn: 'Active water spreads fast under baseboards and into lower floors—shutting off the main valve right away is the quickest way to protect your home.',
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
        var warnEl = document.getElementById('finder-warn-text');
        if (warnEl) warnEl.textContent = data.warn;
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

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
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
    });
  }

  /* 7. Scroll Progress Bar, Subtle Hero Parallax & 4-Step Water Pipe Fill */
  var scrollWaterFill = document.getElementById('scroll-water-fill');
  var processTrack = document.getElementById('process-track');
  var processPipeFill = document.getElementById('process-pipe-fill');
  var heroBg = document.querySelector('.hero-bg');

  function updateScrollEffects() {
    var H = window.innerHeight;
    var docH = Math.max(1, document.documentElement.scrollHeight - H);
    var sy = window.scrollY;
    var progress = Math.min(1, Math.max(0, sy / docH));

    if (scrollWaterFill) {
      scrollWaterFill.style.width = (progress * 100).toFixed(2) + '%';
    }
    if (heroBg && sy < 800) {
      heroBg.style.transform = 'scale(1.04) translate3d(0, ' + (sy * 0.14).toFixed(1) + 'px, 0)';
    }
    if (processTrack && processPipeFill) {
      var rect = processTrack.getBoundingClientRect();
      var pProg = Math.min(1, Math.max(0, (H * 0.78 - rect.top) / (rect.height + H * 0.25)));
      processPipeFill.style.width = (pProg * 100).toFixed(1) + '%';
    }
  }

  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  window.addEventListener('resize', updateScrollEffects);
  updateScrollEffects();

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

  /* 9. Retina Beaver-Only Cursor Follower + Water Flow Trail (desktop fine-pointer) */
  (function () {
    var canvas = document.getElementById('cursor-water-canvas');
    var beaverEl = document.getElementById('beaver-cursor-el');
    if (!canvas || !beaverEl) return;
    var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) {
      canvas.style.display = 'none';
      beaverEl.style.display = 'none';
      return;
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var W = window.innerWidth;
    var H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var points = [];
    var droplets = [];
    var ripples = [];
    var lastX = null;
    var lastY = null;
    var isHover = false;
    var isOverInput = false;
    var MAX_AGE = 640;
    // Hotspot on beaver's raised thumb inside 54x54 element
    var HOT_X = 9;
    var HOT_Y = 28;
    var INTERACTIVE_SEL = 'a, button, summary, [role="button"], .city-pill, .tab-btn, .chip, .leaflet-interactive, .leaflet-control-zoom a';
    var INPUT_SEL = 'input, textarea, select';

    function positionBeaver(x, y) {
      var sc = isHover ? 1.12 : 1;
      beaverEl.style.transform =
        'translate3d(' + (x - HOT_X).toFixed(1) + 'px, ' + (y - HOT_Y).toFixed(1) + 'px, 0) scale(' + sc + ')';
    }

    function spawnDrops(x, y, count, boost) {
      for (var i = 0; i < count; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = (0.55 + Math.random() * 2.0) * (boost || 1);
        droplets.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 12,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 0.35,
          r: 1.9 + Math.random() * (boost > 1 ? 3.5 : 2.6),
          life: 1,
          decay: 0.025 + Math.random() * 0.022,
          bubble: Math.random() > 0.62
        });
      }
      if (droplets.length > 96) droplets.splice(0, droplets.length - 96);
    }

    function onMove(e) {
      var now = performance.now();
      var x = e.clientX;
      var y = e.clientY;
      var target = e.target;

      document.documentElement.classList.add('beaver-cursor-active');
      isOverInput = Boolean(target && target.closest && target.closest(INPUT_SEL));
      isHover = !isOverInput && Boolean(target && target.closest && target.closest(INTERACTIVE_SEL));

      beaverEl.classList.toggle('visible', !isOverInput);
      beaverEl.classList.toggle('is-hover', isHover);
      positionBeaver(x, y);

      var dist = lastX === null ? 0 : Math.hypot(x - lastX, y - lastY);
      lastX = x;
      lastY = y;

      if (!isOverInput) {
        // Emit water flow directly behind the beaver's body
        var wx = x + 18;
        var wy = y + 6;
        points.push({ x: wx, y: wy, t: now });
        if (points.length > 44) points.shift();
        if (dist > 5) {
          spawnDrops(wx, wy, Math.min(3, Math.ceil(dist / 22)), 0.9);
        }
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });

    window.addEventListener('mousedown', function (e) {
      if (isOverInput) return;
      var x = e.clientX + 10;
      var y = e.clientY + 4;
      ripples.push({ x: x, y: y, r: 7, maxR: 42, life: 1 });
      spawnDrops(x, y, 12, 1.6);
    }, { passive: true });

    function hideBeaver() {
      beaverEl.classList.remove('visible');
      lastX = null;
      lastY = null;
    }
    document.addEventListener('mouseleave', hideBeaver);
    window.addEventListener('blur', hideBeaver);

    function render(now) {
      ctx.clearRect(0, 0, W, H);

      while (points.length && now - points[0].t > MAX_AGE) {
        points.shift();
      }

      if (points.length > 2) {
        var layers = [
          { width: 22, color: 'rgba(14, 165, 233, 0.17)' },
          { width: 13, color: 'rgba(2, 132, 199, 0.36)' },
          { width: 7,  color: 'rgba(56, 189, 248, 0.76)' },
          { width: 2.6, color: 'rgba(224, 242, 254, 0.92)' }
        ];
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (var l = 0; l < layers.length; l++) {
          var layer = layers[l];
          ctx.strokeStyle = layer.color;
          for (var i = 1; i < points.length; i++) {
            var p0 = points[i - 1];
            var p1 = points[i];
            var ageFrac = 1 - Math.min(1, (now - p1.t) / MAX_AGE);
            var posFrac = i / points.length;
            var alpha = ageFrac * posFrac;
            if (alpha <= 0.01) continue;

            ctx.globalAlpha = alpha;
            ctx.lineWidth = Math.max(0.8, layer.width * posFrac * (0.35 + 0.65 * ageFrac));
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }

      for (var r = ripples.length - 1; r >= 0; r--) {
        var rp = ripples[r];
        rp.r += (rp.maxR - rp.r) * 0.16 + 0.6;
        rp.life -= 0.038;
        if (rp.life <= 0) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, ' + (rp.life * 0.72).toFixed(2) + ')';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      for (var d = droplets.length - 1; d >= 0; d--) {
        var dp = droplets[d];
        dp.x += dp.vx;
        dp.y += dp.vy;
        dp.vy += dp.bubble ? -0.02 : 0.045;
        dp.life -= dp.decay;
        if (dp.life <= 0) {
          droplets.splice(d, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, Math.max(0.6, dp.r * dp.life), 0, Math.PI * 2);
        if (dp.bubble) {
          ctx.strokeStyle = 'rgba(224, 242, 254, ' + (dp.life * 0.85).toFixed(2) + ')';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(56, 189, 248, ' + (dp.life * 0.85).toFixed(2) + ')';
          ctx.fill();
        }
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  })();


  /* Split Spotlight Services Controller (v13) */
  (function initServicesSpotlight() {
    var root = document.getElementById('services-spotlight');
    if (!root) return;
    var items = Array.prototype.slice.call(root.querySelectorAll('.sp-item'));
    var card = document.getElementById('sp-card');
    var imgEl = document.getElementById('sp-img');
    var jobImgEl = document.getElementById('sp-job-img');
    var badgeEl = document.getElementById('sp-badge');
    var titleEl = document.getElementById('sp-title');
    var descEl = document.getElementById('sp-desc');
    var warnEl = document.getElementById('sp-warn-text');
    var bookBtn = document.getElementById('sp-book-btn');

    var pillars = [
      {
        img: 'assets/pnw-water-heater.jpg?v=15',
        alt: 'Realistic 50-gallon residential gas water heater with seismic straps, drain pan, and expansion tank',
        jobImg: 'assets/client-copper-recirc.jpg?v=13',
        jobAlt: 'Real RJ Plumbing Services soldered copper and recirculation pump installation',
        badge: 'Hot Water Specialists',
        title: 'Water Heaters (Tank & Tankless)',
        desc: 'Repair, maintenance, and full replacement for gas, electric, tank, and tankless water heaters—sized right for your household with clean seismic strapping, expansion tanks, and upfront pricing.',
        warn: 'Lukewarm showers, rumbling noises, or rusty water—aging tank heaters often fail suddenly and can flood garages or utility rooms.',
        service: 'Water Heater Services'
      },
      {
        img: 'assets/pnw-drain-sewer.jpg?v=14',
        alt: 'Local Vancouver plumber clearing a residential outdoor sewer cleanout with a drain auger cable',
        jobImg: 'assets/client-slab-trench.jpg?v=13',
        jobAlt: 'Real RJ Plumbing Services underground ABS drain and sewer trenching',
        badge: 'Drains & Sewer Lines',
        title: 'Drain Cleaning & Sewer Lines',
        desc: 'Tough kitchen, bath, and main sewer line clogs cleared properly—plus camera inspections, root clearing, and underground trenching so backups stay gone.',
        warn: 'Gurgling toilets, slow tubs, or multiple drains backing up at once—these are early warnings of a main-line blockage.',
        service: 'Drain Cleaning'
      },
      {
        img: 'assets/pnw-repipe-pex.jpg?v=14',
        alt: 'Modern residential red and blue PEX supply lines and white PVC drain piping in wood framing',
        jobImg: 'assets/client-shower-roughin.jpg?v=13',
        jobAlt: 'Real RJ Plumbing Services in-wall copper and PEX shower valve rough-in',
        badge: 'Leaks & Repiping',
        title: 'Leak Detection & Whole-Home Repiping',
        desc: 'Pinpoint hidden slab, wall, and crawlspace leaks without tearing up your home, and upgrade aging pipes to clean PEX or soldered copper—plus shower valves and remodel rough-ins.',
        warn: 'An unexplained jump in your water bill, damp baseboards, or low pressure—hidden leaks quietly damage subfloors and framing.',
        service: 'Leak Detection & Repair'
      },
      {
        img: 'assets/pnw-bathroom-fixture.jpg?v=13',
        alt: 'Modern Pacific Northwest bathroom vanity and quality brushed-nickel fixtures',
        jobImg: 'assets/client-pedestal-sink.jpg?v=13',
        jobAlt: 'Real RJ Plumbing Services pedestal sink and waterfall faucet installation',
        badge: 'Fixtures & Water Filtration',
        title: 'Fixtures, Disposals & Water Filtration',
        desc: 'Running toilets, dripping faucets, pedestal sinks, garbage disposals, and whole-home sediment filters or water softeners installed cleanly with zero mess left behind.',
        warn: 'Constant dripping, mineral scale buildup, or a jamming disposal—small fixture issues waste hundreds of gallons and can leak under cabinets.',
        service: 'Faucets & Fixtures'
      }
    ];

    var active = 0;
    var swapTimer = null;

    function selectPillar(idx) {
      if (idx < 0 || idx >= pillars.length || idx === active) return;
      active = idx;
      var data = pillars[idx];

      items.forEach(function (btn, i) {
        var cur = i === idx;
        btn.classList.toggle('active', cur);
        btn.setAttribute('aria-selected', String(cur));
      });

      if (card) card.classList.add('is-swapping');
      clearTimeout(swapTimer);
      swapTimer = setTimeout(function () {
        if (imgEl) { imgEl.src = data.img; imgEl.alt = data.alt; }
        if (jobImgEl) { jobImgEl.src = data.jobImg; jobImgEl.alt = data.jobAlt; }
        if (badgeEl) badgeEl.textContent = data.badge;
        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.desc;
        if (warnEl) warnEl.textContent = data.warn;
        if (bookBtn) bookBtn.setAttribute('data-service', data.service);
        if (card) card.classList.remove('is-swapping');
      }, 110);
    }

    items.forEach(function (btn, i) {
      btn.addEventListener('click', function () { selectPillar(i); });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault();
          var next = (i + 1) % items.length;
          items[next].focus();
          selectPillar(next);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var prev = (i - 1 + items.length) % items.length;
          items[prev].focus();
          selectPillar(prev);
        }
      });
    });
  })();



  /* v16: Tactile Scroll Pop-Outs, Count-Up Reviews, Crew Parallax & Mobile Footer Accordions */
  (function initV16MotionAndFooter() {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Mobile Footer Accordions (Services & Quick Links)
    document.querySelectorAll('.footer-acc-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.innerWidth > 768) return;
        var col = btn.closest('.footer-acc-col');
        if (!col) return;
        var isOpen = col.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });

    // 2. Assign micro-stagger delays to city pills and FAQ items + ensure mid-cta-band & book-card & faq-items have .reveal
    document.querySelectorAll('.area-copy .city-pill').forEach(function (pill, idx) {
      pill.style.setProperty('--pill-delay', (idx * 30) + 'ms');
    });
    document.querySelectorAll('.faq-item').forEach(function (item, idx) {
      if (!item.classList.contains('reveal')) item.classList.add('reveal');
      item.style.setProperty('--delay', (idx * 70) + 'ms');
    });
    var midCta = document.querySelector('.mid-cta-band');
    if (midCta && !midCta.classList.contains('reveal')) midCta.classList.add('reveal');
    var bookCard = document.querySelector('.book-card');
    if (bookCard && !bookCard.classList.contains('reveal')) bookCard.classList.add('reveal');

    // 3. Problem Finder spring pop-in on symptom click
    var finderRight = document.querySelector('.finder-right');
    document.querySelectorAll('.symptom-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!finderRight || reduced) return;
        finderRight.classList.remove('finder-pop');
        void finderRight.offsetWidth;
        finderRight.classList.add('finder-pop');
      });
    });

    // 4. Enable body.js-anim + observe any newly-added .reveal elements + fallback safety reveal
    if (!reduced) {
      document.body.classList.add('js-anim');
      var allReveals = document.querySelectorAll('.reveal');
      if ('IntersectionObserver' in window) {
        var extraObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              extraObs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
        allReveals.forEach(function (el) {
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.96) {
            el.classList.add('in-view');
          } else {
            extraObs.observe(el);
          }
        });
      } else {
        allReveals.forEach(function (el) { el.classList.add('in-view'); });
      }
      // Safety net: reveal any element whose top has scrolled into or above viewport
      window.addEventListener('scroll', function () {
        document.querySelectorAll('.reveal:not(.in-view)').forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
            el.classList.add('in-view');
          }
        });
      }, { passive: true });
    }

    // 5. Count-up animation for 5.0 rating and 269 reviews when #reviews enters viewport
    var revSection = document.getElementById('reviews');
    var countEls = revSection ? revSection.querySelectorAll('.count-up') : [];
    var counted = false;
    function runCountUp() {
      if (counted || reduced) return;
      counted = true;
      countEls.forEach(function (el) {
        var isFloat = el.hasAttribute('data-count-float');
        var target = parseFloat(el.getAttribute(isFloat ? 'data-count-float' : 'data-count-int')) || 0;
        var dur = 900;
        var start = performance.now();
        function step(now) {
          var t = Math.min(1, (now - start) / dur);
          var ease = 1 - Math.pow(1 - t, 3);
          var val = target * ease;
          el.textContent = isFloat ? val.toFixed(1) : String(Math.round(val));
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }
    if (revSection && countEls.length && 'IntersectionObserver' in window) {
      var cObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCountUp();
            cObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      cObs.observe(revSection);
    }

    // 6. Subtle scroll-linked vertical parallax (±14px) on floating Real RJ Crew inset
    var crewInset = document.querySelector('.crew-inset');
    var aboutSec = document.getElementById('about');
    if (crewInset && aboutSec && !reduced) {
      setTimeout(function () { crewInset.classList.add('is-parallax-ready'); }, 1100);
      var ticking = false;
      function updateCrewParallax() {
        ticking = false;
        var rect = aboutSec.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        if (rect.bottom < 0 || rect.top > vh) return;
        var progress = (vh - rect.top) / (vh + rect.height);
        var offset = ((progress - 0.5) * -28).toFixed(1);
        crewInset.style.setProperty('--crew-py', offset + 'px');
      }
      window.addEventListener('scroll', function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateCrewParallax);
        }
      }, { passive: true });
    }
  })();

})();
