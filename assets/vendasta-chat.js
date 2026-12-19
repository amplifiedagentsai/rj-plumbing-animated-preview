(function () {
  'use strict';

  if (window.__rjVendastaChatLoaded) return;
  window.__rjVendastaChatLoaded = true;

  var PHONE = '(360) 954-6893';
  var PHONE_TEL = '+13609546893';
  var HOURS = 'Monday–Friday, 8:00 AM–5:00 PM';
  var OFFICE = '10614 NE 124th Ave, Vancouver, WA 98682';
  var AREAS = 'Vancouver, Yacolt, Camas, Washougal, Battle Ground, Ridgefield, Salmon Creek, Woodland, La Center, and other Clark & Cowlitz County homes';

  var script = document.currentScript;
  var assetBase = (script && script.getAttribute('data-asset-base')) || 'assets/';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var QUICK = [
    { id: 'schedule', label: 'Schedule Appointment' },
    { id: 'emergency', label: 'Emergency Leak / Urgent Help' },
    { id: 'quote', label: 'Water Heater or Drain Quote' },
    { id: 'areas', label: 'Service Areas & Hours' },
    { id: 'sms', label: 'Text Me Instead (SMS)' }
  ];

  function detectTheme() {
    if (script && script.getAttribute('data-theme')) return script.getAttribute('data-theme');
    var bg = window.getComputedStyle(document.body).backgroundColor || '';
    var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return 'light';
    var lum = (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255;
    return lum < 0.35 ? 'dark' : 'light';
  }

  function el(tag, cls, attrs) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    return node;
  }

  function visibleRect(node) {
    if (!node) return null;
    var style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return null;
    var r = node.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    if (r.bottom <= 0 || r.top >= window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) return null;
    return r;
  }

  function overlaps(a, b, gap) {
    gap = gap || 8;
    return !(a.right + gap <= b.left || a.left >= b.right + gap || a.bottom + gap <= b.top || a.top >= b.bottom + gap);
  }

  function stickyClearance() {
    var bar = document.querySelector('.mobile-sticky-bar');
    if (!bar) return 20;
    var style = window.getComputedStyle(bar);
    if (style.display === 'none' || style.position !== 'fixed') return 20;
    var r = bar.getBoundingClientRect();
    if (r.height < 8) return 20;
    return Math.ceil(r.height) + 12;
  }

  var root = el('div', 'rj-vcw', { id: 'rj-vendasta-chat', 'data-theme': detectTheme() });
  var tooltip = el('div', 'rj-vcw-tooltip', { role: 'status' });
  tooltip.appendChild(el('p', '', { text: 'Need a plumber? Chat with us 24/7' }));
  var dismissTip = el('button', 'rj-vcw-tooltip-dismiss', { type: 'button', 'aria-label': 'Dismiss chat greeting' });
  dismissTip.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  tooltip.appendChild(dismissTip);

  var launcher = el('button', 'rj-vcw-launcher', {
    type: 'button',
    'aria-label': 'Open RJ Plumbing chat',
    'aria-expanded': 'false',
    'aria-controls': 'rj-vcw-panel'
  });
  launcher.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var unread = el('span', 'rj-vcw-unread', { text: '1', 'aria-hidden': 'true' });
  launcher.appendChild(unread);

  var panel = el('section', 'rj-vcw-panel', {
    id: 'rj-vcw-panel',
    role: 'dialog',
    'aria-modal': 'false',
    'aria-labelledby': 'rj-vcw-title'
  });

  var header = el('div', 'rj-vcw-header');
  var avatar = el('img', 'rj-vcw-avatar', {
    src: assetBase + 'logo.png',
    alt: '',
    width: '40',
    height: '40'
  });
  var headCopy = el('div', 'rj-vcw-head-copy');
  headCopy.appendChild(el('strong', '', { id: 'rj-vcw-title', text: 'RJ Plumbing Services' }));
  var status = el('div', 'rj-vcw-status');
  status.appendChild(el('span', 'rj-vcw-dot', { 'aria-hidden': 'true' }));
  status.appendChild(el('span', '', { text: 'AI Receptionist · Replies instantly' }));
  headCopy.appendChild(status);
  var closeBtn = el('button', 'rj-vcw-icon-btn', { type: 'button', 'aria-label': 'Close chat' });
  closeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  header.appendChild(avatar);
  header.appendChild(headCopy);
  header.appendChild(closeBtn);

  var thread = el('div', 'rj-vcw-thread', { id: 'rj-vcw-thread', 'aria-live': 'polite' });
  var typing = el('div', 'rj-vcw-typing', { 'aria-hidden': 'true' });
  typing.innerHTML = '<span></span><span></span><span></span>';
  thread.appendChild(typing);

  var chips = el('div', 'rj-vcw-chips', { role: 'group', 'aria-label': 'Quick replies' });
  QUICK.forEach(function (q) {
    var btn = el('button', 'rj-vcw-chip', { type: 'button', 'data-quick': q.id, text: q.label });
    chips.appendChild(btn);
  });

  var lead = el('form', 'rj-vcw-lead', { id: 'rj-vcw-lead', novalidate: 'novalidate' });
  lead.appendChild(el('h3', '', { text: 'Have us text you back' }));
  lead.appendChild(el('p', '', { text: 'Share a name, mobile number, and a short note. This preview stays in demo mode.' }));
  lead.appendChild(el('div', 'rj-vcw-lead-error', { id: 'rj-vcw-lead-error', text: 'Please add your name and a mobile number.' }));
  lead.appendChild(el('label', '', { for: 'rj-vcw-lead-name', text: 'Name' }));
  lead.appendChild(el('input', '', { id: 'rj-vcw-lead-name', name: 'name', type: 'text', autocomplete: 'name', placeholder: 'First and last name' }));
  lead.appendChild(el('label', '', { for: 'rj-vcw-lead-phone', text: 'Mobile number' }));
  lead.appendChild(el('input', '', { id: 'rj-vcw-lead-phone', name: 'phone', type: 'tel', autocomplete: 'tel', placeholder: '(360) 555-0199' }));
  lead.appendChild(el('label', '', { for: 'rj-vcw-lead-issue', text: 'Brief issue' }));
  lead.appendChild(el('textarea', '', { id: 'rj-vcw-lead-issue', name: 'issue', placeholder: 'City, symptom, or best time to reach you' }));
  var leadActions = el('div', 'rj-vcw-lead-actions');
  var leadSubmit = el('button', 'rj-vcw-lead-submit', { type: 'submit', text: 'Request text back' });
  var leadCancel = el('button', 'rj-vcw-lead-cancel', { type: 'button', text: 'Not now' });
  leadActions.appendChild(leadSubmit);
  leadActions.appendChild(leadCancel);
  lead.appendChild(leadActions);

  var composer = el('form', 'rj-vcw-composer');
  var input = el('input', '', {
    id: 'rj-vcw-input',
    type: 'text',
    maxlength: '400',
    autocomplete: 'off',
    placeholder: 'Type a message…',
    'aria-label': 'Type a chat message'
  });
  var send = el('button', 'rj-vcw-send', { type: 'submit', 'aria-label': 'Send message' });
  send.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>';
  composer.appendChild(input);
  composer.appendChild(send);

  var footer = el('div', 'rj-vcw-footer', { text: 'Interactive Vendasta Chat Example · Demo Mode' });

  panel.appendChild(header);
  panel.appendChild(thread);
  panel.appendChild(chips);
  panel.appendChild(lead);
  panel.appendChild(composer);
  panel.appendChild(footer);

  root.appendChild(tooltip);
  root.appendChild(panel);
  root.appendChild(launcher);
  document.body.appendChild(root);

  var openedOnce = false;
  var busy = false;
  var tipDismissed = false;
  try { tipDismissed = sessionStorage.getItem('rj-vcw-tip') === '1'; } catch (e) {}
  if (tipDismissed) tooltip.hidden = true;

  function scrollThread() {
    thread.scrollTop = thread.scrollHeight;
  }

  function addMsg(kind, text) {
    var row = el('div', 'rj-vcw-msg is-' + kind);
    row.appendChild(el('div', 'rj-vcw-bubble', { text: text }));
    thread.insertBefore(row, typing);
    scrollThread();
  }

  function setTyping(on) {
    typing.classList.toggle('is-on', !!on);
    if (on) scrollThread();
  }

  function showLead(show) {
    lead.classList.toggle('is-on', !!show);
    if (show) {
      chips.style.display = 'none';
    } else {
      chips.style.display = '';
    }
    layout();
    scrollThread();
  }

  function replyFor(intent, raw) {
    var q = (raw || '').toLowerCase();
    if (intent === 'schedule' || /schedul|appoint|book|callback|come out/.test(q)) {
      return {
        text: 'I can help you request a visit. RJ Plumbing Services schedules residential work in the Vancouver, WA area during ' + HOURS + '. You can also call ' + PHONE + '.\n\nIf you would rather get a text, use the form below or tap Text Me Instead.',
        lead: true
      };
    }
    if (intent === 'emergency' || /leak|emergenc|burst|flood|urgent|gushing|no water|sewer backup/.test(q)) {
      return {
        text: 'If water is actively leaking, shut off the main valve if you can do so safely, then call ' + PHONE + ' so the local team can advise next steps.\n\nOffice hours listed on this site are ' + HOURS + '. I can also take a text-back request so the conversation is ready for follow-up.',
        lead: true
      };
    }
    if (intent === 'quote' || /water heater|tankless|drain|sewer|quote|price|cost|estimate/.test(q)) {
      return {
        text: 'RJ Plumbing Services gives a clear quote before work starts. Common requests include water heater repair or replacement, drain and sewer clearing, leak detection, and fixture work.\n\nTell me the fixture or symptom, or send a text-back request and the office can follow up at ' + PHONE + '.',
        lead: true
      };
    }
    if (intent === 'areas' || /area|hours|yacolt|vancouver|camas|clark|cowlitz|open|where/.test(q)) {
      return {
        text: 'RJ Plumbing Services is a family-owned residential plumber based at ' + OFFICE + '. The crew serves homes in ' + AREAS + '.\n\nHours on this site: ' + HOURS + '. Phone: ' + PHONE + '.',
        lead: false
      };
    }
    if (intent === 'sms' || /text me|sms|text back|message me/.test(q)) {
      return {
        text: 'Sure — leave a name, mobile number, and a short note. In this demo the form stays on the page. After a live Vendasta widget is connected, that same request would land in the business Inbox.',
        lead: true
      };
    }
    if (/phone|call|number|contact/.test(q)) {
      return {
        text: 'You can call RJ Plumbing Services at ' + PHONE + '. The office is at ' + OFFICE + ', open ' + HOURS + '.',
        lead: false
      };
    }
    if (/hello|hi\b|hey|good morning|good afternoon/.test(q)) {
      return {
        text: 'Hi — I am the RJ Plumbing Services assistant for this preview. Ask about scheduling, a leak, a water heater or drain quote, service areas, or a text-back. You can also call ' + PHONE + '.',
        lead: false
      };
    }
    return {
      text: 'Thanks for the note. I can help with scheduling, urgent leaks, water heater or drain quotes, and service-area questions for Vancouver and Yacolt-area homes. For a live conversation, call ' + PHONE + ' during ' + HOURS + ', or send a text-back request.',
      lead: false
    };
  }

  function botRespond(intent, raw) {
    if (busy) return;
    busy = true;
    setTyping(true);
    var wait = reduced ? 80 : 780;
    window.setTimeout(function () {
      setTyping(false);
      var reply = replyFor(intent, raw);
      addMsg('bot', reply.text);
      if (reply.lead) showLead(true);
      busy = false;
      layout();
    }, wait);
  }

  function openChat() {
    root.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    unread.hidden = true;
    tooltip.hidden = true;
    if (!openedOnce) {
      openedOnce = true;
      addMsg('bot', 'Hi, I’m the 24/7 assistant for RJ Plumbing Services. I can take a message anytime and help with scheduling, leaks, quotes, or service-area questions for Vancouver and Yacolt, WA homes.\n\nOffice hours on this site are ' + HOURS + '. Call ' + PHONE + ' to talk with the local team.');
    }
    window.setTimeout(function () { input.focus(); }, 40);
    layout();
  }

  function closeChat() {
    root.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    showLead(false);
    layout();
    launcher.focus();
  }

  function weatherRects() {
    var rects = [];
    document.querySelectorAll('.wx').forEach(function (node) {
      var r = visibleRect(node);
      if (r) rects.push(r);
    });
    return rects;
  }

  function stickyRect() {
    var bar = document.querySelector('.mobile-sticky-bar');
    if (!bar) return null;
    var style = window.getComputedStyle(bar);
    if (style.display === 'none' || style.position !== 'fixed') return null;
    var r = bar.getBoundingClientRect();
    return r.height > 8 ? r : null;
  }

  function hitsAny(box, rects, gap) {
    for (var i = 0; i < rects.length; i++) {
      if (overlaps(box, rects[i], gap)) return rects[i];
    }
    return null;
  }

  function setAnchor(right, bottom) {
    root.style.right = right + 'px';
    root.style.bottom = bottom + 'px';
    root.style.left = 'auto';
    root.style.setProperty('--rj-vcw-right', right + 'px');
    root.style.setProperty('--rj-vcw-bottom', bottom + 'px');
  }

  function setPanelSize(heightPx) {
    if (!heightPx) {
      panel.style.height = '';
      panel.style.maxHeight = '';
      return;
    }
    panel.style.height = heightPx + 'px';
    panel.style.maxHeight = heightPx + 'px';
  }

  var layingOut = false;
  function layout() {
    if (layingOut) return;
    layingOut = true;
    try {
      layoutNow();
    } finally {
      layingOut = false;
    }
  }

  function layoutNow() {
    var gap = 16;
    var mobile = window.innerWidth <= 768;
    var baseRight = mobile ? 12 : 18;
    var baseBottom = stickyClearance();
    var open = root.classList.contains('is-open');
    setPanelSize(0);
    setAnchor(baseRight, baseBottom);

    var weathers = weatherRects();
    var sticky = stickyRect();
    var obstacles = weathers.slice();
    if (sticky) obstacles.push(sticky);

    var box = root.getBoundingClientRect();
    if (!hitsAny(box, obstacles, 12)) return;

    if (!mobile && weathers.length) {
      var weather = weathers[0];
      var roomLeft = weather.left - gap - 12;
      if (roomLeft >= box.width) {
        setAnchor(Math.max(12, window.innerWidth - weather.left + gap), baseBottom);
        box = root.getBoundingClientRect();
        if (!hitsAny(box, obstacles, 12)) return;
      }
    }

    weathers = weatherRects();
    obstacles = weathers.slice();
    if (sticky) obstacles.push(sticky);
    if (!weathers.length) return;

    var weatherTop = Math.min.apply(null, weathers.map(function (w) { return w.top; }));
    var weatherBottom = Math.max.apply(null, weathers.map(function (w) { return w.bottom; }));
    var floor = sticky ? sticky.top - gap : window.innerHeight - 12;
    var spaceBelow = floor - (weatherBottom + gap);
    var spaceAbove = weatherTop - gap - 12;
    box = root.getBoundingClientRect();

    function placeInBand(bandTop, bandBottom) {
      var avail = Math.floor(bandBottom - bandTop);
      if (avail < (open ? 340 : 64)) return false;
      if (open) {
        var chrome = 0;
        var target = Math.max(340, Math.min(avail, 560));
        if (target > avail) target = avail;
        setPanelSize(target);
        box = root.getBoundingClientRect();
        chrome = box.height - panel.getBoundingClientRect().height;
        if (box.height > avail) {
          setPanelSize(Math.max(340, avail - chrome));
          box = root.getBoundingClientRect();
        }
      }
      box = root.getBoundingClientRect();
      if (box.height > avail + 2) return false;
      var cssBottom = Math.max(baseBottom, Math.round(window.innerHeight - bandBottom));
      setAnchor(baseRight, cssBottom);
      box = root.getBoundingClientRect();
      return !hitsAny(box, weatherRects().concat(sticky ? [sticky] : []), 12);
    }

    if (spaceBelow >= (open ? 340 : box.height) && placeInBand(weatherBottom + gap, floor)) return;
    if (spaceAbove >= (open ? 340 : box.height) && placeInBand(12, weatherTop - gap)) return;
    if (!open && spaceBelow >= spaceAbove && placeInBand(weatherBottom + gap, floor)) return;
    if (!open && placeInBand(12, weatherTop - gap)) return;

    if (open) {
      root.classList.remove('is-open');
      launcher.setAttribute('aria-expanded', 'false');
      layoutNow();
    }
  }

  launcher.addEventListener('click', function () {
    if (root.classList.contains('is-open')) closeChat();
    else openChat();
  });
  closeBtn.addEventListener('click', closeChat);
  dismissTip.addEventListener('click', function () {
    tooltip.hidden = true;
    try { sessionStorage.setItem('rj-vcw-tip', '1'); } catch (e) {}
    layout();
  });

  chips.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-quick]');
    if (!btn || busy) return;
    var id = btn.getAttribute('data-quick');
    addMsg('user', btn.textContent);
    botRespond(id, btn.textContent);
  });

  composer.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var text = (input.value || '').trim();
    if (!text || busy) return;
    addMsg('user', text);
    input.value = '';
    botRespond('', text);
  });

  leadCancel.addEventListener('click', function () {
    showLead(false);
  });

  lead.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = (document.getElementById('rj-vcw-lead-name').value || '').trim();
    var phone = (document.getElementById('rj-vcw-lead-phone').value || '').trim();
    var issue = (document.getElementById('rj-vcw-lead-issue').value || '').trim();
    var err = document.getElementById('rj-vcw-lead-error');
    if (!name || !phone) {
      err.classList.add('is-on');
      return;
    }
    err.classList.remove('is-on');
    showLead(false);
    addMsg('user', 'Please text me back: ' + name + ', ' + phone + (issue ? ' — ' + issue : ''));
    busy = true;
    setTyping(true);
    window.setTimeout(function () {
      setTyping(false);
      addMsg('bot', 'Thanks, ' + name + '. This preview captured your text-back request for ' + phone + '.');
      addMsg('note', 'Demo Mode: in the live Vendasta Web Chat widget, this conversation and lead go straight into the business’s Vendasta Inbox & CRM for instant SMS or web follow-up. No message was sent from this mockup. For real help now, call ' + PHONE + '.');
      busy = false;
      layout();
    }, reduced ? 80 : 820);
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && root.classList.contains('is-open')) closeChat();
  });

  var layoutQueued = false;
  function queueLayout() {
    if (layoutQueued) return;
    layoutQueued = true;
    window.requestAnimationFrame(function () {
      layoutQueued = false;
      layout();
    });
  }

  window.addEventListener('resize', queueLayout);
  window.addEventListener('scroll', queueLayout, { passive: true });
  window.addEventListener('scrollend', queueLayout);
  window.addEventListener('load', queueLayout);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(queueLayout);
    document.querySelectorAll('.wx, .mobile-sticky-bar').forEach(function (node) { ro.observe(node); });
  }
  window.setTimeout(queueLayout, 400);
  window.setTimeout(queueLayout, 1400);
  layout();
})();
