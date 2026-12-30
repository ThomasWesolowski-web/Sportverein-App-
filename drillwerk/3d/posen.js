// Bewegungen als 3D-Schlüsselbilder in Metern. x = nach vorn, y = nach oben, z = rechte Körperseite.
// h Hüfte, p/c/n Neigung von Becken/Brustkorb/Kopf in Grad (0 aufrecht, 90 Bauchlage, -90 Rückenlage), s Drehung um die Körperlängsachse
const rad=Math.PI/180;
const mir=v=>[v[0],v[1],-v[2]];
// Hand: w Zielpunkt, e Ellbogenrichtung, d Fingerrichtung, m Handfläche, a 1=feste Fingerrichtung 0=in Verlängerung des Unterarms, g 1=Griffpunkt statt Handgelenk, f Fingerbeugung
const H=(w,e=[-1,0,.3],o={})=>({w,e,d:[1,0,0],m:[0,0,-1],a:0,g:0,f:.2,...o});
// so(Winkel,von,bis,f): f(v) mit dem v, bei dem die Ellbogen genau so weit gebeugt sind
const so=(z,l,h,f)=>({so:[z,l,h,f]});
// x=1 Hand liegt fest auf, sonst schwingt sie um die Schulter
const FL={d:[1,0,.12],m:[0,-1,0],a:1,f:.02,x:1},FI={f:1},GR={g:1,f:1,m:[1,0,0]};
const A=(a,k=[1,0,.1],o={})=>({a,k,d:[1,0,.12],t:0,...o});
const flat=(x,z=.11,y=.12,k=.12)=>A([x,.075,z],[1,0,k],{d:[1,0,y]});
const toe=(x,z=.1,k=[0,-1,.05])=>A([x,.155,z],k,{d:[.5,-.87,0],t:58});
const heel=(x,z=.1,y=.083)=>A([x,y,z],[0,1,.05],{d:[.18,1,.1]});
const top=(x,z=.09,y=.086)=>A([x,y,z],[0,-1,.03],{d:[-.86,-.51,0]});
const side=q=>q.k?{...q,a:mir(q.a),k:mir(q.k),d:mir(q.d)}:{...q,w:mir(q.w),e:mir(q.e),d:mir(q.d),m:mir(q.m)};
// hr/hl Hand rechts/links, fr/fl Fuß; ohne Angabe für links wird gespiegelt
const P=(h,p,o)=>{const c=o.c??p,r={h,p,c,n:o.n??c,s:o.s||0,hr:o.hr,hl:o.hl?o.hl:side(o.hr),fr:o.fr,fl:o.fl?o.fl:side(o.fr)};return r};
const L=x=>side(x);
const SH=(h,p,c=p)=>{const m=(p+c)/2*rad;return[h[0]+.46*Math.sin(m),h[1]+.46*Math.cos(m)]};
// gerade Körperlinie vom Knöchel zur Schulter
const line=(ax,ay,sy,dir=1)=>{const D=1.326,dy=sy-ay,dx=Math.sqrt(D*D-dy*dy),k=.866/D;return{h:[ax+dir*dx*k,ay+dy*k],p:dir*Math.atan2(dx,dy)/rad,sx:ax+dir*dx}};
const ang=(h,S)=>Math.atan2(S[0]-h[0],S[1]-h[1])/rad;
const STH=[0,.943],hang=(z=.24)=>H([.0+.02,.93,z],[-1,0,.35],{m:[.15,0,-1]});
const stand=(o={})=>P(STH,0,{hr:H([.045,.897,.262],[-1,0,.35]),fr:flat(0),...o});
const K={};
// ---------- Drücken
{const w=H([.215,.518,.31],[-.9,.1,.7],{...FL}),f=toe(-1,.09);
 const b=sy=>{const l=line(-1,.155,sy);return P(l.h,l.p,{hr:w,fr:f,n:l.p-14})};
 K.incline={k:[[so(7,.8,1.12,b),900,250],[so(122,.55,.95,b),1200,250]],box:[.17,.8,.45],ph:['Senken, einatmen','Hochdrücken, ausatmen'],cam:28}}
{const mk=(wx,z,yaw,e,t,bo)=>{const f=toe(-1,.09),w=H([wx,.071,z],e,{...FL,d:[1,0,yaw]}),b=sy=>{const l=line(-1,.155,sy);return P(l.h,l.p,{hr:w,fr:f,n:l.p-14})};return[[so(7,t-.1,t+.13,b),900,250],[so(bo,.17,.45,b),1300,250]]};
 K.pushup={k:mk(.215,.32,.1,[-.9,.1,.7],.535,122),ph:['Senken, einatmen','Hochdrücken, ausatmen'],cam:28};
 K.pseudo={k:mk(.125,.27,.6,[-1,.1,.35],.512,118),ph:['Senken, Schultern vor den Händen','Hochdrücken, vorgelehnt bleiben'],cam:28}}
{const w=H([.40,.071,.24],[-.6,.2,.8],FL),f=toe(-.62,.09,[1,0,.1]),b=(p,n)=>v=>P([-.62+.862*Math.cos(v*rad),.155+.862*Math.sin(v*rad)],p,{hr:w,fr:f,n});
 K.pike={k:[[so(8,28,75,b(136,146)),1000,250],[so(88,20,70,b(143,126)),1300,250]],ph:['Kopf vor die Hände senken','Nach oben hinten drücken'],cam:24}}
