/* =========================================================
   O-Grader – Logik für alle drei Seiten (Logbuch, Schätzer, Über)
   Rechenmodell unverändert aus Jacks O-Grader übernommen,
   nur die Texte gibt es jetzt auf Englisch und Deutsch.
   Daten: data.js (window.OG_DATA), gebaut aus ograder-data/.
   ========================================================= */
(function () {
'use strict';
var FR=['4','5a','5b','5c','6a','6a+','6b','6b+','6c','6c+','7a','7a+','7b','7b+','7c','7c+','8a','8a+','8b','8b+','8c','8c+','9a','9a+','9b','9b+','9c','9c+'];
var YDS={'4':'5.5','5a':'5.7','5b':'5.8','5c':'5.9','6a':'5.10a','6a+':'5.10b','6b':'5.10c','6b+':'5.10d','6c':'5.11b','6c+':'5.11c','7a':'5.11d','7a+':'5.12a','7b':'5.12b','7b+':'5.12c','7c':'5.12d','7c+':'5.13a','8a':'5.13b','8a+':'5.13c','8b':'5.13d','8b+':'5.14a','8c':'5.14b','8c+':'5.14c','9a':'5.14d','9a+':'5.15a','9b':'5.15b','9b+':'5.15c','9c':'5.15d','9c+':'5.16a'};
var FONT=['5','6A','6A+','6B','6B+','6C','6C+','7A','7A+','7B','7B+','7C','7C+','8A','8A+','8B','8B+','8C','8C+','9A','9A+'];
var VG={'5':'V2','6A':'V3','6A+':'V3','6B':'V4','6B+':'V4','6C':'V5','6C+':'V5','7A':'V6','7A+':'V7','7B':'V8','7B+':'V8','7C':'V9','7C+':'V10','8A':'V11','8A+':'V12','8B':'V13','8B+':'V14','8C':'V15','8C+':'V16','9A':'V17','9A+':'V18'};
var EG=['E1','E2','E3','E4','E5','E6','E7','E8','E9','E10','E11','E12'];
var SCALES={S:FR,B:FONT,T:EG};
/* 8a.nu-Statistik, alle Zeit: [Grad, gesamt, Onsight, Flash, Rotpunkt] */
var STATS=[['8a',352,243,37,72],['8a+',339,236,17,86],['8b',306,167,21,118],['8b+',225,108,6,111],['8c',204,73,1,130],['8c+',176,23,3,150],['9a',135,4,2,129],['9a+',51,0,1,50],['9b',24,0,0,24],['9b+',4,0,0,4],['9c',1,0,0,1]];

/* Modell: first(i) = O-Grad im ersten Versuch; p(i) = Anteil der Durchstiege im ersten Versuch;
   rp(i) = [typisch, min, max, Zusatz] Sessions bei einem Rotpunkt. */
var MODEL={
 S:{
  first:function(i){return i<=5?[-3,'']:i<=9?[-3,'+']:i<=11?[-2,'-']:i<=13?[-2,'']:i==14?[-2,'+']:i==15?[-1,'-']:i==16?[-1,'']:i==17?[-1,'+']:i<=19?[0,'-']:i==20?[0,'']:[0,'+'];},
  p:function(i){return i<=15?0.97:[0.80,0.75,0.61,0.51,0.36,0.15,0.04,0.02,0,0,0,0][i-16];},
  rp:function(i){return i<=20?[1,1,1,'']:i==21?[1,1,2,'']:i==22?[1,1,3,'']:i==23?[2,1,5,'']:i==24?[7,4,10,'']:i==25?[30,20,45,'']:i==26?[60,60,60,'']:null;}
 },
 B:{
  first:function(i){return i<=6?[-3,'']:i<=10?[-2,'']:i<=12?[-1,'-']:i==13?[-1,'']:i==14?[0,'-']:i==15?[0,'']:[0,'+'];},
  p:function(i){return i<=10?0.8:i==11?0.6:i==12?0.5:i==13?0.4:i<=15?0.3:i==16?0.12:i==17?0.15:0;},
  rp:function(i){return i<=15?[1,1,1,'']:i==16?[1,1,3,'']:i==17?[2,1,4,'']:i==18?[11,5,11,'']:i==19?[5,4,5,'']:i==20?[8,4,15,'']:null;}
 },
 T:{
  first:function(i){return i<=4?[-2,'']:i==5?[-1,'-']:i==6?[-1,'']:i==7?[0,'-']:i==8?[0,'']:[0,'+'];},
  p:function(i){return i<=7?0.8:i==8?0.5:i<=10?0.3:0;},
  rp:function(i){return i<=8?[1,1,1,'']:i==9?[1,1,2,'']:i==10?[2,1,3,'']:i==11?[3,3,25,'']:null;}
 }
};
/* O-Grade, die Ondra selbst vergeben hat */
var STATED={silence:[60,''],laduradura:[42,'+'],bonvoyage:[3,''],dna:[-2,'-'],bourinator:[-1,''],marroncita:[0,'-'],mindcontrol:[0,''],lasensaciondelbloque:[1,'+'],ildomani:[0,'+'],supercrackinette:[0,'+'],justdoit:[0,'+']};
/* Von Hand nach den Notizen korrigierte Kürzel */
var FIX={golpedeestado:'t29',vasilvasil:'r20-25',crs:'d3',corona:'t8',hades:'t9',thedawnwall:'r25-30',neanderthal:'w'};

/* ---------- Texte ---------- */
var TX={
 en:{
  type:{S:'Sport',B:'Boulder',T:'Trad'},
  badge:{stated:'Ondra-stated',recorded:'Recorded',comment:'Logbook comment',estimated:'Estimated'},
  yr:function(yy){return yy?' in 20'+yy:'';},
  hardEnd:', hard end', easyEnd:', easy end',
  tiers:{scramble:'Approach scramble',easy:'Easy warm-up',reg:'Regular warm-up',f0p:'First try, a muerte',f0m:'First try, awake',f0:'First try, focused',
    o1m:'Second go or so',o1p:'One long session',o1:'One session',short:'A short project',real:'A real project',siege:'A siege',years:'A multi-year project',none:'Nobody knows'},
  kid:function(a){return ' He was about '+a+' then, so read this as how the grade sits for him now.';},
  kidLonger:function(a){return ' He was about '+a+' then, so it may well have taken longer.';},
  stated:'He graded this one himself.',
  statedO:function(y){return ' Onsighted'+y+'.';}, statedF:function(y){return ' Flashed'+y+'.';},
  statedS:function(n){return ' '+n+' sessions on record.';},
  first:function(onsight,y,src,g){return (onsight?'Onsighted':'Flashed')+y+(src=='ch'?', per climbing-history.org.':src=='8a'?', per his 8a.nu logbook.':', going by his logbook comment.')+' The suffix follows his own scale for a first-try '+g+'.';},
  sess:function(n,y){return n+(n==1?' session':' sessions')+' on record'+y+'.';},
  days:function(n){return n+(n==1?' day':' days')+' on the route, going by his logbook comment.';},
  dawn:'About three weeks of work plus an eight-day push.',
  range:function(a,b){return 'He put it at '+a+' to '+b+' days.';},
  g1:'First go, after inspecting the holds on a rope. Not a clean flash, so it sits at the top of O0.',
  gN:function(g,y){return 'Sent on his '+['','','second','third','fourth','fifth','sixth'][Math.min(g,6)]+' go'+y+', so one session.';},
  tFew:function(t){return t+' tries in total. Counted as one session.';},
  tMany:function(t,lo,hi){return t+' tries on record. Sessions are not, so this assumes about four tries a session (range O'+lo+' to O'+hi+').';},
  noModel:'No model for this grade.',
  rpRange:function(a,lo,hi){return a+' (range O'+lo+' to O'+hi+')';},
  w:function(fa,y,g,rp){return (fa?'His first ascent'+y+'. ':'Redpointed'+y+'. ')+'It was not a second-go send and the session count is not public, so this is his typical '+g+' redpoint: '+rp+'.';},
  noStyle:function(y){return 'He logged the send'+y+', but not the style. ';},
  pct:function(p,g){return 'He climbs '+p+'% of his '+g+' sends first try.';},
  never:function(g){return 'He has never done a '+g+' first try.';},
  firstTry:'First try', redpoint:'Redpoint', pctFmt:function(p){return p+'%';},
  fa:' · first ascent', fresh:' · new, via climbing-history.org',
  notFound:function(q){return '<p><b>'+q+'</b> is not in his logbook, or is logged under another name.</p><p class="muted"><a href="estimate">Estimate it from its grade</a> instead.</p>';},
  count:function(n,d){return n+' of his logged ascents: sport routes from 7a to 9c, boulders from 6C to 9A, and trad. '+d+' have a documented style.';},
  stat:function(n,d){return n+' ascents, '+d+' with a documented style';},
  any:function(g){return 'Any '+g;},
  over1:'With that terrain it lands past anything he has climbed. Ask again in a few years.',
  over2:'Nobody has climbed this grade, him included. Ask again in a few years.',
  shift:function(easier,g,h){return (easier?'His wheelhouse makes ':'That terrain makes ')+g+' feel like '+h+' for him, so these are his '+h+' numbers. ';},
  trad:' The trad model rests on nine ascents.',
  walk:'The walk-in',
  ladder:['A scramble. The approach.','An easy warm-up.','A regular warm-up.','A climb where he has to be focused. Minus if casual.','He has to fight “a muerte” on his first try.','Done within one session.','Three sessions.','Forty-two sessions and a big fight.','Sixty sessions.'],
  ladderEx:{dna:'7a, O-2-',ml:'8c',mar:'8b, O-0-',dom:'9a onsight',sc:'9a+ flash',sens:'9a, O1+'},
  locale:'en'
 },
 de:{
  type:{S:'Sport',B:'Boulder',T:'Trad'},
  badge:{stated:'Von Ondra selbst',recorded:'Belegt',comment:'Logbuch-Kommentar',estimated:'Geschätzt'},
  yr:function(yy){return yy?' (20'+yy+')':'';},
  hardEnd:', oberes Ende', easyEnd:', unteres Ende',
  tiers:{scramble:'Zustiegsgekraxel',easy:'Lockeres Aufwärmen',reg:'Normales Aufwärmen',f0p:'Erster Versuch, a muerte',f0m:'Erster Versuch, ganz wach',f0:'Erster Versuch, konzentriert',
    o1m:'Zweiter Versuch oder so',o1p:'Eine lange Session',o1:'Eine Session',short:'Ein kurzes Projekt',real:'Ein echtes Projekt',siege:'Eine Belagerung',years:'Ein Projekt über Jahre',none:'Weiß keiner'},
  kid:function(a){return ' Damals war er etwa '+a+'. Lies das also so, wie sich der Grad heute für ihn anfühlt.';},
  kidLonger:function(a){return ' Damals war er etwa '+a+', es kann also gut länger gedauert haben.';},
  stated:'Diese Bewertung hat er selbst vergeben.',
  statedO:function(y){return ' Onsight'+y+'.';}, statedF:function(y){return ' Geflasht'+y+'.';},
  statedS:function(n){return ' '+n+' Sessions belegt.';},
  first:function(onsight,y,src,g){return (onsight?'Onsight':'Geflasht')+y+(src=='ch'?', laut climbing-history.org.':src=='8a'?', laut seinem 8a.nu-Logbuch.':', laut seinem Kommentar im Logbuch.')+' Der Zusatz folgt seiner eigenen Skala für eine '+g+' im ersten Versuch.';},
  sess:function(n,y){return n+(n==1?' Session':' Sessions')+' belegt'+y+'.';},
  days:function(n){return n+(n==1?' Tag':' Tage')+' an der Route, laut seinem Kommentar im Logbuch.';},
  dawn:'Rund drei Wochen Arbeit plus acht Tage am Stück für den Durchstieg.',
  range:function(a,b){return 'Er selbst spricht von '+a+' bis '+b+' Tagen.';},
  g1:'Erster Versuch, nachdem er die Griffe am Seil angeschaut hatte. Kein sauberer Flash, darum ganz oben in O0.',
  gN:function(g,y){return 'Im '+['','','zweiten','dritten','vierten','fünften','sechsten'][Math.min(g,6)]+' Versuch geklettert'+y+', also eine Session.';},
  tFew:function(t){return t+' Versuche insgesamt. Zählt als eine Session.';},
  tMany:function(t,lo,hi){return t+' Versuche belegt, Sessions nicht. Darum rechnen wir mit etwa vier Versuchen pro Session (Spanne O'+lo+' bis O'+hi+').';},
  noModel:'Für diesen Grad gibt es kein Modell.',
  rpRange:function(a,lo,hi){return a+' (Spanne O'+lo+' bis O'+hi+')';},
  w:function(fa,y,g,rp){return (fa?'Seine Erstbegehung'+y+'. ':'Rotpunkt'+y+'. ')+'Nicht im zweiten Versuch, und wie viele Sessions es waren, ist nicht bekannt. Darum gilt sein typischer Rotpunkt in '+g+': '+rp+'.';},
  noStyle:function(y){return 'Den Durchstieg hat er eingetragen'+y+', den Stil nicht. ';},
  pct:function(p,g){return p+' % seiner Durchstiege in '+g+' klettert er im ersten Versuch.';},
  never:function(g){return 'Eine '+g+' hat er noch nie im ersten Versuch geklettert.';},
  firstTry:'Erster Versuch', redpoint:'Rotpunkt', pctFmt:function(p){return p+' %';},
  fa:' · Erstbegehung', fresh:' · neu, über climbing-history.org',
  notFound:function(q){return '<p><b>'+q+'</b> steht nicht in seinem Logbuch oder ist unter einem anderen Namen eingetragen.</p><p class="muted">Lieber <a href="estimate">aus dem Grad schätzen</a>.</p>';},
  count:function(n,d){return n+' seiner eingetragenen Begehungen: Sportrouten von 7a bis 9c, Boulder von 6C bis 9A und Trad. Bei '+d+' ist der Stil belegt.';},
  stat:function(n,d){return n+' Begehungen, davon '+d+' mit belegtem Stil';},
  any:function(g){return 'Irgendeine '+g;},
  over1:'Mit diesem Gelände landet es jenseits von allem, was er je geklettert ist. Frag in ein paar Jahren nochmal.',
  over2:'Diesen Grad ist noch niemand geklettert, auch er nicht. Frag in ein paar Jahren nochmal.',
  shift:function(easier,g,h){return (easier?'Auf seinem Lieblingsgelände fühlt sich ':'In diesem Gelände fühlt sich ')+g+' für ihn wie '+h+' an, darum gelten hier seine Zahlen für '+h+'. ';},
  trad:' Das Trad-Modell stützt sich auf nur neun Begehungen.',
  walk:'Der Zustieg',
  ladder:['Gekraxel. Der Zustieg.','Lockeres Aufwärmen.','Normales Aufwärmen.','Hier muss er sich konzentrieren. Minus, wenn es locker geht.','Im ersten Versuch muss er „a muerte“ kämpfen.','In einer Session geschafft.','Drei Sessions.','Zweiundvierzig Sessions und ein harter Kampf.','Sechzig Sessions.'],
  ladderEx:{dna:'7a, O-2-',ml:'8c',mar:'8b, O-0-',dom:'9a Onsight',sc:'9a+ Flash',sens:'9a, O1+'},
  locale:'de'
 }
};
function L(){var l=window.JTTM&&window.JTTM.lang;return TX[l]?l:'en';}
function X(){return TX[L()];}

function norm(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmt(n,mod){return 'O'+n+(mod||'');}
/* In Anton sehen O und 0 gleich aus: das O etwas kleiner setzen, damit O60 nicht wie 060 aussieht */
function oh(s){return String(s).replace(/^O/,'<span class="o">O</span>');}
function tierOf(n){return n<0?'easy':n===0?'focus':n<10?'project':'siege';}
function tierName(n,mod){
  var x=X(),t=x.tiers,side=mod=='+'?x.hardEnd:mod=='-'?x.easyEnd:'';
  if(n<=-3)return t.scramble+side;
  if(n==-2)return t.easy+side;
  if(n==-1)return t.reg+side;
  if(n===0)return mod=='+'?t.f0p:mod=='-'?t.f0m:t.f0;
  if(n==1)return mod=='-'?t.o1m:mod=='+'?t.o1p:t.o1;
  if(n<=3)return t.short;
  if(n<10)return t.real;
  if(n<40)return t.siege;
  return t.years;
}
function gradeLabel(type,g){
  if(type=='S')return g+(YDS[g]?' ('+YDS[g]+')':'');
  if(type=='B')return g+(VG[g]?' ('+VG[g]+')':'');
  return g;
}

/* ---------- Daten ---------- */
var raw=window.OG_DATA.split('\n'),sec='',crags=[],climbs=[],hooks=[];
raw.forEach(function(l){
  if(!l)return;
  if(l.charAt(0)=='#'){sec=l;return;}
  if(sec=='#CRAGS'){crags.push(l);return;}
  var p=l.split('|');
  climbs.push({n:p[0],crag:p[1]===''?'':crags[+p[1]],type:sec.charAt(1),g:p[2],yy:p[3],k:p[4]||''});
});
climbs.push({n:'DNA',crag:'Kalymnos, Greece',type:'S',g:'7a',yy:'',k:'o'});
climbs.forEach(function(c){
  c.key=norm(c.n);
  c.fa=/!$/.test(c.k); c.k=c.k.replace('!','');
  if(FIX[c.key]&&c.type!='B')c.k=FIX[c.key];
  c.gi=SCALES[c.type].indexOf(c.g);
  c.hay=c.key+' '+norm(c.crag);
});

/* ---------- Bewertung ---------- */
function mix(type,i){
  var M=MODEL[type],max=SCALES[type].length-1;
  if(i>max||!M.rp(i))return {none:true};
  return {p:M.p(i),first:M.first(i),rp:M.rp(i)};
}
function rpText(r){var x=X();return r[1]==r[2]?fmt(r[0],r[3]):x.rpRange(fmt(r[0],r[3]),r[1],r[2]);}
function grade(c){
  var x=X(),st=STATED[c.key],m=mix(c.type,c.gi),k=c.k,mm,n;
  var year=x.yr(c.yy),age=c.yy?2000+ +c.yy-1993:99,kid=age<16?x.kid(age):'';
  if(st)
    return {n:st[0],mod:st[1],conf:'stated',why:x.stated+(k=='o'?x.statedO(year):k=='f'?x.statedF(year):(mm=/^s(\d+)/.exec(k))?x.statedS(mm[1]):'')};
  if(k=='o'||k=='f'||k=='co'||k=='cf'){
    var f=m.first; n={n:f[0],mod:f[1]};
    n.conf=k.length==1?'recorded':'comment';
    n.why=x.first(k.charAt(k.length-1)=='o',year,k.length==1?(c.fresh?'ch':'8a'):'comment',c.g)+kid;
    return n;
  }
  if((mm=/^s(\d+)/.exec(k)))return {n:+mm[1],mod:'',num:+mm[1],conf:'recorded',why:x.sess(+mm[1],year)};
  if((mm=/^d(\d+)/.exec(k)))return {n:+mm[1],mod:'',num:+mm[1],conf:'comment',why:x.days(+mm[1])};
  if((mm=/^r(\d+)-(\d+)/.exec(k)))return {n:+mm[1],mod:'',head:'O'+mm[1]+'–'+mm[2],num:(+mm[1]+ +mm[2])/2,conf:c.key=='thedawnwall'?'estimated':'recorded',why:c.key=='thedawnwall'?x.dawn:x.range(mm[1],mm[2])};
  if((mm=/^g(\d+)/.exec(k))){
    var g=+mm[1];
    if(g==1)return {n:0,mod:'+',conf:'recorded',why:x.g1};
    return {n:1,mod:g==2?'-':g==3?'':'+',num:1,conf:'recorded',why:x.gN(g,year)+kid};
  }
  if((mm=/^t(\d+)/.exec(k))){
    var t=+mm[1];
    if(t<=5)return {n:1,mod:t>=4?'+':'',num:1,conf:'recorded',why:x.tFew(t)};
    var lo=Math.ceil(t/6),hi=Math.ceil(t/3),ty=Math.ceil(t/4);
    return {n:ty,mod:'',head:'O'+ty,num:ty,conf:'estimated',why:x.tMany(t,lo,hi)};
  }
  if(m.none)return {n:99,mod:'',head:'O?',conf:'estimated',why:x.noModel};
  if(k=='w'){
    var r=m.rp;
    return {n:r[0],mod:r[3],conf:'estimated',why:x.w(c.fa,year,c.g,rpText(r))+(age<16?x.kidLonger(age):'')};
  }
  /* Stil unbekannt */
  var a=m.first,b=m.rp,p=m.p;
  var o=p>=0.5?{n:a[0],mod:a[1]}:{n:b[0],mod:b[3]};
  o.conf='estimated';
  o.split={p:p,a:fmt(a[0],a[1]),b:rpText(b)};
  o.why=(c.yy?x.noStyle(year):'')+(p>0?x.pct(Math.round(p*100),c.g):x.never(c.g));
  return o;
}

/* ---------- Ergebniskarte ---------- */
function card(title,meta,r,bare){
  var x=X(),head=r.head?oh(esc(r.head)):oh('O'+r.n)+(r.mod?'<span class="sfx">'+r.mod+'</span>':''),h='<div class="og-card t-'+tierOf(r.n)+'">';
  h+='<div class="climb"><span class="name">'+title+'</span>'+meta+'</div>';
  h+='<div class="og-grade">'+head+'</div>';
  h+='<div class="tier">'+(r.n==99?x.tiers.none:tierName(r.n,r.mod))+'</div>';
  if(bare)return h+'</div>';
  h+='<div class="why"><p><span class="badge b-'+r.conf+'">'+x.badge[r.conf]+'</span></p><p>'+esc(r.why)+'</p>';
  if(r.split&&r.split.p>0){
    var pc=Math.round(r.split.p*100);
    h+='<div class="split"><div class="sbar" role="img" aria-label="'+x.firstTry+' '+x.pctFmt(pc)+', '+x.redpoint+' '+x.pctFmt(100-pc)+'"><i class="a" style="width:'+pc+'%"></i><i class="b" style="width:'+(100-pc)+'%"></i></div>';
    h+='<div class="legend"><span><span class="dot" style="background:var(--o-focus)"></span>'+x.firstTry+' '+x.pctFmt(pc)+': <b>'+esc(r.split.a)+'</b></span><span><span class="dot" style="background:var(--o-project)"></span>'+x.redpoint+' '+x.pctFmt(100-pc)+': <b>'+esc(r.split.b)+'</b></span></div></div>';
  }
  return h+'</div></div>';
}
var shown=null;
function show(c,quiet){
  shown=c;
  if(!quiet&&c.key&&!/^(settings|sidebar|customize|upgrade|downloads)$/.test(c.key)){try{history.replaceState(null,'','#'+c.key);}catch(e){}}
  var x=X();
  var meta='<span class="chip">'+esc(gradeLabel(c.type,c.g))+'</span><span class="muted">'+x.type[c.type]+(c.crag?' · '+esc(c.crag):'')+(c.fa?x.fa:'')+(c.fresh?x.fresh:'')+'</span>';
  document.getElementById('result').innerHTML=card(esc(c.n),meta,grade(c));
}

var onLang=[];

if(document.getElementById('q')){
/* ---------- Suche ---------- */
var q=document.getElementById('q'),sug=document.getElementById('sug'),hits=[],sel=-1,missing='';
function find(s){
  var t=norm(s),out=[];
  if(t.length<2)return out;
  for(var i=0;i<climbs.length;i++){
    var c=climbs[i],at=c.key.indexOf(t),sc=at===0?(c.key.length==t.length?0:1):at>0?2:c.hay.indexOf(t)>=0?3:9;
    if(sc<9)out.push([sc*100-c.gi,c]);
  }
  out.sort(function(a,b){return a[0]-b[0];});
  return out.slice(0,9).map(function(a){return a[1];});
}
function paint(){
  if(!hits.length){sug.hidden=true;q.setAttribute('aria-expanded','false');return;}
  sug.innerHTML=hits.map(function(c,i){
    return '<li role="option" id="s'+i+'" data-i="'+i+'" aria-selected="'+(i==sel)+'"><span class="n">'+esc(c.n)+'</span><span class="chip">'+esc(c.g)+'</span><span class="c">'+esc(c.crag||X().type[c.type])+'</span></li>';
  }).join('');
  sug.hidden=false;q.setAttribute('aria-expanded','true');
}
function notFound(){document.getElementById('result').innerHTML='<div class="og-card">'+X().notFound(esc(missing))+'</div>';}
function pick(c){missing='';q.value=c.n;hits=[];sel=-1;paint();show(c);}
q.addEventListener('input',function(){hits=find(q.value);sel=hits.length?0:-1;paint();});
q.addEventListener('keydown',function(e){
  if(e.key=='ArrowDown'&&hits.length){sel=(sel+1)%hits.length;paint();e.preventDefault();}
  else if(e.key=='ArrowUp'&&hits.length){sel=(sel+hits.length-1)%hits.length;paint();e.preventDefault();}
  else if(e.key=='Enter'){
    if(hits[sel])pick(hits[sel]);
    else if(q.value.trim()){missing=q.value.trim();shown=null;notFound();}
  }
  else if(e.key=='Escape'){hits=[];paint();}
});
sug.addEventListener('mousedown',function(e){var li=e.target.closest('li');if(li){e.preventDefault();pick(hits[+li.dataset.i]);}});
q.addEventListener('blur',function(){setTimeout(function(){hits=[];paint();},120);});
var named=climbs.filter(function(c){return c.k&&c.n!='N.N.';});
/* Zufall, gewichtet zu den schweren Sachen: jede Gradstufe 1,5-mal so wahrscheinlich.
   Boulder- und Trad-Grade werden dafür auf die Sportskala verschoben. */
var OFF={S:0,B:7,T:11},wsum=0,wts=named.map(function(c){var w=Math.pow(1.5,c.gi+OFF[c.type]-16);wsum+=w;return w;});
function lucky(){var r=Math.random()*wsum,i=0;while(i<wts.length-1&&(r-=wts[i])>0)i++;return named[i];}
document.getElementById('rand').addEventListener('click',function(){pick(lucky());});

function fromHash(){var k=location.hash.slice(1),c=k&&climbs.filter(function(a){return a.key==k;})[0];if(c){q.value=c.n;show(c);}return !!c;}
window.addEventListener('hashchange',function(){if(fromHash())document.getElementById('result').scrollIntoView({block:'center',behavior:'smooth'});});
var hashOk=fromHash();if(!hashOk)show(lucky(),true);
hooks.push(function(){if(!hashOk&&location.hash.length>1)hashOk=fromHash();});
onLang.push(function(){if(shown)show(shown,true);else if(missing)notFound();});
}

if(document.getElementById('e-type')){
/* ---------- Schätzer ---------- */
var eT=document.getElementById('e-type'),eG=document.getElementById('e-grade'),eS=document.getElementById('e-style');
function fillGrades(){
  var t=eT.value,sc=SCALES[t],def={S:'8b+',B:'8A',T:'E9'}[t];
  eG.innerHTML=sc.map(function(g){return '<option'+(g==def?' selected':'')+'>'+esc(gradeLabel(t,g))+'</option>';}).join('');
  eS.querySelector('[value="5"]').disabled=t=='B';
  if(t=='B'&&eS.value=='5')eS.value='0';
}
function estimate(){
  var x=X(),t=eT.value,sc=SCALES[t],i=eG.selectedIndex,sh=+eS.value,j=Math.max(0,i+sh),g=sc[i];
  var meta='<span class="chip">'+esc(gradeLabel(t,g))+'</span><span class="muted">'+x.type[t]+' · '+esc(eS.options[eS.selectedIndex].text)+'</span>';
  var r,over=j>sc.length-1||mix(t,j).none;
  if(over)r={n:99,mod:'',head:'O∞',conf:'estimated',why:sh>0&&i<sc.length-1?x.over1:x.over2};
  else{
    r=grade({key:'',type:t,gi:j,g:sc[j],yy:'',k:''});
    if(j!=i)r.why=x.shift(sh<0,g,sc[j])+r.why;
    if(t=='T')r.why+=x.trad;
  }
  document.getElementById('est').innerHTML=card(esc(x.any(g)),meta,r,true);
}
eT.addEventListener('change',function(){fillGrades();estimate();});
eG.addEventListener('change',estimate);eS.addEventListener('change',estimate);
fillGrades();estimate();
/* Die Optionstexte wechseln die Sprache über data-i18n, danach neu rechnen */
onLang.push(estimate);
}

/* ---------- Tabellen ---------- */
function link(name){return '<a class="linkish" href="./#'+esc(norm(name))+'">'+esc(name)+'</a>';}
function fill(id,html){var el=document.getElementById(id);if(el)el.innerHTML=html;}
function renderLadder(){
  var x=X(),e=x.ladderEx;
  var LADDER=[
   ['O-3','easy',[]],
   ['O-2','easy',[['DNA',e.dna]]],
   ['O-1','easy',[['Bourinator','8a']]],
   ['O0','focus',[['Marroncita',e.mar],['Mind Control',e.ml]]],
   ['O0+','focus',[['Il Domani',e.dom],['Super Crackinette',e.sc],['Just Do it','8c+']]],
   ['O1','project',[['La Sensacion del Bloque',e.sens]]],
   ['O3','project',[['Bon Voyage','9a']]],
   ['O42+','siege',[['La Dura dura','9b+']]],
   ['O60','siege',[['Silence','9c']]]
  ];
  fill('scale',LADDER.map(function(r,i){
    return '<tr><td class="g" style="color:var(--o-'+r[1]+')">'+r[0]+'</td><td>'+esc(x.ladder[i])+'</td><td>'+(r[2].map(function(a){return link(a[0])+' <span class="muted">'+esc(a[1])+'</span>';}).join('<br>')||'<span class="muted">'+esc(x.walk)+'</span>')+'</td></tr>';
  }).join(''));
}
function renderTop(){
  if(!document.getElementById('top'))return;
  var x=X();
  var ranked=climbs.map(function(c){return [c,grade(c)];}).filter(function(a){return a[1].num&&a[1].conf!='estimated'||a[1].conf=='stated'&&a[1].n>0;});
  ranked.forEach(function(a){if(!a[1].num)a[1].num=a[1].n;});
  var seen={};
  ranked=ranked.filter(function(a){var k=a[0].key;if(seen[k])return false;seen[k]=1;return true;});
  ranked.sort(function(a,b){return b[1].num-a[1].num;});
  fill('top',ranked.slice(0,14).map(function(a){
    var c=a[0],r=a[1];
    return '<tr><td class="g" style="color:var(--o-'+tierOf(r.n)+')">'+oh(esc(r.head||fmt(r.n,r.mod)))+'</td><td>'+link(c.n)+'<br><span class="muted small">'+esc(c.crag||x.type[c.type])+'</span></td><td>'+esc(c.g)+'</td><td class="small">'+x.badge[r.conf]+'</td></tr>';
  }).join(''));
}
function renderRate(){
  fill('rate',STATS.map(function(s){
    var i=FR.indexOf(s[0]),m=mix('S',i),p=(s[2]+s[3])/s[1],typ=p>=0.5?fmt(m.first[0],m.first[1]):fmt(m.rp[0],m.rp[3]);
    return '<tr><td><b>'+s[0]+'</b></td><td class="r">'+s[1]+'</td><td class="r">'+s[2]+'</td><td class="r">'+s[3]+'</td><td class="r">'+s[4]+'</td><td class="r">'+X().pctFmt(Math.round(p*100))+'</td><td>'+typ+'</td></tr>';
  }).join(''));
}
function renderCount(){
  var x=X(),doc=climbs.filter(function(c){return c.k;}).length,n=climbs.length.toLocaleString(x.locale);
  var cnt=document.getElementById('count');if(cnt)cnt.textContent=x.count(n,doc.toLocaleString(x.locale));
  var st=document.getElementById('stat');if(st)st.textContent=x.stat(n,doc.toLocaleString(x.locale));
}
function renderAll(){renderLadder();renderTop();renderRate();renderCount();}
renderAll();
document.addEventListener('langchange',function(){renderAll();onLang.forEach(function(f){f();});});

/* ---------- Neue Begehungen, liefert unser Worker ---------- */
function addLatest(list){
  var have={},added=0;
  climbs.forEach(function(c){have[c.type+c.key]=1;});
  list.forEach(function(a){
    var sc=SCALES[a.t];if(!sc||!a.n)return;
    var gi=sc.indexOf(a.g),key=norm(a.n);
    if(gi<0||!key||have[a.t+key])return;
    have[a.t+key]=1;added++;
    climbs.push({n:a.n,crag:'',type:a.t,g:a.g,yy:a.y||'',k:a.k||'w',fa:!!a.fa,key:key,gi:gi,hay:key,fresh:true});
  });
  if(added){renderTop();renderCount();hooks.forEach(function(f){f();});}
}
if(/^https?:$/.test(location.protocol)){
  fetch('/api/ograder/latest').then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&j.ascents)addLatest(j.ascents);}).catch(function(){});
}
})();
