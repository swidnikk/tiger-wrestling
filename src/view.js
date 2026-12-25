// ---- 3D view ---------------------------------------------------------------
const V3=THREE.Vector3,v=a=>new V3(a[0],a[1],a[2]);
const LEN={tor:.5,ua:.29,fa:.29,th:.44,sh:.42};
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const lerpW=(A,B,t)=>{const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)]))o[k]=A[k]&&B[k]?lerp3(A[k],B[k],t):(t<.5?A[k]:B[k]);for(const k in o)if(!o[k])delete o[k];return o};
// Solve a wrestler description into joint positions.
function solve(w,h=1){
 const p=v(w.p),u=v(w.c).sub(p).normalize(),f=v(w.f);
 f.addScaledVector(u,-f.dot(u));if(f.lengthSq()<1e-4)f.set(u.y,-u.x,0);f.normalize();
 const r=new V3().crossVectors(f,u),c=p.clone().addScaledVector(u,LEN.tor*h),J={p,c,u,f,r};
 const limb=(a,t,l1,l2,pole)=>{const d=t.clone().sub(a);let L=d.length();const mx=(l1+l2)*.995;if(L>mx){d.multiplyScalar(mx/L);L=mx}if(L<.12){d.set(0,-.12,0);L=.12}
  const e=a.clone().add(d),n=d.clone().normalize(),q=pole.clone().addScaledVector(n,-pole.dot(n));if(q.lengthSq()<1e-4)q.copy(f);q.normalize();
  const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x));return[a.clone().addScaledVector(n,x).addScaledVector(q,y),e]};
 for(const [s,k] of[['l',-1],['r',1]]){
  const S=c.clone().addScaledVector(u,-.05).addScaledVector(r,k*.195),H=p.clone().addScaledVector(r,k*.095).addScaledVector(u,-.03);
  const ep=w['e'+s]?v(w['e'+s]):r.clone().multiplyScalar(k*.8).addScaledVector(u,-.8).addScaledVector(f,-.35);
  const kp=w['k'+s]?v(w['k'+s]):f.clone().addScaledVector(r,k*.3).add(new V3(0,.15,0));
  const [E1,Hd]=limb(S,v(w['h'+s]),LEN.ua*h,LEN.fa*h,ep);const [K,Ft]=limb(H,v(w['f'+s]),LEN.th*h,LEN.sh*h,kp);
  E1.y=Math.max(E1.y,.05);K.y=Math.max(K.y,.07);
  J['s'+s]=S;J['e'+s]=E1;J['w'+s]=Hd;J['h'+s]=H;J['k'+s]=K;J['a'+s]=Ft;J['kp'+s]=kp}
 J.hd=w.hd?v(w.hd).normalize():u.clone().multiplyScalar(.85).addScaledVector(f,.3).add(new V3(0,.35,0)).normalize();
 J.head=c.clone().addScaledVector(J.hd,.215*h);return J}
// Centre of mass and base of support, from the solved pose.
function balance(J){
 const m=new V3(),mid=(a,b,k,q)=>m.addScaledVector(a,k*(1-q)).addScaledVector(b,k*q);
 mid(J.p,J.c,.5,.45);m.addScaledVector(J.head,.08);
 for(const s of['l','r']){mid(J['s'+s],J['e'+s],.028,.45);mid(J['e'+s],J['w'+s],.022,.6);mid(J['h'+s],J['k'+s],.1,.43);mid(J['k'+s],J['a'+s],.06,.5)}
 const pts=[],add=(q,lim,rad)=>{if(q.y<lim)for(let i=0;i<6;i++)pts.push([q.x+rad*Math.cos(i*1.047),q.z+rad*Math.sin(i*1.047)])};
 for(const s of['l','r']){add(J['a'+s],.13,.07);add(J['k'+s],.14,.04);add(J['w'+s],.1,.05);add(J['e'+s],.09,.03);add(J['s'+s],.2,.05)}
 add(J.p,.25,.12);
 if(J['al'].y<.13)for(const s of['l','r'])if(J['a'+s].y<.13){const q=J['a'+s],d=new V3(J['kp'+s].x,0,J['kp'+s].z);if(d.lengthSq()>.01&&J['k'+s].y>.25){d.normalize();pts.push([q.x+d.x*.17,q.z+d.z*.17])}}
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const half=P=>{const H=[];for(const q of P){while(H.length>1&&cr(H[H.length-2],H[H.length-1],q)<=0)H.pop();H.push(q)}H.pop();return H};
 const hull=pts.length>2?half(pts).concat(half([...pts].reverse())):[];
 let d=1e9;for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];d=Math.min(d,cr(a,b,[m.x,m.z])/Math.hypot(b[0]-a[0],b[1]-a[1]))}
 return{m,hull,d:hull.length?d:-.3}}