const HSF=(x,y,z=.07)=>A([x,y,z],[-1,0,.1],{d:[-.75,.66,.1]});
{const w=H([-.06,.071,.24],[-1,0,.75],{...FL,d:[1,0,.15]});
 K.hspu={k:[[so(6,.8,1.15,v=>P([.02,v],183,{hr:w,fr:HSF(.10,v+.858),n:190})),1000,300],[so(88,.65,1.1,v=>P([.02,v],182,{hr:w,fr:HSF(.10,v+.858),n:196})),1700,250]],wall:.185,ph:['Langsam senken','Hochdrücken, ausatmen'],cam:-32};
 const s=so(8,.45,1,v=>P([-.44,v],126,{hr:w,fr:toe(-.74,.09,[1,0,.1]),fl:L(toe(-.90,.09,[1,0,.1])),n:150})),m=so(7,.7,1.3,v=>P([-.16,v],166,{hr:w,fr:A([-.42,v+.79,.08],[-1,.3,.1],{d:[-.5,.86,0]}),fl:L(A([-.74,v+.15,.08],[-1,.2,.1],{d:[-.8,.3,0]})),n:172}));
 K.wallhs={k:[[s,800,300],[m,750,0],[so(5,.8,1.15,v=>P([.02,v],183,{hr:w,fr:HSF(.10,v+.858),n:190})),900,3200],[m,800,0]],wall:.185,ph:['Hochschwingen','An die Wand','Halten, aktiv wegdrücken','Kontrolliert absteigen'],cam:-32}}
{const w=H([-.03,.522,.21],[-1,.1,.25],{...FL,d:[.88,-.47,.05],m:[-.47,-.88,0]}),f=heel(.84,.1);
 K.benchdip={k:[[so(8,.40,.62,v=>P([.12,v],-2,{hr:w,fr:f,n:4})),1000,250],[so(92,.15,.5,v=>P([.14,v],-4,{hr:w,fr:f,n:4})),1200,200]],box:[-.62,.05,.45],ph:['Dicht an der Bank senken','Hochdrücken, ausatmen'],cam:38}}
{const w=H([0,1.16,.26],[-1,0,.2],{...GR,m:[0,0,-1],d:[.3,-1,0],a:1}),ft=(x,y)=>A([x,y,.06],[1,0,.1],{d:[-.2,-1,0]});
 K.dip={k:[[so(6,1,1.5,v=>P([-.03,v],4,{hr:w,fr:ft(-.42,v-.635)})),1000,250],[so(90,.8,1.45,v=>P([-.14,v],24,{hr:w,fr:ft(-.55,v-.62),n:14})),1300,200]],dipbar:1.16,ph:['Senken, leicht vorgelehnt','Hochdrücken, ausatmen'],cam:36}}
// ---------- Ziehen
{const w=H([-.06,.95,.27],[.5,-1,.55],GR),f=heel(1.0,.1),b=sy=>{const l=line(1.0,.083,sy,-1);return P(l.h,l.p,{hr:w,fr:f,n:l.p+8})};
 K.row={k:[[so(6,.2,.7,b),900,250],[so(132,.4,.95,b),1000,450]],bar:[-.06,.95],ph:['Brust zur Stange ziehen, ausatmen','Langsam ablassen'],cam:-30}}
{const f=top(-.88,.09);
 K.pronerow={k:[[P([-.0,.155],90,{c:88,n:76,hr:H([.94,.07,.24],[0,.4,1],{d:[1,0,0],m:[0,-1,0],a:1,f:.3}),fr:f}),900,150],[P([-.0,.155],88,{c:74,n:72,hr:H([.52,.17,.36],[-1,.8,.6],{d:[1,.1,0],m:[0,-1,0],a:1,f:1}),fr:f}),900,650]],ph:['Fäuste zur Schulter ziehen','Arme wieder strecken'],cam:28}}
