// ---- Match engine --------------------------------------------------------
// Folkstyle scoring under NFHS rules: takedown 3, reversal 2, escape 1,
// near fall 2/3/4 for 2/3/4 seconds, technical fall at 15.
const SK={set:'Setups',shot:'Leg attacks',spr:'Takedown defense',top:'Top',bot:'Bottom',str:'Strength',gas:'Conditioning'};
const sig=x=>1/(1+Math.exp(-x));
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// base: log-odds between equal wrestlers. su: bonus with a setup, no: penalty without one.
// ctr: chance that a miss gives the other wrestler a score.
const E={
 fake:{name:'Level-change fake',pos:['neutral'],sk:'set',df:'spr',base:.45,t:9,cost:2,kind:'setup'},
 tie:{name:'Win the tie-up',pos:['neutral'],sk:'set',df:'set',base:.3,str:.5,t:10,cost:2.5,kind:'setup'},
 double:{name:'Double leg',pos:['neutral','tie'],sk:'shot',df:'spr',base:-.35,su:.65,no:-.6,t:14,cost:7,ctr:.34,kind:'td'},
 single:{name:'Single leg',pos:['neutral','tie'],sk:'shot',df:'spr',base:-.25,su:.5,no:-.45,t:18,cost:7,ctr:.2,kind:'td'},
 snap:{name:'Snap down, go behind',pos:['tie'],sk:'set',df:'spr',base:-.35,su:.35,no:-.3,str:.4,t:15,cost:5,ctr:.1,kind:'td'},
 drag:{name:'Arm drag',pos:['tie'],sk:'set',df:'set',base:-.45,su:.4,no:-.3,t:13,cost:4,ctr:.09,kind:'td'},
 fireman:{name:'Fireman’s carry',pos:['tie'],sk:'shot',df:'spr',base:-.5,su:.45,no:-.35,str:.4,t:13,cost:7,ctr:.24,kind:'td'},
 throw:{name:'Head-and-arm throw',pos:['tie'],sk:'str',df:'spr',base:-1,su:.3,no:-.2,str:.6,t:12,cost:9,ctr:.58,kind:'td'},
 circle:{name:'Circle and breathe',pos:['neutral','tie'],t:15,cost:-7,kind:'rest'},
 breakdown:{name:'Chop breakdown',pos:['top'],sk:'top',df:'bot',base:0,str:.5,t:14,cost:4,kind:'top'},
 half:{name:'Half nelson',pos:['top','flat'],sk:'top',df:'bot',base:-1.05,str:.5,t:22,cost:7,ctr:.1,kind:'turn'},
 cradle:{name:'Near-side cradle',pos:['top','flat'],sk:'top',df:'bot',base:-1.5,su:.8,no:0,str:.3,t:18,cost:7,ctr:.17,kind:'turn'},
 ride:{name:'Ride and wear down',pos:['top','flat'],sk:'top',df:'bot',base:.7,t:20,cost:2,kind:'ride'},
 cut:{name:'Let them up (give 1)',pos:['top','flat'],t:4,cost:0,kind:'cut'},
 hands:{name:'Win hand control',pos:['bot','under'],sk:'bot',df:'top',base:.35,t:9,cost:2,kind:'setup'},
 base:{name:'Build back to base',pos:['under'],sk:'bot',df:'top',base:.55,str:.3,t:11,cost:4,kind:'bot'},
 standup:{name:'Stand-up',pos:['bot','under'],sk:'bot',df:'top',base:.45,su:.6,no:-.35,t:14,cost:6,ctr:0,kind:'esc'},
 sitout:{name:'Sit-out and turn in',pos:['bot','under'],sk:'bot',df:'top',base:.15,su:.45,no:-.25,t:13,cost:5,ctr:.12,kind:'esc'},
 switch:{name:'Switch',pos:['bot','under'],sk:'bot',df:'top',base:-.6,su:.45,no:-.2,t:13,cost:6,ctr:0,kind:'rev'}
};
class Match{
 constructor(a,b,o={}){this.w=[a,b];this.r=o.rng||Math.random;this.len=o.len||120;this.score=[0,0];this.en=[o.e0??100,o.e1??100];
  this.stall=[0,0];this.setup=[0,0];this.last=[null,null];this.rep=[0,0];this.period=1;this.clock=this.len;this.pos='neutral';this.ctl=-1;this.flat=false;this.knee=false;
  this.first=-1;this.coin=this.r()<.5?0:1;this.need='go';this.src=[{},{}];this.over=null;this.log=[]}
 place(i){return this.pos!=='mat'?this.pos:this.ctl===i?(this.flat?'flat':'top'):(this.flat?'under':'bot')}
 options(i){const p=this.place(i);return Object.keys(E).filter(k=>E[k].pos.includes(p))}
 chance(i,id,resp=0){
  const m=E[id],j=1-i,a=this.w[i],d=this.w[j],F=[];if(!m.sk)return{p:1,F};
  const add=(n,v)=>{if(Math.abs(v)>.04)F.push([n,v])};
  add(`${SK[m.sk]} vs ${SK[m.df].toLowerCase()}`,(a.s[m.sk]-d.s[m.df])/22);
  if(m.str)add('Strength gap',m.str*(a.s.str-d.s.str)/28);
  if(m.su!==undefined){
   if(id==='cradle')add('Their knee is up near their head',this.knee?m.su:0);
   else add(this.setup[i]?'You set it up first':'No setup, they saw it coming',this.setup[i]?m.su:m.no)}
  if(this.setup[j]&&m.kind==='td')add('They hold inside position',-.25);
  add('Energy gap',(this.en[i]-this.en[j])/45);
  if(this.en[i]<45)add('You are gassed',(this.en[i]-45)/45);
  if(this.rep[i]>0&&this.last[i]===id)add('Same move again',-.3*Math.min(3,this.rep[i]));
  if(id==='half')add(this.flat?'They are flat, no base to post on':'They still have a base',this.flat?.35:-1.1);
  if(id==='cradle'&&this.flat)add('Flat and stretched out, knee is too far away',-.8);
  if(this.place(i)==='under'&&id!=='base'&&id!=='hands')add('You are flat on your belly',-1.1);
  if(d.plan?.attack==='counter'&&m.kind==='td')add('They sit back and wait to counter',-.3);
  if(resp)add('Their reaction',resp);
  let L=m.base;for(const f of F)L+=f[1];
  const p=Math.min(.95,Math.max(.03,sig(L)));
  // turn log-odds into percentage points for display
  let c=m.base,out=[];for(const f of F){const q=sig(c);c+=f[1];out.push([f[0],Math.round((sig(c)-q)*100)])}
  return{p,F:out,even:Math.round(sig(m.base)*100)}
 }
 pts(i,n,why){this.score[i]+=n;this.src[i][why]=(this.src[i][why]||0)+n;if(this.first<0)this.first=i;return[i,n,why]}
 nearfall(i,pinP,ev){const r=this.r;if(r()<pinP){ev.nf=1;ev.fall=1;this.over={w:i,how:'Fall'};return}
  const s=r()<.38?2:r()<.55?3:4;ev.nf=s;ev.pts.push(this.pts(i,s,'Near fall'));this.flat=true}
 call(i,ev){ // stalling: warning, 1, 1, 2, disqualification
  const n=++this.stall[i];if(n===1)ev.stall='Stalling warning';else if(n<5){const v=n===4?2:1;ev.stall='Stalling point';ev.pts.push(this.pts(1-i,v,'Stalling'))}else{ev.stall='Disqualified for stalling';this.over={w:1-i,how:'Disqualification'}}}
 act(i,id,resp=0){
  const m=E[id],j=1-i,r=this.r,c=this.chance(i,id,resp),ok=r()<c.p,ev={i,id,ok,p:c.p,F:c.F,even:c.even,pts:[],from:this.place(i),setup:this.setup[i]};
  const eff=k=>1.35-this.w[k].s.gas/140;
  const t=Math.min(this.clock,Math.round(m.t*(.75+r()*.5)));this.clock-=t;
  this.en[i]=Math.max(5,Math.min(100,this.en[i]-m.cost*(m.cost>0?eff(i):1)));
  if(m.cost>0)this.en[j]=Math.max(5,this.en[j]-m.cost*.55*eff(j));
  this.rep[i]=this.last[i]===id?this.rep[i]+1:0;this.last[i]=id;
  const control=(k,flat)=>{this.pos='mat';this.ctl=k;this.flat=!!flat;this.setup=[0,0];this.knee=false};
  const free=()=>{this.pos='neutral';this.ctl=-1;this.flat=false;this.setup=[0,0];this.knee=false};
  const used=()=>{this.setup[i]=0};
  if(m.kind==='setup'){if(id==='tie'){this.pos='tie';this.setup=[0,0];this.setup[ok?i:j]=1}else this.setup[i]=ok?1:0}
  else if(m.kind==='rest'){this.setup=[0,0];this.pos='neutral';if(r()<.2)this.call(i,ev)}
  else if(m.kind==='td'){used();
   if(ok){ev.pts.push(this.pts(i,3,'Takedown'));control(i,r()<.3);if(id==='throw'){this.flat=true;if(r()<.7)this.nearfall(i,.3,ev)}else if(id==='fireman'&&r()<.35)this.nearfall(i,.12,ev)}
   else if(r()<m.ctr*(1+(this.w[j].s.spr-this.w[i].s[m.sk])/90)*(ev.setup?.75:1.15)){ev.ctr=1;ev.pts.push(this.pts(j,3,'Takedown'));control(j,r()<.35)}
   else free()}
  else if(m.kind==='top'){if(ok){this.flat=true;this.knee=false}}
  else if(m.kind==='turn'){if(ok)this.nearfall(i,id==='cradle'?.24:.16,ev);
   else if(r()<m.ctr){ev.ctr=1;ev.pts.push(this.pts(j,2,'Reversal'));control(j)}else{this.flat=this.flat&&r()<.5}this.knee=false}
  else if(m.kind==='ride'){if(ok){this.en[j]=Math.max(5,this.en[j]-5);if(r()<.3)this.flat=true}else if(r()<.35){ev.ctr=1;ev.pts.push(this.pts(j,1,'Escape'));free()}if(r()<.16&&!this.over)this.call(i,ev)}
  else if(m.kind==='cut'){ev.pts.push(this.pts(j,1,'Escape'));free()}
  else if(m.kind==='bot'){if(ok)this.flat=false}
  else if(m.kind==='esc'){used();if(ok){ev.pts.push(this.pts(i,1,'Escape'));free()}
   else if(id==='sitout'&&r()<m.ctr){ev.ctr=1;this.nearfall(j,.1,ev)}
   else if(r()<.4){this.flat=true;this.knee=false}else this.knee=true}
  else if(m.kind==='rev'){used();if(ok){ev.pts.push(this.pts(i,2,'Reversal'));control(i)}else if(r()<.4)this.flat=true;else this.knee=true}
  for(const k of[0,1])if(!this.over&&this.score[k]-this.score[1-k]>=15)this.over={w:k,how:'Technical fall'};
  if(!this.over&&this.clock<=0)this.endPeriod(ev);
  if(!this.over&&this.period===4&&ev.pts.length)this.over={w:ev.pts[0][0],how:'Sudden victory'};
  ev.score=[...this.score];this.log.push(ev);return ev}
 endPeriod(ev){
  ev.bell=this.period;this.setup=[0,0];this.knee=false;this.flat=false;this.stood=0;
  const [a,b]=this.score,lead=a===b?-1:a>b?0:1,fin=(w,how)=>{this.over={w,how}};
  const rest=n=>{for(const k of[0,1])this.en[k]=Math.min(100,this.en[k]+n)};
  if(this.period===3&&lead>=0)return fin(lead,Math.abs(a-b)>=8?'Major decision':'Decision');
  if(this.period===6&&lead>=0)return fin(lead,'Tiebreaker');
  if(this.period===7)return fin(lead>=0?lead:this.ctl>=0?this.ctl:this.coin,'Ultimate tiebreaker');
  this.period++;rest(8);
  const P=this.period;this.clock=P<4?this.len:P===4?60:30;this.pos='neutral';this.ctl=-1;
  if(P===2){this.need='choice';this.chooser=this.coin}
  else if(P===3){this.need='choice';this.chooser=1-this.coin}
  else if(P>4){this.need='choice';this.chooser=P===6?1-(this.first<0?this.coin:this.first):(this.first<0?this.coin:this.first)}
 }
 choose(c){const k=this.chooser;this.need='go';if(c==='neutral'&&this.period<4){this.pos='neutral';this.ctl=-1}else{this.pos='mat';this.ctl=c==='top'?k:1-k}this.flat=false}
 who(){ // who starts the next exchange
  const w=[0,1].map(k=>{const q=this.w[k].plan;let v=.35+q.pace/100;v*=.6+this.en[k]/250;if(q.attack==='counter'&&this.pos!=='mat')v*=.7;
   if(q.lead==='protect'&&this.period>=3&&this.score[k]>this.score[1-k])v*=.5;return v});return this.r()<w[0]/(w[0]+w[1])?0:1}
 pick(i){ // how the plan chooses a move
  const q=this.w[i].plan,r=this.r,pl=this.place(i),ahead=this.score[i]-this.score[1-i];
  const W=o=>{let t=0;for(const k in o)t+=o[k];let x=r()*t;for(const k in o)if((x-=o[k])<=0)return k;return Object.keys(o)[0]};
  const prot=q.lead==='protect'&&this.period>=3&&ahead>0;
  if(pl==='neutral'){if((prot&&r()<.45)||(this.en[i]<30&&r()<.4))return'circle';
   if(!this.setup[i]&&r()*100<q.setup)return q.attack==='ties'?(r()<.8?'tie':'fake'):q.attack==='legs'?(r()<.7?'fake':'tie'):W({fake:1,tie:1});
   return q.attack==='ties'&&!this.setup[i]?W({tie:3,single:1}):W({double:1,single:1.1})}
  if(pl==='tie'){const big=q.throws||0;if(prot&&r()<.3)return'circle';return q.attack==='legs'?W({single:3,double:2,snap:1,drag:1,throw:big}):W({snap:3,drag:2.5,single:1.5,fireman:1,throw:.2+big})}
  if(pl==='top')return prot&&q.top!=='turn'?'ride':q.top==='release'?(ahead>=2&&r()<.75?'cut':'breakdown'):q.top==='ride'?W({ride:3,breakdown:2,half:.4}):this.knee?W({cradle:3,breakdown:1}):W({breakdown:4,cradle:1,half:.6});
  if(pl==='flat')return q.top==='ride'?W({ride:2,half:2}):q.top==='release'?W({half:2,cut:1.5}):W({half:5,ride:.6});
  if(pl==='under')return this.r()<.75?'base':'hands';
  if(!this.setup[i]&&r()*100<q.setup)return'hands';
  return W({standup:4,sitout:1.6,switch:1+(q.switch||0)})}
 autoChoice(){this.choose(this.period>4?'bottom':this.w[this.chooser].plan.choice)}
 run(){let n=0;while(!this.over&&n++<400){if(this.need==='choice')this.autoChoice();else{const i=this.who();this.act(i,this.pick(i))}}return this.over||{w:0,how:'Decision'}}
}
