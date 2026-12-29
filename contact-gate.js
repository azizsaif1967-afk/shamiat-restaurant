/* Shamiat contact gate (dubizzle-style). Phone numbers stay hidden until the visitor fills one
   enquiry form (name, mobile, guests, Dubai area, date, time). Every WhatsApp tap goes through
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
    pick: 'اختر المنطقة', dxb: 'دبي',
    send: 'إرسال عبر واتساب', close: 'إغلاق', err: 'أكمل كل الحقول (جوال صحيح، ضيوف 1 أو أكثر)',
    done: 'شكرًا! تم فتح واتساب. رقمنا:', call: 'اتصال', wa: 'فتح واتساب'
  } : {
    show: 'Show number', title: 'Get a catering quote on WhatsApp', sub: 'Fill in the details and your WhatsApp message arrives ready.',
    f: { n: 'Your good name', m: 'Mobile number', g: 'No. of guests', a: 'Location', d: 'Date', t: 'Time' },
    pick: 'Select your area', dxb: 'Dubai',
    send: 'Send on WhatsApp', close: 'Close', err: 'Fill every field (valid mobile, guests 1 or more)',
    done: 'Thank you! WhatsApp is opening. Our number:', call: 'Call', wa: 'Open WhatsApp'
  };
  var AREAS = { dxb: 'al-barari,al-barsha,al-furjan,al-garhoud,al-jaddaf,al-karama,al-khawaneej,al-mamzar,al-manara,al-mizhar,al-nahda,al-quoz,al-qusais,al-rashidiya,al-safa,al-satwa,al-sufouh,al-twar,al-warqa,al-wasl,arabian-ranches,arjan,bur-dubai,business-bay,damac-hills,damac-hills-2,deira,difc,downtown-dubai,dubai-airport-freezone,dubai-creek-harbour,dubai-design-district,dubai-festival-city,dubai-harbour,dubai-hills-estate,dubai-investments-park,dubai-marina,dubai-maritime-city,dubai-production-city,dubai-silicon-oasis,dubai-south,dubai-sports-city,dubai-studio-city,dubailand-residence-complex,emirates-hills,hor-al-anz,international-city,jbr,jebel-ali,jlt,jumeirah,jumeirah-golf-estates,jumeirah-islands,jumeirah-park,jvc,jvt,meydan,mina-rashid,mirdif,motor-city,mudon,muhaisnah,nad-al-hamar,nad-al-sheba,oud-metha,palm-jumeirah,remraam,serena,sheikh-zayed-road,sobha-hartland,the-greens-views,the-springs-meadows-lakes,the-valley,tilal-al-ghaf,town-square,umm-suqeim,villanova,zabeel'.split(',') };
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
    '.cg-x{float:right;background:none;border:0;font-size:22px;cursor:pointer;color:#111}.cg-row button.on,.cg-combo.on{outline:3px solid #c00}.cg-combo{display:block;width:100%;text-align:start;margin:0 0 8px;padding:12px 14px;border:1px solid #bbb;border-radius:10px;background:#fff;color:#111;font:inherit;cursor:pointer}.cg-combo span{display:block;font-size:14px;color:#444}.cg-sizes{flex-wrap:wrap;margin-bottom:10px}.cg-f select{width:100%;font:inherit;font-size:16px;padding:11px;border:1px solid #bbb;border-radius:8px;background:#fff;color:#111}.cg-menu{max-height:46vh;overflow:auto;border:1px solid #bbb;border-radius:10px}.cg-menu summary{padding:12px 14px;font-weight:700;cursor:pointer;background:#f4f4f4;border-bottom:1px solid #ddd;color:#111}.cg-menu summary b{color:#c00}.cg-dish{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:50px;padding:0 10px 0 14px;border-bottom:1px solid #eee}.cg-box .cg-dish label{flex:1;display:flex;align-items:center;gap:10px;margin:0;padding:12px 0;font-weight:400;font-size:15px;cursor:pointer}.cg-box .cg-dish [type=checkbox]{width:22px;height:22px;flex:none;margin:0;padding:0;accent-color:#c00}.cg-qty{display:flex;align-items:center;gap:4px}.cg-qty[hidden]{display:none}.cg-qty button{width:38px;height:38px;border:1px solid #222;border-radius:8px;background:#fff;color:#111;font:700 18px system-ui,sans-serif;cursor:pointer}.cg-box .cg-qty input{width:54px;padding:7px 2px;text-align:center;border-width:1px}.cg-box .cg-count{margin:8px 0 0;font-weight:700;color:#111}[data-geo]{width:100%;min-height:46px;margin-bottom:8px;border:2px solid #222;border-radius:10px;background:#fff;color:#111;font:700 15px system-ui,sans-serif;cursor:pointer}.cg-start{flex:1 1 360px;max-width:520px}.cg-start .cg-row{display:flex;flex-wrap:wrap;gap:10px}.cg-start button{flex:1 1 40%;min-height:50px;font:inherit;font-weight:700;border:0;border-radius:10px;background:#25D366;color:#06311A;cursor:pointer}.cg-big{font-size:24px;font-weight:800;margin:6px 0 4px;color:#111}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var pending = null, lastFocus = null;
  var CATERING = '971556492370', MIN = 50; // catering minimum; the restaurant number takes any party size
  var Q = AR ? {
    city: 'في أي مدينة؟', where: 'ما هو العنوان؟', many: 'كم عدد الضيوف؟', orType: 'أو اكتب العدد', food: 'اختر قائمة جاهزة', own: 'لا، سأختار بنفسي', ownNote: 'اختر الأطباق التي تريدها وحدد الكمية', dishes: 'اختر أطباقك', tick: 'اختر أي عدد من الأطباق وحدد الكمية (عدد الحصص).', noDish: 'يرجى اختيار طبق واحد على الأقل.', qty: 'الكمية', less: 'أقل', more: 'أكثر', picked: 'الأطباق المختارة:', when: 'متى المناسبة؟', occ: 'نوع المناسبة', pin: 'موقع خرائط جوجل (اختياري)', pinPh: 'الصق رابط خرائط جوجل', here: '📍 استخدم موقعي الحالي', getting: 'جارٍ تحديد موقعك…', pinOk: 'تمت إضافة الموقع.', pinNo: 'تعذر تحديد الموقع. يرجى لصق رابط خرائط جوجل.', pinBad: 'يرجى لصق رابط خرائط جوجل أو ترك الحقل فارغاً.', guests: 'ضيف', voice: 'اطلب بصوتك', start: 'ابدأ بعدد الضيوف. يستغرق دقيقة واحدة.', past: 'هذا الوقت قد مضى. يرجى اختيار وقت لاحق.', who: 'كيف نتواصل معك؟', how: 'كيف تود الإرسال؟',
    area: 'المنطقة', addr: 'العنوان (المبنى / الشارع / رقم الفيلا)', other: 'إمارة أخرى', next: 'التالي', back: 'رجوع',
    wa: 'إرسال عبر واتساب', form: 'إرسال النموذج', formNote: 'أرسل النموذج وسنتواصل معك، أو أكمل على واتساب.',
    need: 'يرجى إكمال كل الحقول.', phone: 'يرجى إدخال رقم جوال صحيح.', min: 'الحد الأدنى للتموين 50 ضيفاً. للطلبات الأصغر اتصل بالمطعم:',
    sending: 'جارٍ الإرسال…', ok: 'شكرًا! وصلنا طلبك.', okNote: 'سنتواصل معك على الرقم الذي أدخلته.', fail: 'تعذر الإرسال. يرجى الإرسال عبر واتساب.', step: 'الخطوة'
  } : {
    where: 'Where in Dubai is your event?', many: 'How many guests?', orType: 'Or type the number', food: 'Choose a combo', own: 'No, I will choose myself', ownNote: 'Tick the dishes you want and set the quantity', dishes: 'Choose your dishes', tick: 'Tick as many dishes as you like and set the quantity (portions).', noDish: 'Please tick at least one dish.', qty: 'Quantity', less: 'Less', more: 'More', picked: 'Dishes chosen:', when: 'When is it?', occ: 'Occasion', pin: 'Google Maps pin (optional)', pinPh: 'Paste a Google Maps link', here: '📍 Use my current location', getting: 'Getting your location…', pinOk: 'Pin added.', pinNo: 'Location is not available. Please paste a Google Maps link.', pinBad: 'Please paste a Google Maps link, or leave the pin empty.', guests: 'guests', voice: 'Order by voice', start: 'Start with the number of guests. It takes one minute.', past: 'That time has already passed. Please choose a later time.', who: 'How do we reach you?', how: 'How would you like to send it?',
    area: 'Area', addr: 'Local address (building / street / villa no.)', other: 'Other emirate', next: 'Next', back: 'Back',
    wa: 'Send on WhatsApp', form: 'Submit the form', formNote: 'Submit the form and we contact you, or continue on WhatsApp.',
    need: 'Please fill in every field.', phone: 'Please enter a valid mobile number.', min: 'Catering starts from 50 guests. For a smaller order, call the restaurant:',
    sending: 'Sending…', ok: 'Thank you! We have your request.', okNote: 'We will contact you on the number you gave.', fail: 'Could not send. Please use WhatsApp instead.', step: 'Step'
  };
  // Combos = the 4 packages shown on /catering/. No prices (Aziz decides those first).
  var COMBOS = AR ? [['طاولة المقبلات', 'مقبلات باردة وساخنة مع خبز طازج وصلصات'], ['وليمة المشاوي على الفحم', 'مشاوي مشكلة وريش وكباب وشيش طاووق مع الرز والصلصات'], ['وليمة المنسف والأوزي', 'منسف أو أوزي بالخروف الكامل على الطريقة التقليدية'], ['البوفيه الشامي الكامل', 'مقبلات ومشاوي وأطباق رئيسية وحلويات، مع تجهيز كامل']]
    : [['Mezze Table', 'Cold and hot mezze with fresh-baked bread and dips'], ['Charcoal Grill Feast', 'Mixed grills, chops, kebabs and shish tawook with rice and sauces'], ['Mansaf & Oze Banquet', 'Whole-lamb mansaf or oze, served the traditional way'], ['Full Shami Buffet', 'Mezze, grills, mains and sweets, with full set-up']];
  var OCC = AR ? ['عرس / خطوبة', 'شركة', 'إفطار / سحور رمضان', 'مجلس / عائلة', 'عيد ميلاد / عقيقة', 'معرض (المركز التجاري العالمي)', 'أخرى'] : ['Wedding / engagement', 'Corporate', 'Ramadan iftar / suhoor', 'Majlis / family', 'Birthday / aqiqah', 'Exhibition (DWTC)', 'Other'];
  var SIZES = [50, 75, 100, 150, 200];
  // Dishes of /menu/: [English, Arabic, dishes]. Update when the menu changes.
  var DISHES = [["Salads & Appetizers", "مقبلات", ["Fattoush", "Tabbouleh", "Rocca Salad", "Arabic Salad", "Yalanji", "Hummus", "Hummus with Meat", "Mutabal", "Baba Ghanouj", "Muhammara", "Fried Kibbeh", "Fatteh Salad", "Falafel", "Shamiat Breakfast", "Family Mix Mezze"]], ["Soups & Fattah", "شوربات وفتّة", ["Lentil Soup", "Chicken Soup", "Mushroom Soup", "Fattah (ghee or oil)", "Fattah with Meat & Pine Nuts", "Foul"]], ["From the Charcoal Grill", "على الفحم", ["Lamb Chops", "Lamb Shank", "Mixed Grill", "Shish Tawook", "Kabab (Grilled / Halaby)", "Grilled Chicken (Whole / Half)", "Kibbeh Grilled", "Sirloin Steak"]], ["Seafood", "مأكولات بحرية", ["Grilled Seafood", "Grilled Salmon", "Grilled Shrimp"]], ["Shamiat Specials", "أطباق شامية", ["Musakhan Chicken", "Oze Lamb Special", "Special Shamiat", "Jordanian Mansaf", "Mansaf Mlahea", "Sausages with Tongues", "Lamb with Vine Leaves", "Kibbeh in Laban", "Zucchini in Laban", "Meat in Yoghurt", "Shish Barak"]], ["Fakhara from the Oven", "فخارة", ["Eggs with Kawarma", "Eggs with Sujok", "Potato & Meat", "Lamb Tongues", "Mushroom & Meat", "Chicken Liver", "Kufta Tomato", "Kufta Tahina", "Lamb Marrow", "Grilled Halloumi"]], ["Manakeesh & Bakery", "مناقيش", ["Zaatar", "Cheese with Thyme", "Labneh", "Muhammara", "Spinach", "Soujouk & Cheese", "Cheese & Meat", "Shamiat Special", "Falafel Veg", "Mujarmasha Meat"]], ["Burgers & Sandwiches", "سندويشات", ["Burger (Beef / Chicken)", "Chicken Shawarma", "Tawook Sandwich", "Zinger", "Kebab Wrap", "Sausage", "Falafel Sandwich", "Halloumi Grilled", "Musakhan Sandwich"]], ["Pizza", "بيتزا", ["Margarita", "Pepperoni", "BBQ Chicken", "Mixed Vegetables", "Galzony"]], ["Sweets", "حلويات", ["Shamiat Kunafa", "Kunafa Ice Cream", "Lazaqiat", "Cotton Candy Ice Cream", "Rice Pudding"]], ["Drinks", "مشروبات", ["My Cocktail", "Avocado", "Pomegranate", "Orange", "Apple", "Pineapple", "Watermelon", "Carrot", "Lemon & Mint", "Ayran", "Cappuccino", "Café Latte", "Espresso", "Seasonal Herbs", "Tea"]]];
  function dishText(v) { return Object.keys(v.f).map(function (n) { return v.f[n] + ' x ' + n; }).join(', '); }
  function brief(v, cat) { return 'Name: ' + v.n + '\nMobile: ' + v.m + '\nCity: Dubai\nArea: ' + v.a + '\nAddress: ' + v.ad + (v.p ? '\nGoogle pin: ' + v.p : '') + '\nGuests: ' + v.g + '\nDate: ' + v.d + '\nTime: ' + v.t + (cat ? '\nOccasion: ' + v.o + '\nFood: ' + (v.k === 'own' ? dishText(v) : v.k) : ''); }
  var past = function (v) { return v.d + 'T' + v.t < new Date(Date.now() + 144e5).toISOString().slice(0, 16); }; // Dubai time
  var phoneOk = function (m) { return /^\+?[0-9]{7,15}$/.test(m); };

  /* voice.js: the bot writes answers into V, send() opens the quiz on its last screen and submits it */
  var V = { f: {} }, badDish = [], FIELDS = { name: 'n', mobile: 'm', guests: 'g', date: 'd', time: 't', occasion: 'o', area: 'a', address: 'ad', combo: 'k' };
  var low = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  window.azvForm = {
    fill: function (a) {
      Object.keys(FIELDS).forEach(function (k) { if (a[k]) V[FIELDS[k]] = String(a[k]).trim().slice(0, 160); });
      if (V.k === 'Own dishes') V.k = 'own';
      if (V.m) V.m = V.m.replace(/[^+0-9]/g, '');
      if (a.dishes && a.dishes.length && (!a.combo || V.k === 'own')) {
        V.k = 'own'; V.f = {}; badDish = [];
        a.dishes.forEach(function (x) {
          var all = [].concat.apply([], DISHES.map(function (c) { return c[2]; })), said = low(x.name).split(' ');
          var hits = all.filter(function (n) { return low(n) === low(x.name); }).slice(0, 1);
          if (!hits.length) hits = all.filter(function (n) { var w = low(n).split(' '); return said.every(function (s) { return w.indexOf(s) > -1; }); });
          if (hits.length === 1) V.f[hits[0]] = Math.min(5000, Math.max(1, Math.floor(+x.qty) || 1));
          else badDish.push(hits.length ? 'ask which ' + x.name + ': ' + hits.slice(0, 6).join(', ') : 'not on the menu: ' + x.name);
        });
      }
      var bad = [];
      if (!(+V.g >= MIN)) bad.push('guests, at least ' + MIN);
      if (!V.k || V.k === 'own' && !Object.keys(V.f).length) bad.push('combo or dishes');
      if (V.k === 'own' && badDish.length) bad = bad.concat(badDish);
      if (!/^\d{4}-\d\d-\d\d$/.test(V.d || '')) bad.push('date'); else if (!/^\d\d:\d\d$/.test(V.t || '')) bad.push('time'); else if (past(V)) bad.push('that date and time has already passed');
      [['o', 'occasion'], ['a', 'area in Dubai'], ['ad', 'building or address'], ['n', 'name']].forEach(function (x) { if (!V[x[0]]) bad.push(x[1]); });
      if (!phoneOk(V.m || '')) bad.push('valid mobile number');
      var root = document.getElementById('az-voice'), sum = root.querySelector('.cg-sum');
      if (!sum) { sum = document.createElement('pre'); sum.className = 'cg-sum'; sum.style.margin = '10px 0 0'; root.querySelector('.azv-cap').before(sum); }
      sum.textContent = brief(V, true).split('\n').filter(function (l) { return !/: (undefined)?$/.test(l); }).join('\n');
      return bad;
    },
    send: function () {
      openGate({ k: 'wa', num: CATERING, url: '', voice: V, label: 'voice' });
      return { name: V.n, mobile: V.m, city: 'Dubai', slot: V.d + ' ' + V.t, need: brief(V, true) };
    }
  };

  function openGate(target) {
    pending = target; lastFocus = document.activeElement;
    var num = pending.num || CATERING, min = num === CATERING ? MIN : 1;
    var v = {}; try { v = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) {}
    if (v.c !== 'dxb') { v.c = 'dxb'; v.a = v.ad = ''; } // catering is Dubai only: drop areas saved for other emirates
    var here = location.pathname.match(/\/(catering)\/(?:([a-z0-9-]+)\/)?/) || [];
    if (!v.a && here[2]) v.a = nice(here[2]);
    if (target.guests) v.g = target.guests;
    v.f = {}; var cat = min > 1; // combos and occasion are for catering only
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
    var combo = function (val, title, note) { return '<button type="button" class="cg-combo' + (v.k === val ? ' on' : '') + '" data-combo="' + esc(val) + '"><b>' + esc(title) + '</b><span>' + esc(note) + '</span></button>'; };
    var STEPS = [
      { q: Q.many, ids: ['g'], html: function () {
        return (cat ? '<div class="cg-row cg-sizes">' + SIZES.map(function (n) { return '<button type="button" data-size="' + n + '"' + (+v.g === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '</div>' : '') +
          fld('g', cat ? Q.orType + ' (' + min + '+)' : T.f.g, 'type="number" inputmode="numeric" min="' + min + '" max="5000"'); },
        ok: function () { return +v.g >= min || err(Q.min + ' <a class="cg-call" href="tel:+971547816266" dir="ltr">+971 54 781 6266</a>'); } },
      { q: Q.food, skip: function () { return !cat; }, html: function () {
        return COMBOS.map(function (c, i) { return combo(c[0], (i + 1) + '. ' + c[0], c[1]); }).join('') + combo('own', Q.own, Q.ownNote); } },
      { q: Q.dishes, skip: function () { return !cat || v.k !== 'own'; }, ids: [], html: function () {
        var seen = {};
        return '<p>' + Q.tick + '</p><div class="cg-menu">' + DISHES.map(function (c, k) {
          var cn = AR ? c[1] : c[0], names = c[2].map(function (d) { var n = seen[d] ? d + ' (' + c[0] + ')' : d; seen[d] = 1; return n; }); // same dish name in two categories
          return '<details' + (k === 0 || names.some(function (n) { return v.f[n]; }) ? ' open' : '') + '><summary>' + esc(cn) + ' <b></b></summary>' + names.map(function (n) {
            var q = v.f[n] || 0;
            return '<div class="cg-dish"><label><input type="checkbox" data-dish="' + esc(n) + '"' + (q ? ' checked' : '') + '><span dir="ltr">' + esc(n) + '</span></label><span class="cg-qty"' + (q ? '' : ' hidden') + '><button type="button" data-q="-1" aria-label="' + Q.less + ' ' + esc(n) + '">−</button><input type="number" inputmode="numeric" min="1" max="5000" value="' + (q || 1) + '" aria-label="' + Q.qty + ' ' + esc(n) + '"><button type="button" data-q="1" aria-label="' + Q.more + ' ' + esc(n) + '">+</button></span></div>';
          }).join('') + '</details>'; }).join('') + '</div><p class="cg-count" role="status"></p>'; },
        after: tally,
        ok: function () { return Object.keys(v.f).length > 0 || err(Q.noDish); } },
      { q: Q.when, ids: ['d', 't'], html: function () {
        return '<div class="cg-2">' + fld('d', T.f.d, 'type="date" min="' + today + '"') + fld('t', T.f.t, 'type="time"') + '</div>' + (cat ? '<div class="cg-f"><label for="cg-o">' + Q.occ + '</label><select id="cg-o">' + OCC.map(function (o) { return '<option' + (o === v.o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' : ''); },
        ok: function () { if (cat) v.o = $('o').value; return !past(v) || err(Q.past); } },
      { q: Q.where, ids: ['a', 'ad'], html: function () {
        return fld('a', Q.area, 'list="cg-areas" maxlength="60" autocomplete="address-level2"') + '<datalist id="cg-areas">' + (AREAS[v.c] || []).map(function (s) { return '<option value="' + nice(s) + '">'; }).join('') + '</datalist>' +
          fld('ad', Q.addr, 'maxlength="160" autocomplete="street-address"') +
          fld('p', Q.pin, 'type="url" inputmode="url" dir="ltr" maxlength="500" placeholder="' + Q.pinPh + '"') + '<button type="button" data-geo>' + Q.here + '</button><p class="cg-geo" role="status"></p>'; },
        ok: function () { v.p = $('p').value.trim(); return !v.p || /^https:\/\/(maps\.app\.goo\.gl|goo\.gl|share\.google|(www\.|maps\.)?google\.[a-z.]+)\//i.test(v.p) || err(Q.pinBad); } },
      { q: Q.who, ids: ['n', 'm'], html: function () { return fld('n', T.f.n, 'autocomplete="name" maxlength="60"') + fld('m', T.f.m, 'type="tel" autocomplete="tel" inputmode="tel" placeholder="05x xxx xxxx"'); },
        ok: function () { v.m = v.m.replace(/[-()\s]/g, ''); return phoneOk(v.m) || err(Q.phone); } },
      { q: Q.how, html: function () { return '<pre class="cg-sum">' + esc(brief(v, cat)) + '</pre><p>' + Q.formNote + '</p><div class="cg-row"><button type="button" class="cg-wa" data-send="wa">' + Q.wa + '</button><button type="button" class="cg-go" data-send="form">' + Q.form + '</button></div>'; } }
    ];
    var live = function () { return STEPS.filter(function (s) { return !s.skip || !s.skip(); }); };
    var move = function (d) { var l = live(); step = STEPS.indexOf(l[l.indexOf(STEPS[step]) + d]); draw(); };
    function tally() { // screen -> v.f, and the counts
      v.f = {};
      [].forEach.call(m.querySelectorAll('details'), function (d) {
        var c = 0;
        [].forEach.call(d.querySelectorAll('.cg-dish'), function (r) {
          var b = r.querySelector('[data-dish]'), q = r.querySelector('.cg-qty');
          q.hidden = !b.checked; if (b.checked) { c++; v.f[b.dataset.dish] = Math.min(5000, Math.max(1, Math.floor(+q.querySelector('input').value) || 1)); }
        });
        d.querySelector('summary b').textContent = c ? '(' + c + ')' : '';
      });
      var n = Object.keys(v.f).length; m.querySelector('.cg-count').textContent = n ? Q.picked + ' ' + n : ''; if (n) err('');
    }
    function draw() {
      var s = STEPS[step], l = live(), at = l.indexOf(s);
      m.innerHTML = '<form class="cg-box" novalidate>' + X + '<div class="cg-dots" aria-hidden="true">' + l.map(function (_, i) { return '<i' + (i <= at ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
        '<p>' + Q.step + ' ' + (at + 1) + ' / ' + l.length + '</p><h3 id="cg-title" tabindex="-1">' + s.q + '</h3>' + s.html() + '<div class="cg-err" role="alert"></div>' +
        '<div class="cg-row">' + (step ? '<button type="button" data-back>' + Q.back + '</button>' : '') + (s.ids ? '<button type="submit" class="cg-go">' + Q.next + '</button>' : '') + '</div></form>';
      m.querySelector('.cg-x').onclick = close;
      if (s.after) { s.after(); $('title').focus(); } else (m.querySelector('input') || $('title')).focus();
    }
    function next() {
      var s = STEPS[step];
      (s.ids || []).forEach(function (id) { v[id] = $(id).value.trim(); });
      if ((s.ids || []).some(function (id) { return !v[id]; })) return err(Q.need);
      if (s.ok && s.ok() !== true) return;
      move(1);
    }
    m.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); if (STEPS[step].ids) next(); });
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if ('back' in b.dataset) { (STEPS[step].ids || []).forEach(function (id) { v[id] = $(id).value.trim(); }); if ($('p')) v.p = $('p').value.trim(); move(-1); }
      else if (b.dataset.size) { $('g').value = b.dataset.size; next(); }
      else if (b.dataset.combo) { v.k = b.dataset.combo; move(1); }
      else if (b.dataset.q) { // minus at 1 unticks the dish
        var r = b.closest('.cg-dish'), n = r.querySelector('.cg-qty input'), to = (Math.floor(+n.value) || 0) + +b.dataset.q;
        if (to < 1) { r.querySelector('[data-dish]').checked = false; r.querySelector('[data-dish]').focus(); }
        n.value = Math.max(1, to); tally();
      }
      else if ('geo' in b.dataset) {
        var st = m.querySelector('.cg-geo'), no = function () { st.textContent = Q.pinNo; };
        if (!navigator.geolocation) return no();
        st.textContent = Q.getting;
        navigator.geolocation.getCurrentPosition(function (r) { if ($('p')) { $('p').value = 'https://www.google.com/maps?q=' + r.coords.latitude.toFixed(6) + ',' + r.coords.longitude.toFixed(6); st.textContent = Q.pinOk; err(''); } }, no, { enableHighAccuracy: true, timeout: 15000 });
      }
      else if (b.dataset.send && !busy) finish(b.dataset.send);
    });
    m.addEventListener('input', function (e) { if (e.target.closest('.cg-dish')) tally(); });
    function finish(how) {
      busy = true;
      var text = brief(v, cat), where = v.a + ', Dubai';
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
            name: v.n, mobile: v.m, guests: v.g, city: 'Dubai', area: v.a, address: v.ad, date: v.d, time: v.t, occasion: cat ? v.o : '', food: cat ? (v.k === 'own' ? dishText(v) : v.k) : '', google_pin: v.p || '', sent_by: how === 'wa' ? 'WhatsApp' : 'Form (please contact them)', page: location.href, button: (pending && pending.label) || '' })
        }).then(function (r) { return r.json(); }).then(function (r) { if (String(r.success) !== 'true') throw 0; });
      } catch (er) { mail = Promise.reject(er); }
      // email service down: the form still reaches Aziz on WhatsApp through his own API (the WhatsApp button does not need it)
      if (how !== 'wa') mail = Promise.race([mail, new Promise(function (ok, no) { setTimeout(no, 12000); })]).catch(function () {
        return fetch('https://azizsaif-voice-api.vercel.app/api/karak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'message', name: v.n, phone: v.m, text: text, page: location.pathname }) })
          .then(function (r) { if (!r.ok) throw 0; });
      });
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
    if (target.voice) { Object.assign(v, target.voice); step = STEPS.length - 1; }
    draw();
    if (target.voice) finish('form');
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

  function shortForm() {
    var f = document.getElementById('qform'); if (!f) return;
    var d = document.createElement('div'); d.className = 'cg-start'; if (f.id) d.id = 'qform-start';
    d.innerHTML = '<h3>' + Q.many + '</h3><p>' + Q.start + '</p><div class="cg-row">' + SIZES.map(function (n) { return '<button type="button" data-size="' + n + '">' + n + ' ' + Q.guests + '</button>'; }).join('') + '<button type="button" data-size="">' + Q.orType + '</button><button type="button" data-voice>🎙 ' + Q.voice + '</button></div>';
    d.onclick = function (e) { var b = e.target.closest('button'); if (b && 'voice' in b.dataset) { var fab = document.querySelector('.azv-fab'); if (fab && fab.getAttribute('aria-expanded') !== 'true') fab.click(); } else if (b) openGate({ k: 'wa', num: CATERING, url: '', guests: b.dataset.size, label: 'guest-buttons' }); };
    f.replaceWith(d);
  }
  function init() {
    shortForm(); if (unlocked()) return; maskText(document.body); }
  /* voice agent (Gemini Live): self-hosted copy of azizsaif.com/voice/agent.js */
  var vs = document.createElement('script'); vs.src = 'https://shamiatrestaurant.com/voice.js'; vs.defer = true;
  Object.assign(vs.dataset, { agent: 'shamiatorder', maxSec: '240', float: '', color: '#C45A3D', bottom: '96', bottomMobile: '150', label: 'Order by voice · اطلب بصوتك', hint: AR ? 'تحدث بالعربية أو الإنجليزية ونملأ نموذج التموين عنك.' : 'Speak in English, Arabic, Hindi or Urdu. We fill in the catering form for you.' });
  document.head.appendChild(vs);

  /* "Ask anything" search in the header; not on the old copy at azizsaif.com, which has no index */
  if (/shamiatrestaurant\.com$|^localhost$/.test(location.hostname)) { var ss = document.createElement('script'); ss.src = '/site-search.js'; ss.defer = true; document.head.appendChild(ss); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
