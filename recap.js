'use strict';
// Zeigt einen geteilten Recap. Adresse: #r<64 Zeichen Code>.<Datenbank>. Alles hinter dem # bleibt im Browser.
(function(){
var hit=/^#r([0-9a-f]{64})\.([a-z0-9-]+(?:\.[a-z0-9-]+)?\.(?:firebasedatabase\.app|firebaseio\.com))$/.exec(location.hash);
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.title='BikeGoal Recap';

var css=document.createElement('style');css.textContent=
'#story{position:fixed;inset:0;z-index:4;background:#05080d;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}'+
'#glow{position:absolute;inset:0;transition:opacity .5s}'+
'#frame{position:relative;height:100%;max-width:520px;margin:auto;display:flex;flex-direction:column;padding:calc(10px + env(safe-area-inset-top)) 0 calc(10px + env(safe-area-inset-bottom))}'+
'#steps{display:flex;gap:4px;padding:0 14px}#steps i{flex:1;height:4px;border-radius:2px;background:rgba(238,243,250,.25);overflow:hidden}#steps i::after{content:"";display:block;height:100%;width:0;background:#eef3fa;transition:width .45s}#steps i.on::after{width:100%}'+
'#head{padding:12px 24px;font-weight:700}'+
'#page{flex:1;overflow:auto;touch-action:pan-y;padding:12px 24px 24px;outline:0;-webkit-mask-image:linear-gradient(#000 calc(100% - 22px),transparent);mask-image:linear-gradient(#000 calc(100% - 22px),transparent)}'+
'#page>*{animation:in .6s cubic-bezier(.16,1,.3,1) both}@keyframes in{from{opacity:0;transform:translateY(36px)}}'+
'#nav{display:flex;justify-content:space-between;padding:8px 16px}#nav button{min-height:48px;padding:0 24px;border:0;border-radius:24px;background:#2e9bff;color:#04101e;font:600 16px system-ui,sans-serif}#nav #prev{background:none;color:#6bb8ff}#nav button:focus-visible{outline:3px solid #fff}'+
'#story h2{font-size:28px;line-height:1.2;margin:0 0 28px}#story .huge{font-size:76px;line-height:1;font-weight:900;letter-spacing:-2px;font-variant-numeric:tabular-nums}#story .big{font-size:44px;line-height:1.1;font-weight:900;letter-spacing:-1px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}'+
'#story .unit{font-size:22px;font-weight:700;margin-bottom:28px}#story .mid{font-size:17px;font-weight:700}#story .soft{color:#9fb0c8;margin-top:10px}#story .fact{margin-bottom:22px}'+
'#story .row{display:flex;gap:14px;align-items:center;padding:9px 0}#story .rank{width:24px;font-size:34px;font-weight:900}#story .grow{flex:1;min-width:0}#story .line{display:flex;gap:12px;justify-content:space-between;font-weight:700}#story .line span:first-child{overflow-wrap:anywhere}#story .line span:last-child{white-space:nowrap}'+
'#story .track{height:6px;border-radius:3px;background:#182433;margin-top:6px;overflow:hidden}#story .track i{display:block;height:100%;border-radius:3px;transform-origin:left;animation:wide 1s cubic-bezier(.16,1,.3,1) both}@keyframes wide{from{transform:scaleX(0)}}'+
'#story .bars{display:flex;gap:5px;align-items:flex-end;height:150px;margin:28px 0}#story .bars div{flex:1;text-align:center;color:#9fb0c8;font-size:13px}#story .bars i{display:block;border-radius:5px 5px 0 0;background:rgba(159,176,200,.45);transform-origin:bottom;animation:tall 1s cubic-bezier(.16,1,.3,1) both}@keyframes tall{from{transform:scaleY(0)}}'+
'#story .split{display:flex;gap:3px;height:26px;margin-bottom:28px}#story .split i{border-radius:6px}'+
'#story .card{padding:24px;border-radius:26px;background:linear-gradient(135deg,#2e9bff,#2be08a);color:#04101e}#story .card .line{padding:4px 0;font-weight:400}#story .card .line span:last-child{font-weight:700;overflow:hidden;text-overflow:ellipsis}'+
'#story .wheel{display:block;width:110px;height:110px;margin-bottom:32px;animation:roll 1.9s cubic-bezier(.16,1,.3,1) both!important}@keyframes roll{from{transform:translateX(420px) rotate(440deg)}}'+
'@media (prefers-reduced-motion:reduce){#story *{animation:none!important;transition:none!important}}';
document.head.appendChild(css);

function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function num(v,d){return de(Math.floor(v*Math.pow(10,d)+1e-6)/Math.pow(10,d),d)}
function hm(s){return Math.floor(s/3600)+':'+('0'+Math.floor(s%3600/60)).slice(-2)+' h'}
function many(n,one,more){return de(n,0)+' '+(n===1?one:more)}
function day(n){return new Date(n*864e5).toLocaleDateString('de-DE',{day:'numeric',month:'long',timeZone:'UTC'})}
var MONTHS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],DAYS=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];

