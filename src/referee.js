// ---- Referee and hand signals ------------------------------------------------
// Red wristband on the left, green on the right. The raised arm shows who scored.
const REF={ref:1,h:1.02,b:1,skin:'#c98d62',hair:'short',hairC:'#2a1a12',suit:'#17171c',trim:'#17171c'};
// Which digits are out: index, middle, ring, little, thumb. Thumb: 0 tucked, 1 out, 2 straight up from a fist.
const HANDS={one:[1,0,0,0,0],two:[1,1,0,0,0],three:[1,1,1,0,0],four:[1,1,1,1,0],open:[1,1,1,1,1],fist:[0,0,0,0,0],thumb:[0,0,0,0,2],ok:'ok',cee:'cee'};
class Referee extends Fighter{
 constructor(scene){super(scene,'ref','ref');this.g.visible=false}
 set(){super.set('ref','ref',REF);const {mesh,skin}=this.kit;this.hand={};
  const ell=(x,y,z)=>{const g=new THREE.SphereGeometry(1,12,10);g.scale(x,y,z);return g},add=(g,x,y,z,to,rz=0,rx=0)=>{const m=mesh(g,skin,to);m.position.set(x,y,z);m.rotation.set(rx,0,rz);return m};
  for(const s of['l','r']){
   this['hand'+s].visible=false;const G=new THREE.Group(),t=s==='r'?1:-1;this.g.add(G);G.scale.setScalar(1.6);
   add(ell(.04,.046,.018),0,.04,0,G);const part=n=>{const p=new THREE.Group();G.add(p);return this.hand[s+n]=p};
   [[.027,.043],[.009,.048],[-.009,.045],[-.027,.036]].forEach(([x,L],i)=>{add(ell(.0098,L,.0098),x*t*1.12,.08+L*.8,0,part('out'+i),-x*t*3);add(ell(.0112,.017,.02),x*t,.084,.014,part('in'+i))});
   add(ell(.0105,.03,.011),-.004*t,.05,.026,part('th0'),t*1.15);add(ell(.011,.036,.011),.052*t,.052,.006,part('th1'),-t*.75);add(ell(.012,.036,.012),.055*t,.05,.006,part('th2'),t*1.571);
   const ok=part('ok'),ring=mesh(new THREE.TorusGeometry(.024,.0095,8,20),skin,ok);ring.position.set(.044*t,.088,.012);
   const c=part('cee');for(let i=0;i<=12;i++){const a=3.45-i*.26;for(const x of[-.018,0,.018])add(ell(.0105,.0125,.0125),x,.098+.042*Math.sin(a),.05+.05*Math.cos(a),c)}
   for(let i=0;i<=5;i++){const a=3.5+i*.27;add(ell(.0115,.0125,.0125),0,.075+.042*Math.sin(a),.05+.05*Math.cos(a),c)}
   const band=mesh(new THREE.CylinderGeometry(.049,.047,.06,18),new THREE.MeshToonMaterial({color:s==='l'?'#e01f2f':'#16a34a',gradientMap:GRAD}),this.seg['fa'+s]);band.position.y=.17;
   this.hand[s]=G}
 }
 shape(s,n){const d=HANDS[n],h=this.hand,ok=d==='ok',cee=d==='cee',v=ok?[0,1,1,1,9]:cee?null:d;
  for(let i=0;i<4;i++){h[s+'out'+i].visible=!!(v&&v[i]);h[s+'in'+i].visible=!!(v&&!v[i]&&!(ok&&i===0))}
  for(const k of[0,1,2])h[s+'th'+k].visible=!!(v&&v[4]===k);h[s+'ok'].visible=ok;h[s+'cee'].visible=cee}
 // k: body points plus L and R hands {at, up, palm, hand, turn}
 show(k,t){this.apply({...k,hl:k.L.at,hr:k.R.at});
  for(const [s,H]of[['l',k.L],['r',k.R]]){const G=this.hand[s],a=H.turn?Math.sin(t*2.2)*.5:0,q=H.palm,p=[q[0]*Math.cos(a)+q[2]*Math.sin(a),q[1],q[2]*Math.cos(a)-q[0]*Math.sin(a)];
   const w=this.J['w'+s];G.position.copy(w).addScaledVector(w.clone().sub(this.J['e'+s]).normalize(),-.055);basis(G,v(H.up),v(p));this.shape(s,H.hand)}}
}
// Lowest, highest and widest points that matter in a pose. An arm hanging at the side doesn't count.
const refBox=k=>{const kn=k.p[1]<.7,H=[k.L,k.R].filter(h=>kn||h.at[1]>1.05),tip=h=>h.at[1]+h.up[1]*.27,top=kn?1.12:1.9;
 return[Math.min(kn?-.04:1.3,...H.map(h=>Math.min(h.at[1],tip(h))-.1)),Math.max(top,...H.map(h=>Math.max(h.at[1],tip(h))+.03)),Math.max(.36,...H.map(h=>Math.max(Math.abs(h.at[0]),Math.abs(h.at[0]+h.up[0]*.27))+.08))]};