const BAR=2.32,hb=(z=.27)=>H([.10,BAR,z],[.35,-1,.75],GR);
const kn=(x,y,z=.08)=>A([x,y,z],[1,0,.08],{d:[-.3,-1,0]});
const HNG=so(5,.95,1.6,v=>P([.04,v],3,{hr:hb(),fr:kn(-.33,v-.69),n:0})),TOP=P([-.125,1.755],11,{c:-3,hr:hb(),fr:kn(-.49,1.095),n:-10});
K.negpull={k:[[HNG,600,350],[TOP,4200,450]],bar:[.10,BAR],ph:['Mit Stuhl oder Sprung nach oben','Fünf Sekunden langsam ablassen'],cam:32};
K.pullup={k:[[HNG,1000,250],[TOP,1300,350]],bar:[.10,BAR],ph:['Hochziehen, ausatmen','Kontrolliert ablassen'],cam:32};
K.klimmhang={k:[[HNG,1000,300],[TOP,1100,3600]],bar:[.10,BAR],ph:['Kinn über die Stange','Halten, weiteratmen'],cam:32};
{const g=(y,x=.862)=>A([x,y,.07],[0,1,.05],{d:[.6,.8,0]});K.lpull={k:[[so(5,.95,1.6,v=>P([.0,v],-4,{c:4,hr:hb(),fr:g(v+.03),n:0})),1100,250],[P([-.12,1.75],-4,{c:-2,hr:hb(),fr:g(1.78,.745),n:-10}),1400,350]],bar:[.10,BAR],ph:['Ziehen, Beine bleiben waagerecht','Kontrolliert ablassen'],cam:32}}
K.hang={k:[[so(5,.95,1.6,v=>P([.05,v],3,{hr:hb(.25),fr:A([.0,v-.862,.07],[1,0,.05],{d:[.5,-.86,0]}),n:0})),1700,600],[so(12,.95,1.6,v=>P([.05,v],2,{hr:hb(.25),fr:A([.02,v-.862,.07],[1,0,.05],{d:[.5,-.86,0]}),n:0})),1700,900]],bar:[.10,BAR],ph:['Schultern nach unten ziehen','Ruhig hängen'],cam:32};
// ---------- Beine
const fw=(y=1.3,x=.62)=>H([x,y,.17],[-.2,-1,.4],{m:[0,-1,0],a:0,f:.1,st:1});
K.squat={k:[[stand({fr:flat(0,.15,.25,.3)}),1100,200],[P([-.235,.475],30,{c:44,n:14,hr:fw(1.02,.56),fr:flat(0,.15,.25,.35)}),1200,250]],ph:['Hüfte nach hinten unten, einatmen','Über die Fersen hoch, ausatmen'],cam:38};
{const hp=(x,y)=>H([x,y,.24],[-.6,0,1],{d:[.7,-.5,-.5],m:[.2,0,-1],a:.5,f:.3});
 K.lunge={k:[[P([.0,.943],0,{hr:hp(.06,.99),fr:flat(.03,.1),fl:L(flat(-.03,.1))}),1100,200],[P([-.37,.505],6,{c:4,n:2,hr:hp(-.31,.55),fr:flat(.05,.1),fl:L(toe(-.80,.1,[.5,-1,.05]))}),1100,300]],ph:['Großer Schritt nach hinten, senken','Über die vordere Ferse hoch'],cam:36};
 K.bulg={k:[[P([-.06,.90],8,{hr:hp(.0,.95),fr:flat(.12,.1),fl:L(A([-.66,.52,.1],[.4,-1,.05],{d:[-.95,-.3,0]}))}),1100,200],[P([-.24,.55],16,{c:14,n:8,hr:hp(-.17,.60),fr:flat(.12,.1),fl:L(A([-.66,.52,.1],[.4,-1,.05],{d:[-.95,-.3,0]}))}),1200,250]],box:[-1.05,-.56,.45],ph:['Gerade nach unten senken','Mit dem vorderen Bein hochdrücken'],cam:36};
 K.sldl={k:[[P([0,.943],0,{hr:H([.045,.897,.262],[-1,0,.35]),fr:flat(0,.06),fl:L(flat(-.03,.08))}),1400,200],[P([-.05,.90],80,{c:78,n:64,hr:H([.40,.52,.2],[-1,.2,.3],{m:[-.2,0,-1]}),fr:flat(0,.05),fl:L(A([-.90,1.0,.08],[0,-1,.05],{d:[.1,-1,0]}))}),1400,500]],ph:['Oberkörper vor, Bein nach hinten','Hüfte strecken, aufrichten'],cam:34}}
{const a=(x,y)=>H([x,y,.24],[-1,.3,.4]);
 K.jump={k:[[P([-.16,.62],38,{c:36,n:14,hr:a(-.35,.86),fr:flat(0,.13,.2,.3)}),190,140],[P([.0,.95],6,{hr:H([.45,1.42,.2],[-.3,-1,.4]),fr:A([0,.15,.13],[1,0,.2],{d:[.75,-.66,.15],t:40})}),150,0],[P([.02,1.2],-2,{hr:H([.08,2.31,.27],[.4,-1,.6],{st:1}),fr:A([-.03,.36,.12],[1,0,.1],{d:[.35,-.94,.1]}),n:-6}),330,60],[P([-.14,.66],34,{c:32,n:12,hr:H([.42,.98,.2],[-.3,-1,.5]),fr:flat(0,.13,.2,.3)}),450,300]],ph:['Explosiv abspringen','Volle Streckung','Weich landen','Neu spannen'],cam:38}}