function wheel(){
  var n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg');s.setAttribute('viewBox','-30 -30 60 60');s.setAttribute('class','wheel');s.setAttribute('aria-hidden','true');
  function add(t,o){var e=document.createElementNS(n,t);Object.keys(o).forEach(function(k){e.setAttribute(k,o[k])});s.appendChild(e)}
  for(var i=0;i<20;i++){var a=i*Math.PI/10,b=a+(i%2?1.02:-1.02);add('line',{x1:3.7*Math.cos(b),y1:3.7*Math.sin(b),x2:21.6*Math.cos(a),y2:21.6*Math.sin(a),stroke:'#a9c0d4','stroke-width':1})}
  add('circle',{r:21.6,fill:'none',stroke:'#dce9f4','stroke-width':1.3});
  add('path',{d:'M0-26.5A26.5 26.5 0 1 1-26.5 0',fill:'none',stroke:'#2be08a','stroke-width':6,'stroke-linecap':'round'});
  add('path',{d:'M-25.2-8.19A26.5 26.5 0 0 1-8.19-25.2',fill:'none',stroke:'#2e9bff','stroke-width':6,'stroke-linecap':'round'});
  add('circle',{r:4.6,fill:'#fff'});add('circle',{r:1.9,fill:'#05080d'});return s;
}

