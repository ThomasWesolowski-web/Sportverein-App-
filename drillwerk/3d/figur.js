// 3D-Trainingsfigur: Körper aus Microsoft Rocketbox (MIT), Bewegungen aus posen.js
import * as T from './three.module.min.js';
import {KF,pack} from './posen.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),va=a=>V(a[0],a[1],a[2]),rad=Math.PI/180;
const fail={};
export async function ladeFigur(base='./'){
 const bild=(f,srgb)=>new T.TextureLoader().loadAsync(base+f).then(t=>{t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t});
 const [haut,relief,meta,buf]=await Promise.all([bild('haut.webp',1),bild('relief.webp'),fetch(base+'fig.json').then(r=>r.json()),fetch(base+'fig.bin').then(r=>r.arrayBuffer())]);
 const n=meta.n;let o=0;const take=(C,c)=>{const a=new C(buf,o,c);o+=a.byteLength;return a};
 const pos=take(Uint16Array,n*3),uv=take(Uint16Array,n*2),nor=take(Int8Array,n*3),si=take(Uint8Array,n*4),sw=take(Uint8Array,n*4),ro=take(Uint8Array,n),ma=take(Uint8Array,n*13),bl=take(Int8Array,n*3);if(o%2)o++;const idx=take(Uint16Array,meta.t*3);
 const g=new T.BufferGeometry(),P=new Float32Array(n*3),W=new Float32Array(n*4);
 for(let i=0;i<n*3;i++)P[i]=pos[i]/65535*meta.sp+meta.lo[i%3];
 for(let i=0;i<n;i++){let s=0;for(let k=0;k<4;k++)s+=sw[i*4+k];for(let k=0;k<4;k++)W[i*4+k]=sw[i*4+k]/s}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(nor,3,true));g.setAttribute('hi',new T.BufferAttribute(new Float32Array(si),4));g.setAttribute('hw',new T.BufferAttribute(W,4));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
 for(let q=0;q<4;q++){const a=new Uint8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<4;k++){const c=q*4+k;a[i*4+k]=c<13?ma[i*13+c]:c==15?ro[i]:0}g.setAttribute('m'+q,new T.BufferAttribute(a,4,true))}
 g.setAttribute('lid',new T.BufferAttribute(bl,3,true));
 g.setIndex(new T.BufferAttribute(idx,1));
 return {g,meta,haut,relief};
}
export class Buehne{
 constructor({g,meta,haut,relief}){
  this.meta=meta;this.bi={};meta.b.forEach((b,i)=>this.bi[b[0]]=i);this.hd=meta.b.map(b=>va(b[2]));this.tl=meta.b.map(b=>va(b[3]));
  const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.0;
  this.el=r.domElement;this.el.className='fig3';
  const s=this.s=new T.Scene();this.cam=new T.PerspectiveCamera(24,1.2,.1,30);
  s.add(new T.HemisphereLight(0xf6f4ea,0x77745a,1.75));
  const k=this.key=new T.DirectionalLight(0xfff4e6,2.6);k.castShadow=true;k.shadow.mapSize.set(1024,1024);const sc=k.shadow.camera;sc.left=-1.7;sc.right=1.7;sc.top=1.7;sc.bottom=-1.7;sc.near=.5;sc.far=9;k.shadow.bias=-.0006;k.shadow.normalBias=.012;k.shadow.radius=5;s.add(k,k.target);
  const rim=this.rim=new T.DirectionalLight(0xdfe9b8,1.5);s.add(rim,rim.target);
  // Figur: Haut folgt den Knochen über Dual-Quaternionen, damit Gelenke ihr Volumen behalten
  const nb=meta.b.length;this.dq=new Float32Array(nb*8);const ud=this.ud={value:this.dq},u=this.u=[0,1,2,3].map(()=>({value:new T.Vector4()}));this.uk={value:1};this.zu={value:0};this.sp={l:new Float32Array(16),r:new Float32Array(16)};const ul={value:this.sp.l},ur={value:this.sp.r};
  const kopf=`#include <common>
attribute vec4 m0,m1,m2,m3,hi,hw;attribute vec3 lid;uniform float zu;uniform vec4 dq[${nb*2}];uniform float spl[16],spr[16];
vec4 qr,qd;
void haut(){vec4 a=dq[int(hi.x)*2];qr=a*hw.x;qd=dq[int(hi.x)*2+1]*hw.x;for(int k=1;k<4;k++){float w=k==1?hw.y:k==2?hw.z:hw.w;int j=int(k==1?hi.y:k==2?hi.z:hi.w);vec4 b=dq[j*2];float s=dot(a,b)<0.?-w:w;qr+=b*s;qd+=dq[j*2+1]*s;}float l=1./length(qr);qr*=l;qd*=l;}
vec3 dreh(vec3 v){return v+2.*cross(qr.xyz,cross(qr.xyz,v)+qr.w*v);}
float spann(){float s=step(0.,position.x);
#define S(i) mix(spr[i],spl[i],s)
return m0.x*S(0)+m0.y*S(1)+m0.z*S(2)+m0.w*S(3)+m1.x*S(4)+m1.y*S(5)+m1.z*S(6)+m1.w*S(7)+m2.x*S(8)+m2.y*S(9)+m2.z*S(10)+m2.w*S(11)+m3.x*S(12);}`;
  const pos=`vec3 transformed=position+normal*spann()+lid*zu;transformed=dreh(transformed)+2.*(qr.w*qd.xyz-qd.w*qr.xyz+cross(qr.xyz,qd.xyz));`;
  const haengen=h=>{h.uniforms.dq=ud;h.uniforms.spl=ul;h.uniforms.spr=ur;h.uniforms.zu=this.zu};
  const mt=new T.MeshStandardMaterial({map:haut,normalMap:relief,normalScale:new T.Vector2(.85,-.85),roughness:1,metalness:0});
  mt.onBeforeCompile=h=>{haengen(h);u.forEach((x,i)=>h.uniforms['u'+i]=x);h.uniforms.uk=this.uk;
   h.vertexShader=h.vertexShader.replace('#include <common>',kopf+'\nuniform vec4 u0,u1,u2,u3;varying float vM;varying float vR;').replace('#include <beginnormal_vertex>','haut();vec3 objectNormal=dreh(normal);').replace('#include <begin_vertex>',pos+'\nvec4 a0=m0*u0,a1=m1*u1,a2=m2*u2;vM=max(max(max(max(a0.x,a0.y),max(a0.z,a0.w)),max(max(a1.x,a1.y),max(a1.z,a1.w))),max(max(max(a2.x,a2.y),max(a2.z,a2.w)),m3.x*u3.x));vR=m3.w;');
   h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying float vM;varying float vR;uniform float uk;').replace('#include <map_fragment>','#include <map_fragment>\nfloat mm=smoothstep(.12,.62,vM)*clamp(vM*1.15,0.,1.);float hell=dot(diffuseColor.rgb,vec3(.9));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.13,.02)*(.25+1.05*hell+.10),mm*.84);').replace('#include <roughnessmap_fragment>','float roughnessFactor=vR;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.55,.06,.0)*mm*uk;')};
  const md=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});md.onBeforeCompile=h=>{haengen(h);h.vertexShader=h.vertexShader.replace('#include <common>',kopf).replace('#include <begin_vertex>','haut();'+pos)};
  const m=this.m=new T.Mesh(g,mt);m.customDepthMaterial=md;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;s.add(m);
  // Boden und Geräte
  const fl=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.42}));fl.rotation.x=-Math.PI/2;fl.position.y=-.012;fl.receiveShadow=true;s.add(fl);
  const rr=(w,h,rd)=>{const q=new T.Shape(),x=-w/2,y=-h/2;q.moveTo(x+rd,y);q.lineTo(x+w-rd,y);q.quadraticCurveTo(x+w,y,x+w,y+rd);q.lineTo(x+w,y+h-rd);q.quadraticCurveTo(x+w,y+h,x+w-rd,y+h);q.lineTo(x+rd,y+h);q.quadraticCurveTo(x,y+h,x,y+h-rd);q.lineTo(x,y+rd);q.quadraticCurveTo(x,y,x+rd,y);return q};
  const mat=this.mat=new T.Mesh(new T.ExtrudeGeometry(rr(1,1,.05),{depth:.011,bevelEnabled:false}),new T.MeshStandardMaterial({color:0x2c3316,roughness:.95}));mat.rotation.x=-Math.PI/2;mat.position.y=-.0115;mat.receiveShadow=true;s.add(mat);
  this.prop=new T.Group();s.add(this.prop);
  const M=(c,ro=.8,me=0)=>new T.MeshStandardMaterial({color:c,roughness:ro,metalness:me});this.mm={wood:M(0xb8935a,.75),edge:M(0xdcc08a,.7),steel:M(0xc9cbc2,.42,.15),dark:M(0x23280f,.6,.3),wall:M(0xaeab94,.95),towel:M(0xe9e4d2,1)};
  this.q=meta.b.map(()=>new T.Quaternion());this.p=meta.b.map(()=>V());this.yaw=0;this.pit=0;this.kl=Object.fromEntries([...meta.m].map((c,i)=>[c,i]));this.beug={};this.rest();
 }
 rest(){// Ruheachsen der Gliedmaßen
  const b=this.bi,h=this.hd,mk=(x,y)=>{const a=x.clone().normalize(),c=y.clone().addScaledVector(a,-y.dot(a)).normalize();return new T.Matrix4().makeBasis(a,c,a.clone().cross(c)).transpose()};this.R={};
  for(const s of['l','r']){const S=h[b['upperarm_'+s]],E=h[b['lowerarm_'+s]],W=h[b['hand_'+s]],hp=h[b['thigh_'+s]],k=h[b['calf_'+s]],a=h[b['foot_'+s]],ba=h[b['ball_'+s]];
   const u=E.clone().sub(S),f=W.clone().sub(E),ax=u.clone().cross(f).normalize();
   const mf=h[b['middle_01_'+s]].clone().sub(W),pn=h[b['index_01_'+s]].clone().sub(W).cross(h[b['pinky_01_'+s]].clone().sub(W)).normalize();if(pn.y>0)pn.negate();
   const th=k.clone().sub(hp),sh=a.clone().sub(k),kx=V(1,0,0),fd=ba.clone().sub(a);fd.y=0;fd.normalize();
   this.R[s]={ua:mk(u,ax),fa:mk(f,ax),hand:mk(mf,pn),mf:mf.clone().normalize(),pn,th:mk(th,kx),sh:mk(sh,kx),foot:mk(fd,V(0,1,0)),du:u.clone().normalize(),lu:u.length(),lf:f.length(),dt:th.clone().normalize(),lt:th.length(),ls:sh.length(),fin:Object.fromEntries(['index','middle','ring','pinky'].map(n=>{const d=h[b[n+'_02_'+s]].clone().sub(h[b[n+'_01_'+s]]).normalize(),p=d.clone().addScaledVector(pn,-d.dot(pn)).normalize(),m0=h[b['middle_02_'+s]].clone().sub(h[b['middle_01_'+s]]);m0.addScaledVector(pn,-m0.dot(pn)).normalize();return[n,{ax:d.clone().cross(pn).normalize(),sp:Math.atan2(m0.clone().cross(p).dot(pn),m0.dot(p))}]})),zs:(()=>{const v=h[b['index_01_'+s]].clone().sub(h[b['pinky_01_'+s]]),u=mf.clone().normalize();return v.addScaledVector(u,-v.dot(u)).normalize()})(),dau:{d:h[b['thumb_02_'+s]].clone().sub(h[b['thumb_01_'+s]]).normalize()},tx:V(0,0,1).cross(fd).normalize(),gr:0,gp:0};
   // Mitte der geschlossenen Faust: dort liegt die Stange
   {const R=this.R[s],q=new T.Quaternion(),pt=mf.clone(),ps=[pt.clone()],A=R.fin.middle.ax;const L=['middle_01_','middle_02_','middle_03_'].map(n=>this.tl[b[n+s]].clone().sub(h[b[n+s]]));[1.08,1.38,.82].forEach((w,i)=>{q.multiply(new T.Quaternion().setFromAxisAngle(A,w));pt.add(L[i].clone().applyQuaternion(q));ps.push(pt.clone())});const m=ps.reduce((a,p)=>a.add(p),V()).multiplyScalar(.25);R.gr=m.dot(R.mf);R.gp=m.dot(pn)+.004}}
 }
 // Gelenkposition eines Knochens aus dem Elternteil
 fk(i){const p=this.meta.b[i][1];if(p>=0)this.p[i].copy(this.hd[i]).sub(this.hd[p]).applyQuaternion(this.q[p]).add(this.p[p])}
 basis(d,y,R,q){const a=d.clone().normalize(),c=y.clone().addScaledVector(a,-y.dot(a));if(c.lengthSq()<1e-8)c.set(-a.y,a.x,.01).addScaledVector(a,-c.dot(a));c.normalize();const m=new T.Matrix4().makeBasis(a,c,a.clone().cross(c)).multiply(R);q.setFromRotationMatrix(m)}
 ik(S,G,pole,l1,l2){const d=G.clone().sub(S);let L=d.length();const mx=(l1+l2)*.9996;if(L>mx){d.multiplyScalar(mx/L);L=mx}L=Math.max(L,Math.abs(l1-l2)+.02);const u=d.clone().normalize(),x=(L*L+l1*l1-l2*l2)/(2*L),r=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return{E:S.clone().addScaledVector(u,x).addScaledVector(p,r),W:S.clone().add(u.multiplyScalar(L)),p}}
 stelle(a,br=0){
  const b=this.bi,B=new T.Matrix4().makeBasis(V(0,0,-1),V(0,1,0),V(1,0,0)),Bq=new T.Quaternion().setFromRotationMatrix(B),spin=new T.Quaternion().setFromAxisAngle(V(0,1,0),-a[5]*rad),tq=d=>new T.Quaternion().setFromAxisAngle(V(0,0,1),-d*rad).multiply(spin).multiply(Bq);
  const set=(n,d)=>{const i=b[n];this.q[i].copy(tq(d));this.fk(i)};
  const pi=b.pelvis,[hx,hy,p,c,n]=a;this.q[pi].copy(tq(p));const hm=this.hd[b.thigh_l].clone().add(this.hd[b.thigh_r]).multiplyScalar(.5);this.p[pi].copy(this.hd[pi]).sub(hm).applyQuaternion(this.q[pi]).add(V(hx,hy,0));
  set('spine_01',p+(c-p)*.3);set('spine_02',p+(c-p)*.65);set('spine_03',c+br);set('neck_01',c+(n-c)*.5);set('head',n);
  let err=0;this.beug={};const cq=this.q[b.spine_03],c0=c-p;
  for(const[s,o,z]of[['r',6,1],['l',26,-1]]){const R=this.R[s],w=V(a[o],a[o+1],a[o+2]),e=V(a[o+3],a[o+4],a[o+5]),d=V(a[o+6],a[o+7],a[o+8]),m=V(a[o+9],a[o+10],a[o+11]),fix=a[o+12],gr=a[o+13],fg=a[o+14],fr=a[o+15];
   const ci=b['clavicle_'+s],ui=b['upperarm_'+s],li=b['lowerarm_'+s],hi=b['hand_'+s];this.q[ci].copy(cq);this.fk(ci);this.fk(ui);
   (this.s0??={})[s]=this.p[ui].clone();
   if(fr>.001){const f=V(a[o+16],a[o+17],a[o+18]);if(f.lengthSq()>1e-6)w.lerp(f.normalize().multiplyScalar(a[o+19]).add(this.p[ui]),fr)}
   const up=V(0,1,0).applyQuaternion(cq),fo=V(0,0,1).applyQuaternion(cq),da=w.clone().sub(this.p[ui]).normalize(),oa=this.ik(this.p[ui],gr>.01?w.clone().addScaledVector(da,-R.gr*gr):w,e,R.lu,R.lf).E.sub(this.p[ui]).normalize(),el=T.MathUtils.smoothstep(oa.dot(up),-.45,.95)*30*rad,pr=(T.MathUtils.smoothstep(da.dot(fo),.1,1.05)*13-T.MathUtils.smoothstep(-da.dot(fo),.15,.9)*13)*rad;
   const side=z;this.q[ci].premultiply(new T.Quaternion().setFromAxisAngle(fo,-side*el)).premultiply(new T.Quaternion().setFromAxisAngle(up,s=='r'?pr:-pr));this.fk(ui);
   if(fr>.001){const v=V(a[o+16],a[o+17],a[o+18]);if(v.lengthSq()>1e-6)w.set(a[o],a[o+1],a[o+2]).lerp(v.normalize().multiplyScalar(a[o+19]).add(this.p[ui]),fr)}
   let W=w.clone(),r;for(let i=0;i<(gr>.01?5:1);i++){r=this.ik(this.p[ui],W,e,R.lu,R.lf);if(gr>.01){const fd=r.W.clone().sub(r.E).normalize().lerp(d,fix).normalize(),pm=m.clone().addScaledVector(fd,-m.dot(fd)).normalize();W=w.clone().addScaledVector(fd,-R.gr*gr).addScaledVector(pm,-R.gp*gr)}}
   err=Math.max(err,r.W.distanceTo(W));if(fr>.001&&gr<.01){const S=this.p[ui],v=r.W.clone().sub(S);this.reich??={}}
   this.beug[s]=r.E.clone().sub(this.p[ui]).angleTo(r.W.clone().sub(r.E))/rad;
   const E=r.E,uv=E.clone().sub(this.p[ui]),fv=r.W.clone().sub(E),ax=uv.clone().cross(r.p.clone().negate()).normalize();
   this.basis(uv,ax,R.ua,this.q[ui]);this.fk(li);this.basis(fv,ax,R.fa,this.q[li]);this.fk(hi);
   const fd=fv.clone().normalize().lerp(d.clone().normalize(),fix).normalize();this.basis(fd,m,R.hand,this.q[hi]);
   // Unterarm dreht zur Hälfte mit der Hand mit
   {const tb=b['farmtw_'+s];this.p[tb].copy(this.p[li]);const f=fv.clone().normalize(),rel=this.q[hi].clone().multiply(this.q[li].clone().invert()),t=new T.Quaternion(f.x*(rel.x*f.x+rel.y*f.y+rel.z*f.z),f.y*(rel.x*f.x+rel.y*f.y+rel.z*f.z),f.z*(rel.x*f.x+rel.y*f.y+rel.z*f.z),rel.w).normalize();this.tw=Math.max(this.tw||0,2*Math.acos(Math.min(1,Math.abs(t.w)))/rad);this.q[tb].copy(this.q[li]).premultiply(t)}
   {const sb=b['uarmsw_'+s],u0=R.du.clone().applyQuaternion(this.q[ci]);this.q[sb].copy(this.q[ci]).premultiply(new T.Quaternion().setFromUnitVectors(u0,uv.clone().normalize()));const t=this.q[ui].clone().multiply(this.q[sb].clone().invert()),f=uv.clone().normalize(),c=2*Math.atan2(t.x*f.x+t.y*f.y+t.z*f.z,t.w);let w2=c>Math.PI?c-2*Math.PI:c<-Math.PI?c+2*Math.PI:c;this.ot=Math.max(this.ot||0,Math.abs(w2)/rad);this.q[sb].premultiply(new T.Quaternion().setFromAxisAngle(f,w2*.35));this.p[sb].copy(this.p[ui])}
   {const S=this.sp[s],K=this.kl,be=this.beug[s]/145,hoch=T.MathUtils.smoothstep(da.dot(up),-.7,.6);S[K.i]=.0105*be;S[K.t]=.0055*(1-be);S[K.d]=.0075*hoch;S[K.f]=.0035*fg;S[K.p]=.0045*T.MathUtils.smoothstep(da.dot(fo),0,1);S[K.l]=.004*(1-hoch)}
   // Finger: jeder um seine eigene Achse, kleine Finger beugen etwas mehr, Spreizung lässt nach
   const turn=(nm,Q,par)=>{const i=b[nm+'_'+s];this.q[i].copy(this.q[par]).multiply(Q);this.fk(i);return i},um=(x,w)=>new T.Quaternion().setFromAxisAngle(x,w);
   for(const[nm,k]of[['index',.82],['middle',1],['ring',1.12],['pinky',1.22]]){const F=R.fin[nm],c=Math.min(1,fg*(fg>.7?1:k))*(1-.17*gr),zu=fix>.5&&fg<.1?.35:.30+.65*Math.min(1,fg*1.6);
    let q=turn(nm+'_01',um(R.pn,-F.sp*zu).multiply(um(F.ax,c*1.3-.10*(1-c))),hi);q=turn(nm+'_02',um(F.ax,c*1.6+.05),q);turn(nm+'_03',um(F.ax,c*.95+.03),q)}
   {const D=R.dau,flach=fix>.5&&fg<.1?1:0,faust=T.MathUtils.smoothstep(fg,.55,1),rw=R.mf.clone().multiplyScalar(.80).addScaledVector(R.zs,.50).addScaledVector(R.pn,.33),fl=R.mf.clone().multiplyScalar(.62).addScaledVector(R.zs,.78).addScaledVector(R.pn,.05),fa=R.mf.clone().multiplyScalar(.62).addScaledVector(R.zs,.10).addScaledVector(R.pn,.78),z1=rw.lerp(fl,flach).lerp(fa,faust).normalize();
    let q=turn('thumb_01',new T.Quaternion().setFromUnitVectors(D.d,z1).slerp(new T.Quaternion(),.12),hi);const ax=D.d.clone().cross(R.mf.clone().multiplyScalar(.4).addScaledVector(R.zs,-1)).normalize();q=turn('thumb_02',um(ax,.10+.50*faust),q);turn('thumb_03',um(ax,.12+.75*faust),q)}}
  for(const[s,o]of[['r',46],['l',56]]){const R=this.R[s],w=V(a[o],a[o+1],a[o+2]),k=V(a[o+3],a[o+4],a[o+5]),d=V(a[o+6],a[o+7],a[o+8]),tb=a[o+9],ti=b['thigh_'+s],ci=b['calf_'+s],fi=b['foot_'+s],bi=b['ball_'+s];this.q[ti].copy(this.q[pi]);this.fk(ti);
   const r=this.ik(this.p[ti],w,k,R.lt,R.ls);err=Math.max(err,r.W.distanceTo(w));const uv=r.E.clone().sub(this.p[ti]),fv=r.W.clone().sub(r.E),ax=uv.clone().cross(r.p).normalize();// Ruheachse x zeigt nach links
   this.basis(uv,ax.clone().negate(),R.th,this.q[ti]);this.fk(ci);this.basis(fv,ax.clone().negate(),R.sh,this.q[ci]);this.fk(fi);if(w.y>.2){// freier Fuß: Sprunggelenk bleibt im natürlichen Bereich
    const sh=fv.clone().normalize(),g=d.normalize(),x=90-g.angleTo(sh.clone().negate())/rad,z=Math.max(-50,Math.min(22,x));if(z!=x){const q=g.clone().addScaledVector(sh,-g.dot(sh)).normalize();d.copy(q.multiplyScalar(Math.cos(z*rad))).addScaledVector(sh,-Math.sin(z*rad))}}
   this.basis(d,fv.clone().negate(),R.foot,this.q[fi]);
   {const sb=b['thighsw_'+s],u0=R.dt.clone().applyQuaternion(this.q[pi]),f=uv.clone().normalize();this.q[sb].copy(this.q[pi]).premultiply(new T.Quaternion().setFromUnitVectors(u0,f));const t=this.q[ti].clone().multiply(this.q[sb].clone().invert()),c=2*Math.atan2(t.x*f.x+t.y*f.y+t.z*f.z,t.w),w2=c>Math.PI?c-2*Math.PI:c<-Math.PI?c+2*Math.PI:c;this.q[sb].premultiply(new T.Quaternion().setFromAxisAngle(f,w2*.35));this.p[sb].copy(this.p[ti]);
    const S=this.sp[s],K=this.kl,kb=uv.angleTo(fv)/rad/150,hb=f.angleTo(V(0,-1,0).applyQuaternion(this.q[pi]))/rad/125,pl=T.MathUtils.smoothstep(d.angleTo(fv.clone().negate())/rad,95,140);S[K.q]=.0055*(1-kb)+.003*kb;S[K.h]=.007*kb;S[K.g]=.007*(1-Math.min(1,hb));S[K.c]=.0025+.0075*pl;S[K.b]=S[K.o]=.0035*T.MathUtils.smoothstep(c0,-5,40);S[K.e]=.004*T.MathUtils.smoothstep(-c0,0,40)}this.fk(bi);
   this.q[bi].copy(this.q[fi]).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-tb*rad))}
  this.err=err;
  const t=V();for(let i=0;i<this.q.length;i++){const q=this.q[i],o=i*8,D=this.dq;t.copy(this.hd[i]).applyQuaternion(q).negate().add(this.p[i]);D[o]=q.x;D[o+1]=q.y;D[o+2]=q.z;D[o+3]=q.w;D[o+4]=.5*(t.x*q.w+t.y*q.z-t.z*q.y);D[o+5]=.5*(t.y*q.w+t.z*q.x-t.x*q.z);D[o+6]=.5*(t.z*q.w+t.x*q.y-t.y*q.x);D[o+7]=-.5*(t.x*q.x+t.y*q.y+t.z*q.z)}
 }
 geraet(id){const g=this.prop,k=KF[id],m=this.mm;g.traverse(o=>o.geometry?.dispose());g.clear();
  const add=(geo,mt,x,y,z=0,f)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;f?.(o);g.add(o);return o},bx=(a,b,c)=>new T.BoxGeometry(a,b,c),cy=(r,l)=>new T.CylinderGeometry(r,r,l,18);
  if(k.box){const[x0,x1,h]=k.box;add(bx(x1-x0,h-.03,.9),m.wood,(x0+x1)/2,(h-.03)/2);add(bx(x1-x0+.03,.03,.94),m.edge,(x0+x1)/2,h-.015)}
  if(k.wall!=null){add(bx(.06,2.5,1.7),m.wall,k.wall+.03,1.25,0,o=>o.castShadow=false)}
  if(k.wallb!=null){add(bx(.06,2.2,1.7),m.wall,k.wallb-.03,1.1,0,o=>o.castShadow=false)}
  if(k.bar){const[x,y]=k.bar;add(cy(.017,1.5),m.steel,x,y,0,o=>o.rotation.x=Math.PI/2);for(const z of[-.72,.72]){add(cy(.027,y+.05),m.dark,x,(y+.05)/2,z);add(bx(.6,.03,.06),m.dark,x,.015,z)}}
  if(k.dipbar)for(const z of[-.26,.26]){add(cy(.019,.95),m.steel,0,k.dipbar,z,o=>o.rotation.z=Math.PI/2);for(const x of[-.42,.42])add(cy(.022,k.dipbar),m.dark,x,k.dipbar/2,z)}
  if(k.par)for(const z of[-.23,.23]){add(cy(.018,.44),m.edge,.03,k.par,z,o=>o.rotation.z=Math.PI/2);for(const x of[-.13,.19]){add(cy(.014,k.par),m.dark,x,k.par/2,z);add(bx(.03,.02,.2),m.dark,x,.01,z)}}
  if(k.towel)this.tow=add(bx(.2,.012,.42),m.towel,.44,.006);else this.tow=null;
  if(k.anker){add(cy(.055,.62),m.wall,-.37,.185,0,o=>o.rotation.x=Math.PI/2);for(const z of[-.33,.33])add(bx(.06,.2,.04),m.dark,-.37,.1,z)}
  if(k.pad)add(bx(.3,.03,.5),m.towel,.02,.004)}
 // Rahmen: Kameraausschnitt über den ganzen Bewegungsablauf
 rahmen(id){const k=KF[id];let x0=9,x1=-9,y1=0,y0=0,yb=9,zz=.3;const S=[];for(const f of this.KB[id].fr)S.push(f[0]);for(let i=0;i<S.length;i++){for(const u of[0,.5]){const A=S[i],B=S[(i+1)%S.length];this.stelle(A.map((v,j)=>v+(B[j]-v)*u));for(const n of['head','hand_l','hand_r','foot_l','foot_r','pelvis','lowerarm_l','lowerarm_r','calf_l','calf_r','middle_03_r','ball_r','ball_l','middle_03_l']){const p=this.p[this.bi[n]];x0=Math.min(x0,p.x-(n=='head'?.13:.06));x1=Math.max(x1,p.x+(n=='head'?.13:.06));y1=Math.max(y1,p.y+(n=='head'?.2:.05));zz=Math.max(zz,Math.abs(p.z));yb=Math.min(yb,p.y)}}}
  if(k.box){x0=Math.min(x0,Math.max(k.box[0],x0-.45));x1=Math.max(x1,Math.min(k.box[1],x1+.35))}
  if(k.bar){y1=Math.max(y1,k.bar[1]+.08);if(k.bar[1]>1.5)y0=yb-.12}
  this.fr={cx:(x0+x1)/2,cy:(y0+y1)/2,w:x1-x0,h:y1-y0,z:zz};const w=Math.min(2.6,Math.max(1.15,x1-x0+.3));this.mat.scale.set(w,Math.max(.95,zz*2+.35),1);this.mat.position.x=(x0+x1)/2;this.key.target.position.set((x0+x1)/2,.5,0);this.key.position.set((x0+x1)/2+1.5,4,2.6);this.rim.target.position.set((x0+x1)/2,.8,0);this.rim.position.set((x0+x1)/2-2.2,2.4,-2.6)}
 waehle(id,mus){this.KB??=bereit(this);this.id=id;this.geraet(id);this.rahmen(id);this.yaw=this.start=KF[id].cam;this.pit=9;
  const keys=this.meta.m,v=new Array(16).fill(0);[...mus].forEach((c,i)=>{const j=keys.indexOf(c);if(j>=0)v[j]=i<2?1:.72});this.u.forEach((x,i)=>x.value.set(v[i*4],v[i*4+1],v[i*4+2],v[i*4+3]))}
 kamera(W,H){const f=this.fr,a=this.yaw*rad,e=this.pit*rad,asp=W/H,t=Math.tan(this.cam.fov*rad/2),ww=f.w*Math.abs(Math.cos(a))+2*f.z*Math.abs(Math.sin(a)),hh=f.h*Math.cos(e)+(f.w*Math.abs(Math.sin(a))+2*f.z*Math.abs(Math.cos(a)))*Math.sin(e)*.6;
  const D=Math.max(hh/2/t,ww/2/(t*asp))*1.0+(f.w*Math.abs(Math.sin(a))+2*f.z*Math.abs(Math.cos(a)))*.26;const c=V(f.cx,f.cy,0);this.cam.position.set(c.x+Math.sin(a)*Math.cos(e)*D,c.y+Math.sin(e)*D,Math.cos(a)*Math.cos(e)*D);this.cam.aspect=asp;this.cam.updateProjectionMatrix();this.cam.lookAt(c)}
 tief(){// tiefster Punkt je Körperteil (nur zur Prüfung)
  const g=this.m.geometry,P=g.attributes.position.array,I=g.attributes.hi.array,W=g.attributes.hw.array,n=P.length/3,o={},v=V(),t=V(),nm=this.meta.b.map(b=>/pelvis|thigh/.test(b[0])?'hüfte':/spine|clav/.test(b[0])?'rücken':/head|neck/.test(b[0])?'kopf':/foot|ball/.test(b[0])?'fuß':/hand|index|middle|ring|pinky|thumb/.test(b[0])?'hand':/arm/.test(b[0])?'arm':'knie')
  for(let i=0;i<n;i++){t.set(0,0,0);let m=0,b=0;for(let k=0;k<4;k++){const w=W[i*4+k],j=I[i*4+k];if(!w)continue;if(w>m){m=w;b=j}v.set(P[i*3],P[i*3+1],P[i*3+2]).sub(this.hd[j]).applyQuaternion(this.q[j]).add(this.p[j]);t.addScaledVector(v,w)}const s=nm[b];if(o[s]==null||t.y<o[s])o[s]=t.y}
  for(const s in o)o[s]=Math.round(o[s]*100);return o}
 zeichne(W,H,puls=0){if(this.W!=W||this.H!=H){this.W=W;this.H=H;this.r.setSize(W,H,false)}this.kamera(W,H);this.uk.value=.10+.10*puls;if(this.tow){const p=this.p[this.bi.foot_r];this.tow.position.x=p.x+.0}this.r.render(this.s,this.cam)}
}
// Schlüsselbilder fertigrechnen: {so:[Ellbogenwinkel,von,bis,f]} sucht die Körperhöhe, bei der der Arm genau so gebeugt ist
export function bereit(B){const K={};B.id0=null;
 const fertig=o=>{if(!o.so)return pack(o);const[z,l,h,f]=o.so;let a=l,b=h;const w=v=>{B.stelle(pack(f(v)));return(B.beug.r+B.beug.l)/2-z},s=Math.sign(w(a))||1;if(Math.sign(w(b))==s)console.warn('Arm nicht lösbar',w(a).toFixed(0),w(b).toFixed(0),String(f).slice(0,60));for(let i=0;i<22;i++){const m=(a+b)/2;if(Math.sign(w(m))==s)a=m;else b=m}return pack(f((a+b)/2))};
 for(const id in KF){K[id]={fr:KF[id].k.map(k=>[fertig(k[0]),k[1],k[2]]),ph:KF[id].ph};
  K[id].fr.forEach((f,j)=>{const a=f[0],pr=a[21],pl=a[41],ro=KF[id].k[j][0];a[21]=a[41]=0;B.stelle(a);a[21]=pr;a[41]=pl;for(const[s,o]of[['r',6],['l',26]]){const S=B.p[B.bi['upperarm_'+s]].clone(),v=V(a[o]-S.x,a[o+1]-S.y,a[o+2]-S.z),L=Math.min(v.length(),(B.R[s].lu+B.R[s].lf)*.9992);v.normalize();a[o+16]=v.x;a[o+17]=v.y;a[o+18]=v.z;a[o+19]=ro['h'+s]?.st?(B.R[s].lu+B.R[s].lf)*.994:L}})
  // Schritte: wandert ein Fuß am Boden, hebt er dabei ab
  K[id].fr.forEach((f,i,F)=>{const n=F[(i+1)%F.length][0];f[3]=[46,56].map(o=>{const d=Math.hypot(f[0][o]-n[o],f[0][o+2]-n[o+2]);return d>.2&&f[0][o+1]<.19&&n[o+1]<.19?Math.min(.075,d*.11):0})})}
 return K}
export {KF,pack};