K.pistol={k:[[P([-.0,.943],0,{hr:fw(1.25,.45),fr:flat(0,.07),fl:L(A([.35,.17,.1],[1,0,.05],{d:[.8,.6,0]}))}),1400,200],[P([-.27,.40],28,{c:54,n:14,hr:fw(.90,.54),fr:flat(0,.07),fl:L(A([.57,.30,.1],[0,1,.05],{d:[.3,.95,0]}))}),1400,250]],ph:['Langsam auf einem Bein senken','Über die ganze Sohle hochdrücken'],cam:36};
// ---------- Statik
{const w=H([.545,.050,.17],[-1,-1,.1],{d:[1,0,-.1],m:[0,0,-1],a:1,f:1,x:1}),b=(sy,sag)=>{const l=line(-1,.155,sy),h=[l.h[0],l.h[1]-sag],a=ang(h,[l.sx,sy]);return P(h,a+(sag?5:0),{c:a-(sag?5:0),n:l.p-8,hr:w,fr:toe(-1,.09)})};
 K.plank={k:[[so(90,.25,.5,v=>b(v,.07)),800,300],[so(88,.25,.5,v=>b(v,0)),800,3600]],ph:['Hüfte anheben, bis alles gerade ist','Halten, Bauch und Po fest'],cam:28}}
{const mk=(sag)=>{const l=line(-1.02,.115,.505),h=[l.h[0],l.h[1]-sag],a=ang(h,[l.sx,.505]);return P(h,a+(sag?6:0),{c:a-(sag?6:0),n:l.p,s:90,hr:sag?H([.22,1.02,.22],[-.3,.1,1],{m:[1,0,0]}):H([.24,1.17,.03],[-.4,.1,1],{f:.1,m:[0,0,1]}),hl:H([.27,.050,.25],[0,-1,-.7],{d:[.1,0,1],m:[0,-1,0],a:1,f:.6,x:1}),fr:A([-1.0,.175,.0],[0,.05,1],{d:[.25,.0,1]}),fl:A([-1.02,.07,.0],[0,.05,1],{d:[.25,.0,1]})})};
 K.sideplank={k:[[mk(.13),900,350],[mk(0),900,3400]],ph:['Hüfte hochschieben','Halten, Körper gerade'],cam:8}}
{const h=(x,y)=>H([x,y,.27],[-1,0,.4]);
 K.wallsit={k:[[P([.0,.86],0,{hr:h(.05,.86),fr:flat(.36,.13)}),1000,300],[P([.0,.505],0,{hr:h(.06,.52),fr:flat(.42,.13)}),1000,3600]],wallb:-.135,ph:['An der Wand nach unten rutschen','Halten, Knie etwa 90 Grad'],cam:42}}
{const lie=P([0,.083],-90,{hr:H([-.94,.10,.18],[0,.5,1],{m:[0,1,0],f:.12,st:1}),fr:heel(.872,.06),n:-95}),up=P([0,.083],-98,{c:-66,n:-52,hr:H([-.78,.53,.18],[0,.6,1],{m:[0,1,0],f:.12,st:1}),fr:A([.80,.33,.05],[0,1,.05],{d:[.95,.3,0]})});
 K.hollow={k:[[lie,900,400],[up,900,3400]],ph:['Schultern und Beine anheben','Halten, unterer Rücken am Boden'],cam:-26}}
{const lie=P([0,.155],90,{n:76,hr:H([.94,.06,.2],[0,.4,1],{d:[1,0,0],m:[0,-1,0],a:1,f:.1}),fr:top(-.872,.09)}),up=P([0,.155],91,{c:70,n:74,hr:H([.90,.42,.2],[0,.4,1],{m:[0,-1,0],f:.1}),fr:A([-.85,.24,.09],[0,-1,.03],{d:[-.98,.1,0]})});
 K.superman={k:[[lie,800,350],[up,800,3300]],ph:['Arme, Brust und Beine anheben','Halten, Blick zum Boden'],cam:28}}
{const w=H([.03,.30,.23],[-1,0,.3],{...GR,m:[0,0,-1],d:[.25,-1,0],a:1}),t=v=>P([-.02,v],-14,{c:12,n:6,hr:w,fr:A([.33,v-.10,.07],[.3,1,.05],{d:[.9,-.4,0]})}),l=v=>P([-.04,v],-10,{c:8,n:4,hr:w,fr:A([.824,v+.04,.05],[0,1,.03],{d:[.97,.25,0]})});
 K.tuckl={k:[[so(24,.25,.7,v=>P([.0,v],0,{c:6,n:4,hr:w,fr:flat(.42,.08)})),800,350],[so(4,.25,.75,t),800,3300]],par:.30,ph:['Arme strecken, Füße lösen','Halten, Schultern tief'],cam:36};
 K.lsit={k:[[so(4,.25,.75,t),900,300],[so(4,.25,.75,l),1000,3300]],par:.30,ph:['Beide Beine strecken','Halten, Beine waagerecht'],cam:36};
 const pw=H([.03,.30,.23],[-1,0,.3],{...GR,m:[0,0,-1],d:[-.12,-1,0],a:1});
 K.tuckpl={k:[[so(32,.35,.95,v=>P([-.27,v],50,{c:80,n:50,hr:pw,fr:A([-.24,.16,.08],[1,-.2,.3],{d:[.6,-.8,0],t:45})})),1000,350],[so(4,.5,1.05,v=>P([-.28,v],68,{c:98,n:66,hr:pw,fr:A([-.38,v-.27,.07],[1,-.5,.22],{d:[-.7,-.7,0]})})),1000,3000]],par:.30,ph:['Schultern vor, Füße lösen','Halten, Arme gestreckt'],cam:32}}
{const g=H([.0,BAR,.25],[.3,-1,.5],GR),s=so(4,.95,1.6,v=>P([.02,v],2,{hr:g,fr:A([.0,v-.845,.07],[1,0,.05],{d:[.5,-.86,0]}),n:0})),bn=v=>A([.67,v+.13,.07],[-.4,1,.05],{d:[.8,.3,0]}),t=so(4,1.45,1.95,v=>P([.36,v],-88,{c:-80,n:-78,hr:g,fr:bn(v)}));
 K.tuckfl={k:[[s,1300,350],[t,1300,3000]],bar:[0,BAR],ph:['Knie zur Brust, zurücklehnen','Halten, Rücken waagerecht'],cam:-34};
 K.advfl={k:[[t,1100,300],[so(4,1.45,1.95,v=>P([.36,v],-90,{c:-86,n:-80,hr:g,fr:bn(v),fl:L(A([1.226,v+.015,.06],[0,1,.05],{d:[.9,.4,0]}))})),1100,3000]],bar:[0,BAR],ph:['Ein Bein strecken','Halten, Hüfte bleibt oben'],cam:-34}}