function pages(r){
  var who=r.name,h=r.sec/3600,km=r.m/1000,speed=r.sec>0?km/h:0,out=[];
  function page(make){out.push(make)}
  // Zahl, die hochzählt. Vorgelesen wird gleich der Endwert.
  function count(b,v,f,cls,delay){var e=el('div',cls);e.textContent=f(v);b.appendChild(e);
    if(calm)return e;e.setAttribute('aria-label',f(v));e.setAttribute('role','text');e.textContent=f(0);var t0=null;
    function go(t){if(t0===null)t0=t+(delay||250);var q=Math.max(0,Math.min(1,(t-t0)/1300));e.textContent=f(v*(1-Math.pow(1-q,4)));if(q<1&&e.isConnected)requestAnimationFrame(go)}requestAnimationFrame(go);return e}
  function tint(e,c){e.style.color=c;return e}
  function row(b,c,rank,title,sub,value,share){var x=el('div','row'),g=el('div','grow'),l=el('div','line'),t=el('div','track'),i=el('i');x.appendChild(tint(el('div','rank',rank),c));l.appendChild(el('span','',title));l.appendChild(el('span','',value));g.appendChild(l);g.appendChild(el('div','soft',sub)).style.marginTop='0';i.style.cssText='background:'+c+';animation-delay:'+(.2+rank*.13)+'s;width:'+Math.max(2,Math.min(100,share*100))+'%';t.appendChild(i);g.appendChild(t);x.appendChild(g);b.appendChild(x)}
  // Steht auf der Seite, die zur Einheit des Ziels gehört.
  function goal(b,v,g,unit){var ok=v>=g;b.appendChild(el('div','mid','Das Ziel waren '+de(g,0)+' '+unit+'.'));b.appendChild(tint(el('div','mid',ok?'Das sind '+num(v-g,1)+' '+unit+' mehr als geplant!':'Dafür fehlen noch '+num(g-v+.0999,1)+' '+unit+'.'),ok?'#2be08a':''))}
  page(function(b,c){b.appendChild(wheel());b.appendChild(el('h2','',who?'Das Radjahr von '+who:'Ein Jahr auf dem Rad')).style.fontSize='36px';b.appendChild(el('div','huge',r.year));
    var u=el('div','unit',many(r.tours,'Tour','Touren')+' an '+many(r.days,'Tag','Tagen'));u.style.marginTop='16px';b.appendChild(u);
    if(r.live)b.appendChild(el('div','soft','Zwischenstand. Bis zum 1. Januar kann noch etwas dazukommen.'))});
  page(function(b,c){b.appendChild(el('h2','','So lange ging es wirklich aufs Rad'));tint(count(b,h,function(v){return num(v,1)},'huge'),c);b.appendChild(el('div','unit','Stunden'));
    if(!r.goalKm)goal(b,h,r.goal,'Stunden');
    b.appendChild(el('div','soft','Das entspricht '+num(h/24,1)+' ganzen Tagen im Sattel.'))});
  page(function(b,c){b.appendChild(el('h2','','So weit ging es'));tint(count(b,km,function(v){return num(v,1)},'huge'),c);b.appendChild(el('div','unit','Kilometer'));if(r.goalKm)goal(b,km,r.goalKm,'Kilometer');
    b.appendChild(el('div','mid',km>=800?'Das ist etwa '+num(km/800,1)+'-mal von Hamburg nach München.':'Das sind im Schnitt '+num(km/Math.max(1,r.tours),1)+' km pro Tour.'));b.appendChild(el('div','soft','Oder '+num(km/400.75,1)+' Prozent einmal um die Erde.'));
    if(speed){b.appendChild(el('div','mid','Dabei im Schnitt')).style.marginTop='32px';tint(count(b,speed,function(v){return num(v,1)+' km/h'},'big',700),c)}});
  function top(title,list,size,text){if(list.length)page(function(b,c){b.appendChild(el('h2','',title));list.forEach(function(x,i){row(b,c,i+1,x.n,day(x.d),text(x),size(x)/Math.max(1,size(list[0])))})})}
  top('Die längsten Touren nach Stunden',r.byTime,function(x){return x.s},function(x){return hm(x.s)});
  top('Die längsten Touren nach Kilometern',r.byKm,function(x){return x.m},function(x){return num(x.m/1000,1)+' km'});
  if(r.places.length)page(function(b,c){var p=r.places[0],timed=p.min>0;function mins(x){return de(x.min,0)+' min'}
    b.appendChild(el('h2','',timed?'Hier war die meiste Zeit':'Hier ging es am öftesten hin'));b.appendChild(tint(el('div','big',p.n),c));b.appendChild(el('div','unit',timed?many(p.min,'Minute','Minuten'):many(p.t,'Tour','Touren')));
    r.places.slice(1).forEach(function(x,i){row(b,c,i+2,x.n,'bei '+many(x.t,'Tour','Touren'),timed?(x.min?mins(x):'ohne Zeit'):many(x.t,'Tour','Touren'),timed?x.min/p.min:x.t/p.t)});
    b.appendChild(el('div','soft','Insgesamt '+many(r.placeCount,'Ort','verschiedene Orte')))});
  page(function(b,c){var best=r.months.indexOf(Math.max.apply(null,r.months)),max=Math.max(1,r.months[best]),wd=r.weekdays.indexOf(Math.max.apply(null,r.weekdays)),x=el('div','bars');
    b.appendChild(el('h2','','Der stärkste Monat'));b.appendChild(tint(el('div','big',MONTHS[best]),c));b.appendChild(el('div','unit',num(r.months[best]/3600,1)+' Stunden')).style.marginBottom='0';
    r.months.forEach(function(v,i){var d=el('div'),s=el('i');d.setAttribute('role','img');d.setAttribute('aria-label',MONTHS[i]+': '+num(v/3600,1)+' Stunden');s.style.cssText='height:'+Math.max(3,122*v/max)+'px;animation-delay:'+(.25+i*.08)+'s'+(i===best?';background:'+c:'');d.appendChild(s);d.appendChild(document.createTextNode(MONTHS[i][0]));x.appendChild(d)});b.appendChild(x);
    b.appendChild(el('div','mid','Der Radtag: '+DAYS[wd]));b.appendChild(el('div','soft',num(r.weekdays[wd]/3600,1)+' Stunden im ganzen Jahr')).style.marginTop='0'});
  page(function(b,c){b.appendChild(el('h2','','Die Rekorde'));function fact(v,f,t,d){var x=el('div','fact');b.appendChild(x);count(x,v,f,'big',d);x.appendChild(el('div','soft',t)).style.marginTop='2px'}
    fact(r.streak,function(v){return many(Math.floor(v),'Tag','Tage')},'längste Serie am Stück',150);if(r.ele>0)fact(r.ele,function(v){return de(v,0)+' m'},'Höhenmeter, das sind '+num(r.ele/8849,1)+' Mount Everests',300);
    if(speed)fact(speed,function(v){return num(v,1)+' km/h'},'Durchschnittsgeschwindigkeit in Bewegung',450);if(r.max)fact(r.max,function(v){return num(v,1)+' km/h'},'höchstes Tempo',600);if(r.tours)fact(r.sec/r.tours,hm,'Fahrzeit einer typischen Tour',750)});
  page(function(b){b.appendChild(el('h2','','Straße oder Gelände?'));var s=el('div','split'),two=[['Radtouren',r.road,'#2e9bff'],['Mountainbiketouren',r.mtb,'#2be08a']];
    two.forEach(function(x){if(x[1].s>0){var i=el('i');i.style.cssText='background:'+x[2]+';flex:'+x[1].s;s.appendChild(i)}});b.appendChild(s);
    two.forEach(function(x){var f=el('div','fact');f.appendChild(el('div','mid',x[0]));f.appendChild(tint(el('div','big',many(x[1].t,'Tour','Touren')),x[2]));f.appendChild(el('div','soft',num(x[1].s/3600,1)+' h · '+num(x[1].m/1000,1)+' km · '+(r.sec?Math.round(100*x[1].s/r.sec):0)+' % der Zeit')).style.marginTop='2px';b.appendChild(f)})});
  page(function(b){var k=el('div','card');k.appendChild(el('div','unit',who?'Radjahr '+r.year+' von '+who:'Radjahr '+r.year)).style.marginBottom='16px';k.appendChild(el('div','huge',num(h,1)));k.appendChild(el('div','mid','Stunden'));k.appendChild(el('div','big',num(km,1))).style.marginTop='10px';k.appendChild(el('div','mid','Kilometer')).style.marginBottom='16px';
    [['Radtouren',r.road.t+' · '+num(r.road.s/3600,1)+' h'],['Mountainbike',r.mtb.t+' · '+num(r.mtb.s/3600,1)+' h'],speed&&['Durchschnitt',num(speed,1)+' km/h'],r.byKm[0]&&['Weiteste Tour',num(r.byKm[0].m/1000,1)+' km'],r.byTime[0]&&['Längste Tour',hm(r.byTime[0].s)],r.places[0]&&['Lieblingsort',r.places[0].n]].forEach(function(x){if(!x)return;var l=el('div','line');l.appendChild(el('span','',x[0]));l.appendChild(el('span','',x[1]));k.appendChild(l)});
    b.appendChild(k);b.appendChild(el('div','soft','Dieser Recap verschwindet am '+new Date(r.until).toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' von der Seite.')).style.marginTop='18px'});
  return out;
}

