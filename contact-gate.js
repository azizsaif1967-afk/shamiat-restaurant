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
  AREAS.shj = 'abu-shagara,al-azra,al-badayer,al-badie,al-barashi,al-bataeh,al-dhaid,dasman,nahwa,al-falaj,al-fayha,al-fisht,al-ghafia,al-gharb,al-ghubaiba,al-ghuwair,al-hamriyah,al-heera,al-jazzat,al-jubail,al-juraina,al-khalidiya,al-khan,al-khezamia,al-layyeh,al-madam,al-mahatta,al-majaz,al-mamsha,al-mamzar,al-manakh,al-mareija,al-mirgab,al-hazannah,al-mansoura,al-riqa,al-ruqa-al-hamra,al-messaned,sharjah-media-city,sharjah-research-park,al-mughaidir,al-mujarrah,al-muntazah,al-musalla,al-nabba,al-nahda-sharjah,al-nasseriya,al-nouf,al-nud,al-qadisiya,al-qarayen,al-qasba,al-qasimia,al-qulayaa,al-rahmaniya,al-ramaqiya,al-ramtha,al-rifaa,al-sabkha,al-sajaa,al-shahba,al-sharq,al-shuwaihean,al-soor,al-suyoh,al-taawun,al-tay,al-wahda-street,al-yarmook,al-zahia,al-zubair,aljada,bu-daniq,bu-tina,dibba-al-hisn,halwan,hamriyah-free-zone,hoshi,industrial-area,kalba,khor-fakkan,maliha,maryam-island,maysaloon,mleiha,muwaileh,nasma-residences,rolla,saif-zone,samnan,sharjah-garden-city,sharjah-sustainable-city,sharjah-waterfront-city,sharqan,tilal-city,university-city,wadi-al-helo,wasit-suburb,al-rafisah,al-hefaiyah,wadi-shees'.split(',');
  AREAS.ajm = 'ajman-corniche,ajman-downtown,ajman-free-zone,ajman-industrial-area,ajman-marina,ajman-one,ajman-pearl,ajman-university-area,ajman-uptown,al-alia,al-ameera-village,al-amerah,al-bustan,al-butain,al-hamidiya,al-helio,al-humaid-city,al-jerf-industrial,al-jurf,al-liwara,al-mowaihat,al-nakhil,al-nuaimiya,al-owan,al-ramla,al-raqaib,al-rashidiya,al-rawda,al-rumailah,al-sawan,al-tallah,al-yasmeen,al-zahra,al-zorah,emirates-city,garden-city-ajman,manama-ajman,masfout,musheiref'.split(',');
  AREAS.rak = 'al-dhait,al-hamra-village,al-jazirah-al-hamra,al-marjan-island,al-nakheel,al-qusaidat,al-rams,corniche-al-qawasim,dafan-al-nakheel,jebel-jais,khor-khwair,khuzam,mina-al-arab,rak-old-town,rakez,seih-al-uraibi'.split(',');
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
    '.cg-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cg-opts button{padding:14px 8px;border:2px solid #222;border-radius:10px;background:#fff;color:#111;font:700 16px system-ui,sans-serif;cursor:pointer}.cg-opts button[aria-pressed=true]{background:#111;color:#fff}.cg-err a{color:#c00;font-weight:700}.cg-box h3:focus{outline:0}' +
    '.cg-sum{white-space:pre-wrap;word-break:break-word;background:#f4efe6;color:#111;border-radius:10px;padding:12px;margin:0 0 12px;font:14px/1.5 system-ui,sans-serif;text-align:start}' +
    '.cg-dots{display:flex;gap:6px;margin-bottom:12px}.cg-dots i{flex:1;height:4px;border-radius:2px;background:#ddd}.cg-dots i.on{background:#c00}' +
    '.cg-x{float:right;background:none;border:0;font-size:22px;cursor:pointer;color:#111}.cg-big{font-size:24px;font-weight:800;margin:6px 0 4px;color:#111}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var pending = null, lastFocus = null;
  var CATERING = '971556492370', MIN = 50; // catering minimum; the restaurant number takes any party size
  var Q = AR ? {
    city: 'في أي مدينة؟', where: 'ما هو العنوان؟', when: 'كم عدد الضيوف ومتى؟', who: 'كيف نتواصل معك؟', how: 'كيف تود الإرسال؟',
    area: 'المنطقة', addr: 'العنوان (المبنى / الشارع / رقم الفيلا)', other: 'إمارة أخرى', next: 'التالي', back: 'رجوع',
    wa: 'إرسال عبر واتساب', form: 'إرسال النموذج', formNote: 'أرسل النموذج وسنتواصل معك، أو أكمل على واتساب.',
    need: 'يرجى إكمال كل الحقول.', phone: 'يرجى إدخال رقم جوال صحيح.', min: 'الحد الأدنى للتموين 50 ضيفاً. للطلبات الأصغر اتصل بالمطعم:',
    sending: 'جارٍ الإرسال…', ok: 'شكرًا! وصلنا طلبك.', okNote: 'سنتواصل معك على الرقم الذي أدخلته.', fail: 'تعذر الإرسال. يرجى الإرسال عبر واتساب.', step: 'الخطوة'
  } : {
    city: 'Which city?', where: 'What is the address?', when: 'How many guests, and when?', who: 'How do we reach you?', how: 'How would you like to send it?',
    area: 'Area', addr: 'Local address (building / street / villa no.)', other: 'Other emirate', next: 'Next', back: 'Back',
    wa: 'Send on WhatsApp', form: 'Submit the form', formNote: 'Submit the form and we contact you, or continue on WhatsApp.',
    need: 'Please fill in every field.', phone: 'Please enter a valid mobile number.', min: 'Catering starts from 50 guests. For a smaller order, call the restaurant:',
    sending: 'Sending…', ok: 'Thank you! We have your request.', okNote: 'We will contact you on the number you gave.', fail: 'Could not send. Please use WhatsApp instead.', step: 'Step'
  };
  var CITIES = [['dxb', 'Dubai', 'دبي'], ['auh', 'Abu Dhabi', 'أبوظبي'], ['shj', 'Sharjah', 'الشارقة'], ['ajm', 'Ajman', 'عجمان'], ['rak', 'Ras Al Khaimah', 'رأس الخيمة'], ['oth', 'Other emirate', '']];
  var PATHS = { 'catering': 'dxb', 'abu-dhabi-catering': 'auh', 'sharjah-catering': 'shj', 'ajman-catering': 'ajm', 'ras-al-khaimah-catering': 'rak' };
  function openGate(target) {
    pending = target; lastFocus = document.activeElement;
    var num = pending.num || CATERING, min = num === CATERING ? MIN : 1;
    var v = {}; try { v = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) {}
    if (v.a && !v.c) { var old = v.a.split(':'); if (AREAS[old[0]]) { v.c = old[0]; v.a = nice(old[1]); } else v.a = ''; } // values saved by the old one-page form
    var here = location.pathname.match(/\/([a-z-]+-catering|catering)\/(?:([a-z0-9-]+)\/)?/) || [];
    if (!v.c && PATHS[here[1]]) { v.c = PATHS[here[1]]; if (here[2]) v.a = nice(here[2]); }
    var pf = document.getElementById('qform'); // catering page form already filled: carry its answers over
    if (pf) [['n', 'name'], ['m', 'mobile'], ['g', 'guests'], ['d', 'date']].forEach(function (x) { var el = pf.elements[x[1]]; if (el && el.value) v[x[0]] = el.value; });
    var today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), step = 0, busy = false;

    var m = document.createElement('div'); m.className = 'cg-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'cg-title');
    if (AR) m.dir = 'rtl';
    document.body.appendChild(m);
    function close() { m.remove(); document.removeEventListener('keydown', onKey); if (lastFocus) lastFocus.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    var $ = function (id) { return m.querySelector('#cg-' + id); };
    var fld = function (id, label, attrs) { return '<div class="cg-f"><label for="cg-' + id + '">' + label + '</label><input id="cg-' + id + '" value="' + esc(v[id] || '') + '" ' + attrs + '></div>'; };
    var X = '<button type="button" class="cg-x" aria-label="' + T.close + '">×</button>';
    var err = function (html) { m.querySelector('.cg-err').innerHTML = html; return false; };
    var cityName = function () { return CITIES.filter(function (c) { return c[0] === v.c; })[0][1]; };
    var STEPS = [
      { q: Q.city, html: function () { return '<div class="cg-opts">' + CITIES.map(function (c) { return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (c[0] === v.c) + '">' + (c[0] === 'oth' ? Q.other : c[AR ? 2 : 1]) + '</button>'; }).join('') + '</div>'; } },
      { q: Q.where, ids: ['a', 'ad'], html: function () {
        return fld('a', Q.area, 'list="cg-areas" maxlength="60" autocomplete="address-level2"') + '<datalist id="cg-areas">' + (AREAS[v.c] || []).map(function (s) { return '<option value="' + nice(s) + '">'; }).join('') + '</datalist>' +
          fld('ad', Q.addr, 'maxlength="160" autocomplete="street-address"'); } },
      { q: Q.when, ids: ['g', 'd', 't'], html: function () {
        return fld('g', T.f.g + (min > 1 ? ' (' + min + '+)' : ''), 'type="number" inputmode="numeric" min="' + min + '" max="5000"') + '<div class="cg-2">' + fld('d', T.f.d, 'type="date" min="' + today + '"') + fld('t', T.f.t, 'type="time"') + '</div>'; },
        ok: function () {
          if (!(+v.g >= min)) return err(Q.min + ' <a class="cg-call" href="tel:+971547816266" dir="ltr">+971 54 781 6266</a>');
          return v.d >= today || err(Q.need); } },
      { q: Q.who, ids: ['n', 'm'], html: function () { return fld('n', T.f.n, 'autocomplete="name" maxlength="60"') + fld('m', T.f.m, 'type="tel" autocomplete="tel" inputmode="tel" placeholder="05x xxx xxxx"'); },
        ok: function () { v.m = v.m.replace(/[-()\s]/g, ''); return /^\+?[0-9]{7,15}$/.test(v.m) || err(Q.phone); } },
      { q: Q.how, html: function () { return '<pre class="cg-sum">' + esc(brief()) + '</pre><p>' + Q.formNote + '</p><div class="cg-row"><button type="button" class="cg-wa" data-send="wa">' + Q.wa + '</button><button type="button" class="cg-go" data-send="form">' + Q.form + '</button></div>'; } }
    ];
    function brief() { return 'Name: ' + v.n + '\nMobile: ' + v.m + '\nCity: ' + cityName() + '\nArea: ' + v.a + '\nAddress: ' + v.ad + '\nGuests: ' + v.g + '\nDate: ' + v.d + '\nTime: ' + v.t; }
    function draw() {
      var s = STEPS[step];
      m.innerHTML = '<form class="cg-box" novalidate>' + X + '<div class="cg-dots" aria-hidden="true">' + STEPS.map(function (_, i) { return '<i' + (i <= step ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
        '<p>' + Q.step + ' ' + (step + 1) + ' / ' + STEPS.length + '</p><h3 id="cg-title" tabindex="-1">' + s.q + '</h3>' + s.html() + '<div class="cg-err" role="alert"></div>' +
        '<div class="cg-row">' + (step ? '<button type="button" data-back>' + Q.back + '</button>' : '') + (s.ids ? '<button type="submit" class="cg-go">' + Q.next + '</button>' : '') + '</div></form>';
      m.querySelector('.cg-x').onclick = close;
      (m.querySelector('input') || $('title')).focus();
    }
    function next() {
      var s = STEPS[step];
      (s.ids || []).forEach(function (id) { v[id] = $(id).value.trim(); });
      if ((s.ids || []).some(function (id) { return !v[id]; })) return err(Q.need);
      if (s.ok && s.ok() !== true) return;
      step++; draw();
    }
    m.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); if (STEPS[step].ids) next(); });
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c) { if (v.c && v.c !== b.dataset.c) v.a = v.ad = ''; v.c = b.dataset.c; next(); }
      else if ('back' in b.dataset) { (STEPS[step].ids || []).forEach(function (id) { v[id] = $(id).value.trim(); }); step--; draw(); }
      else if (b.dataset.send && !busy) finish(b.dataset.send);
    });
    function finish(how) {
      busy = true;
      var text = brief(), where = v.a + ', ' + cityName();
      try { localStorage.setItem(SAVE, JSON.stringify({ n: v.n, m: v.m, g: v.g, c: v.c, a: v.a, ad: v.ad })); localStorage.setItem(KEY, '1'); } catch (er) {}
      send({ t: 'form', name: v.n, phone: v.m, guests: String(v.g), area: where.slice(0, 80), date: v.d, time: v.t, need: text.replace(/\n/g, ' | ') + ' | Sent by: ' + how, button: (pending && pending.label) || '' });
      dispatchEvent(new CustomEvent('cg-lead', { detail: { k: how === 'wa' ? 'whatsapp' : 'form', text: text } })); // voice.js follow-up
      // Gmail alert via FormSubmit (Cloudflare blocks it server-side). FormSubmit activates per referer URL, so every
      // page sends the one activated URL (same-origin referrer override is allowed by fetch).
      // no keepalive: Chrome drops keepalive requests that need a CORS preflight (JSON).
      var mail; try {
        mail = fetch('https://formsubmit.co/ajax/aziz@azizsaif.com', {
          method: 'POST', referrer: 'https://shamiatrestaurant.com/sharjah-catering/al-majaz/', referrerPolicy: 'unsafe-url',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ _subject: 'Shamiat ' + (min > 1 ? 'catering' : 'restaurant') + ' lead · ' + v.g + ' guests · ' + where + ' · ' + v.d, _template: 'table', _captcha: 'false',
            name: v.n, mobile: v.m, guests: v.g, city: cityName(), area: v.a, address: v.ad, date: v.d, time: v.t, sent_by: how === 'wa' ? 'WhatsApp' : 'Form (please contact them)', page: location.href, button: (pending && pending.label) || '' })
        }).then(function (r) { return r.json(); }).then(function (r) { if (String(r.success) !== 'true') throw 0; });
      } catch (er) { mail = Promise.reject(er); }
      // keep any text a page form (e.g. order builder) already put in the WhatsApp link
      var extra = ''; try { if (pending && pending.url) extra = new URL(pending.url).searchParams.get('text') || ''; } catch (er) {}
      if (/___/.test(extra)) extra = ''; // blank page template, the quiz already covers it
      var wa = 'https://wa.me/' + num + '?text=' + encodeURIComponent((AR ? 'مرحبًا شاميات، طلب عرض سعر\n' : 'Hi Shamiat, ' + (min > 1 ? 'catering enquiry' : 'I would like to order') + '\n') + text + (extra ? '\n\n' + extra : '') + '\nPage: ' + location.href);
      function done(title, note) {
        revealAll();
        m.innerHTML = '<div class="cg-box">' + X + '<h3 id="cg-title" tabindex="-1">' + title + '</h3><p>' + note + '</p><div class="cg-big cg-real" dir="ltr">' + pretty(num) + '</div>' +
          '<div class="cg-row"><a class="cg-call" href="tel:+' + num + '">📞 ' + T.call + '</a><a class="cg-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + T.wa + '</a></div></div>';
        m.querySelector('.cg-x').onclick = close; $('title').focus();
      }
      if (how === 'wa') {
        mail.catch(function () {});
        send({ t: 'wa', button: 'after-form' });
        wo.call(window, wa, '_blank', 'noopener'); // inside the click gesture, so popup blockers allow it
        done(T.done, '');
      } else {
        err(Q.sending);
        mail.then(function () { done(Q.ok, Q.okNote); }, function () { busy = false; err(Q.fail); });
      }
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
  /* voice agent (Gemini Live): self-hosted copy of azizsaif.com/voice/agent.js */
  var vs = document.createElement('script'); vs.src = 'https://shamiatrestaurant.com/voice.js'; vs.defer = true;
  Object.assign(vs.dataset, { agent: 'shamiat', float: '', color: '#C45A3D', bottom: '96', bottomMobile: '150', label: 'Talk to us · تحدث معنا', hint: AR ? 'بالعربية أو الإنجليزية. أخبرنا عن مناسبتك وسنرتب عرض السعر.' : 'English or Arabic. Tell us about your event and we arrange your quote.' });
  document.head.appendChild(vs);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
