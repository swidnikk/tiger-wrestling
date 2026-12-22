// ---- Challenge a friend: rules and links ---------------------------------------
// Two people play by sending a link back and forth. There is no server: the link holds every move so far.
// One person picks a move, the other picks a defense without seeing it, and then the turn passes.
// Both phones replay the same moves with the same luck, so they always agree on the score.
//
// These rules are separate from engine.js on purpose, so tuning normal matches can't change games in progress.
// If you change anything that affects a result (DUEL, the numbers, the order of moves), raise DUEL.v.
// Links made with another version are refused with a clear message.
const DUEL={v:1,goal:7,limit:16,max:24,
 // hit: chance to work against each of the three defenses. ctr: chance that a miss scores for the defender.
 feet:{
  def:[['Hips back','Ready for leg attacks'],['Head up, elbows in','Ready for snaps and drags'],['Hips in, stay square','Ready for throws']],
  mv:{double:{hit:[.05,.85,.55],ctr:.2},single:{hit:[.2,.68,.48],ctr:.1},snap:{hit:[.8,.05,.5],ctr:.17},drag:{hit:[.6,.18,.65],ctr:.14},throw:{hit:[.6,.55,.04],ctr:.5},fireman:{hit:[.06,.42,.8],ctr:.15}}},
 top:{
  def:[['Elbows tight, head up','Ready for the half nelson'],['Kick the legs long','Ready for the cradle'],['Post wide, solid base','Ready to be broken down']],
  mv:{half:{hit:[.03,.4,.3],ctr:.1},cradle:{hit:[.4,.03,.35],ctr:.2},breakdown:{hit:[.75,.75,.1],ctr:0},cut:{hit:[1,1,1],ctr:0}}},
 bot:{
  def:[['Lift and return them','Ready for the stand-up'],['Follow the hips','Ready for the sit-out'],['Stay heavy, arm in','Ready for the switch']],
  mv:{standup:{hit:[.12,.88,.8],ctr:0},sitout:{hit:[.88,.12,.8],ctr:0},switch:{hit:[.5,.45,.05],ctr:0},base:{hit:[.85,.85,.85],ctr:0}}},
 // Why the best defense works, and why the move was open otherwise.
 why:{double:['Hips back takes the legs away.','The hips were close enough to reach.'],single:['With the hips back there is no leg to grab.','The lead leg was there to take.'],
  snap:['With the head up there is nothing to pull down.','The head was forward, so it came straight down.'],drag:['A tight elbow gives no handle.','The arm was loose enough to pull past.'],
  fireman:['With the hips back there is nothing to load.','The hips were close enough to get under.'],throw:['Hips in and square can’t be lifted.','The hips were too far away to block the throw.'],half:['A tight elbow closes the door on the half.','The arm was open enough to slide under.'],
  cradle:['A long leg can’t be locked to the head.','The knee was close enough to the head to lock.'],breakdown:['A wide post holds the base up.','There was no post on that side.'],
  standup:['Lifting them off the mat stops the stand-up.','Nobody was lifting, so the feet came up.'],sitout:['Following the hips keeps you behind them.','The hips got away first.'],
  switch:['A heavy hip and a tucked arm leave no lever.','The arm was there to use as a lever.'],base:['',''],cut:['','']}};