var over=false;
function gone(){over=true;var s=$('story');if(s)s.remove();$('card').hidden=false;say('Diesen Recap gibt es nicht mehr','Er wurde von der Seite genommen oder ist abgelaufen.')}

function open(r){
  var list,at=-1,story=el('div'),glow=el('div'),frame=el('div'),steps=el('div'),page=el('main'),nav=el('div'),prev=el('button','','Zurück'),next=el('button','','Weiter');
  story.id='story';glow.id='glow';frame.id='frame';steps.id='steps';page.id='page';nav.id='nav';prev.id='prev';next.id='next';page.tabIndex=-1;
  function fill(){list=pages(r);steps.textContent='';list.forEach(function(){steps.appendChild(el('i'))})}
  fill();steps.setAttribute('role','img');
  var head=el('div','','Recap '+r.year);head.id='head';nav.appendChild(prev);nav.appendChild(next);[steps,head,page,nav].forEach(function(e){frame.appendChild(e)});story.appendChild(glow);story.appendChild(frame);document.body.appendChild(story);$('card').hidden=true;
  function mix(f){var a=[46,155,255],b=[43,224,138];return a.map(function(v,i){return Math.round(v+(b[i]-v)*f)}).join(',')}
  function go(n){
    if(over||n<0||n>=list.length||n===at)return;at=n;var c=mix(n/(list.length-1));page.textContent='';page.scrollTop=0;list[n](page,'rgb('+c+')');
    Array.prototype.forEach.call(page.children,function(e,i){e.style.animationDelay=Math.min(.9,i*.08)+'s'});
    Array.prototype.forEach.call(steps.children,function(e,i){e.className=i<=n?'on':''});steps.setAttribute('aria-label','Seite '+(n+1)+' von '+list.length);
    glow.style.background='linear-gradient(rgba('+c+','+(n?.42:.75)+'),rgba('+c+',0) 55%)';prev.style.visibility=n?'':'hidden';next.textContent=n<list.length-1?'Weiter':'Nochmal';
    page.focus({preventScroll:true});
  }
  prev.onclick=function(){go(at-1)};next.onclick=function(){go(at<list.length-1?at+1:0)};
  document.addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(at+1);if(e.key==='ArrowLeft')go(at-1)});
  var x0=null,y0=0,t0=0;page.addEventListener('pointerdown',function(e){if(e.isPrimary===false||e.button>0){x0=null;return}x0=e.clientX;y0=e.clientY;t0=e.timeStamp});
  window.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0,dy=e.clientY-y0,x0t=x0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(at+(dx<0?1:-1));
    // Kurzes Tippen: rechts vor, links zurück, wie bei Spotify.
    else if(Math.abs(dx)<10&&Math.abs(dy)<10&&e.timeStamp-t0<400){var q=page.getBoundingClientRect();go(at+(x0t-q.left<q.width/3?-1:1))}});
  window.addEventListener('pointercancel',function(e){x0=null});
  go(0);
  // Bleibt die Seite offen, holt sie jede Minute den neuen Stand. Am 7. Januar verschwindet er pünktlich.
  var busy=false,timer=0;
  async function look(){
    if(over)return;if(Date.now()>=r.until){gone();return}
    if(document.hidden||busy)return;busy=true;
    try{
      var x=await load();
      if(x===null)gone();
      else if(x){r=x;var n=Math.min(at,pages(r).length-1);fill();at=-1;go(n);head.textContent='Recap '+r.year+' · gerade aktualisiert';clearTimeout(timer);timer=setTimeout(function(){head.textContent='Recap '+r.year},6000)}
    }catch(e){}finally{busy=false}
  }
  setInterval(look,60000);setInterval(function(){if(!over&&Date.now()>=r.until)gone()},10000);document.addEventListener('visibilitychange',look);
}

// Liefert den Recap, null = nicht mehr da, false = nichts Neues.
var last;
async function load(){
  var a=await fetch('https://'+hit[2]+'/recap/'+hex(await sha('kanal:'+hit[1]))+'/d.json',{cache:'no-store',credentials:'omit'});
  if(a.status===401||a.status===403)return null;
  if(!a.ok)throw 0;
  var d=await a.json();if(d===null||d==='-')return null;if(d===last)return false;
  var key=await crypto.subtle.importKey('raw',await sha('schluessel:'+hit[1]),'AES-GCM',false,['decrypt']),b=bytes(d);
  var r=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));
  last=d;return Date.now()>=r.until?null:r;
}

(async function(){
  if(!hit){say('Dieser Link ist unvollständig','Öffne den ganzen Link aus der Nachricht.');return}
  if(!window.crypto||!crypto.subtle){say('Dieser Browser ist zu alt','Aktualisiere ihn oder nimm einen anderen.');return}
  try{
    var r=await load();if(!r){gone();return}
    open(r);
  }catch(e){say('Der Recap lädt nicht','Prüfe dein Internet und lade die Seite neu.')}
})();
})();