class Fighter{
 constructor(scene,sc,id){this.g=new THREE.Group();scene.add(this.g);this.set(sc,id)}
 set(sc,id,own){
  const R=this.R=own||{...ROSTER[id],...SCHOOLS[sc]};this.sc=sc;this.id=id;this.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.g.clear();
  const mat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:GRAD}),skin=mat(R.skin),suit=mat(R.suit),trim=mat(R.trim),shoe=mat(R.trim==='#ffffff'?R.suit:R.trim),hair=mat(R.hairC),dark=mat('#1b1420');
  const mesh=(g,m,par=this.g,line=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;par.add(o);if(line)o.add(new THREE.Mesh(g,INK));return o};this.kit={mesh,skin};const leg=R.ref?mat('#17171c'):skin,sleeve=R.ref?mat('#f4f4f6'):skin;
  const b=R.b,h=R.h,lathe=(L,rs)=>{const pts=[new THREE.Vector2(.001,-rs[0]*.7)];rs.forEach((r,i)=>pts.push(new THREE.Vector2(r*b,L*i/(rs.length-1))));pts.push(new THREE.Vector2(.001,L+rs[rs.length-1]*.7));return new THREE.LatheGeometry(pts,14)};
  const ball=(x,y,z)=>{const g=new THREE.SphereGeometry(1,16,12);g.scale(x,y,z);return g};
  this.seg={};this.ball={};
  const G={ua:lathe(LEN.ua*h,[.062,.068,.064,.054,.048]),fa:lathe((LEN.fa-.06)*h,[.048,.055,.05,.04,.034]),th:lathe(LEN.th*h,[.09,.1,.096,.083,.068,.06]),sh:lathe(LEN.sh*h,[.056,.068,.07,.056,.042,.036]),short:lathe(LEN.th*h*.52,[.097,.107,.105,.1])};
  for(const s of['l','r']){
   this.seg['ua'+s]=mesh(G.ua,sleeve);this.seg['fa'+s]=mesh(G.fa,skin);this.seg['th'+s]=mesh(G.th,leg);this.seg['sh'+s]=mesh(G.sh,leg);this.seg['st'+s]=mesh(G.short,suit);
   const hem=mesh(new THREE.TorusGeometry(.099*b,.009,6,18),trim,this.seg['st'+s],false);hem.rotation.x=Math.PI/2;hem.position.y=LEN.th*h*.51;
   this.ball['s'+s]=mesh(ball(.078*b,.078*b,.078*b),sleeve);this.ball['e'+s]=mesh(ball(.05*b,.05*b,.05*b),skin);
   this.ball['k'+s]=mesh(ball(.07*b,.07*b,.07*b),R.id==='x'?skin:dark);this.ball['h'+s]=mesh(ball(.102*b,.1*b,.105*b),suit);
   const hand=new THREE.Group();this.g.add(hand);const pm=mesh(ball(.042,.055,.026),skin,hand);pm.position.y=.03;const fi=mesh(ball(.036,.042,.024),skin,hand);fi.position.set(0,.078,.014);const th=mesh(ball(.015,.034,.015),skin,hand);th.position.set(s==='l'?.042:-.042,.035,.012);this['hand'+s]=hand;
   const ft=new THREE.Group();this.g.add(ft);const so=mesh(ball(.05,.045,.125),shoe,ft);so.position.set(0,-.028,.055);const an=mesh(ball(.047,.075,.052),shoe,ft);an.position.set(0,.025,0);const sl=mesh(new THREE.BoxGeometry(.085,.018,.22),mat('#ffffff'),ft,false);sl.position.set(0,-.066,.055);this['foot'+s]=ft}
  // torso: rings rebuilt each frame, with a painted singlet
  this.nr=11;this.ns=24;const n=(this.nr+1)*(this.ns+1),tg=this.tg=new THREE.BufferGeometry(),uv=[],ix=[];
  for(let i=0;i<=this.nr;i++)for(let j=0;j<=this.ns;j++){uv.push(j/this.ns,i/this.nr);if(i<this.nr&&j<this.ns){const a=i*(this.ns+1)+j,c=a+this.ns+1;ix.push(a,c,a+1,c,c+1,a+1)}}
  tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));tg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));tg.setIndex(ix);
  const tx=new THREE.CanvasTexture(paint(R));tx.anisotropy=4;this.torso=mesh(tg,new THREE.MeshToonMaterial({map:tx,gradientMap:GRAD}));this.torso.frustumCulled=false;this.torso.children[0].frustumCulled=false;
  this.neck=mesh(lathe(.13,[.062,.056,.055]),skin);
  // head
  const H=this.headG=new THREE.Group();this.g.add(H);
  mesh(ball(.093,.115,.105),skin,H);const jaw=mesh(ball(.07,.06,.078),skin,H);jaw.position.set(0,-.072,.022);
  const nose=mesh(ball(.016,.024,.022),skin,H,false);nose.position.set(0,-.012,.107);
  const mouth=mesh(ball(.028,.006,.01),dark,H,false);mouth.position.set(0,-.066,.096);
  for(const k of[-1,1]){const e=mesh(ball(.02,.014,.01),mat('#ffffff'),H,false);e.position.set(k*.036,.018,.096);e.rotation.z=k*.18;const pu=mesh(ball(.008,.009,.006),dark,H,false);pu.position.set(k*.034,.017,.105);
   const br=mesh(new THREE.BoxGeometry(.044,.01,.012),R.mask?mat(R.mask):hair,H,false);br.position.set(k*.037,.044,.1);br.rotation.z=R.ref?-k*.06:k*.22;
   if(!R.ref){const ear=mesh(new THREE.CylinderGeometry(.04,.045,.03,16),trim,H);ear.rotation.z=Math.PI/2;ear.position.set(k*.098,.0,0);const er=mesh(new THREE.CylinderGeometry(.02,.02,.034,12),suit,H,false);er.rotation.z=Math.PI/2;er.position.set(k*.101,0,0)}}
  if(R.mask){const g=new THREE.SphereGeometry(1,22,6,0,Math.PI*2,1.18,.48);g.scale(.097,.121,.109);mesh(g,mat(R.mask),H,false)}
  if(!R.ref)for(const z of[.045,-.03]){const st=mesh(new THREE.TorusGeometry(.106,.009,6,24,Math.PI),trim,H,false);st.position.set(0,.008,z*.6);st.scale.y=1.12}
  const cap=(t=1.05)=>{const g=new THREE.SphereGeometry(1,20,10,0,Math.PI*2,0,t);g.scale(.099,.123,.113);const c=mesh(g,hair,H,false);c.rotation.x=-.28;return c};
  if(R.hair!=='none')cap(R.hair==='beard'?.9:1.2);
  if(R.hair==='spikes')for(let i=0;i<5;i++){const c=mesh(new THREE.ConeGeometry(.032,.1,8),hair,H);c.position.set(0,.115-.018*Math.abs(i-1.5),.06-.042*i);c.rotation.x=.35-.4*i}
  if(R.hair==='beard'){const c=mesh(ball(.078,.07,.075),hair,H);c.position.set(0,-.095,.03);const m2=mesh(ball(.045,.014,.018),hair,H,false);m2.position.set(0,-.047,.1)}
  if(R.hair==='pony'){for(let i=0;i<4;i++){const c=mesh(ball(.034-.004*i,.045,.034-.004*i),hair,H,i<3);c.position.set(0,.06-.045*i,-.12-.022*i)}}
  if(R.hair==='bun'){const c=mesh(ball(.052,.05,.05),hair,H);c.position.set(0,.115,-.07)}
  if(R.hair==='flat'){const c=mesh(new THREE.BoxGeometry(.14,.05,.17),hair,H);c.position.set(0,.112,-.004)}
 }
 apply(w){
  const h=this.R.h,b=this.R.b,J=this.J=solve(w,h),Y=new V3(0,1,0),put=(m,a,c)=>{m.position.copy(a);m.quaternion.setFromUnitVectors(Y,c.clone().sub(a).normalize())};
  for(const s of['l','r']){
   put(this.seg['ua'+s],J['s'+s],J['e'+s]);put(this.seg['fa'+s],J['e'+s],J['w'+s]);put(this.seg['th'+s],J['h'+s],J['k'+s]);put(this.seg['st'+s],J['h'+s],J['k'+s]);put(this.seg['sh'+s],J['k'+s],J['a'+s]);
   for(const k of['s','e','k','h'])this.ball[k+s].position.copy(J[k+s]);
   const fa=J['w'+s].clone().sub(J['e'+s]).normalize(),hd=this['hand'+s];hd.position.copy(J['w'+s]).addScaledVector(fa,-.07);basis(hd,fa,J.f.clone().multiplyScalar(.6).addScaledVector(J.r,s==='l'?.8:-.8));
   const sh=J['a'+s].clone().sub(J['k'+s]).normalize(),ft=this['foot'+s];ft.position.copy(J['a'+s]);
   const lying=Math.abs(sh.y)<.55&&J['a'+s].y<.2;let dir;
   if(lying){const face=J['kp'+s].y>.2?new V3(0,1,0):new V3(0,-.35,0);dir=sh.clone().multiplyScalar(face.y>0?.15:.9).add(face);basis(ft,sh.clone().multiplyScalar(-1).addScaledVector(face,.2),dir)}
   else{dir=J['kp'+s].clone();dir.addScaledVector(sh,-dir.dot(sh));if(J['a'+s].y<.13)dir.y=0;basis(ft,J['a'+s].y<.13?Y:sh.clone().negate(),dir)}
  }
  const nr=this.nr,ns=this.ns,pos=this.tg.attributes.position,bend=Math.max(-.02,Math.min(.07,.02+.05*(1-Math.abs(J.u.y))));
  const wd=[.05,.12,.142,.136,.13,.138,.155,.172,.178,.165,.115,.05],dp=[.04,.1,.112,.1,.094,.1,.112,.118,.112,.098,.076,.045];let k=0;
  for(let i=0;i<=nr;i++){const q=i/nr,al=-.09+q*(LEN.tor*h+.1),off=-bend*Math.sin(Math.PI*Math.min(1,Math.max(0,q)));
   for(let j=0;j<=ns;j++){const a=(j/ns-.5)*Math.PI*2,sx=Math.sin(a),cz=Math.cos(a),W1=wd[i]*b*sx*(1+.06*Math.abs(sx)),D=dp[i]*b*cz+off+(cz>0&&i>5&&i<10?.012*Math.abs(Math.sin(a*2)):0);
    pos.setXYZ(k++,J.p.x+J.u.x*al+J.r.x*W1+J.f.x*D,J.p.y+J.u.y*al+J.r.y*W1+J.f.y*D,J.p.z+J.u.z*al+J.r.z*W1+J.f.z*D)}}
  pos.needsUpdate=true;this.tg.computeVertexNormals();
  put(this.neck,J.c.clone().addScaledVector(J.u,-.02),J.head);
  this.headG.position.copy(J.head);const look=J.f.clone().multiplyScalar(1);if(Math.abs(J.u.y)<.75&&J.f.y<-.4)look.addScaledVector(J.u,1.1);basis(this.headG,J.hd.clone().addScaledVector(look,-.25),look);
  this.bal=balance(J)}
}
// orient object so local +Y = up, +Z towards fwd
const _m=new THREE.Matrix4?new THREE.Matrix4():0;
function basis(o,up,fwd){const y=up.clone().normalize(),z=fwd.clone().addScaledVector(y,-fwd.dot(y));if(z.lengthSq()<1e-5)z.set(y.y,-y.x,.01);z.normalize();const x=new V3().crossVectors(y,z);_m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(_m)}
function paint(R){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),X=q=>q*1024,Yy=q=>(1-q)*512;
 if(R.ref){g.fillStyle='#f4f4f6';g.fillRect(0,0,1024,512);g.fillStyle='#17171c';for(let i=0;i<16;i++)g.fillRect(i*64+16,0,32,512);g.fillRect(0,0,1024,26);return c}
 g.fillStyle=R.skin;g.fillRect(0,0,1024,512);g.fillStyle=R.suit;g.fillRect(0,Yy(.62),1024,512);
 // straps: front centre u=.5, back centre u=0/1
 const strap=(cx,neck,w)=>{g.fillStyle=R.suit;g.beginPath();g.moveTo(X(cx-w),Yy(.62));g.quadraticCurveTo(X(cx-w*.72),Yy(.74),X(cx-w*.8),Yy(1));g.lineTo(X(cx-neck),Yy(1));g.quadraticCurveTo(X(cx-neck),Yy(.8),X(cx),Yy(.77));g.quadraticCurveTo(X(cx+neck),Yy(.8),X(cx+neck),Yy(1));g.lineTo(X(cx+w*.8),Yy(1));g.quadraticCurveTo(X(cx+w*.72),Yy(.74),X(cx+w),Yy(.62));g.fill();g.strokeStyle=R.trim;g.lineWidth=9;g.stroke()};
 strap(.5,.075,.19);strap(0,.06,.17);strap(1,.06,.17);
 for(const s of[.25,.75]){g.fillStyle=R.side;g.beginPath();g.moveTo(X(s-.05),Yy(0));g.lineTo(X(s-.022),Yy(.62));g.lineTo(X(s+.022),Yy(.62));g.lineTo(X(s+.05),Yy(0));g.fill();
  if(R.stripes)for(const k of[-1,1])for(let i=0;i<4;i++){const y=.1+i*.14;g.fillStyle=i%2?R.trim:R.side;g.beginPath();g.moveTo(X(s+k*.03),Yy(y+.05));g.quadraticCurveTo(X(s+k*.08),Yy(y+.05),X(s+k*.125),Yy(y-.03));g.quadraticCurveTo(X(s+k*.07),Yy(y),X(s+k*.03),Yy(y-.01));g.fill()}}
 g.save();g.translate(512,Yy(.6));g.scale(-1,1);g.fillStyle=R.trim;g.textAlign='center';g.textBaseline='middle';g.font='800 '+(R.mark.length>4?70:R.mark.length>3?82:98)+'px "Barlow Condensed","Arial Narrow",sans-serif';g.fillText(R.mark,0,0);
 g.restore();return c}