const mixH=(a,b,t)=>({at:lerp3(a.at,b.at,t),up:lerp3(a.up,b.up,t),palm:lerp3(a.palm,b.palm,t),hand:t<.45?a.hand:b.hand,turn:t>=1&&b.turn});
const mixK=(a,b,t)=>{const o={L:mixH(a.L,b.L,t),R:mixH(a.R,b.R,t)};for(const k of['p','c','f','fl','fr','el','er','kl','kr','hd'])o[k]=a[k]&&b[k]?lerp3(a[k],b[k],t):t<.5?a[k]:b[k];for(const k in o)if(!o[k])delete o[k];return o};
// Poses are written for the right arm (green). Red mirrors them.
const RS={p:[0,.97,0],c:[0,1.47,.01],f:[0,0,1],fl:[.17,.08,.02],fr:[-.17,.08,.02],hd:[0,1,.06]};
const down=x=>({at:[x*.27,.95,.06],up:[0,-1,.05],palm:[-x,0,.2],hand:'open'}),stand=(R,L,o={})=>({...RS,el:[.7,-.5,-.5],er:[-.7,-.5,-.5],R:R||down(-1),L:L||down(1),...o});
const high=(hand,turn=1)=>stand({at:[-.3,1.95,.1],up:[-.04,1,0],palm:[0,0,1],hand,turn},null,{er:[-1,.1,-.3]});
const kneel=y=>({p:[.05,.42,-.25],c:[-.02,.72,.14],f:[0,-.7,.7],fl:[.2,.07,-.62],fr:[-.16,.07,-.62],kl:[0,-.6,1],kr:[0,-.6,1],hd:[0,.75,.65],el:[1,0,-.3],er:[-1,.4,-.2],R:{at:[-.26,y,.5],up:[0,y>.2?.25:-.12,1],palm:[0,-1,0],hand:'open'},L:{at:[.26,.1,.42],up:[0,-.2,1],palm:[0,-1,0],hand:'open'}});
const chest=stand({at:[-.02,1.32,.34],up:[1,.15,.1],palm:[0,0,-1],hand:'open'}),swipe=stand({at:[-.5,1.66,.26],up:[-.7,.72,.1],palm:[0,.1,1],hand:'open'});
const far=stand({at:[.03,1.42,.25],up:[1,.25,-.1],palm:[0,0,-1],hand:'open'});
const flipK=k=>{const m=q=>q&&[-q[0],q[1],q[2]],H=h=>({...h,at:m(h.at),up:m(h.up),palm:m(h.palm)}),o={...k,L:H(k.R),R:H(k.L)};for(const n of['p','c','f','hd'])if(k[n])o[n]=m(k[n]);for(const [a,b]of[['fl','fr'],['el','er'],['kl','kr']]){o[a]=m(k[b]);o[b]=m(k[a]);if(!o[a])delete o[a];if(!o[b])delete o[b]}return o};
const SIGNAL={ // [pose, seconds, caption]
 takedown:[[high('three'),9,'Three fingers, arm high overhead. Takedown, 3 points.']],
 reversal:[[high('two'),9,'Two fingers, arm high overhead. Reversal, 2 points.']],
 escape:[[high('one'),9,'One finger, arm high overhead. Escape, 1 point.']],
 near2:[[chest,.35,'The arm swings out from the chest once for each second.'],[swipe,.5,null],[chest,.35,null],[swipe,.6,null],[high('two'),2.4,'Two seconds: two fingers.'],[far,9,'Then the hand comes across to the far shoulder. Near fall.']],
 near3:[[chest,.35,'The arm swings out from the chest once for each second.'],[swipe,.5,null],[chest,.35,null],[swipe,.5,null],[chest,.35,null],[swipe,.6,null],[high('ok'),2.6,'Three seconds: three fingers, shaped like an OK sign.'],[far,9,'Then the hand comes across to the far shoulder. Near fall.']],
 near4:[[chest,.35,'The arm swings out from the chest once for each second.'],[swipe,.5,null],[chest,.35,null],[swipe,.5,null],[chest,.35,null],[swipe,.5,null],[chest,.35,null],[swipe,.6,null],[high('four'),2.4,'Four seconds: four fingers.'],[far,9,'Then the hand comes across to the far shoulder. Near fall.']],
 fall:[[kneel(.42),.9,'The referee gets down low to see both shoulders.'],[kneel(.07),9,'A slap on the mat. That is a pin, and the match is over.']],
 stalling:[[stand({at:[-.4,1.62,.14],up:[.05,1,0],palm:[.4,0,1],hand:'fist'},null,{er:[-1,-.6,-.1]}),9,'A raised fist on the side of the wrestler who is stalling.']],
 locked:[[stand({at:[-.1,1.24,.34],up:[1,.1,0],palm:[0,0,-1],hand:'fist'},{at:[.1,1.27,.36],up:[-1,.1,0],palm:[0,0,-1],hand:'fist'}),2.6,'Hands clasped together in front.'],[high('one'),9,'Then one finger: 1 point to the other wrestler.']],
 illegal:[[high('one'),9,'After the illegal hold signal, one finger: 1 point to the other wrestler.']],
 caution:[[stand({at:[-.36,1.6,.2],up:[0,1,0],palm:[1,0,0],hand:'cee'},null,{er:[-1,-.6,-.1]}),9,'A hand in the shape of a C, on the side of the wrestler who moved early.']],
 stalemate:[[stand({at:[-.12,1.3,.2],up:[1,0,.05],palm:[0,0,-1],hand:'thumb'},{at:[.12,1.3,.2],up:[-1,0,.05],palm:[0,0,-1],hand:'thumb'}),9,'Both fists together at the chest, thumbs up. No points.']]
};
// What the wrestlers do, before the referee signals it: poses, and who is listed first (0 is the scorer).
const ACTION={takedown:[['neutral','dl1','dl2','dl3','dl4','top'],0],reversal:[['top','sw1','sw2','top~'],1],escape:[['top','su1','su2','su3','neutral'],1],near2:[['flat','hn1','hn2','pin'],0],near3:[['flat','hn1','hn2','pin'],0],near4:[['flat','hn1','hn2','pin'],0],fall:[['cr1','cr2','cr3'],0]};
Object.assign(Stage.prototype,{
 signal(id,red,onCap){if(!this.ref)this.ref=new Referee(this.S);const s=SIGNAL[id].map(([k,d,c])=>[red?flipK(k):k,d,c]);this.sig={s,i:0,t:0,from:this.sigK||stand(),onCap};this.play=false;this.mode('ref');onCap(s[0][2])},
 mode(m){if(this.md===m)return;this.md=m;const r=m==='ref';for(const f of this.F)f.g.visible=!r;for(const b of this.B)b.g.visible=!r&&this.showB;if(this.ref)this.ref.g.visible=r;if(r){this.yaw=0;this.pit=.04;this.dist=1}else{this.yaw=.42;this.pit=.27;this.dist=1;this.snapCam=1;this.sigK=null}this.dirty=1},
 drawRef(dt){const g=this.sig,[k,d]=g.s[g.i],T=.38;g.t+=dt;this.sigT=(this.sigT||0)+dt;const u=Math.min(1,g.t/T);this.sigK=mixK(g.from,k,u*u*(3-2*u));
  if(g.t>T+d&&g.i<g.s.length-1){g.from=this.sigK;g.i++;g.t=0;if(g.s[g.i][2])g.onCap(g.s[g.i][2])}
  this.ref.show(this.sigK,matchMedia('(prefers-reduced-motion:reduce)').matches?0:this.sigT);
  // Fit the head and the signaling hands into the space above the caption.
  const B=g.s.length>2?g.s.map(x=>x[0]):[k],box=B.map(refBox),lo=Math.min(...box.map(b=>b[0])),hi=Math.max(...box.map(b=>b[1])),wide=Math.max(...box.map(b=>b[2])),low=k.p[1]<.7;
  const h=this.el.clientHeight,w=this.el.clientWidth,cp=this.el.querySelector('#cap'),free=Math.max(h*.4,(cp&&cp.offsetHeight?cp.getBoundingClientRect().top-this.el.getBoundingClientRect().top:h)-18),tan=2*Math.tan(this.cam.fov*Math.PI/360);
  const D=Math.max(1.35,(hi-lo)*h/free/tan,wide*2/(tan*this.cam.aspect))*this.dist+(low?.35:.12),y=(hi+lo)/2-(h/2-10-free/2)*D*tan/h;
  const near=(a,b)=>a===undefined?b:a+(b-a)*.14;this.refY=near(this.refY,y);this.refD=near(this.refD,D);const e=low?Math.max(this.pit,.22):this.pit;
  this.cam.position.set(this.refD*Math.cos(e)*Math.sin(this.yaw),this.refY+this.refD*Math.sin(e),this.refD*Math.cos(e)*Math.cos(this.yaw));this.cam.lookAt(0,this.refY,0);
  this.L.position.set(1.6,4.5,3.4);this.L.target.position.set(0,1,0);this.R.render(this.S,this.cam)}
});