K.press={k:[[P(STH,0,{hr:H([.36,1.27,.10],[-.2,-.5,1],{d:[.35,.8,-.2],m:[0,0,-1],a:1,f:.02}),fr:flat(0,.12)}),900,300],[P(STH,0,{hr:H([.31,1.28,.035],[-.2,-.4,1],{d:[.3,.95,0],m:[0,0,-1],a:1,f:.02}),fr:flat(0,.12)}),800,3200]],ph:['Handflächen zusammenführen','Drücken, weiteratmen'],cam:48};
// ---------- Drill
{const a=P(STH,0,{hr:H([.045,.897,.272],[-1,0,.6]),fr:flat(0,.07,.15)}),b=P([0,.915],0,{hr:H([.04,1.40,.70],[-.4,-.5,.3],{m:[.2,-1,0],f:.12,st:1}),fr:A([0,.085,.26],[1,0,.15],{d:[.98,-.1,.2]})}),c=P([0,.875],0,{hr:H([.02,1.965,.40],[-.3,.1,1],{st:1,m:[.4,0,-1],f:.1}),fr:flat(0,.40,.25,.35)});
 K.jack={k:[[a,200,60],[b,180,0],[c,200,60],[b,180,0]],ph:['Aufspringen, Arme hoch','','Schließen, Arme runter',''],cam:72}}
{const el=(x,y)=>H([x,y,.19],[-1,-.3,.25],{f:.8}),up=(x,y)=>A([x,y,.09],[1,.3,.05],{d:[.85,-.5,0]}),st=(x,z=.09)=>A([x,.137,z],[1,0,.05],{d:[.85,-.53,.05],t:28});
 const run=(p,kx,ky,sx,ar,ab,d,lo)=>{const R=(m)=>P([0,.925],p,{hr:m?ab:ar,hl:L(m?ar:ab),fr:m?up(kx,ky):sx,fl:L(m?sx:up(kx,ky)),n:p*.4});return[[R(1),d,0],[R(0),d,0]]};
 K.knees={k:run(3,.20,.52,st(-.03),el(.36,1.35),el(-.12,1.02),230),ph:['Knie auf Hüfthöhe','Schneller Wechsel'],cam:36};
 K.march={k:(()=>{const c=P([0,.94],0,{hr:el(.12,1.02),fr:flat(.0,.09)}),R=m=>P([0,.94],0,{hr:m?el(-.1,1.0):el(.33,1.22),hl:L(m?el(.33,1.22):el(-.1,1.0)),fr:m?up(.15,.40):flat(0,.09),fl:L(m?flat(0,.09):up(.15,.40))});return[[R(1),280,60],[c,280,0],[R(0),280,60],[c,280,0]]})(),ph:['Knie heben','Absetzen','Knie heben','Absetzen'],cam:36};
 K.sprint={k:(()=>{const R=m=>P([.0,.93],16,{c:14,n:4,hr:m?el(-.18,1.02):el(.42,1.33),hl:L(m?el(.42,1.33):el(-.18,1.02)),fr:m?A([.30,.42,.08],[1,.3,.03],{d:[.9,-.4,0]}):A([-.55,.36,.08],[1,-.2,.03],{d:[.3,-.95,0]}),fl:L(m?A([-.55,.36,.08],[1,-.2,.03],{d:[.3,-.95,0]}):A([.30,.42,.08],[1,.3,.03],{d:[.9,-.4,0]}))}),C=m=>P([.0,.90],15,{c:13,n:4,hr:el(.12,1.04),fr:m?A([-.02,.105,.08],[1,0,.03],{d:[.98,-.2,0]}):A([-.22,.42,.08],[1,0,.03],{d:[.2,-1,0]}),fl:L(m?A([-.22,.42,.08],[1,0,.03],{d:[.2,-1,0]}):A([-.02,.105,.08],[1,0,.03],{d:[.98,-.2,0]}))});return[[R(1),130,0],[C(1),120,0],[R(0),130,0],[C(0),120,0]]})(),run:1.6,ph:['Kräftig abdrücken','','Kräftig abdrücken',''],cam:34}}
{const w=H([.23,.071,.27],[-1,0,.5],FL),mk=(a,b)=>so(8,.44,.70,v=>{const l=line(-1,.155,v);return P(l.h,l.p,{c:l.p+3,n:l.p-14,hr:w,fr:a,fl:L(b)})}),I=A([-.33,.205,.08],[1,-.25,.15],{d:[.4,-.92,0],t:20});
 K.climber={k:[[mk(I,toe(-1,.09)),260,30],[mk(toe(-1,.09),I),260,30]],ph:['Knie zur Brust','Wechsel, Hüfte bleibt flach'],cam:28};
 const W=H([.215,.071,.32],[-.9,.1,.7],FL),st=P([-.10,.943],0,{hr:H([-.055,.897,.262],[-1,0,.35]),fr:flat(-.1,.11)}),cr=so(14,.3,.75,v=>P([-.20,v],62,{c:98,n:66,hr:W,fr:A([-.12,.157,.13],[1,-.1,.4],{d:[.72,-.69,.1],t:42})})),pt=so(8,.44,.70,v=>{const l=line(-1,.155,v);return P(l.h,l.p,{n:l.p-14,hr:W,fr:toe(-1,.09)})}),pb=so(122,.17,.45,v=>{const l=line(-1,.155,v);return P(l.h,l.p,{n:l.p-14,hr:W,fr:toe(-1,.09)})}),sq=P([-.26,.60],44,{c:58,n:30,hr:H([.22,.42,.22],[-1,0,.3]),fr:flat(-.1,.13,.15,.25)}),jm=P([-.08,1.17],-1,{hr:H([-.02,2.27,.27],[.4,-1,.6],{st:1}),fr:A([-.12,.34,.11],[1,0,.1],{d:[.35,-.94,.1]})}),md=P([-.1,.93],4,{hr:H([.38,1.35,.2],[-.3,-1,.4]),fr:A([-.1,.12,.12],[1,0,.1],{d:[.9,-.4,.1],t:20})});
 K.thrust={key:3,k:[[st,420,200],[sq,260,0],[cr,320,60],[pt,340,220],[cr,300,60],[sq,360,0]],ph:['In die Hocke','Hände aufsetzen','Füße zurück in den Stütz','Füße nach vorn','Aufrichten',''],cam:30};
 K.burpee={key:4,k:[[st,300,60],[sq,220,0],[cr,300,40],[pt,360,40],[pb,360,60],[pt,300,40],[cr,240,0],[sq,170,0],[md,140,0],[jm,190,60],[md,240,0]],ph:['In die Hocke','Hände aufsetzen','In den Stütz springen','Liegestütz senken','Hochdrücken','Füße nach vorn','Aufrichten','Abspringen','Strecksprung','Weich landen',''],cam:30}}
{const hd=(x,y)=>H([x,y,.18],[-1,0,.3],FL),ft=(x,y=.155)=>A([x,y,.1],[1,-.8,.12],{d:[.5,-.87,0],t:55}),q=(a,b,c,d,z=12)=>so(z,.4,.72,v=>P([-.10,v],89,{c:87,n:70,hr:a,hl:L(b),fr:c,fl:L(d)}));
 K.bear={k:[[q(hd(.46,.071),hd(.26,.071),ft(-.62),ft(-.44)),260,0],[q(hd(.36,.071),hd(.36,.12),ft(-.53,.21),ft(-.53),34),260,0],[q(hd(.26,.071),hd(.46,.071),ft(-.44),ft(-.62)),260,0],[q(hd(.36,.12),hd(.36,.071),ft(-.53),ft(-.53,.21),34),260,0]],run:.35,ph:['Gegenüberliegende Hand und Fuß','','Rücken bleibt flach',''],cam:30}}
{const f=y=>A([.84,y,.07],[0,1,.03],{d:[.95,.3,0]}),m=(a,b)=>P([0,.083],-92,{c:-74,n:-56,hr:H([-.135,.071,.21],[-.2,0,1],{d:[1,0,-.2],m:[0,-1,0],a:1,f:.05,x:1}),fr:f(a),fl:L(f(b))});
 K.flutter={k:[[m(.42,.20),280,0],[m(.20,.42),280,0]],ph:['Beine im Wechsel auf und ab','Unterer Rücken bleibt am Boden'],cam:-26}}