const mix=(h,x)=>{h=Math.imul(h^x,0x9E3779B1);return(h^h>>>15)>>>0};
// Rebuild a match from its seed and turns. A turn is [move number, defense], and defense 3 means still waiting.
function replay(seed,turns){
 const g={score:[0,0],pos:'neutral',ctl:-1,flat:false,evs:[],over:null,wait:false,n:0,mover:0};let h=mix(seed,DUEL.v);
 for(const[o,d]of turns){
  if(g.over||g.wait)throw Error('extra turn');const i=g.mover,j=1-i,L=duelMoves(g),id=L[o];if(!id||d>3)throw Error('bad turn');
  if(d===3){g.wait=true;g.id=id;break}
  h=mix(mix(h,o+1),d+7);const r=rngOf(h),place=duelPlace(g),m=DUEL[place].mv[id],ev={i,id,d,place,pts:[],from:{pos:g.pos,ctl:g.ctl,flat:g.flat}};
  const best=Math.min(...m.hit);ev.read=id==='cut'||id==='base'?null:m.hit[d]===best;
  let p=m.hit[d];if(g.flat&&place==='top'&&id!=='cut')p+=.15;if(g.flat&&place==='bot'&&id!=='base')p-=.25;
  ev.ok=r()<Math.max(.03,p);
  const pts=(k,n,w)=>{g.score[k]+=n;ev.pts.push([k,n,w])},hold=(k,f)=>{g.pos='mat';g.ctl=k;g.flat=f},free=()=>{g.pos='neutral';g.ctl=-1;g.flat=false};
  const ctr=!ev.ok&&r()<m.ctr,x=r();
  if(place==='feet'){if(ev.ok){pts(i,3,'Takedown');hold(i,id==='throw');if(id==='throw'&&x<.4||id==='fireman'&&x<.3){ev.nf=2;pts(i,2,'Near fall')}}else if(ctr){ev.ctr=1;pts(j,3,'Takedown');hold(j,false)}else free()}
  else if(id==='breakdown'){if(ev.ok)g.flat=true}
  else if(id==='cut'){pts(j,1,'Escape');free()}
  else if(place==='top'){if(ev.ok){if(g.flat&&x<.2){ev.nf=ev.fall=1;g.over={w:i,how:'Pin'}}else{ev.nf=x<.7?2:x<.9?3:4;pts(i,ev.nf,'Near fall');g.flat=true}}else if(ctr){ev.ctr=1;pts(j,2,'Reversal');hold(j,false)}}
  else if(id==='base'){if(ev.ok)g.flat=false}
  else if(id==='switch'){if(ev.ok){pts(i,2,'Reversal');hold(i,false)}else if(x<.35)g.flat=true}
  else if(ev.ok){pts(i,1,'Escape');free()}else if(x<.35)g.flat=true;
  ev.to={pos:g.pos,ctl:g.ctl,flat:g.flat};ev.score=[...g.score];g.evs.push(ev);g.n++;g.mover=1-g.mover;
  const[a,b]=g.score,w=a>b?0:1;
  if(!g.over){if(Math.max(a,b)>=DUEL.goal)g.over={w,how:'First to '+DUEL.goal};else if(g.n>=DUEL.limit&&a!==b)g.over={w,how:'Ahead after '+g.n+' exchanges'};else if(g.n>=DUEL.max)g.over={w:-1,how:'Draw'}}
 }
 return g}
const duelPlace=g=>g.pos==='neutral'?'feet':g.ctl===g.mover?'top':'bot';
// Always in this order: the link stores a move as its place in this list.
const duelMoves=g=>Object.keys(DUEL[duelPlace(g)].mv).filter(k=>k!=='base'||g.flat);
// Links ----------------------------------------------------------------------------
// version, 4 characters of seed, 1 character per turn, 2 to catch damage, then the names. A full match stays under 100 characters.
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const cleanName=s=>[...String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069|]/g,' ').replace(/\s+/g,' ').trim()].slice(0,12).join('').trim();
const seal=s=>{let h=mix(0x7169,DUEL.v);for(const c of s)h=mix(h,c.codePointAt(0));return B64[h&63]+B64[h>>>6&63]};
const packName=s=>{let o='';for(const b of new TextEncoder().encode(s))o+=String.fromCharCode(b);return btoa(o).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const openName=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
function encodeDuel({id,turns,names}){const r=rngOf(mix(id,99)),s=[18,12,6,0].map(k=>B64[id>>>k&63]).join('');
 const t=turns.map(([o,d])=>B64[(o*4+d+Math.floor(r()*64))&63]).join(''),n=packName(names.map(cleanName).join('|')),b=s+t+'.'+n;return DUEL.v+'.'+seal(b)+b}
function decodeDuel(str){
 const m=/^(\d+)\.([\w-]{2})([\w-]{4})([\w-]*)\.([\w-]*)$/.exec(str||'');if(!m)throw Error('broken');if(+m[1]!==DUEL.v)throw Error('version');
 if(m[2]!==seal(m[3]+m[4]+'.'+m[5])||m[4].length>DUEL.max)throw Error('broken');
 const id=[...m[3]].reduce((a,c)=>a*64+B64.indexOf(c),0),r=rngOf(mix(id,99)),turns=[...m[4]].map(c=>{const v=(B64.indexOf(c)-Math.floor(r()*64)%64+64)%64;return[v>>2,v&3]});
 const names=openName(m[5]).split('|').map(cleanName);if(!turns.length)throw Error('broken');replay(id,turns);return{id,turns,names:[names[0]||'Tiger',names[1]||'Friend']}}
