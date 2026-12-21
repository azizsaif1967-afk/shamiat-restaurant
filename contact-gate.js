/* Shamiat contact gate (dubizzle-style). Phone numbers stay hidden until the visitor fills one
   enquiry form (name, mobile, guests, Dubai/Abu Dhabi area, date, time). Every WhatsApp tap goes through
   the form (saved values prefill for repeat visitors) so each chat arrives with the full brief. Logs visits, clicks, forms, WA + call taps
   to nsd-leads-api /api/shamiat (report: azizsaif.com/shamiat-seo-aeo-geo-news). Numbers stay in the
   HTML source + JSON-LD, so search engines and no-JS visitors still see them. */
(function () {
  var API = 'https://nsd-leads-api.vercel.app/api/shamiat';
  var KEY = 'shamiat_unlocked';
  var AR = /^ar/i.test(document.documentElement.lang);
  var T = AR ? {
    show: 'إظهار الرقم', title: 'اطلب عرض سعر عبر واتساب', sub: 'املأ التفاصيل وتصلنا رسالتك على واتساب جاهزة.',
    f: { n: 'اسمك الكريم', m: 'رقم جوالك', g: 'عدد الضيوف', a: 'الموقع', d: 'التاريخ', t: 'الوقت' },
    pick: 'اختر المنطقة', dxb: 'دبي', auh: 'أبوظبي', other: 'منطقة أخرى في الإمارات',
    send: 'إرسال عبر واتساب', close: 'إغلاق', err: 'أكمل كل الحقول (جوال صحيح، ضيوف 1 أو أكثر)',
    done: 'شكرًا! تم فتح واتساب. رقمنا:', call: 'اتصال', wa: 'فتح واتساب'
  } : {
    show: 'Show number', title: 'Get a catering quote on WhatsApp', sub: 'Fill in the details and your WhatsApp message arrives ready.',
    f: { n: 'Your good name', m: 'Mobile number', g: 'No. of guests', a: 'Location', d: 'Date', t: 'Time' },
    pick: 'Select your area', dxb: 'Dubai', auh: 'Abu Dhabi', other: 'Other UAE area',
    send: 'Send on WhatsApp', close: 'Close', err: 'Fill every field (valid mobile, guests 1 or more)',
    done: 'Thank you! WhatsApp is opening. Our number:', call: 'Call', wa: 'Open WhatsApp'
  };
  var AREAS = { dxb: 'al-barari,al-barsha,al-furjan,al-garhoud,al-jaddaf,al-karama,al-khawaneej,al-mamzar,al-manara,al-mizhar,al-nahda,al-quoz,al-qusais,al-rashidiya,al-safa,al-satwa,al-sufouh,al-twar,al-warqa,al-wasl,arabian-ranches,arjan,bur-dubai,business-bay,damac-hills,damac-hills-2,deira,difc,downtown-dubai,dubai-airport-freezone,dubai-creek-harbour,dubai-design-district,dubai-festival-city,dubai-harbour,dubai-hills-estate,dubai-investments-park,dubai-marina,dubai-maritime-city,dubai-production-city,dubai-silicon-oasis,dubai-south,dubai-sports-city,dubai-studio-city,dubailand-residence-complex,emirates-hills,hor-al-anz,international-city,jbr,jebel-ali,jlt,jumeirah,jumeirah-golf-estates,jumeirah-islands,jumeirah-park,jvc,jvt,meydan,mina-rashid,mirdif,motor-city,mudon,muhaisnah,nad-al-hamar,nad-al-sheba,oud-metha,palm-jumeirah,remraam,serena,sheikh-zayed-road,sobha-hartland,the-greens-views,the-springs-meadows-lakes,the-valley,tilal-al-ghaf,town-square,umm-suqeim,villanova,zabeel'.split(','), auh: 'adnec-al-safarat,al-ain,al-bahia,al-bateen,al-danah,al-falah,al-ghadeer,al-karamah,al-maqtaa,al-maryah-island,al-mina,al-mushrif,al-nahyan,al-raha-beach,al-raha-gardens,al-rahba,al-ras-al-akhdar,al-reef,al-reem-island,al-samha,al-shahama,al-shamkha,al-wahda,bain-al-jessrain,baniyas,corniche-al-khalidiyah,downtown-hamdan-street,hudayriyat-island,jubail-island,khalifa-city,kizad,masdar-city,mohammed-bin-zayed-city,musaffah,riyadh-city,saadiyat-island,shakhbout-city,tourist-club-area,yas-island,zayed-city'.split(',') };
  var UP = { jlt: 'JLT', jbr: 'JBR', jvc: 'JVC', jvt: 'JVT', difc: 'DIFC', adnec: 'ADNEC', kizad: 'KIZAD' };
  var nice = function (slug) { return slug.split('-').map(function (w) { return UP[w] || (w === 'al' ? 'Al' : w.charAt(0).toUpperCase() + w.slice(1)); }).join(' '); };
  var esc = function (v) { return String(v).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var SAVE = 'shamiat_enquiry';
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
    '.cg-box{background:#fff;color:#111;max-width:440px;width:100%;max-height:92vh;overflow:auto;border-radius:14px;padding:22px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)}' +
    '.cg-box h3{margin:0 0 4px;font-size:20px;color:#111}.cg-box p{margin:0 0 14px;color:#444;font-size:14px}' +
    '.cg-box label{display:block;font-weight:700;margin-bottom:6px}.cg-f{margin-bottom:10px}.cg-2{display:flex;gap:8px}.cg-2 .cg-f{flex:1;min-width:0}.cg-box label{font-size:14px}.cg-box input,.cg-box select,.cg-box textarea{width:100%;box-sizing:border-box;padding:12px;border:2px solid #222;border-radius:10px;font:16px system-ui,sans-serif}' +
    '.cg-err{color:#c00;font-size:13px;min-height:18px;margin-top:4px}.cg-row{display:flex;gap:8px;margin-top:12px}' +
    '.cg-row button,.cg-row a{flex:1;padding:12px;border-radius:999px;border:2px solid #111;font:700 15px system-ui,sans-serif;cursor:pointer;text-align:center;text-decoration:none;color:#111;background:#fff}' +
    '.cg-row .cg-go{background:#111;color:#fff}.cg-row .cg-wa{background:#25D366;border-color:#25D366;color:#fff}' +
    '.cg-dots{display:flex;gap:6px;margin-bottom:12px}.cg-dots i{flex:1;height:4px;border-radius:2px;background:#ddd}.cg-dots i.on{background:#c00}' +
    '.cg-x{float:right;background:none;border:0;font-size:22px;cursor:pointer;color:#111}.cg-big{font-size:24px;font-weight:800;margin:6px 0 4px;color:#111}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var pending = null, lastFocus = null;
  function openGate(target) {
    pending = target; lastFocus = document.activeElement;
    var saved = {}; try { saved = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) {}
    // preselect the area of the community page the visitor is on
    var here = (location.pathname.match(/\/(?:ar\/)?(catering|abu-dhabi-catering)\/([a-z0-9-]+)\//) || []);
    var area = saved.a || (here[1] ? (here[1] === 'catering' ? 'dxb:' : 'auh:') + here[2] : '');
    var m = document.createElement('div');
    m.className = 'cg-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'cg-t');
    if (AR) m.dir = 'rtl';
    document.body.appendChild(m);
    function close() { m.remove(); document.removeEventListener('keydown', onKey); if (lastFocus) lastFocus.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    var opts = function (k) { return '<optgroup label="' + T[k] + '">' + AREAS[k].map(function (s) { var v = k + ':' + s; return '<option value="' + v + '"' + (v === area ? ' selected' : '') + '>' + nice(s) + '</option>'; }).join('') + '</optgroup>'; };
    var today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    var fld = function (id, label, input) { return '<div class="cg-f"><label for="cg-' + id + '">' + label + '</label>' + input + '</div>'; };
    m.innerHTML = '<form class="cg-box" novalidate><button type="button" class="cg-x" aria-label="' + T.close + '">×</button>' +
      '<h3 id="cg-t">' + T.title + '</h3><p>' + T.sub + '</p>' +
      fld('n', T.f.n, '<input id="cg-n" autocomplete="name" maxlength="60" value="' + esc(saved.n || '') + '">') +
      fld('m', T.f.m, '<input id="cg-m" type="tel" autocomplete="tel" inputmode="tel" placeholder="05x xxx xxxx" value="' + esc(saved.m || '') + '">') +
      '<div class="cg-2">' + fld('g', T.f.g, '<input id="cg-g" type="number" inputmode="numeric" min="1" max="5000" value="' + esc(saved.g || '') + '">') +
      fld('a', T.f.a, '<select id="cg-a"><option value="">' + T.pick + '</option>' + opts('dxb') + opts('auh') + '<option value="oth:other"' + (area === 'oth:other' ? ' selected' : '') + '>' + T.other + '</option></select>') + '</div>' +
      '<div class="cg-2">' + fld('d', T.f.d, '<input id="cg-d" type="date" min="' + today + '">') + fld('t', T.f.t, '<input id="cg-t2" type="time">') + '</div>' +
      '<div class="cg-err" role="alert"></div>' +
      '<div class="cg-row"><button type="submit" class="cg-go cg-wa">' + T.send + '</button></div></form>';
    var f = m.querySelector('form'), $ = function (id) { return m.querySelector('#cg-' + id); };
    m.querySelector('.cg-x').onclick = close;
    (saved.n ? $('g') : $('n')).focus();
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = { n: $('n').value.trim(), m: $('m').value.trim().replace(/[-()\s]/g, ''), g: parseInt($('g').value, 10), a: $('a').value, d: $('d').value, t: $('t2').value };
      if (!v.n || !/^\+?[0-9]{7,15}$/.test(v.m) || !(v.g >= 1) || !v.a || !v.d || !v.t) { m.querySelector('.cg-err').textContent = T.err; return; }
      var grp = v.a.split(':'), where = grp[0] === 'oth' ? T.other : nice(grp[1]) + ', ' + (grp[0] === 'dxb' ? 'Dubai' : 'Abu Dhabi');
      var brief = 'Name: ' + v.n + '\nMobile: ' + v.m + '\nGuests: ' + v.g + '\nLocation: ' + where + '\nDate: ' + v.d + '\nTime: ' + v.t;
      try { localStorage.setItem(SAVE, JSON.stringify({ n: v.n, m: v.m, g: v.g, a: v.a })); localStorage.setItem(KEY, '1'); } catch (er) {}
      send({ t: 'form', name: v.n, phone: v.m, guests: v.g, area: where, date: v.d, time: v.t, need: brief.replace(/\n/g, ' | '), button: (pending && pending.label) || '' });
      // Gmail alert via FormSubmit (Cloudflare blocks it server-side). FormSubmit activates per referer URL, so every
      // page sends the one activated URL (same-origin referrer override is allowed by fetch).
      try {
        // no keepalive: Chrome drops keepalive requests that need a CORS preflight (JSON).
        fetch('https://formsubmit.co/ajax/aziz@azizsaif.com', { method: 'POST',
          referrer: 'https://shamiatrestaurant.com/sharjah-catering/al-majaz/', referrerPolicy: 'unsafe-url',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ _subject: 'Shamiat catering lead · ' + v.g + ' guests · ' + where + ' · ' + v.d, _template: 'table', _captcha: 'false',
            name: v.n, mobile: v.m, guests: v.g, location: where, date: v.d, time: v.t, page: location.href, button: (pending && pending.label) || '' }) }).catch(function () {});
      } catch (er) {}
      // keep any text a page form (e.g. order builder) already put in the WhatsApp link
      var d = pending && pending.num || '971556492370', extra = '';
      try { if (pending && pending.url) extra = new URL(pending.url).searchParams.get('text') || ''; } catch (er) {}
      if (/___/.test(extra)) extra = ''; // blank page template, the form already covers it
      var wa = 'https://wa.me/' + d + '?text=' + encodeURIComponent((AR ? 'مرحبًا شاميات، طلب عرض سعر للتموين\n' : 'Hi Shamiat, catering enquiry\n') + brief + (extra ? '\n\n' + extra : '') + '\nPage: ' + location.href);
      send({ t: 'wa', button: 'after-form' });
      revealAll();
      wo.call(window, wa, '_blank', 'noopener'); // inside the submit gesture, so popup blockers allow it
      m.innerHTML = '<div class="cg-box"><button type="button" class="cg-x" aria-label="' + T.close + '">×</button>' +
        '<h3 id="cg-t">' + T.done + '</h3><div class="cg-big cg-real">' + pretty(d) + '</div>' +
        '<div class="cg-row"><a class="cg-call" href="tel:+' + d + '">📞 ' + T.call + '</a><a class="cg-wa" href="' + wa + '" target="_blank" rel="noopener">' + T.wa + '</a></div></div>';
      m.querySelector('.cg-x').onclick = close;
      m.querySelector('.cg-wa').focus();
    };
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
    if (unlocked() && k === 'call') { send({ t: k, button: (a.textContent || '').trim().slice(0, 60) }); return; }
    e.preventDefault(); e.stopPropagation();
    openGate({ k: k, num: digits(a.href), url: k === 'wa' ? a.href : '', label: (a.textContent || '').trim().slice(0, 60) });
  }, true);

  /* forms on the page that open WhatsApp through window.open */
  var wo = window.open;
  window.open = function (url) {
    var k = typeof url === 'string' ? kind(url) : '';
    if (!k) return wo.apply(window, arguments);
    if (unlocked() && k === 'call') { send({ t: k, button: 'page-form' }); return wo.apply(window, arguments); }
    openGate({ k: k, num: digits(url), url: url, label: 'page-form' });
    return null;
  };

  function init() { if (unlocked()) return; maskText(document.body); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