// ---------- Mobil
{const u=P([0,.943],-3,{hr:H([.04,2.05,.24],[.3,0,1],{st:1,m:[.3,0,-1],f:.05}),fr:flat(0,.17,.25),n:-8}),m=P([-.10,.82],38,{c:42,n:30,hr:H([.60,1.02,.18],[0,-1,.5],{f:.1,m:[0,-.3,-1]}),fr:flat(0,.17,.25,.3)}),d=P([-.24,.64],66,{c:120,n:135,hr:H([-.08,.22,.08],[.2,.2,1],{m:[0,0,-1],f:.1}),fr:flat(0,.17,.25,.35)});
 K.bend={k:[[u,650,300],[m,650,0],[d,650,300],[m,650,0]],ph:['Knie beugen, Arme nach vorn','Zwischen den Beinen durchgreifen','Aufrichten','Arme lang nach oben'],cam:40}}
{const hp=(x,y)=>H([x,y,.24],[-.6,0,1],{d:[.7,-.5,-.5],m:[.2,0,-1],a:.5,f:.3}),g=A([-.52,.118,.1],[.6,-1,.05],{d:[-.86,-.51,0]});
 K.hipflex={k:[[P([-.09,.50],2,{hr:hp(-.03,.56),fr:flat(.36,.12),fl:L(g)}),1300,400],[P([.04,.455],-8,{c:-4,n:0,hr:hp(.10,.52),fr:flat(.36,.12),fl:L(g)}),1300,2600]],ph:['Becken aufrichten, vorschieben','Halten, ruhig atmen'],cam:38}}
