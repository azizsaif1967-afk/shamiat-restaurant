/* Shamiat contact gate (dubizzle-style). Phone + WhatsApp numbers stay hidden until the visitor
   fills a 3-step enquiry (email -> mobile -> requirements). Logs visits, clicks, forms, WA + call taps
   to nsd-leads-api /api/shamiat (report: azizsaif.com/shamiat-seo-aeo-geo-news). Numbers stay in the
   HTML source + JSON-LD, so search engines and no-JS visitors still see them. */
(function () {
  var API = 'https://nsd-leads-api.vercel.app/api/shamiat';
  var KEY = 'shamiat_unlocked';
  var AR = /^ar/i.test(document.documentElement.lang);
  var T = AR ? {
    show: 'إظهار الرقم', title: 'اطلب عرض سعر', sub: 'ثلاث خطوات قصيرة ثم يظهر الرقم وواتساب.',
    q: ['بريدك الإلكتروني', 'رقم جوالك', 'ما تحتاجه (التاريخ، عدد الضيوف، المناسبة، المنطقة)'],
    next: 'التالي', send: 'إرسال وإظهار الرقم', back: 'رجوع', close: 'إغلاق',
    err: ['أدخل بريدًا صحيحًا', 'أدخل رقم جوال صحيحًا', 'اكتب ما تحتاجه'],
    done: 'شكرًا! هذا رقمنا:', call: 'اتصال', wa: 'واتساب'
  } : {
    show: 'Show number', title: 'Get a catering quote', sub: 'Three quick steps, then the number and WhatsApp open.',
    q: ['Your email', 'Your mobile number', 'What do you need? (date, guests, occasion, area)'],
    next: 'Next', send: 'Send & show number', back: 'Back', close: 'Close',
    err: ['Enter a valid email', 'Enter a valid mobile number', 'Tell us what you need'],
    done: 'Thank you! Here is our number:', call: 'Call', wa: 'WhatsApp'
  };
  var unlocked = function () { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  var page = location.pathname.toLowerCase().replace(/[^a-z0-9\/._-]/g, '').slice(0, 120) || '/';
  function send(ev, beacon) {
    ev.page = page; ev.referrer = document.referrer.slice(0, 300);
    var q = new URLSearchParams(location.search);
    if (q.get('utm_source')) ev.utm_source = q.get('utm_source');
    if (q.get('utm_campaign')) ev.utm_campaign = q.get('utm_campaign');
    var body = JSON.stringify(ev);
    try {
      if (beacon && navigator.sendBeacon) return navigator.sendBeacon(API, body);
      fetch(API, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } });
    } catch (e) {}
  }

  /* visits + clicks: one beacon per page visit when the tab hides */
  var clicks = 0, sent = false;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a,button,[role=button],summary,label')) clicks++; }, true);
  function flush() { if (!sent) { sent = true; send({ t: 'visit', clicks: clicks, ua: navigator.userAgent.slice(0, 200) }, true); } }
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });

  /* numbers */
  var RX = /(\+?971|0)[\s-]?(5\d)[\s-]?(\d)(\d{2})[\s-]?(\d{4})/g;
  var isNum = function (s) { RX.lastIndex = 0; return RX.test(s); };
  var kind = function (href) { return /^tel:/i.test(href) ? 'call' : /wa\.me|whatsapp\.com/i.test(href) ? 'wa' : ''; };
  function digits(href) { var m = href.replace(/\D/g, '').match(/9715\d{8}/); return m ? m[0] : '971556492370'; }
  function pretty(d) { return '+971 ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8); }

  function maskText(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|TITLE)$/.test(p.nodeName) || p.closest('.cg-modal,.cg-real')) return NodeFilter.FILTER_REJECT;
        return isNum(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    }), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (n) {
      RX.lastIndex = 0;
      var frag = document.createDocumentFragment(), s = n.nodeValue, last = 0, m;
      while ((m = RX.exec(s))) {
        frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var sp = document.createElement('span');
        sp.className = 'cg-masked';
        sp.setAttribute('data-real', m[0]);
        sp.textContent = (m[1] === '0' ? '0' : '+971 ') + m[2] + ' ' + m[3] + '•• ••••';
        frag.appendChild(sp);
        last = RX.lastIndex;
      }
      frag.appendChild(document.createTextNode(s.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
    // a link whose only visible text was a number gets a "Show number" hint
    root.querySelectorAll('a[href^="tel:"],a[href*="wa.me"]').forEach(function (a) {
      if (a.querySelector('.cg-masked') && !a.querySelector('.cg-hint')) {
        var h = document.createElement('span'); h.className = 'cg-hint'; h.textContent = ' · ' + T.show; a.appendChild(h);
      }
    });
  }
  function revealAll() {
    document.querySelectorAll('.cg-masked').forEach(function (s) { s.textContent = s.getAttribute('data-real'); s.className = 'cg-real'; });
    document.querySelectorAll('.cg-hint').forEach(function (h) { h.remove(); });
  }

  /* modal */
  var css = '.cg-masked{letter-spacing:.02em}.cg-hint{font-weight:700;text-decoration:underline}' +
    '.cg-modal{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.cg-box{background:#fff;color:#111;max-width:420px;width:100%;border-radius:14px;padding:22px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)}' +
    '.cg-box h3{margin:0 0 4px;font-size:20px;color:#111}.cg-box p{margin:0 0 14px;color:#444;font-size:14px}' +
    '.cg-box label{display:block;font-weight:700;margin-bottom:6px}.cg-box input,.cg-box textarea{width:100%;box-sizing:border-box;padding:12px;border:2px solid #222;border-radius:10px;font:16px system-ui,sans-serif}' +
    '.cg-err{color:#c00;font-size:13px;min-height:18px;margin-top:4px}.cg-row{display:flex;gap:8px;margin-top:12px}' +
    '.cg-row button,.cg-row a{flex:1;padding:12px;border-radius:999px;border:2px solid #111;font:700 15px system-ui,sans-serif;cursor:pointer;text-align:center;text-decoration:none;color:#111;background:#fff}' +
    '.cg-row .cg-go{background:#111;color:#fff}.cg-row .cg-wa{background:#25D366;border-color:#25D366;color:#fff}' +
    '.cg-dots{display:flex;gap:6px;margin-bottom:12px}.cg-dots i{flex:1;height:4px;border-radius:2px;background:#ddd}.cg-dots i.on{background:#c00}' +
    '.cg-x{float:right;background:none;border:0;font-size:22px;cursor:pointer;color:#111}.cg-big{font-size:24px;font-weight:800;margin:6px 0 4px;color:#111}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var pending = null, lastFocus = null;
  function openGate(target) {
    pending = target; lastFocus = document.activeElement;
    var data = ['', '', ''], step = 0;
    var m = document.createElement('div');
    m.className = 'cg-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'cg-t');
    if (AR) m.dir = 'rtl';
    document.body.appendChild(m);
    function close() { m.remove(); document.removeEventListener('keydown', esc); if (lastFocus) lastFocus.focus(); }
    function esc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    function draw() {
      var multi = step === 2;
      m.innerHTML = '<form class="cg-box" novalidate><button type="button" class="cg-x" aria-label="' + T.close + '">×</button>' +
        '<h3 id="cg-t">' + T.title + '</h3><p>' + T.sub + '</p>' +
        '<div class="cg-dots">' + [0, 1, 2].map(function (i) { return '<i class="' + (i <= step ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<label for="cg-in">' + T.q[step] + '</label>' +
        (multi ? '<textarea id="cg-in" rows="3" maxlength="900"></textarea>'
          : '<input id="cg-in" ' + (step === 0 ? 'type="email" autocomplete="email" inputmode="email"' : 'type="tel" autocomplete="tel" inputmode="tel" placeholder="05x xxx xxxx"') + '>') +
        '<div class="cg-err" role="alert"></div>' +
        '<div class="cg-row">' + (step ? '<button type="button" class="cg-back">' + T.back + '</button>' : '') +
        '<button type="submit" class="cg-go">' + (step === 2 ? T.send : T.next) + '</button></div></form>';
      var f = m.querySelector('form'), inp = m.querySelector('#cg-in');
      inp.value = data[step]; inp.focus();
      m.querySelector('.cg-x').onclick = close;
      if (step) m.querySelector('.cg-back').onclick = function () { data[step] = inp.value; step--; draw(); };
      f.onsubmit = function (e) {
        e.preventDefault();
        var v = inp.value.trim();
        var ok = step === 0 ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) : step === 1 ? /^\+?[0-9 ]{7,20}$/.test(v.replace(/[-()]/g, '')) : v.length >= 3;
        if (!ok) { m.querySelector('.cg-err').textContent = T.err[step]; inp.focus(); return; }
        data[step] = step === 1 ? v.replace(/[-()]/g, '') : v;
        if (step < 2) { step++; draw(); return; }
        send({ t: 'form', email: data[0], phone: data[1], need: data[2], button: (pending && pending.label) || '' });
        // Gmail alert via FormSubmit (Cloudflare blocks it server-side). FormSubmit activates per referer URL, so every
        // page sends the one activated URL (same-origin referrer override is allowed by fetch).
        try {
          // no keepalive: Chrome drops keepalive requests that need a CORS preflight (JSON). Modal stays open, page doesn't unload.
          fetch('https://formsubmit.co/ajax/aziz@azizsaif.com', { method: 'POST',
            referrer: 'https://shamiatrestaurant.com/sharjah-catering/al-majaz/', referrerPolicy: 'unsafe-url',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ _subject: 'Shamiat catering lead · ' + data[1] + ' · ' + page, _replyto: data[0], _template: 'table', _captcha: 'false',
              email: data[0], mobile: data[1], requirements: data[2], page: location.href, button: (pending && pending.label) || '' }) }).catch(function () {});
        } catch (er) {}
        try { localStorage.setItem(KEY, '1'); } catch (er) {}
        revealAll(); done();
      };
    }
    function done() {
      var d = pending && pending.num || '971556492370';
      var wa = 'https://wa.me/' + d + '?text=' + encodeURIComponent((AR ? 'مرحبًا شاميات، طلب عرض سعر: ' : 'Hi Shamiat, catering enquiry: ') + data[2]);
      m.innerHTML = '<div class="cg-box"><button type="button" class="cg-x" aria-label="' + T.close + '">×</button>' +
        '<h3 id="cg-t">' + T.done + '</h3><div class="cg-big cg-real">' + pretty(d) + '</div>' +
        '<div class="cg-row"><a class="cg-call" href="tel:+' + d + '">📞 ' + T.call + '</a><a class="cg-wa" href="' + wa + '" target="_blank" rel="noopener">' + T.wa + '</a></div></div>';
      m.querySelector('.cg-x').onclick = close;
      m.querySelector('.cg-wa').focus();
      // the url the visitor originally asked for (e.g. a prefilled form message) wins over our generic one
      if (pending && pending.url && pending.k === 'wa') m.querySelector('.cg-wa').href = pending.url;
    }
    draw();
  }

  /* intercept number links */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) {
      var ms = e.target.closest && e.target.closest('.cg-masked');
      if (ms) { e.preventDefault(); openGate({ k: 'call', num: digits(ms.getAttribute('data-real').replace(/^0/, '971')), label: 'masked-text' }); }
      return;
    }
    var k = kind(a.getAttribute('href'));
    if (!k || a.closest('.cg-modal') && !a.matches('.cg-call,.cg-wa')) return;
    if (a.closest('.cg-modal')) { send({ t: k, button: 'after-form' }); return; }
    if (unlocked()) { send({ t: k, button: (a.textContent || '').trim().slice(0, 60) }); return; }
    e.preventDefault(); e.stopPropagation();
    openGate({ k: k, num: digits(a.href), url: k === 'wa' ? a.href : '', label: (a.textContent || '').trim().slice(0, 60) });
  }, true);

  /* forms on the page that open WhatsApp through window.open */
  var wo = window.open;
  window.open = function (url) {
    var k = typeof url === 'string' ? kind(url) : '';
    if (!k) return wo.apply(window, arguments);
    if (unlocked()) { send({ t: k, button: 'page-form' }); return wo.apply(window, arguments); }
    openGate({ k: k, num: digits(url), url: url, label: 'page-form' });
    return null;
  };

  function init() { if (unlocked()) return; maskText(document.body); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
