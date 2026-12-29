/* Live voice widget (Gemini Live), copy of azizsaif.com/voice/agent.js, loaded by contact-gate.js. Differences: FormSubmit referrer, follow-ups come from the quiz (cg-lead). */
(function () {
  var WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=';
  var me = document.currentScript || {}, sd = me.dataset || {};
  var floating = 'float' in sd, root = document.getElementById('az-voice'), panel, fab;
  if (!root && !floating) return;
  if (floating) {
    fab = document.createElement('button'); fab.type = 'button'; fab.className = 'azv-fab';
    fab.setAttribute('aria-label', 'Talk to us by voice'); fab.setAttribute('aria-expanded', 'false');
    // person speaking: head + sound waves
    fab.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="11" cy="10" r="5"/><path d="M2 28c0-5.5 4-9 9-9s9 3.5 9 9z"/><path d="M21 8a6 6 0 0 1 0 8M24.5 5a10.5 10.5 0 0 1 0 14" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
    panel = document.createElement('div'); panel.className = 'azv-pop'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Voice consultation');
    panel.innerHTML = '<button type="button" class="azv-x" aria-label="Close">×</button><p class="azv-h">Shamiat voice assistant</p>';
    root = document.createElement('div'); root.id = 'az-voice'; panel.appendChild(root);
    document.body.appendChild(panel); document.body.appendChild(fab);
  }
  var cfg = function (k) { return root.dataset[k] || sd[k] || ''; };
  if (floating) [fab, panel].forEach(function (el) { el.style.setProperty('--azv-c', cfg('color') || '#1755A7'); if (cfg('bottom')) el.style.setProperty('--azv-b', cfg('bottom') + 'px'); el.style.setProperty('--azv-bm', (cfg('bottomMobile') || cfg('bottom') || 96) + 'px'); });
  var API = cfg('api') || 'https://azizsaif-voice-api.vercel.app/api/token';
  // shortcut: pre-call label assumes the server's 120 s cap; the live countdown uses the server's real maxSec
  var CAP = +cfg('maxSec') || 120, LBL = cfg('label') || 'Talk to us · تحدث معنا';
  var AGENT = cfg('agent') || 'brand', MAIL = cfg('mail') || 'aziz@azizsaif.com', WA = cfg('wa') || '971556492370';
  var WA_TXT = '+' + WA.replace(/^(\d{3})(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4');
  var CALL = cfg('ui') === 'call', VOICES = 'Zephyr Kore Leda Aoede Callirrhoe Autonoe Despina Erinome Laomedeia Achernar Gacrux Pulcherrima Vindemiatrix Sulafat Puck Charon Fenrir Orus Enceladus Iapetus Umbriel Algieba Algenib Rasalgethi Alnilam Schedar Achird Zubenelgenubi Sadachbia Sadaltager'.split(' ');
  root.innerHTML = CALL ?
    '<div class="azv azv-call"><button type="button" class="azv-btn" aria-pressed="false"><span class="azv-orb" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg><i></i><i></i><i></i><i></i><i></i></span><span class="azv-lbl">' + LBL + '</span></button>' +
    '<span class="azv-t" aria-hidden="true"></span>' +
    '<button type="button" class="azv-mute" aria-pressed="false" disabled>Mute microphone</button>' +
    '<label class="azv-v">Voice <select>' + VOICES.map(function (v) { return '<option' + (v === cfg('voice') ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label>' +
    '<p class="azv-st" role="status" aria-live="polite">' + (cfg('hint') || 'Ready when you are.') + '</p>' +
    '<p class="azv-rec"><span class="azv-rd"></span>This call is recorded · max <b class="azv-cap-t"></b> minutes</p></div>' +
    '<section class="azv azv-conv"><h2>Conversation</h2><div class="azv-cap" aria-live="polite" data-empty="The conversation transcript will appear here."></div></section>' :
    '<div class="azv"><button type="button" class="azv-btn" aria-pressed="false"><span class="azv-dot"></span><span class="azv-lbl">' + LBL + '</span></button>' +
    '<span class="azv-t" aria-hidden="true"></span>' +
    '<p class="azv-rec"><span class="azv-rd"></span>This call is recorded · max <b class="azv-cap-t"></b> minutes</p>' +
    '<p class="azv-st" role="status" aria-live="polite">' + (cfg('hint') || 'English or Arabic. Ask anything, or book your free call by voice.') + '</p>' +
    '<div class="azv-cap" aria-live="polite"></div></div>';
  var css = document.createElement('style');
  css.textContent = '.azv{border:1.5px solid var(--ink,#111);border-radius:16px;padding:20px;background:var(--paper,#fff);max-width:720px;margin-top:28px;box-shadow:var(--shadow-sticker,4px 4px 0 #111)}' +
    '.azv-btn{font:inherit;font-size:18px;font-weight:700;display:inline-flex;gap:10px;align-items:center;padding:14px 22px;border-radius:999px;border:1.5px solid var(--ink,#111);background:var(--orange,#ff5b1f);color:#fff;cursor:pointer}' +
    '.azv-btn[aria-pressed=true]{background:var(--ink,#111)}.azv-dot{width:12px;height:12px;border-radius:50%;background:#fff}' +
    '.azv-btn[aria-pressed=true] .azv-dot{background:#e00;animation:azvp 1s infinite}@keyframes azvp{50%{opacity:.3}}' +
    '.azv-t{margin-left:14px;font:700 22px/1 ui-monospace,Menlo,monospace;color:#c00;vertical-align:middle}' +
    '.azv-rec{margin:12px 0 0;font-size:13.5px;font-weight:600;color:#b00}.azv-rd{display:inline-block;width:9px;height:9px;border-radius:50%;background:#d00;margin-right:7px;vertical-align:1px}' +
    '.azv-st{margin:12px 0 0;font-size:15px;color:var(--ink-soft,#444)}.azv-cap{margin-top:12px;max-height:220px;overflow:auto;font-size:15.5px;line-height:1.55}' +
    '.azv-cap p{margin:0 0 8px}.azv-cap .u{color:var(--ink-soft,#555)}.azv-cap .a{font-weight:600}' +
    '.azv-fab{position:fixed;right:20px;bottom:var(--azv-b,96px);z-index:2147482000;width:60px;height:60px;border-radius:50%;border:0;background:var(--azv-c,#1755A7);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.3)}' +
    '.azv-fab svg{width:32px;height:32px;fill:#fff}.azv-fab:focus-visible,.azv-x:focus-visible{outline:3px solid #223035;outline-offset:3px}' +
    '.azv-pop{position:fixed;right:20px;bottom:calc(var(--azv-b,96px) + 72px);z-index:2147482000;width:min(380px,calc(100vw - 40px));font-family:inherit;color:#111}' +
    '.azv-pop .azv{margin:0;padding:18px;border-radius:14px;border:2px solid #223035;box-shadow:0 10px 30px rgba(0,0,0,.25);background:#fff}' +
    '.azv-pop .azv-btn{background:var(--azv-c,#1755A7);border-color:var(--azv-c,#1755A7);font-size:16px;padding:12px 18px}.azv-pop .azv-btn[aria-pressed=true]{background:#223035}' +
    '@media(max-width:600px){.azv-fab,.azv-pop{--azv-b:var(--azv-bm,96px)}}' +
    '.azv-h{position:absolute;top:-34px;left:0;margin:0;padding:6px 12px;border-radius:8px 8px 0 0;background:#223035;color:#fff;font-weight:700;font-size:14px}' +
    '.azv-call,.azv-conv{background:#fff}.azv-call .azv-st{color:#111}.azv-call{display:flex;flex-direction:column;align-items:center;gap:16px;padding:36px 20px 26px;text-align:center}.azv-call .azv-t{margin:0}.azv-call .azv-t:empty{display:none}.azv-call .azv-st,.azv-call .azv-rec{margin:0}' +
    '#az-voice .azv-call .azv-btn{flex-direction:column;gap:14px;padding:0;border:0;background:none;color:#111;border-radius:16px}.azv-orb{width:116px;height:116px;border-radius:50%;background:#c8102e;display:flex;align-items:center;justify-content:center;gap:4px;box-shadow:0 0 0 10px rgba(200,16,46,.12)}' +
    '.azv-orb svg{width:36px;height:36px;fill:#fff}.azv-orb i{width:5px;height:5px;border-radius:3px;background:#fff}.azv-call .azv-btn[aria-pressed=true] .azv-orb{background:#111}.azv-spk .azv-orb i{animation:azvb .7s ease-in-out infinite alternate}.azv-orb i:nth-of-type(even){animation-delay:.25s!important}@keyframes azvb{to{height:28px}}' +
    '.azv-mute,.azv-v select{font:inherit;font-size:16px;color:#111;background:#fff;border:1.5px solid #111;border-radius:10px;padding:10px 16px}.azv-mute{cursor:pointer}.azv-mute:disabled,.azv-v select:disabled{opacity:.55;cursor:default}.azv-mute[aria-pressed=true]{background:#c8102e;color:#fff}.azv-v{font-size:16px;color:#111}.azv-v select{margin-left:8px}' +
    '.azv-call button:focus-visible,.azv-v select:focus-visible{outline:3px solid #c8102e;outline-offset:4px}.azv-conv h2{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#c8102e;margin:0}.azv-conv .azv-cap:empty::before{content:attr(data-empty);color:#444}' +
    '.azv-pop #az-voice{max-height:calc(100vh - var(--azv-b,96px) - 120px);max-height:calc(100dvh - var(--azv-b,96px) - 120px);overflow:auto}.azv-pop .azv-call{gap:10px;padding:18px 16px 14px;border-radius:14px 14px 0 0}.azv-pop .azv-conv{padding:12px 16px;border-top:0;border-radius:0 0 14px 14px}.azv-pop .azv-conv .azv-cap{margin-top:6px;max-height:120px}' +
    '.azv-pop .azv-orb{width:80px;height:80px;box-shadow:0 0 0 7px rgba(200,16,46,.12)}.azv-pop .azv-orb svg{width:26px;height:26px}.azv-pop .azv-mute,.azv-pop .azv-v select{padding:7px 12px}' +
    '@media(prefers-reduced-motion:reduce){.azv-orb i{animation:none!important}}' +
    '.azv-x{position:absolute;top:8px;right:8px;z-index:1;width:32px;height:32px;border:0;border-radius:50%;background:#eee;color:#111;font-size:22px;line-height:1;cursor:pointer}';
  document.head.appendChild(css);
  root.querySelector('.azv-cap-t').textContent = fmt(CAP * 1000).replace(/:00$/, '');
  var btn = root.querySelector('.azv-btn'), st = root.querySelector('.azv-st'), cap = root.querySelector('.azv-cap'), tEl = root.querySelector('.azv-t');
  var mute = root.querySelector('.azv-mute'), pick = root.querySelector('.azv-v select'); // call page only
  var ws, inCtx, outCtx, mic, node, src, playAt = 0, playing = [], timer, tick, live = false, lineU = null, lineA = null;
  var tx = [], booking = null, said = false, sent = true, endAt = 0, closing = 0, byeSaid = false, closer, bookedAt = 0;

  // A page may set window.azvForm = { fill(answers) -> what is still missing or wrong, send() -> booking }: the bot then fills and sends that page's form.
  function line(cls, t) { var p = document.createElement('p'); p.className = cls; p.textContent = t; cap.appendChild(p); cap.scrollTop = 1e9; tx.push(p); return p; }
  function b64(buf) { var s = '', u = new Uint8Array(buf); for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }

  function play(data) {
    var bin = atob(data), n = bin.length >> 1, f = new Float32Array(n);
    for (var i = 0; i < n; i++) { var v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); f[i] = (v >= 0x8000 ? v - 0x10000 : v) / 32768; }
    var b = outCtx.createBuffer(1, n, 24000); b.copyToChannel(f, 0);
    var s = outCtx.createBufferSource(); s.buffer = b; s.connect(outCtx.destination);
    playAt = Math.max(playAt, outCtx.currentTime); s.start(playAt); playAt += b.duration;
    playing.push(s); s.onended = function () { playing.splice(playing.indexOf(s), 1); };
  }
  function hush() { playing.forEach(function (s) { try { s.stop(); } catch (e) {} }); playing = []; playAt = 0; }

  // One email per call, sent when the call ends: booking fields (if booked) + full transcript in "transcript".
  function sendMail() {
    if (sent || (!booking && !said)) return; sent = true;
    var a = booking || {}, transcript = tx.map(function (p) { return (p.className === 'u' ? '' : 'Agent: ') + p.textContent.trim(); }).join('\n');
    var d = { name: a.name || '', business: a.business || '', need: a.need || '', city: a.city || '', mobile: a.mobile || '', email: a.email || '', slot: a.slot || '',
      language: a.language || '', transcript: transcript, source: 'Voice agent (Gemini Live) · ' + AGENT, page: location.href,
      _subject: booking ? 'VOICE booking: ' + a.name + ' [' + (a.city || '?') + '] ' + a.slot : 'VOICE chat, no booking · ' + AGENT + ' · ' + location.hostname,
      _template: 'table', _captcha: 'false' };
    if (a.email) d._replyto = a.email;
    fetch('https://formsubmit.co/ajax/' + MAIL, { method: 'POST', referrer: 'https://shamiatrestaurant.com/sharjah-catering/al-majaz/', referrerPolicy: 'unsafe-url', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }).catch(function () {});
    var who = [a.name, a.business, a.mobile, a.email].filter(Boolean).join(' · ');
    try { sessionStorage.setItem(KEY, JSON.stringify({ sid: SID, who: who, tx: transcript.slice(-6000) })); } catch (e) {}
    lead('call', who ? 'Booked: ' + a.slot : '');
  }

  // After a call, follow the visitor (this tab, pages with this widget) until they tap WhatsApp or submit a form.
  // Each event once: email to MAIL with the transcript + WhatsApp ping to Aziz (server queue -> Mac bridge).
  var KEY = 'azv-lead', SID = '', LEAD = API.replace(/\/token$/, '/lead');
  function lead(ev, extra) {
    var s; try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    if (!s || s[ev]) return; s[ev] = 1; try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    var text = (extra ? extra + '\n\n' : '') + s.tx;
    // text/plain keeps it a simple CORS request, so keepalive survives the page navigating to WhatsApp
    if (s.sid) fetch(LEAD, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ sid: s.sid, event: ev, page: location.href, who: s.who, text: text.slice(0, 1500) }) }).catch(function () {});
    if (ev === 'call') return; // call email already sent by sendMail
    var d = { event: ev === 'whatsapp' ? 'Clicked WhatsApp' : 'Submitted a form', who: s.who, details: extra, transcript: s.tx, page: location.href,
      _subject: 'VOICE follow-up: ' + (ev === 'whatsapp' ? 'WhatsApp clicked' : 'form filled') + ' · ' + (s.who || AGENT), _template: 'table', _captcha: 'false' };
    fetch('https://formsubmit.co/ajax/' + MAIL, { method: 'POST', referrer: 'https://shamiatrestaurant.com/sharjah-catering/al-majaz/', referrerPolicy: 'unsafe-url', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }).catch(function () {});
  }
  addEventListener('cg-lead', function (e) { lead(e.detail.k, e.detail.text); }); // quiz finished; a bare WhatsApp tap only opens the quiz

  // Booking made and goodbye spoken: let the audio finish, then end the call (stops mic, emails booking + transcript, closes the float box)
  function finish() {
    if (!live || closing === 2) return; closing = 2; clearTimeout(closer);
    var wait = outCtx ? Math.max(0, (playAt - outCtx.currentTime) * 1000) : 0;
    setTimeout(function () { if (live) stop('Thank you. Your enquiry was sent and the call is closed. We will contact you on WhatsApp.', true); }, wait + 500);
  }
  function fmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  async function start() {
    live = true; tx = []; cap.textContent = ''; booking = null; said = false; sent = false; closing = 0; byeSaid = false;
    btn.setAttribute('aria-pressed', 'true'); root.querySelector('.azv-lbl').textContent = 'Stop · إيقاف'; st.textContent = 'Connecting…';
    if (pick) pick.disabled = true;
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      var tr = await fetch(API + '?agent=' + encodeURIComponent(AGENT) + (pick ? '&voice=' + pick.value : ''), { method: 'POST' });
      if (tr.status === 429) { mic.getTracks().forEach(function (x) { x.stop(); }); return stop('Voice chats are full for today. Please use the form or WhatsApp button.'); }
      var t = await tr.json(); if (!t.token) throw new Error('token'); SID = t.sid || '';
      var maxMs = (t.maxSec || CAP) * 1000;
      inCtx = new AudioContext({ sampleRate: 16000 }); outCtx = new AudioContext({ sampleRate: 24000 });
      var wl = 'registerProcessor("azv-in",class extends AudioWorkletProcessor{constructor(){super();this.b=new Int16Array(1600);this.i=0}process(x){var c=x[0][0];if(c){for(var k=0;k<c.length;k++){var v=Math.max(-1,Math.min(1,c[k]));this.b[this.i++]=v<0?v*32768:v*32767;if(this.i===this.b.length){this.port.postMessage(this.b.slice().buffer);this.i=0}}}return true}})';
      await inCtx.audioWorklet.addModule(URL.createObjectURL(new Blob([wl], { type: 'application/javascript' })));
      ws = new WebSocket(WS + encodeURIComponent(t.token));
      ws.onopen = function () { ws.send(JSON.stringify({ setup: { model: t.model } })); };
      ws.onmessage = async function (e) {
        var m = JSON.parse(typeof e.data === 'string' ? e.data : await e.data.text());
        if (m.setupComplete) {
          src = inCtx.createMediaStreamSource(mic); node = new AudioWorkletNode(inCtx, 'azv-in');
          node.port.onmessage = function (ev) { if (ws.readyState === 1) ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(ev.data), mimeType: 'audio/pcm;rate=16000' } } })); };
          if (mute) mute.disabled = false;
          src.connect(node); st.textContent = 'Listening. Say hello. · تفضل بالكلام';
          ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: t.greet }] }], turnComplete: true } }));
          endAt = Date.now() + maxMs;
          timer = setTimeout(function () { stop('Time is up (' + fmt(maxMs) + '). Thank you. For more, use the form or WhatsApp button.', true); }, maxMs);
          var nudged = maxMs <= 120000; // longer calls: 30 s before the end, in a quiet moment, ask the bot to close politely
          { tEl.textContent = fmt(maxMs); tick = setInterval(function () { tEl.textContent = fmt(endAt - Date.now());
            if (!nudged && !closing && endAt - Date.now() < 30000 && !playing.length) { nudged = true; ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: '(System note, not from the caller: the call ends in 20 seconds. In one short sentence, say the team will call back to finish, thank them and say goodbye.)' }] }], turnComplete: true } })); } root.classList.toggle('azv-spk', playing.length > 0); }, 250); }
        }
        var sc = m.serverContent;
        if (sc) {
          if (sc.interrupted) { hush(); lineA = null; }
          (sc.modelTurn && sc.modelTurn.parts || []).forEach(function (p) { if (p.inlineData) { play(p.inlineData.data); if (closing) byeSaid = true; } });
          if (sc.inputTranscription && sc.inputTranscription.text) { said = true; lineA = null; lineU = lineU || line('u', 'You: '); lineU.textContent += sc.inputTranscription.text; cap.scrollTop = 1e9; }
          if (sc.outputTranscription && sc.outputTranscription.text) { lineU = null; lineA = lineA || line('a', ''); lineA.textContent += sc.outputTranscription.text; cap.scrollTop = 1e9; }
          if (sc.turnComplete) { lineA = null; lineU = null; if (closing && byeSaid) { if (Date.now() - bookedAt < 2500) byeSaid = false; else finish(); } }
        }
        if (m.toolCall) {
          var out = [];
          for (var c of m.toolCall.functionCalls) {
            var res = 'unknown tool', H = window.azvForm, form = H && (c.name === 'fill_form' || c.name === 'book_call'), bad = form ? H.fill(c.args || {}) : [];
            if (form && c.name === 'fill_form') res = bad.length ? 'filled. Still needed or wrong: ' + bad.join('; ') : 'filled. Nothing is missing';
            if (c.name === 'book_call') {
              if (bad.length) res = 'NOT sent. Missing or wrong: ' + bad.join('; ');
              else { res = 'booked'; if (!booking) { booking = form ? H.send(c.args) : c.args || {}; } }
            }
            out.push({ id: c.id, name: c.name, response: { result: res } });
          }
          ws.send(JSON.stringify({ toolResponse: { functionResponses: out } }));
          if (booking && !closing) { closing = 1; bookedAt = Date.now(); byeSaid = false; st.textContent = 'Booking done. Closing the call…'; closer = setTimeout(finish, 12000); } // fallback if no goodbye turn
        }
        if (m.goAway) stop('Session ending. Press Talk to continue.');
      };
      ws.onclose = function () { if (live) stop('Call ended. Press Talk to start again.'); };
      ws.onerror = function () { stop('Connection problem. Please use the form or WhatsApp button.'); };
    } catch (e) {
      stop(e && e.name === 'NotAllowedError' ? 'Microphone blocked. Allow it in your browser, or use the form.' : 'Voice is not available right now. Please use the form or WhatsApp button.');
    }
  }
  function stop(msg, timeUp) {
    var was = live; live = false; clearTimeout(timer); clearTimeout(closer); clearInterval(tick); tEl.textContent = ''; hush();
    try { ws && ws.close(); } catch (e) {} try { mic && mic.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { inCtx && inCtx.close(); outCtx && outCtx.close(); } catch (e) {}
    if (was) sendMail();
    root.classList.remove('azv-spk'); if (pick) pick.disabled = false;
    if (mute) { mute.disabled = true; setMute(false); }
    btn.setAttribute('aria-pressed', 'false'); root.querySelector('.azv-lbl').textContent = LBL; st.textContent = msg || 'Call ended.';
    if (timeUp && panel) setTimeout(function () { if (!live) toggle(false); }, 6000); // floating box closes itself after the limit
  }
  function setMute(on) {
    if (mic) mic.getAudioTracks().forEach(function (t) { t.enabled = !on; });
    mute.setAttribute('aria-pressed', String(on)); mute.textContent = on ? 'Unmute microphone' : 'Mute microphone';
  }
  if (mute) mute.addEventListener('click', function () { setMute(mute.getAttribute('aria-pressed') !== 'true'); });
  function toggle(open) { panel.hidden = !open; fab.setAttribute('aria-expanded', String(open)); if (!open && live) stop('Call ended.'); if (open) btn.focus(); }
  btn.addEventListener('click', function () { live ? stop() : start(); });
  if (panel) {
    fab.addEventListener('click', function () { toggle(panel.hidden); });
    panel.querySelector('.azv-x').addEventListener('click', function () { toggle(false); fab.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
  }
  addEventListener('pagehide', function () { if (live) stop(); }); // leaving the page still sends the transcript
})();