K.hamstring={k:[[stand(),1300,300],[P([-.10,.915],104,{c:142,n:158,hr:H([.12,.205,.13],[0,0,1],{m:[-.3,0,-1],f:.2}),fr:flat(0,.11)}),1300,2800]],ph:['Wirbel für Wirbel abrollen','Hängen lassen, ausatmen'],cam:40};
{const f=top(-.872,.09),w=H([.27,.071,.30],[-1,.3,.45],FL);
 K.cobra={k:[[P([0,.155],90,{n:76,hr:w,fr:f}),1300,300],[P([.0,.155],78,{c:38,n:16,hr:w,fr:f}),1300,2400]],ph:['Oberkörper sanft hochdrücken','Halten, Schultern tief'],cam:32}}
K.child={k:[[P([-.12,.515],88,{n:76,hr:H([.36,.071,.18],[-1,0,.3],FL),fr:A([-.55,.086,.1],[1,-.6,.2],{d:[-.86,-.51,0]})}),1200,250],[P([-.40,.345],84,{c:106,n:104,hr:H([.42,.071,.18],[0,.3,1],FL),fr:A([-.55,.086,.1],[1,-.1,.35],{d:[-.86,-.51,0]})}),1300,2800]],ph:['Po zu den Fersen schieben','Halten, in den Rücken atmen'],cam:32};
// ---------- Beinrückseite, Waden, Rumpf
{const w=H([.05,.071,.27],[-.3,0,1],{d:[1,0,0],m:[0,-1,0],a:1,f:.05,x:1}),f={...flat(.47,.11),k:[.3,1,.06]},d=P([.02,.083],-90,{hr:w,fr:f,n:-95}),u=P([.02,.305],-126,{c:-116,n:-86,hr:w,fr:f});
 K.bridge={k:[[d,900,200],[u,1000,650]],ph:['Fersen drücken, Becken heben','Langsam senken'],cam:-30};
 const g=(x,y)=>L(A([x,y,.1],[0,1,.03],{d:[.6,.8,0]}));
 K.bridge1={k:[[P([.02,.083],-90,{hr:w,fr:f,fl:g(.74,.59),n:-95}),900,200],[P([.02,.305],-126,{c:-116,n:-86,hr:w,fr:f,fl:g(.75,.79)}),1000,650]],ph:['Kraftvoll hoch, Becken gerade','Langsam senken'],cam:-30};
 K.slide={k:[[P([.02,.318],-126,{c:-116,n:-86,hr:w,fr:A([.46,.075,.1],[0,1,.08],{d:[.9,.42,.05]})}),1700,250],[P([.03,.20],-108,{c:-103,n:-95,hr:w,fr:A([.86,.07,.1],[0,1,.05],{d:[.35,.93,.05]})}),1400,250]],towel:1,ph:['Fersen langsam wegschieben','Fersen heranziehen'],cam:-30}}
{const f=A([-.40,.118,.1],[1,-1,.05],{d:[-.86,-.51,0]}),K0=[.03,.075],at=(t,hr,n)=>{const h=[K0[0]+.43*Math.sin(t*rad),K0[1]+.43*Math.cos(t*rad)];return P(h,t,{hr,fr:f,n})},g=(x,y)=>H([x,y,.2],[-1,-.6,.3],{d:[.8,.6,0],m:[.6,-.8,0],a:.6,f:.05});
 K.nordic={k:[[at(2,g(.28,.86),0),1700,300],[at(30,g(.72,.72),22),1300,0],[at(62,H([.99,.05,.24],[-1,.2,.6],FL),46),500,350],[at(34,g(.78,.70),24),800,0]],pad:1,anker:1,ph:['Gerade nach vorn sinken, bremsen','So langsam wie möglich','Mit den Händen abdrücken','Zurück in den Kniestand'],cam:34}}
{const hp=(x,y)=>H([x,y,.24],[-.6,0,1],{d:[.7,-.5,-.5],m:[.2,0,-1],a:.5,f:.3});
 K.gm={k:[[P(STH,0,{hr:hp(.06,.99),fr:flat(0,.12)}),1200,200],[P([-.17,.895],74,{c:72,n:60,hr:hp(-.06,.86),fr:flat(0,.12,.12,.1)}),1300,350]],ph:['Po weit nach hinten schieben','Hüfte strecken, aufrichten'],cam:36}}
{const f=top(-.872,.09),h=(x,y)=>H([x-.02,y+.02,.165],[-.1,.3,1],{d:[.35,.05,-.9],m:[-.3,-1,0],a:.6,f:.35});
 K.backext={k:[[P([0,.155],90,{n:77,hr:h(.62,.17),fr:f}),1000,200],[P([0,.155],88,{c:64,n:66,hr:h(.56,.42),fr:f}),1000,550]],ph:['Brust wenige Zentimeter heben','Langsam senken'],cam:30}}
{const w=H([.45,1.26,.17],[-.2,-1,.8],{d:[.1,1,-.12],m:[1,0,0],a:1,f:.05,x:1}),u=A([.045,.155,.1],[1,0,.05],{d:[.74,-.67,.05],t:42}),d=P([.0,.943],0,{hr:w,fr:flat(0,.1)}),t=P([.045,1.022],0,{hr:H([.45,1.33,.17],[-.2,-1,.8],{d:[.1,1,-.12],m:[1,0,0],a:1,f:.05,x:1}),fr:u});
 K.calf={k:[[d,800,200],[t,900,750]],wall:.478,ph:['Hoch auf die Fußballen','Langsam senken'],cam:-38};
 const bl=y=>L(A([-.28,y,.1],[1,0,.05],{d:[.1,-1,0]}));
 K.calf1={k:[[P([.0,.943],0,{hr:w,fr:flat(0,.05),fl:bl(.30)}),900,200],[P([.045,1.022],0,{hr:t.hr,fr:{...u,a:[.045,.155,.05]},fl:bl(.38)}),1300,750]],wall:.478,ph:['Ganz nach oben drücken','Zwei Sekunden senken'],cam:-38}}
{const up=H([-.44,.60,.19],[0,-.2,1],{f:.1}),bk=H([-.93,.28,.19],[0,.3,1],{f:.12,m:[0,1,0],st:1}),t=A([.42,.56,.09],[0,1,.05],{d:[.6,.8,0]}),s=A([.775,.24,.08],[0,1,.05],{d:[.6,.8,0]}),m=(a,b,c,d)=>P([0,.083],-90,{n:-94,hr:a,hl:L(b),fr:c,fl:L(d)});
 K.deadbug={k:[[m(up,up,t,t),1000,150],[m(up,bk,s,t),1000,300],[m(up,up,t,t),1000,150],[m(bk,up,t,s),1000,300]],ph:['Linker Arm und rechtes Bein strecken','Zurück zur Mitte','Rechter Arm und linkes Bein strecken','Zurück zur Mitte'],cam:-28};
 const w=H([.05,.071,.27],[-.3,0,1],{d:[1,0,0],m:[0,-1,0],a:1,f:.05,x:1});
 K.slr={k:[[P([0,.083],-90,{n:-95,hr:w,fr:A([.86,.10,.08],[0,1,.03],{d:[.2,1,0]}),fl:L({...flat(.45,.11),k:[.3,1,.06]})}),1000,200],[P([0,.083],-90,{n:-95,hr:w,fr:A([.76,.53,.08],[0,1,.03],{d:[-.25,.97,0]}),fl:L({...flat(.45,.11),k:[.3,1,.06]})}),1100,450]],ph:['Gestrecktes Bein heben','Langsam bis knapp über den Boden'],cam:-28}}
export const KF=K;
// Pose <-> Zahlenliste, damit alle Werte gemeinsam überblendet werden
const vh=q=>[...q.w,...q.e,...q.d,...q.m,q.a,q.g,q.f,q.g||q.x?0:1,0,-1,0,.4],vf=q=>[...q.a,...q.k,...q.d,q.t];
// aufliegende Hand: Handgelenk so tief, dass die Handfläche die Fläche wirklich berührt; Kopf in Rückenlage ablegen
const auf=h=>h.g||h.f>.25||!(h.x||h.w[1]<.11&&h.m[1]<-.5)?h:{...h,w:h.w.map((v,i)=>v+h.m[i]*.024)};
export const pack=o=>[...o.h,o.p,o.c,o.n<=-93?o.n-9:o.n,o.s,...vh(auf(o.hr)),...vh(auf(o.hl)),...vf(o.fr),...vf(o.fl)];
