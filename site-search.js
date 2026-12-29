// "Ask anything" search in the header of every page: pages and menu items from search-index.json (_gen/build_search_index.py).
(function(){
if(window.top!==window.self||document.getElementById('ask-open'))return;
var C={"bg": "#17110c", "fg": "#f1e8dc", "accent": "#d9a864", "onAccent": "#17110c", "line": "rgba(217,168,100,.45)", "hover": "rgba(217,168,100,.14)", "font": "Inter,'Helvetica Neue',Arial,sans-serif", "tip": "Try: hummus, mixed grill, wedding catering, office lunch, open late", "tipAr": "جرّب: حمص، مشاوي، تموين زفاف، غداء مكتب", "ends": [["/menu/", "See the full menu"], ["/catering/", "Catering in Dubai"]], "endsAr": [["/menu/", "القائمة الكاملة"], ["/ar/catering/", "التموين في دبي"]], "css": "nav.rest .row #ask-open{order:2;margin-inline-start:14px}nav.rest .row .nav-burger{order:3}nav.rest .row>ul{gap:15px}nav.rest .row .book{white-space:nowrap}@media(max-width:1100px){nav.rest .row #ask-open{margin-inline-start:auto;margin-inline-end:10px}}@media(max-width:480px){header.top nav,header.mtop nav{gap:9px!important}header.top nav a.call,header.mtop nav a.mtop-call{white-space:nowrap;padding:9px 11px!important;font-size:.76rem!important}#ask-open{width:36px;height:36px}}@media(max-width:380px){header.top .row{padding-inline:12px;gap:8px}header.top .logo img{height:30px!important}}"};
var AR=/^ar/i.test(document.documentElement.lang),L=AR?{ask:'ابحث في الموقع',ph:'اكتب سؤالك أو كلمة',close:'إغلاق',tip:C.tipAr,none:'لا توجد نتيجة لـ',fail:'تعذر تحميل البحث. حاول مرة أخرى.',load:'جار التحميل…'}:{ask:'Ask anything',ph:'Ask anything, or type a key word',close:'Close',tip:C.tip,none:'Nothing found for',fail:'Search could not load. Please try again.',load:'Loading…'};
var css=document.createElement('style');
css.textContent=`#ask-open{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:none;width:40px;height:40px;padding:0;border:1px solid ${C.line};border-radius:20px;background:transparent;color:${C.fg};font:600 15px/1 ${C.font};cursor:pointer;white-space:nowrap}
#ask-open:hover{background:${C.accent};color:${C.onAccent}}#ask-open:focus-visible{outline:3px solid ${C.accent};outline-offset:2px}#ask-open svg{flex:none;width:17px;height:17px;fill:none;stroke:currentColor}#ask-open span{display:none}
#ask{border:0;padding:0;background:none;width:min(680px,calc(100vw - 24px));max-width:none;max-height:none;margin:80px auto auto;font:400 16px/1.45 ${C.font};color:${C.fg}}
#ask::backdrop{background:rgba(0,0,0,.65)}#ask .ask-box{background:${C.bg};border:1px solid ${C.line};border-radius:14px;overflow:hidden}
#ask form{display:flex;gap:8px;margin:0;padding:12px;border-bottom:1px solid ${C.line};background:none}
#ask input{flex:1;min-width:0;width:auto;height:46px;margin:0;padding:0 14px;border:1px solid ${C.line};border-radius:8px;background:#fff;color:#1a1210;font:400 17px ${C.font}}#ask input:focus{outline:3px solid ${C.accent}}
#ask form button{height:46px;padding:0 12px;border:0;background:none;color:${C.fg};font:600 15px ${C.font};cursor:pointer}
#ask .ask-res{max-height:min(60vh,520px);overflow:auto;padding:8px}
#ask .ask-res a{display:block;padding:10px 12px;border-radius:8px;color:${C.fg};text-decoration:none}#ask .ask-res a:hover,#ask .ask-res a:focus-visible{background:${C.hover};outline:none}
#ask .ask-res b{display:block;font-weight:700;color:${C.accent}}#ask .ask-res span{display:block;font-size:14px;color:${C.fg}}#ask .ask-res p{margin:0;padding:10px 12px;font-size:15px;color:${C.fg}}
@media print{#ask-open{display:none}}${C.css}`;
var open=document.createElement('button');open.type='button';open.id='ask-open';open.setAttribute('aria-label',L.ask);
open.innerHTML='<svg viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span></span>';open.lastChild.textContent=L.ask;
var dlg=document.createElement('dialog');dlg.id='ask';dlg.dir=AR?'rtl':'ltr';dlg.setAttribute('aria-label',L.ask);
dlg.innerHTML='<div class="ask-box"><form><input type="text" enterkeyhint="search" autocomplete="off"><button type="button"></button></form><div class="ask-res" aria-live="polite"></div></div>';
var input=dlg.querySelector('input'),res=dlg.querySelector('.ask-res'),shut=dlg.querySelector('form button'),items,loading;
input.placeholder=L.ph;input.setAttribute('aria-label',L.ph);shut.textContent=L.close;
var STOP=' a an and are at can do does for from get give have how i in is it me my need of on or please show tell the to want we what when where which who with you your much about '.split(' ');
function words(s){return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u0652]/g,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean)}
function stem(w){return w.length>4?w.replace(/(ies|s)$/,function(m){return m==='ies'?'y':''}):w}
function prep(p){p.T=words(p.t).map(stem);p.R=words(p.u+' '+(p.d||'')+' '+(p.h||'')).map(stem);return p}
function load(){return loading||(loading=fetch('/search-index.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){items=j.map(prep)}).catch(function(){loading=null;throw 0}))}
function hit(l,q){var b=0;for(var i=0;i<l.length;i++){if(l[i]===q)return 2;if(q.length>2&&l[i].indexOf(q)===0)b=1}return b}
function find(text){
  var all=words(text),q=all.filter(function(w){return STOP.indexOf(w)<0}).map(stem);if(!q.length)q=all.map(stem);
  return items.map(function(p){var s=0,n=0;q.forEach(function(w){var v=hit(p.T,w)*3+hit(p.R,w);if(v){n++;s+=v}});
    return{p:p,n:n,s:s*(n/q.length)*(n/q.length)-p.T.length*.05-p.u.split('/').length*.1+(AR&&/^\/ar\//.test(p.u)?2:0)}})
  .filter(function(x){return x.n>=Math.max(1,Math.ceil(q.length/2))}).sort(function(a,b){return b.s-a.s}).slice(0,10).map(function(x){return x.p});
}
function link(u,t,d){var a=document.createElement('a'),b=document.createElement('b');a.href=u;b.textContent=t;a.append(b);if(d){var s=document.createElement('span');s.textContent=d;a.append(s)}return a}
function note(t){var p=document.createElement('p');p.textContent=t;return p}
function ends(){return(AR?C.endsAr:C.ends).map(function(e){return link(e[0],e[1])})}
function show(){
  var v=input.value.trim(),out;
  if(!v)out=[note(L.tip)].concat(ends());else if(!items)out=[note(L.load)];
  else{var r=find(v);out=r.length?r.map(function(p){return link(p.u,p.t,p.d)}):[note(L.none+' “'+v+'”.')].concat(ends())}
  res.replaceChildren.apply(res,out);res.scrollTop=0;
}
open.onclick=function(){dlg.showModal();input.focus();show();load().then(show,function(){res.replaceChildren.apply(res,[note(L.fail)].concat(ends()))})};
input.oninput=show;shut.onclick=function(){dlg.close()};
dlg.querySelector('form').onsubmit=function(e){e.preventDefault();var a=res.querySelector('a');if(input.value.trim()&&a)a.click()};
dlg.onclick=function(e){if(e.target===dlg||e.target.closest('.ask-res a'))dlg.close()};
function start(){
  var row=document.querySelector('nav.rest .row'),nav=document.querySelector('header.top nav,header.mtop nav'),call=nav&&nav.querySelector('.call,.mtop-call');
  if(row)row.insertBefore(open,row.querySelector('.nav-burger'));else if(nav)nav.insertBefore(open,call);else return;
  // a dish result opens the menu page with that dish already searched
  var q=new URLSearchParams(location.search).get('q'),m=document.getElementById('mSearch');
  if(q&&m){m.value=q;m.dispatchEvent(new Event('input',{bubbles:true}));m.scrollIntoView({block:'center'})}
  document.head.append(css);document.body.append(dlg)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