const GRAD=(()=>{const t=new THREE.DataTexture(new Uint8Array([120,120,120,190,190,190,255,255,255]),3,1,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const INK=new THREE.MeshBasicMaterial({color:'#160f1c',side:THREE.BackSide});
INK.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*0.0065;')};

class Stage{
 constructor(el){
  this.el=el;const R=this.R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;el.prepend(R.domElement);
  const S=this.S=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(32,1,.1,60);
  S.add(new THREE.HemisphereLight('#ffffff','#8899dd',.62));const L=this.L=new THREE.DirectionalLight('#fff6e6',.75);L.position.set(2.4,5.5,3.2);L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:1,far:12});L.shadow.bias=-.0015;S.add(L,L.target);
  // mat
  this.mark='AHS';
  const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),mat=()=>{g.fillStyle='#b4bfdd';g.fillRect(0,0,1024,1024);g.strokeStyle='rgba(20,40,120,.10)';g.lineWidth=3;for(const q of[256,512,768]){g.beginPath();g.moveTo(q,0);g.lineTo(q,1024);g.stroke()}
   g.strokeStyle='#1f45c4';g.lineWidth=20;g.beginPath();g.arc(512,512,452,0,7);g.stroke();g.lineWidth=11;g.beginPath();g.arc(512,512,158,0,7);g.stroke();
   g.fillStyle='rgba(31,69,196,.30)';g.textAlign='center';g.textBaseline='middle';g.font='800 150px "Barlow Condensed","Arial Narrow",sans-serif';g.fillText(this.mark,512,520);
   g.lineWidth=6;g.strokeStyle='#d4202f';g.strokeRect(478,490,68,44)};mat();
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;this.setMark=k=>{if(k===this.mark)return;this.mark=k;mat();t.needsUpdate=true;this.dirty=1};const m=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,.1,72),[new THREE.MeshLambertMaterial({color:'#16338f'}),new THREE.MeshLambertMaterial({map:t}),new THREE.MeshLambertMaterial({color:'#16338f'})]);m.position.y=-.05;m.receiveShadow=true;S.add(m);
  document.fonts?.load('800 60px "Barlow Condensed"').then(()=>{mat();t.needsUpdate=true;for(const f of this.F)f.set(f.sc,f.id);this.dirty=1}).catch(()=>{});
  this.F=[new Fighter(S,'analy','dropwire'),new Fighter(S,'petaluma','tidewall')];
  // balance overlay
  this.B=[0,1].map(()=>{const g=new THREE.Group();S.add(g);const hull=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({transparent:true,opacity:.5,side:2,depthWrite:false})),edge=new THREE.LineLoop(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#10205c'}));
   const dot=new THREE.Mesh(new THREE.CircleGeometry(.055,24),new THREE.MeshBasicMaterial({color:'#fff'}));dot.rotation.x=-Math.PI/2;const rod=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,1,6),new THREE.MeshBasicMaterial({color:'#fff',depthTest:false,transparent:true})),com=new THREE.Mesh(new THREE.SphereGeometry(.04,14,10),new THREE.MeshBasicMaterial({color:'#fff',depthTest:false,transparent:true}));rod.renderOrder=5;com.renderOrder=7;const rim=new THREE.Mesh(new THREE.SphereGeometry(.052,14,10),new THREE.MeshBasicMaterial({color:'#10205c',depthTest:false,transparent:true}));rim.renderOrder=6;com.add(rim);
   g.add(hull,edge,dot,rod,com);return{g,hull,edge,dot,rod,com}});
  this.showB=true;this.yaw=.42;this.pit=.27;this.dist=1;this.tgt=new V3(0,.6,0);this.cur=null;this.q=[];this.t=0;this.speed=1;this.play=false;this.ptr=new Map();
  const cv=R.domElement;cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);this.ptr.set(e.pointerId,[e.clientX,e.clientY])});
  cv.addEventListener('pointermove',e=>{const o=this.ptr.get(e.pointerId);if(!o)return;const ps=[...this.ptr.values()];if(ps.length===2){const a=ps[0],b=ps[1],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);o[0]=e.clientX;o[1]=e.clientY;const d1=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d1>10)this.zoom(d0/d1)}
   else{this.yaw-=(e.clientX-o[0])*.008;this.pit=Math.max(.04,Math.min(1.45,this.pit+(e.clientY-o[1])*.006));o[0]=e.clientX;o[1]=e.clientY}this.dirty=1});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>this.ptr.delete(e.pointerId));
  cv.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY>0?1.08:.93)},{passive:false});
  this.ro=new ResizeObserver(()=>this.size());this.ro.observe(el);this.size();this.last=performance.now();
  if(!window.NOLOOP){const loop=n=>{requestAnimationFrame(loop);this.tick(Math.min(.05,(n-this.last)/1000));this.last=n};requestAnimationFrame(loop)}
 }
 zoom(k){this.dist=Math.max(.55,Math.min(1.8,this.dist*k));this.dirty=1}
 size(){const w=this.el.clientWidth||300,h=this.el.clientHeight||300;this.R.setSize(w,h);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.dirty=1}
 // Fit a pose pair onto where the wrestlers are now, so they never teleport.
 fit(pr,ref){const K=['p','c','hl','hr','fl','fr'],a=[],b=[];for(const i of[0,1])for(const k of K){a.push(pr[i][k]);b.push(ref[i][k])}
  const n=a.length,ma=[0,0],mb=[0,0];a.forEach((q,i)=>{ma[0]+=q[0]/n;ma[1]+=q[2]/n;mb[0]+=b[i][0]/n;mb[1]+=b[i][2]/n});let s=0,c=0;
  a.forEach((q,i)=>{const x=q[0]-ma[0],z=q[2]-ma[1],X=b[i][0]-mb[0],Z=b[i][2]-mb[1];c+=x*X+z*Z;s+=x*Z-z*X});const t=Math.atan2(s,c),C=Math.cos(t),D=Math.sin(t);
  const r=Math.hypot(...mb),k=r>1.1?1.1/r:.96;return{t,C,D,ma,mb:[mb[0]*k,mb[1]*k]}}
 xf(w,F){const o={};for(const k in w){const q=w[k],dir='f kl kr el er hd'.split(' ').includes(k),x=q[0]-(dir?0:F.ma[0]),z=q[2]-(dir?0:F.ma[1]);o[k]=[F.C*x-F.D*z+(dir?0:F.mb[0]),q[1],F.D*x+F.C*z+(dir?0:F.mb[1])]}return o}
 // seq: [[pose, seconds, caption]], roles [index of A, index of B]
 load(seq,roles,{fresh=false,onStep,onEnd,play=true}={}){
  let ref=fresh?null:this.cur;this.keys=[];let t=0;if(ref)this.keys.push({t:0,w:ref,cap:null,i:-1});
  seq.forEach(([k,d,cap],i)=>{const p=pair(k),pr=roles[0]===0?[p[0],p[1]]:[p[1],p[0]];let w=pr;if(ref){const F=this.fit(pr,ref);w=pr.map(q=>this.xf(q,F))}
   if(ref)t+=.42;this.keys.push({t,w,cap,i});t+=d*.9;this.keys.push({t,w,cap,i});ref=w});
  this.len=t;this.t=0;this.play=play;this.onStep=onStep;this.onEnd=onEnd;this.stepI=null;this.ended=false;this.pose();this.dirty=1}
 seek(t){this.t=Math.max(0,Math.min(this.len,t));this.pose();this.dirty=1}
 pose(){const K=this.keys;if(!K)return;let i=0;while(i<K.length-2&&K[i+1].t<=this.t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],s=b.t>a.t?Math.min(1,Math.max(0,(this.t-a.t)/(b.t-a.t))):1,e=s*s*(3-2*s);
  this.cur=[0,1].map(k=>lerpW(a.w[k],b.w[k],e));const st=s>.35?b.i:a.i;if(st!==this.stepI&&st>=0){this.stepI=st;this.onStep&&this.onStep(st,(s>.35?b:a).cap)}}
 tick(dt){
  if(this.md==='ref'){this.dirty=0;return this.drawRef(dt)}
  if(this.play&&this.keys){this.t+=dt*this.speed;if(this.t>=this.len){this.t=this.len;this.play=false;this.pose();if(!this.ended){this.ended=true;this.onEnd&&this.onEnd()}}else this.pose();this.dirty=1}
  this.br=(this.br||0)+dt;if(!this.cur)return;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(!this.dirty&&calm)return;this.dirty=0;this.draw(calm?0:Math.sin(this.br*3)*.006)}
 draw(br=0){
  this.F.forEach((f,i)=>{const w={...this.cur[i]};w.p=[w.p[0],w.p[1]+br*(i?1:-1)*.6,w.p[2]];w.c=[w.c[0],w.c[1]+br*(i?1:-1),w.c[2]];f.apply(w)});this.F.forEach((f,i)=>{const o=this.F[1-i].bal,m=f.bal.m;f.lean=f.bal.d<0&&o.m.y<.52&&m.y>o.m.y+.02&&Math.hypot(m.x-o.m.x,m.z-o.m.z)<.95;this.bal(i,f.bal,f.lean)});
  const a=this.F[0].J,b=this.F[1].J,mid=new V3().add(a.p).add(b.p).add(a.c).add(b.c).multiplyScalar(.25);mid.y=Math.max(.38,Math.min(.68,mid.y*.8));this.tgt.lerp(mid,this.snapCam?1:.12);this.snapCam=0;
  const asp=this.cam.aspect,D=(asp<1.15?5.1/Math.max(.62,asp*.9):4.5)*this.dist*.95,c=Math.cos(this.pit);
  this.cam.position.set(this.tgt.x+D*c*Math.sin(this.yaw),this.tgt.y+D*Math.sin(this.pit),this.tgt.z+D*c*Math.cos(this.yaw));this.cam.lookAt(this.tgt);
  this.L.position.set(this.tgt.x+2.2,5.5,this.tgt.z+3);this.L.target.position.copy(this.tgt);this.R.render(this.S,this.cam)}
 bal(i,b,lean){const o=this.B[i];o.g.visible=this.showB;if(!this.showB)return;const bad=b.d<0,col=new THREE.Color(i?this.F[1].R.suit:this.F[0].R.suit),y=.008+i*.006,H=b.hull;
  const pos=[];for(let k=1;k<H.length-1;k++)for(const q of[H[0],H[k],H[k+1]])pos.push(q[0],y,q[1]);
  o.hull.geometry.dispose();o.hull.geometry=new THREE.BufferGeometry();o.hull.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.hull.material.color=col;
  o.edge.geometry.dispose();o.edge.geometry=new THREE.BufferGeometry();o.edge.geometry.setAttribute('position',new THREE.Float32BufferAttribute(H.flatMap(q=>[q[0],y+.002,q[1]]),3));
  const c=lean?'#ffb400':bad?'#ff2f1f':'#ffffff';for(const k of['dot','rod','com'])o[k].material.color.set(c==='#ffffff'&&k!=='com'?'#10205c':c);o.dot.position.set(b.m.x,y+.006,b.m.z);o.com.position.copy(b.m);o.rod.position.set(b.m.x,b.m.y/2,b.m.z);o.rod.scale.y=b.m.y}
}
