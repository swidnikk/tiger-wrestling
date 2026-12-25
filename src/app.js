// ---- App -------------------------------------------------------------------
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pc=p=>Math.round(p*100)+'%';
// Game plan is turned off for now. Set PLAN to true to bring it back.
const PLAN=false;
const KEY='ahs-tigers-v1',FEEDBACK_URL='https://docs.google.com/forms/d/e/1FAIpQLScLxQHT_LSA72MSiEukXCu0NXekb3ZiIMYEHmtw9rsor-xa4Q/viewform',hot=window.claude?.hot;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch(e){}};
// The home school is AHS Tigers unless someone picks another in the menu.
const HKEY='ahs-tigers-home',real=k=>Object.keys(SCHOOLS).includes(k),rivalOf=k=>k==='petaluma'?'analy':'petaluma';
let HOME='analy';try{const k=localStorage.getItem(HKEY);if(real(k))HOME=k}catch(e){}
home2nd(HOME);
const fresh=(id,name)=>({id,sc:HOME,name:name||SCHOOLS[HOME].name,s:{...ROSTER[id].s},plan:{...ROSTER[id].plan}});
const TABS=['lab','match','scoring',...(PLAN?['plan']:[])];
let me=fresh('rookie'),st=null,tab='lab',mv=M[0],on=[1,1,1],roles=[0,1],lab={},mt=null,busy=false,day=null,simRun=0,school=rivalOf(HOME),duel=null;
// Short names for sentences: "Tiger hits the double leg", "AHS stops it". The team bar shows full names.
const one=k=>SCHOOLS[k].one||SCHOOLS[k].mascot.replace(/s$/,''),said=k=>k==='analy'?'AHS':SCHOOLS[k].name;
// With Game plan off, a wrestler is just their style, so saved ratings can't change results out of sight.
const you=()=>PLAN?{s:me.s,plan:me.plan}:{s:ROSTER[me.id].s,plan:ROSTER[me.id].plan},myName=()=>PLAN?me.name:one(HOME),hero=id=>({s:ROSTER[id].s,plan:ROSTER[id].plan});
const boot=d=>{let o=d&&d.me;if(!o)try{o=JSON.parse(localStorage.getItem(KEY));if(!o&&(o=JSON.parse(localStorage.getItem('mat-heroes-v1'))))delete o.name}catch(e){}
 if(o&&ROSTER[o.id]){const f=fresh(o.id);me={id:o.id,sc:HOME,name:String(o.sc===HOME&&o.name!=='Analy'&&o.name||f.name).slice(0,14),s:{...f.s,...o.s},plan:{...f.plan,...o.plan}}}
 try{st=new Stage($('stage'))}catch(e){$('cap').textContent='This browser could not start 3D graphics. The text, match and game plan still work.'}
 if(st)st.setMark(SCHOOLS[HOME].mark);fill();$('t-plan').hidden=!PLAN;if(d&&d.tab)tab=d.tab;if(!TABS.includes(tab))tab='lab';show(tab)};
const cap=t=>{$('cap').textContent=t||''};
const pop=t=>{const e=$('pop');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
const setF=(i,sc,id)=>{if(st&&(st.F[i].id!==id||st.F[i].sc!==sc)){st.F[i].set(sc,id);st.dirty=1}};
// The bar above the wrestlers. The opponent's name is a team menu in Technique, and in Match before and after a match.
// With scores (sa, sb) and a clock it becomes the scoreboard.
const board=(a,b,sa,sb,c,sub)=>{const L=tab==='lab',T=$('teams'),live=c!==undefined,lock=!L&&(tab!=='match'||!duel&&$('setupM').hidden);T.hidden=tab==='scoring';T.classList.toggle('live',live);T.classList.toggle('lock',lock);
 [[a,'A',sa,L?'Shown by':duel?'You':'Home'],[b,'B',sb,L?'Against':'Opponent']].forEach(([t,k,n,l])=>{$('sw'+k).style.background=SCHOOLS[t.sc].suit;$('nm'+k).textContent=t.name;$('sc'+k).textContent=n===undefined?'':n;$('lb'+k).textContent=l});
 $('labB').hidden=!L;$('mO').hidden=L||lock;$('clk').hidden=!live;if(live)$('clk').innerHTML=`${c}<small>${sub}</small>`};
const R=sc=>({sc,name:SCHOOLS[sc].name}),ME=()=>({sc:HOME,name:PLAN?me.name:SCHOOLS[HOME].name}),on2=()=>said(mt.os);
const opts=(o,s)=>Object.entries(o).map(([k,n])=>`<option value="${k}"${k===s?' selected':''}>${esc(n)}</option>`).join('');
const names=()=>Object.fromEntries(Object.entries(ROSTER).map(([k,r])=>[k,r.name])),rivals=()=>Object.fromEntries(Object.entries(SCHOOLS).filter(([k])=>k!==HOME).map(([k,s])=>[k,`${s.name} ${s.mascot}`.trim()]));

// The level slider decides which techniques are in the menu and in random play.
const LKEY='ahs-tigers-level',bars=n=>`<svg class="bars" viewBox="0 0 18 16" aria-hidden="true">${[[1,6],[7,10],[13,15]].map(([x,h],i)=>`<rect class="${i<n?'on':''}" x="${x}" y="${16-h}" width="4" height="${h}" rx="1"/>`).join('')}</svg>`;
let level=1;try{level=Math.min(3,Math.max(1,+localStorage.getItem(LKEY)||1))}catch(e){}
const allowed=()=>M.filter(m=>LEVEL[m.id]<=level);
function fillMoves(){const A=allowed();
 $('mv').innerHTML=[...new Set(A.map(m=>m.g))].map(g=>`<optgroup label="${g}">${A.filter(m=>m.g===g).map(m=>`<option value="${m.id}">${mvName(m)}</option>`).join('')}</optgroup>`).join('');
 $('lvl').value=level;$('lvl').setAttribute('aria-valuetext',`${LEVELS[level]}, ${A.length} techniques`);$('lvlF').style.width=$('lvlK').style.left=(level-1)*50+'%';$('lvlK').innerHTML=bars(level);
 $('lvlS').innerHTML=[1,2,3].map(n=>`<span class="${n===level?'on':''}">${bars(n)}${LEVELS[n]}</span>`).join('')}
function setLevel(n){if(n===level)return;level=n;try{localStorage.setItem(LKEY,n)}catch(e){}
 fillMoves();lab.bag=shuffled();if(LEVEL[mv.id]<=level){$('mv').value=mv.id;lab.bag=lab.bag.filter(k=>k!==mv.id);if(lab.wait){stopNext();playNext()}}else openMove(lab.bag[0])}
function fill(){
 fillMoves();
 $('labB').innerHTML=opts(rivals());fillOpp();$('mA').innerHTML=$('pA').innerHTML=opts(names(),me.id);$('mB').innerHTML=opts(Object.fromEntries(Object.entries(names()).filter(([k])=>k!=='rookie')),'dropwire');$('labB').value=rivalOf(HOME);
 $('pfS').innerHTML=opts({...Object.fromEntries(Object.entries(SCHOOLS).map(([k,s])=>[k,`${s.name} ${s.mascot}`.trim()]))},HOME)
}
function show(t){stopNext();tab=t;if(st)st.mode('mat');$('stage').classList.toggle('refs',t==='scoring');for(const k of['lab','match','scoring','plan']){$(k).hidden=k!==t;const b=$('t-'+k);k===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}$('main').scrollTop=0;
 if(t==='lab')openMove(mv.id);if(t==='match')duel?duelHome():($('duel').hidden=true,$('solo').hidden=false,matchHome());if(t==='plan')planHome();if(t==='scoring')scoringHome()}
for(const k of['lab','match','scoring','plan'])$('t-'+k).onclick=()=>{busy=false;show(k)};

// Menu: name, home school and feedback -----------------------------------------
$('menuB').onclick=()=>{$('pfN').value=cleanName(store(NKEY));$('pfS').value=HOME;$('menu').showModal()};
$('menuX').onclick=()=>$('menu').close();$('menu').onclick=e=>{if(e.target===$('menu'))$('menu').close()};
$('pfN').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur();$('menu').close()}};
$('pfN').onchange=e=>{const n=e.target.value=cleanName(e.target.value);store(NKEY,n);
 // A challenge that hasn't been sent yet picks up the new name.
 if(duel&&!duel.turns.length){duel.names[0]=n;if(tab==='match')duelHome()}};
$('pfS').onchange=e=>{const k=e.target.value;if(!real(k)||k===HOME)return;HOME=me.sc=k;home2nd(k);try{localStorage.setItem(HKEY,k)}catch(x){}save();
 // The new home school can't also be the opponent.
 if(mt&&(mt.os===k||day)){mt=null;day=null}if(school===k)school=rivalOf(k);const b=$('labB').value;
 $('labB').innerHTML=opts(rivals());$('labB').value=b===k?rivalOf(k):b;if(b===k)lab.pick=0;fillOpp();
 if(st){st.F[1].sc=null;st.setMark(SCHOOLS[k].mark)}busy=false;show(tab)};
// Feedback is a plain link to the form. It stays hidden until FEEDBACK_URL is set.
$('fbBox').hidden=!FEEDBACK_URL;$('fbEnd').href=FEEDBACK_URL;$('fbEnd').onclick=()=>setTimeout(()=>$('menu').close(),300);

// Technique lab ---------------------------------------------------------------
// Slow is on to begin with. slow() gives the speed to use: the first number when it's on, the second when it's off.
const slow=(a,b)=>$('slowB').getAttribute('aria-pressed')==='true'?a:b;
const mvName=m=>E[m.id]?E[m.id].name:'Sprawl and go behind';
// While playing, a finished technique leads to a random one. All of them are shown before any repeats.
// It stays put after showing a mistake, so there is time to compare it with the right way.
const stopNext=()=>{clearTimeout(lab.wait);lab.wait=0};
const shuffled=()=>{const a=allowed().map(m=>m.id);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function playNext(){
 if(!on.every(Boolean)){$('play').textContent='Replay';return}
 if(!lab.bag.length){lab.bag=shuffled();if(lab.bag[0]===mv.id)lab.bag.push(lab.bag.shift())}
 const id=lab.bag[0];cap('Up next: '+mvName(MV[id]));
 lab.wait=setTimeout(()=>{lab.wait=0;if(tab==='lab')openMove(id)},2200)}
function openMove(id){mv=MV[id];lab.bag=(lab.bag||shuffled()).filter(k=>k!==id);on=[1,1,1];$('mv').value=id;if(!lab.pick){const L=Object.keys(SCHOOLS).filter(k=>k!==HOME);$('labB').value=L[M.indexOf(mv)%L.length]}
 $('mvT').textContent=mvName(mv);$('mvO').textContent=mv.one;$('mvP').innerHTML=`${bars(LEVEL[mv.id])} ${LEVELS[LEVEL[mv.id]]} · ${mv.g} · ${mv.pts}`;$('drill').textContent=mv.drill;$('legal').textContent=mv.legal;drawKeys();run(true,true)}
function drawKeys(){
 $('keys').innerHTML=mv.keys.map((k,i)=>`<button class="key" role="switch" aria-checked="${!!on[i]}" data-k="${i}"><i></i><b>${k[0]}</b><span>${on[i]?k[1]:k[2]}</span></button>`).join('');
 const e=E[mv.id],L0=mv.id==='sprawl'?1.1:e.base+(e.su||0)+(mv.id==='half'?.35:0)+.55;let L=L0;mv.keys.forEach((k,i)=>{if(!on[i])L-=k[3]});
 const p=sig(L);$('odds').textContent=pc(p);$('oddsB').style.width=pc(p);$('oddsT').textContent=on.every(Boolean)?'Model odds with every detail right, evenly matched':`Down from ${pc(sig(L0))} with every detail right`}
function seqNow(){const i=on.findIndex(x=>!x);if(i<0)return mv.ok;const f=mv.keys[i][4];if(f==='bad')return mv.bad;
 if(f==='reset')return[...mv.ok.slice(0,3),['neutral',1,mv.keys[i][2]]];
 return[mv.ok[0],...FX[f].map((s,k)=>k?s:[s[0],s[1],mv.keys[i][2]])]}
function run(play=true,fr){stopNext();const A=HOME,B=$('labB').value,sw=mv.swap&&mv.id!=='sprawl';
 // the person doing the technique is always on the left of the board
 const me0=mv.id==='sprawl'?1:sw?1:0;roles=me0?[1,0]:[0,1];setF(0,A,mv.a);setF(1,B,mv.b);board(R(A),R(B));
 const s=seqNow();lab.s=s;if(!st)return cap(s[0][2]);
 st.speed=slow(.4,1);st.load(s,roles,{fresh:fr!==false,play,onStep:(i,c)=>{lab.i=i;cap(c)},onEnd:playNext});if(fr!==false)st.snapCam=1;$('play').textContent=play?'Pause':'Play'}
$('mv').onchange=e=>openMove(e.target.value);
$('lvl').oninput=e=>setLevel(+e.target.value);
// Some phones only let you drag a slider, so a tap on a stop works too.
$('lvl').onclick=e=>{if(!e.detail)return;const b=$('lvlBox').getBoundingClientRect(),x=(e.clientX-b.left-18)/(b.width-36);setLevel(x<.25?1:x<.75?2:3);$('lvl').value=level};
$('labB').onchange=()=>{lab.pick=1;run()};
$('keys').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const i=+b.dataset.k;on=on.map((x,j)=>j===i?+!x:1);drawKeys();$('keys').children[i].focus({preventScroll:true});run()};
$('play').onclick=()=>{if(!st)return;if(lab.wait){stopNext();$('play').textContent='Replay';return}if(st.play){st.play=false;$('play').textContent='Play'}else if(st.t>=st.len)run(true,true);else{st.play=true;$('play').textContent='Pause'}};
$('scrub').oninput=e=>{if(!st)return;stopNext();st.play=false;$('play').textContent='Play';st.seek(e.target.value/1000*st.len)};
const hop=d=>{if(!st)return;stopNext();st.play=false;$('play').textContent='Play';const n=Math.max(0,Math.min(lab.s.length-1,(lab.i||0)+d)),k=st.keys.filter(k=>k.i===n);st.stepI=null;st.seek(k[0].t+.01)};
$('prev').onclick=()=>hop(-1);$('next').onclick=()=>hop(1);
$('balB').onclick=e=>{if(!st)return;st.showB=!st.showB;st.dirty=1;e.target.setAttribute('aria-pressed',st.showB)};
const cams=[[.42,.27],[0,.12],[-.9,.35],[.42,1.35],[3.4,.3]];let ci=0;$('camB').onclick=()=>{if(!st)return;ci=(ci+1)%cams.length;[st.yaw,st.pit]=cams[ci];st.dirty=1};
$('slowB').onclick=e=>{e.target.setAttribute('aria-pressed',!slow(true,false));if(st)st.speed=tab==='match'?slow(.5,1.5):slow(.4,1)};
setInterval(()=>{if(tab!=='lab'||!st||!st.F[0].bal)return;if(document.activeElement!==$('scrub')||st.play)$('scrub').value=st.t/st.len*1000;
 const h=[0,1].map(i=>{const f=st.F[i],d=Math.round(f.bal.d*100);return`<div><b>${f.R.name}</b>${d>=0?`${d} cm inside base`:f.lean?'Weight is on the opponent':`<span style="color:var(--red)">${f.bal.hull.length?-d+' cm outside base':'Off the mat'}</span>`}</div>`}).join('');if(h!==lab.h)$('balR').innerHTML=lab.h=h},120);

// Match -------------------------------------------------------------------------
const PN=['','Period 1','Period 2','Period 3','Overtime','Tiebreak 1','Tiebreak 2','Ultimate'],ROUND=['Quarterfinal','Semifinal','Final'];
const opp=()=>$('mB').value,mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const sb=()=>board(ME(),R(mt.os),mt.m.score[0],mt.m.score[1],mm(mt.m.clock),PN[mt.m.period]);
function matchHome(){busy=false;if(mt&&!mt.m.over){setF(0,me.sc,me.id);setF(1,mt.os,mt.o);sb();if(st)st.load([[idle(),.2,'']],[mt.m.ctl===1?1:0,mt.m.ctl===1?0:1],{fresh:true});$('mGo').textContent='Restart match';if(!mt.auto)next();else{mt.auto=false;next()}return}
 $('mA').value=me.id;home2()}
function home2(){if(duel)return;$('setupM').hidden=false;const o=opp(),os=school;setF(0,me.sc,me.id);setF(1,os,o);board(ME(),R(os));cap('Pick an opponent, then start the match.');if(st){st.load([['neutral',.3,'']],[0,1],{fresh:true});st.snapCam=1}
 $('ask').innerHTML=`<div class="why"><h3>This opponent: ${ROSTER[o].name.toLowerCase()}</h3><p>${ROSTER[o].blurb}</p>${scout(o)}</div>`;$('why').innerHTML='';$('log').innerHTML='';$('en').innerHTML='';$('mGo').textContent='Start match';$('mInfo').textContent=day?ROUND[day.r]:''}
const scout=o=>{const s=Object.entries(ROSTER[o].s).sort((a,b)=>b[1]-a[1]),lo=s.slice(-2).map(x=>SK[x[0]].toLowerCase()),hi=s.slice(0,2).map(x=>SK[x[0]].toLowerCase());return`<p><b>Strong:</b> ${hi.join(', ')}. <b>Weak:</b> ${lo.join(', ')}.</p>`};
$('mA').onchange=e=>{me=fresh(e.target.value,me.name);save();mt=null;day=null;home2()};$('mB').onchange=()=>{mt=null;day=null;home2()};
$('mO').onchange=e=>{const v=e.target.value;if(v[0]==='*')return openDuel(v.slice(1));leaveDuel();school=v;mt=null;day=null;home2()};$('mL').onchange=$('mF').onchange=()=>{mt=null;day=null;home2()};
function start(auto){$('mA').value=me.id;
 if($('mF').value==='day'){if(!day||day.done){const pool=Object.keys(ROSTER).filter(k=>k!=='rookie'&&k!==me.id).sort(()=>Math.random()-.5);const sc=Object.keys(SCHOOLS).filter(k=>k!==me.sc).sort(()=>Math.random()-.5);day={r:0,e:100,pool:pool.slice(0,3),sc}}$('mB').value=day.pool[day.r];school=$('mO').value=day.sc[day.r]}else day=null;
 mt={o:opp(),os:school,auto,rows:[]};mt.m=new Match(you(),hero(mt.o),{len:+$('mL').value,e0:day?day.e:100,e1:day?[100,92,86][day.r]:100});setF(0,me.sc,me.id);setF(1,mt.os,mt.o);busy=false;
 $('mInfo').textContent=day?ROUND[day.r]:'';$('mGo').textContent='Restart match';$('why').innerHTML='';$('log').innerHTML='';if(st)st.load([['neutral',.4,'']],[0,1],{fresh:true});cap('Whistle.');next()}
$('mGo').onclick=()=>start(false);$('mFr').onclick=()=>openDuel('new');$('mAuto').onclick=()=>{if(mt&&!mt.m.over){mt.auto=!mt.auto;if(!busy)next()}else start(true)};
function energy(){const m=mt.m;$('en').innerHTML=[myName(),on2()].map((n,i)=>`<div>${esc(n)} energy<div class="bar"><i style="width:${m.en[i]}%;background:var(${m.en[i]<40?'--red':'--good'})"></i></div></div>`).join('')}
const POS={neutral:'On your feet, apart',tie:'Tied up on your feet',top:'You are on top',flat:'On top, and they are flat',bot:'You are on the bottom',under:'You are flat on your belly'};
const TIP={fake:'Sets up your next shot',tie:'Opens snaps, drags and a better single',circle:'Get energy back, but risk a stall call',ride:'Burns clock and tires them out',cut:'Gives 1, chases a new 3',hands:'Makes your next escape easier',base:'Get off your belly first'};
function next(){if(!mt)return;const m=mt.m;$('setupM').hidden=!m.over;sb();energy();$('mAuto').textContent=mt.auto?'Take control':'Watch it play out';if(m.over)return finish();
 if(m.need==='choice'){
  if(m.chooser===0&&!mt.auto){cap(`${PN[m.period]}: your choice.`);$('ask').innerHTML=`<h3>Your choice of position</h3><div class="mv">${[['bottom','Bottom','An escape is worth 1, a reversal 2'],['top','Top','Ride, or turn them for 2 to 4'],...(m.period<4?[['neutral','Neutral','Next takedown is worth 3']]:[])].map(c=>`<button data-c="${c[0]}"><b>${c[1]}</b><span>${c[2]}</span></button>`).join('')}</div>`;return}
  const k=m.chooser;const c=m.period>4?'bottom':m.w[k].plan.choice;m.choose(c);cap(`${k?on2():myName()} chose ${c}.`);return settle()}
 const i=m.who();if(mt.auto)return act(i,m.pick(i));
 if(i===0){const L=m.options(0).map(id=>[id,m.chance(0,id)]).sort((a,b)=>(E[b[0]].kind==='setup')-(E[a[0]].kind==='setup'));
  $('ask').innerHTML=`<h3>${POS[m.place(0)]}. Your move.</h3><div class="mv">${L.map(([id,c])=>`<button data-m="${id}"><b>${E[id].name}</b><span>${TIP[id]||tip(id,m)}</span><em>${E[id].sk?pc(c.p):''}</em></button>`).join('')}</div>`}
 else{const id=m.pick(1);if(!RX[id])return act(1,id);mt.rx=RX[id].map((x,k)=>[x,k]).sort(()=>Math.random()-.5);mt.id=id;cap(`${on2()} goes for the ${E[id].name.toLowerCase()}!`);
  $('ask').innerHTML=`<h3>${on2()} attacks: ${E[id].name.toLowerCase()}. React!</h3><div class="mv">${mt.rx.map(([x,k])=>`<button data-r="${k}"><b>${x[0]}</b></button>`).join('')}</div>`}
}
const tip=(id,m)=>{const e=E[id],s=m.setup[0];if(e.kind==='td')return(id==='throw'?'3 plus near fall, but a miss often costs 3':'Worth 3')+(s?'. You are set up':'. Not set up yet');if(e.kind==='turn')return id==='cradle'?(m.knee?'Their knee is up. Now is the time':'2 to 4 or a pin. Better when their knee is up'):(m.flat?'2 to 4 or a pin':'Break them flat first');if(e.kind==='esc')return'Worth 1'+(s?'. Hands are free':'');if(e.kind==='rev')return'Worth 2';return'Flatten them to open a turn'};
$('ask').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;const d=b.dataset;
 if(d.c){mt.m.choose(d.c);cap(`You chose ${d.c}.`);settle()}else if(d.m)act(0,d.m);else if(d.r)act(1,mt.id,RX[mt.id][d.r][1],RX[mt.id][d.r]);else if(d.n)start(false)};
const idle=()=>{const m=mt.m;return m.pos==='mat'?(m.flat?'flat':'top'):m.pos};
function settle(){const m=mt.m,a=m.ctl===1?1:0;if(!st)return next();busy=true;$('ask').firstElementChild?.parentNode.querySelector('.mv')?.classList.add('off');st.speed=slow(.5,1.5);st.load([[idle(),.35,'']],[a,1-a],{onEnd:()=>{busy=false;if(tab==='match')next()}})}
function act(i,id,resp=0,rx){const m=mt.m,sc=[...m.score],per=m.period,clk=m.clock,pos=m.pos,flat=m.flat,ev=m.act(i,id,resp);busy=true;document.querySelector('#ask .mv')?.classList.add('off');
 const S=SEQ[id],seq=(ev.ok||!E[id].sk?S[0]:ev.ctr&&S[2]?S[2]:S[1]||(E[id].kind==='setup'?S[0]:[pos==='mat'?(flat?'flat':'top'):pos])).slice(),bot=BOTTOM.includes(id);
 // poses with a bottom wrestler list the top wrestler first
 const ro=bot?[1-i,i]:[i,1-i];
 const nm=k=>k?on2():myName();
 const tail=[];if(!ev.bell&&!m.over&&!ev.nf&&m.pos==='mat'&&m.flat)tail.push(m.ctl===ro[0]?'flat':'flat~');
 if(ev.nf&&!ev.fall&&!['half','cradle','throw','fireman','sitout'].includes(id))tail.push('pin');
 const full=[...seq,...tail],line=say(ev,i,nm);cap(`${nm(i)}: ${E[id].name.toLowerCase()}`);
 const done=()=>{busy=false;if(tab!=='match')return;cap(line);const q=ev.pts.filter(p=>p[1]);if(ev.fall)pop('Pin!');else if(q.length)pop('+'+q.reduce((a,p)=>a+(p[0]===q[0][0]?p[1]:0),0));
  explain(ev,i,nm,rx,line);mt.rows.unshift([PN[per].replace('Period ','P')+' '+mm(clk),line,m.score.join('–')]);$('log').innerHTML='<li><b>Clock</b><b>What happened</b><b>Score</b></li>'+mt.rows.map(r=>`<li><span>${r[0]}</span><span>${esc(r[1])}</span><b>${r[2]}</b></li>`).join('');
  sb();energy();const go=()=>{if(!mt||mt.m!==m||tab!=='match')return;if(ev.bell&&!m.over){cap(`End of ${PN[ev.bell].toLowerCase()}. ${m.score.join(' to ')}.`)}next()};mt.auto?setTimeout(go,st?650:50):go()};
 if(!st)return done();st.speed=slow(.5,mt.auto?1.9:1.45);st.load(full.map((k,j)=>[k,j===full.length-1?.6:.22,null]),ro,{onStep:()=>{},onEnd:done})}
function say(ev,i,nm){const n=E[ev.id].name.toLowerCase(),a=nm(i),b=nm(1-i);if(ev.fall)return ev.ctr?`${b} catches ${a} on the back. Pin!`:`${a} hits the ${n} and gets the pin!`;
 const p=ev.pts.map(q=>`${q[2].toLowerCase()} ${nm(q[0])}, ${q[1]}`).join('; ');if(ev.stall&&!ev.pts.length)return`${a} backs up. ${ev.stall}.`;
 if(ev.id==='circle')return`${a} circles and recovers.`+(p?` ${p}.`:'');if(p)return`${ev.ok||!E[ev.id].sk?`${a}: ${n}`:`${a}'s ${n} misses`}. ${p[0].toUpperCase()+p.slice(1)}.`;
 if(ev.ok)return{fake:`${b} bites on the fake. The shot is open.`,tie:`${a} wins inside position.`,hands:`${a} has hand control.`,base:`${a} is back on hands and knees.`,breakdown:`${b} is flat.`,ride:`${a} rides and wears ${b} down.`}[ev.id]||`${a}: ${n}.`;
 return`${b} stops the ${n}.`}
function explain(ev,i,nm,rx,line){const F=[...ev.F].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).filter(f=>f[1]).slice(0,5);if(!E[ev.id].sk){$('why').innerHTML='';return}
 $('why').innerHTML=`<div class="why"><h3>Why: ${esc(line)}</h3><p>${E[ev.id].name} by ${esc(nm(i))} had a ${pc(ev.p)} chance. It ${ev.ok?'worked':'did not work'}. Between equals with nothing else going on it is ${ev.even}%.</p>${F.map(f=>`<div class="fx"><span>${i?f[0].replace(/^You set it up/,'They set it up').replace('they saw it coming','you saw it coming').replace(/^They are flat/,'You are flat').replace(/^They still have/,'You still have').replace(/^You are/,'They are').replace(/^Their knee is up near their/,'Your knee is up near your').replace('Their reaction','Your reaction').replace(/^They sit back and wait/,'You sit back and wait').replace(/^They hold/,'You hold'):f[0]}</span><div><i style="background:var(${f[1]>0?'--good':'--red'});width:${Math.min(50,Math.abs(f[1])*1.3)}%;${f[1]>0?'left':'right'}:50%"></i></div><b>${f[1]>0?'+':'−'}${Math.abs(f[1])}</b></div>`).join('')}${rx?`<p><b>Your reaction: ${rx[0].toLowerCase()}.</b> ${rx[2]}</p>`:''}${coach(ev,i)}</div>`}
function coach(ev,i){if(i)return'';const k=E[ev.id].kind;let t='';if(k==='td'&&!ev.ok&&!ev.setup)t='Next time, fake or win the tie first, then shoot.';else if(ev.id==='throw'&&ev.ctr)t='That is the price of a missed throw. Save it for when you are behind late.';else if(k==='esc'&&!ev.ok&&!ev.setup)t='Win the hands before you stand.';else if(ev.id==='half'&&!ev.ok&&ev.from==='top')t='Break them flat before you reach for the half.';else if(k==='td'&&ev.ok&&ev.setup)t='The setup made that shot.';else if(ev.F.some(f=>f[0]==='Same move again'))t='They have seen this one. Change the attack.';return t?`<p><b>Coach:</b> ${t}</p>`:''}
function finish(){const m=mt.m,w=m.over.w===0;cap(`${w?myName():on2()} wins. ${m.over.how}, ${m.score.join(' to ')}.`);pop(w?'You win!':'Match over');busy=false;const s=m.src,sum=(o,k)=>(o[k]||0),ks=[...new Set([...Object.keys(s[0]),...Object.keys(s[1])])];
 let nx='';if(day){if(w&&day.r<2){day.r++;day.e=Math.min(100,m.en[0]+58);nx=`<button class="go" data-n="1">Next: ${ROUND[day.r]} against ${SCHOOLS[day.sc[day.r]].name} (you start at ${Math.round(day.e)}% energy)</button>`}else{nx=`<p><b>${w?'You won the bracket.':'Your bracket run ends here.'}</b></p>`;day.done=1}}
 const mine=m.log.filter(e=>e.i===0&&E[e.id].kind==='td'),raw=mine.filter(e=>!e.setup),set=mine.filter(e=>e.setup),f=a=>`${a.filter(e=>e.ok).length} of ${a.length}`;
 $('ask').innerHTML=`<div class="why"><h3>${w?'You won':'You lost'} by ${m.over.how.toLowerCase()}, ${m.score.join('–')}</h3>${ks.map(k=>`<div class="hb"><span>${k}</span><div class="bar"><i style="width:${100*sum(s[0],k)/Math.max(1,sum(s[0],k)+sum(s[1],k))}%"></i></div><b>${sum(s[0],k)}–${sum(s[1],k)}</b></div>`).join('')}<p>Your takedown attempts: ${f(set)} landed with a setup, ${f(raw)} without.</p>${nx}</div>`;$('mGo').textContent=day&&!day.done?'Next match':'New match';$('mAuto').textContent='Watch it play out'}

// Scoring --------------------------------------------------------------------------
// [signal, points, label, name, what it means, what the referee does, penalties]
const PTS={
A:[['takedown',3,'points','Takedown','From your feet, you bring your opponent to the mat and get control.','Three fingers, arm high overhead.'],
['reversal',2,'points','Reversal','You are on the bottom and go straight to being in control.','Two fingers, then the reversal signal.'],
['escape',1,'point','Escape','You are on the bottom, break free and face your opponent with nobody in control.','One finger, then the signal for neutral.'],
['near2','2–4','points','Near fall','You are in control and hold your opponent\'s back close to the mat, about 45 degrees or less. You get a point for each second: 2, 3 or 4. If your opponent is hurt or bleeding after you reach 4, you get 1 more. Each pinning hold scores once.','Swings an arm to count the seconds. When it ends, shows 2, 3 or 4 fingers, then brings the hand across to the far shoulder.'],
['fall','Pin','ends it','Fall','You hold both of your opponent\'s shoulders to the mat for 2 seconds. The match is over, whatever the score.','Slaps the mat.']],
B:[['stalling','1–2','points','Stalling','Not trying to score, backing away or just hanging on.','A raised fist on that wrestler\'s side.',['Warning','1','1','2','Out']],
['locked',1,'point','Locked hands or grabbing clothing','Locking your hands around an opponent you are controlling on the mat, or holding a uniform or headgear. Locking is allowed if they are standing or you are pinning them. It can cost more if it keeps happening.','Clasps both hands together, then shows 1 finger.'],
['illegal','1–2','points','Illegal hold','A dangerous or banned move, such as a slam or a full nelson.','Makes the illegal hold signal, then shows the points. That first signal isn\'t drawn here. See the official chart below.',['1','1','2','Out']],
['caution',1,'point','False start','Moving before the whistle or lining up wrong.','A hand in the shape of a C.',['Caution','Caution','1','1']]],
C:[['stalemate',0,'points','Stalemate','Neither wrestler can improve their position, so the referee stops and restarts the match. Nobody did anything wrong.','Fists together at the chest, thumbs up.']]};
let red=false,sigId='takedown',nf='near2';
const card=([id,n,u,name,what,sign,pen])=>`<article class="pt" data-s="${id}"><b>${n}<small>${u}</small></b><h3>${name}</h3><p>${what}</p><p class="sg"><strong>Referee:</strong> ${sign}</p>${pen?`<ul class="pen" aria-label="Each time it happens">${pen.map((p,i)=>`<li>${['1st','2nd','3rd','4th','5th'][i]} time<b>${p==='1'?'1 point':p==='2'?'2 points':p}</b></li>`).join('')}</ul>`:''}<div class="row">${id==='near2'?[2,3,4].map(k=>`<button data-g="near${k}">${k} points</button>`).join(''):`<button data-g="${id}">Show signal</button>`}${ACTION[id]?`<button data-a="${id}">See the move</button>`:''}</div></article>`;
for(const k in PTS)$('pts'+k).innerHTML=PTS[k].map(card).join('');
function showSignal(id){sigId=id;if(id.startsWith('near'))nf=id;for(const e of document.querySelectorAll('.pt'))e.classList.toggle('on',e.dataset.s===(id.startsWith('near')?'near2':id));
 for(const b of document.querySelectorAll('[data-g]'))b.classList.toggle('go',b.dataset.g===id);
 // Stalling and false starts are signaled on the side of the wrestler who did it, not the one who scores.
 const own=id==='stalling'||id==='caution',side=own?!red:red,add=own?` Here that is ${side?'red':'green'}.`:'';
 if(st)st.signal(id,side,c=>{if(tab==='scoring')cap(c+add)});else cap(SIGNAL[id].map(x=>x[2]).filter(Boolean).join(' '))}
// The wrestlers do the move, then the referee signals it.
function showMove(id){if(!st)return;const g=id==='near2'?nf:id,[P0,who]=ACTION[id];st.mode('mat');setF(0,HOME,'rookie');setF(1,rivalOf(HOME),'metronome');cap(E2[id](one(HOME),said(rivalOf(HOME))));st.speed=.75;
 st.load(P0.map((k,i)=>[k,i===P0.length-1?1.1:.4,null]),who?[1,0]:[0,1],{fresh:true,onEnd:()=>{if(tab==='scoring')showSignal(g)}});st.snapCam=1}
const E2={takedown:a=>`${a} scores a takedown.`,reversal:a=>`${a} starts on the bottom and ends up on top.`,escape:a=>`${a} starts on the bottom and gets free.`,near2:(a,b)=>`${a} turns ${b} and holds the back close to the mat.`,fall:(a,b)=>`${a} holds both of ${b}'s shoulders down.`};
function scoringHome(){board(ME(),R(rivalOf(HOME)));showSignal(sigId)}
for(const [i,r]of[['sideG',false],['sideR',true]])$(i).onclick=()=>{red=r;$('sideG').setAttribute('aria-pressed',!r);$('sideR').setAttribute('aria-pressed',r);showSignal(sigId)};
$('scoring').onclick=e=>{const b=e.target.closest('[data-g],[data-a]');if(!b)return;b.dataset.g?showSignal(b.dataset.g):showMove(b.dataset.a)};

// Game plan ----------------------------------------------------------------------
const Q=['attack','setup','pace','choice','top','lead'];
function planHome(){busy=false;$('pA').value=me.id;$('pN').value=me.name;
 $('sliders').innerHTML=Object.entries(SK).map(([k,n])=>`<label class="sl"><span>${n}</span><input type="range" id="s-${k}" min="20" max="90" value="${me.s[k]}"><b id="v-${k}">${me.s[k]}</b></label>`).join('');
 for(const q of Q){const e=$('q-'+q),val=me.plan[q];if(q==='setup'||q==='pace'){const o=[...e.options].map(x=>+x.value);e.value=o.reduce((a,b)=>Math.abs(b-val)<Math.abs(a-val)?b:a);me.plan[q]=+e.value}else e.value=val}
 setF(0,me.sc,me.id);planB();cap(ROSTER[me.id].blurb);if(st){st.load([['neutral',.3,null]],[0,1],{fresh:true});st.snapCam=1}
 if(!$('res').innerHTML)simulate()}
const planB=()=>{const o=rivalOf(HOME);setF(1,o,'tidewall');board(ME(),R(o))};
const stale=()=>{simRun++;$('simS').textContent='Settings changed. Run it again.';$('sim').disabled=false;save();if(mt)mt=null};
$('pA').onchange=e=>{me=fresh(e.target.value,me.sc,me.name);save();mt=null;planHome();simulate()};
$('pN').oninput=e=>{me.name=e.target.value||SCHOOLS[me.sc].name;save();planB()};
$('sliders').oninput=e=>{const k=e.target.id.slice(2);me.s[k]=+e.target.value;$('v-'+k).textContent=e.target.value;stale()};
for(const q of Q)$('q-'+q).onchange=e=>{me.plan[q]=q==='setup'||q==='pace'?+e.target.value:e.target.value;stale()};
$('sim').onclick=()=>simulate();
const WHY={attack:{legs:'More shots at 3 points',ties:'Use the ties to move them before you score',counter:'Let them shoot first, then score off the sprawl'},setup:{15:'Shoot sooner and more often',60:'Balance setups with quick shots',90:'Every shot follows a fake or a tie'},pace:{35:'Save energy for period 3',55:'Keep a pace you can hold',80:'Start more exchanges than they do'},choice:{bottom:'An escape is the most reliable point',top:'Use your ride and turns',neutral:'Bet on the next takedown'},top:{turn:'Near-fall points and pins',ride:'Burn clock and tire them out',release:'Trade 1 for a chance at 3 more'},lead:{attack:'Do not give them time to come back',protect:'Fewer risks and fewer exchanges'}};
const DR={set:'5 minutes of hand fighting a day, scoring only fakes that get a reaction',shot:'50 penetration steps and 20 finishes per practice',spr:'Shot defense rounds: partner shoots, you must go behind',top:'Breakdown to flat in 3 seconds, then a 20-second turn',bot:'10 whistle stand-ups with a live partner',str:'Pull-ups, carries and rope climbs twice a week',gas:'Live goes of 6 × 1 minute with 20 seconds rest'};
async function simulate(){
 const id=++simRun,base=you(),F=Object.keys(ROSTER).filter(k=>k!=='rookie'),wait=()=>new Promise(r=>setTimeout(r)),B={s:{...base.s},plan:{...base.plan}};$('sim').disabled=true;
 const rate=(w,o,n,seed,agg)=>{const r=rngOf(seed);let c=0;for(let k=0;k<n;k++){const m=new Match(w,hero(o),{rng:r}),v=m.run();if(v.w===0)c++;if(agg){const h=v.how;const g=agg[v.w];g[h]=(g[h]||0)+1}}return c/n};
 const N=1000,agg=[{},{}],by={},prog=t=>$('simS').textContent=t;prog('Running…');
 for(const o of F){by[o]=rate(B,o,N,11,agg);await wait();if(id!==simRun)return}
 const avg=F.reduce((a,o)=>a+by[o],0)/F.length;
 // tournament day: three random opponents, fatigue carries over
 const r=rngOf(5);let all=0,two=0;const T=3000;for(let k=0;k<T;k++){let e=100,w=0;for(let g=0;g<3;g++){const m=new Match(B,hero(F[Math.floor(r()*F.length)]),{rng:r,e0:e,e1:[100,92,86][g]});if(m.run().w===0)w++;e=Math.min(100,m.en[0]+58)}all+=w===3;two+=w>=2;if(k%500===0){await wait();if(id!==simRun)return}}
 const alt=[];for(const k in SK)if(B.s[k]<90)alt.push({t:`${SK[k]} +10`,d:DR[k],w:{s:{...B.s,[k]:Math.min(99,B.s[k]+10)},plan:B.plan},g:'drill'});
 for(const q of Q)for(const o of $('q-'+q).options){const v2=q==='setup'||q==='pace'?+o.value:o.value;if(v2!==B.plan[q])alt.push({t:o.textContent,d:`${$('q-'+q).closest('label').firstChild.textContent}. ${WHY[q][v2]}.`,w:{s:B.s,plan:{...B.plan,[q]:v2}},g:'plan',q,v:v2})}
 let n=0;for(const a of alt){let s=0;for(const o of F)s+=rate(a.w,o,N,11);a.x=s/F.length-avg;prog(`Testing changes: ${++n} of ${alt.length}`);await wait();if(id!==simRun)return}
 const top=g=>alt.filter(a=>a.g===g).sort((a,b)=>b.x-a.x),sg=x=>(x>=0?'+':'−')+Math.abs(x*100).toFixed(0),dr=top('drill').slice(0,3),pn=top('plan').filter(a=>a.x>.012).slice(0,3),bad=top('plan').slice(-1)[0];
 const o6=F.map(o=>[o,by[o]]).sort((a,b)=>b[1]-a[1]),tot=N*F.length,how=(k)=>Object.entries(agg[k]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([h,c])=>`${h.toLowerCase()} ${pc(c/tot)}`).join(', ');
 const li=a=>`<li><b>${sg(a.x)}</b><div><strong>${a.t}</strong><span>${a.d}</span></div></li>`;
 $('res').innerHTML=`<div style="display:grid;gap:16px"><div class="big"><b>${pc(avg)}</b><p><strong>of matches won</strong> across all six styles. These opponents average a step above 50.<br>Three-match day: win all three ${pc(all/T)}, at least two ${pc(two/T)}.</p></div>
 <h3>By opponent style</h3><div style="display:grid;gap:8px">${o6.map(([o,p])=>`<div class="hb"><span>${ROSTER[o].name}</span><div class="bar"><i style="width:${pc(p)};background:var(${p<.45?'--red':'--blue'})"></i></div><b>${pc(p)}</b></div>`).join('')}</div>
 <p>Toughest style: <strong>${ROSTER[o6[5][0]].name}</strong>. ${ROSTER[o6[5][0]].blurb}</p><p class="dim">Your wins: ${how(0)}. Your losses: ${how(1)}.</p>
 <h3>Drill this first</h3><p class="dim">Change in win rate, in points, if one skill goes up by 10.</p><ul class="gain">${dr.map(li).join('')}</ul>
 <h3>Change the plan</h3>${pn.length?`<ul class="gain">${pn.map(li).join('')}</ul>`:'<p>No single change beats your current plan by more than the noise.</p>'}${bad&&bad.x<-.012?`<p>Avoid: <strong>${bad.t.toLowerCase()}</strong> (${sg(bad.x)} points).</p>`:''}</div>`;
 prog(`${((tot*(alt.length+1)+T*3)/1000).toFixed(0)},000 matches. Differences under 2 points are noise.`);$('sim').disabled=false}
// Challenge a friend -------------------------------------------------------------------
// duel is the open challenge: {id, me: 0 or 1, turns, names, seen, draft}. The rules and links are in duel.js.
// draft is a move that is picked but not sent yet. seen counts the exchanges already shown on this phone.
const SITE='https://swidnikk.github.io/tiger-wrestling/',DKEY='ahs-tigers-duels',NKEY='ahs-tigers-name',inClaude=!!window.claude||/claude/.test(location.hostname);
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null};
let games={};{const g=store(DKEY);if(g&&g.v===DUEL.v)for(const k in g.g)try{const x=g.g[k];replay(x.id,x.turns);if(x.me===0||x.me===1)games[k]={...x,names:x.names.map(cleanName)}}catch(e){}}
const keep=g=>{games[g.id]={id:g.id,me:g.me,turns:g.turns,names:g.names,seen:g.seen,at:Date.now()};const L=Object.values(games).sort((a,b)=>b.at-a.at).slice(0,12);games=Object.fromEntries(L.map(x=>[x.id,x]));store(DKEY,{v:DUEL.v,g:games});fillOpp()};
const who=g=>g.names[1-g.me]||'Friend',mine=g=>g.names[g.me]||'You';
// The part of a turn this person still has to do.
const stage=g=>{const r=replay(g.id,g.turns);return r.over?'over':r.wait?(r.mover===g.me?'wait':'defend'):r.mover===g.me?'move':'wait'};
const STATE={over:'finished',wait:'waiting',defend:'your turn',move:'your turn'};
function fillOpp(){const L=Object.values(games).sort((a,b)=>b.at-a.at);
 $('mO').innerHTML=`<optgroup label="Wrestle a friend"><option value="*new">Challenge a friend…</option>${L.map(g=>`<option value="*${g.id}">${esc(who(g))}: ${STATE[stage(g)]}</option>`).join('')}</optgroup><optgroup label="Schools">${opts(rivals())}</optgroup>`;
 $('mO').value=duel?games[duel.id]?'*'+duel.id:'*new':school}
const noHash=()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search)};
function leaveDuel(){noHash();if(!duel)return;duel=null;busy=false;$('duel').hidden=true;$('solo').hidden=false;fillOpp()}
function openDuel(k,byLink){if(!byLink)noHash();const g=games[k];duel=g?{...g,turns:[...g.turns],names:[...g.names]}:{id:crypto.getRandomValues(new Uint32Array(1))[0]>>>8,me:0,turns:[],names:[cleanName(store(NKEY)),''],seen:0};mt=null;day=null;fillOpp();if(tab!=='match')show('match');else duelHome()}
function readHash(){const h=location.hash.slice(1);if(!h)return;if(h==='challenge')return openDuel('new');if(!h.startsWith('c='))return;
 let g;try{g=decodeDuel(h.slice(2))}catch(e){return duelError(e.message==='version'?'This challenge was made with a different version of the app. Reload the page. If that doesn’t help, start a new challenge.':'This link is incomplete or damaged. Ask your friend to send it again, or to use Copy link.')}
 const r=replay(g.id,g.turns),old=games[g.id];
 if(old){const a=old.turns,b=g.turns,n=Math.min(a.length,b.length);
  // A stored turn may be ahead of the link, or the same turn may have been answered here already.
  for(let i=0;i<n;i++)if(a[i][0]!==b[i][0]||(a[i][1]!==b[i][1]&&a[i][1]!==3&&b[i][1]!==3))return duelError('This link doesn’t match the match on this phone. Ask your friend to send the latest link.');
  const size=t=>t.length*2-(t.length&&t[t.length-1][1]===3);if(size(b)>size(a))old.turns=b;keep(old);return openDuel(g.id,1)}
 // New to this phone: the link was sent by whoever moved last, or by the defender who finished the match.
 const last=g.turns.length-1,me=r.wait?1-r.mover:last%2;games[g.id]={...g,me,seen:Math.max(0,r.n-1),at:0};
 if(!store(NKEY))store(NKEY,g.names[me]);keep(games[g.id]);openDuel(g.id,1)}
function duelError(t){leaveDuel();show('match');$('solo').hidden=true;$('duel').hidden=false;cap('This challenge can’t be opened.');$('duel').innerHTML=`<h2>This challenge can’t be opened</h2><p>${t}</p><div class="row"><button class="go" data-x="new">Start a new challenge</button><button data-x="leave">Wrestle a school</button></div>`}
// Poses for one exchange. The person on the left of the screen is always the person holding this phone.
function film(ev){const S=SEQ[ev.id],flat=ev.from.flat,mat=ev.from.pos==='mat',bot=ev.place==='bot',pre=['snap','drag','throw','fireman'].includes(ev.id)?['tie']:[];
 const seq=[...pre,...(ev.ok?S[0]:ev.ctr&&S[2]?S[2]:S[1]||[mat?(flat?'flat':'top'):'neutral'])],top=bot?1-ev.i:ev.i,ro=[top,1-top];
 if(ev.fall||ev.nf&&!['half','cradle','throw','fireman'].includes(ev.id))seq.push('pin');else if(!ev.nf&&ev.to.pos==='mat'&&ev.to.flat)seq.push(ev.to.ctl===top?'flat':'flat~');return{seq,ro}}
const line2=(ev,g)=>{const n=E[ev.id].name.toLowerCase(),a=g.names[ev.i],b=g.names[1-ev.i];if(ev.fall)return`${a} hits the ${n} and gets the pin!`;if(ev.id==='cut')return`${a} lets ${b} up. Escape ${b}, 1.`;
 const p=ev.pts.map(q=>`${q[2]} ${g.names[q[0]]}, ${q[1]}`).join('. ');if(ev.ok)return ev.id==='breakdown'?`${a} breaks ${b} down flat.`:ev.id==='base'?`${a} gets back to hands and knees.`:`${a} hits the ${n}. ${p}.`;return ev.ctr?`${b} stops the ${n} and scores. ${p}.`:`${b} stops the ${n}.`};
const read2=(ev,g)=>{if(ev.read===null)return'';const d=DUEL[ev.place].def[ev.d][0].toLowerCase(),w=DUEL.why[ev.id][ev.read?0:1],b=ev.i===g.me?who(g)+' chose':'You chose';
 return`${b} “${d}”: ${ev.read?'the right read':'not the best read'}. ${w}${ev.read&&ev.ok?' It still got through this time.':!ev.read&&!ev.ok?' It could have worked, but not this time.':''}`};
const board2=(g,sc,n)=>board({sc:HOME,name:mine(g)},{sc:'away',name:who(g)},sc[g.me],sc[1-g.me],Math.min(n+(replay(g.id,g.turns.slice(0,n)).over?0:1),DUEL.max),'of '+(n>=DUEL.limit?DUEL.max:DUEL.limit));
function duelHome(){const g=duel;if(!g)return;busy=false;$('solo').hidden=true;$('duel').hidden=false;setF(0,HOME,'rookie');setF(1,'away','rookie');
 const r=replay(g.id,g.turns);
 if(inClaude){board(ME(),{sc:'away',name:'Your friend'});cap('Challenges run on the website.');$('duel').innerHTML=`<h2>Challenge a friend</h2><p>Challenges run on the public website, so your friend can open them without an account.</p><div class="send"><a href="${SITE}#challenge">Open the website</a><button data-x="leave">Wrestle a school</button></div>`;return}
 if(g.seen<r.n)return showExchange(g,r,r.evs[g.seen]);
 rest(r);board2(g,r.score,r.n);if(!g.turns.length)board({sc:HOME,name:g.names[0]||'You'},{sc:'away',name:g.names[1]||'Your friend'});duelPanel(g,r)}
function rest(r){if(!st)return;const a=r.ctl<0?0:r.ctl===duel.me?0:1;st.speed=slow(.5,1.5);st.load([[r.pos==='mat'?(r.flat?'flat':'top'):'neutral',.2,null]],[a,1-a],{fresh:true})}
function showExchange(g,r,ev){busy=true;const before=g.seen?r.evs[g.seen-1].score:[0,0];board2(g,before,g.seen);
 cap(`${g.names[ev.i]}: ${E[ev.id].name.toLowerCase()}`);$('duel').innerHTML=`<div class="ex"><b>${esc(g.names[ev.i])} tried: ${E[ev.id].name.toLowerCase()}</b><span>Watch what happens.</span></div>`;
 const done=()=>{if(duel!==g||tab!=='match')return;busy=false;g.seen++;if(games[g.id])keep(g);const q=ev.pts.reduce((a,p)=>a+(p[0]===ev.pts[0][0]?p[1]:0),0);if(ev.fall)pop('Pin!');else if(q)pop('+'+q);
  board2(g,ev.score,g.seen);cap(line2(ev,g));if(g.seen<r.n)return setTimeout(()=>duel===g&&tab==='match'&&duelHome(),1800);duelPanel(g,r)};
 if(!st)return done();const f=film(ev),v=f.ro.map(k=>k===g.me?0:1),a=ev.from.ctl<0?null:ev.from.ctl===g.me?0:1;st.speed=slow(.5,1.45);
 st.load([[ev.from.pos==='mat'?(ev.from.flat?'flat':'top'):'neutral',.2,null]],a===null?[v[0],v[1]]:[a,1-a],{fresh:true,onEnd:()=>{if(duel!==g||tab!=='match')return;st.load(f.seq.map((k,i)=>[k,i===f.seq.length-1?.6:.22,null]),v,{onEnd:done})}})}
const last2=(g,r)=>{const ev=r.evs[r.n-1];return ev?`<div class="ex"><b>${esc(line2(ev,g))}</b><span>${esc(read2(ev,g))}</span></div>`:''};
const link=(g,t)=>(location.protocol==='file:'||location.hostname==='localhost'?location.href.split('#')[0]:SITE)+'#c='+encodeDuel({id:g.id,turns:t,names:[g.names[0]||'Tiger',g.names[1]||'Friend']});
function message(g,t){const r=replay(g.id,t),s=`${r.score[g.me]}–${r.score[1-g.me]}`,u=link(g,t);
 if(r.over)return[u,`${r.over.w<0?`We drew ${s}.`:r.over.w===g.me?`I won ${s}!`:`You won ${r.score[1-g.me]}–${r.score[g.me]}!`} See how it ended: ${u}`];
 return[u,t.length===1?`${mine(g)} challenges you to a wrestling match! Pick your defense: ${u}`:`Your turn. ${r.score[0]===r.score[1]?`It’s ${s}.`:r.score[g.me]>r.score[1-g.me]?`I lead ${s}.`:`You lead ${r.score[1-g.me]}–${r.score[g.me]}.`} ${u}`]}
const sendBox=()=>`<div class="send"><a id="dT" href="#">Text it</a><button id="dC" type="button">Copy link</button></div><p class="err" id="dE" role="alert"></p>`;
function wireSend(g,t,sent){const set=()=>{const m=message(g,t);$('dT').href='sms:?&body='+encodeURIComponent(m[1]);return m};set();
 const ok=()=>{for(const[i,k]of[['dY',0],['dF',1]])if($(i)&&!g.names[k]){$(i).setAttribute('aria-invalid',true);$(i).focus();$('dE').textContent=k?'Add your friend’s name first.':'Add your name first.';return false}return true};
 for(const[i,k]of[['dY',0],['dF',1]])if($(i))$(i).oninput=e=>{g.names[k]=cleanName(e.target.value);e.target.removeAttribute('aria-invalid');$('dE').textContent='';$('nm'+(k?'B':'A')).textContent=g.names[k]||(k?'Your friend':'You');set()};
 $('dT').onclick=e=>{if(!ok())return e.preventDefault();setTimeout(sent,500)};
 $('dC').onclick=async()=>{if(!ok())return;const m=set();let y=false;try{await navigator.clipboard.writeText(m[1]);y=true}catch(e){const a=document.createElement('textarea');a.value=m[1];document.body.append(a);a.select();try{y=document.execCommand('copy')}catch(e){}a.remove()}
  if(!y){$('dE').innerHTML='Copying didn’t work. Press and hold this link to copy it:<br><span style="overflow-wrap:anywhere;user-select:all;font-weight:400"></span>';$('dE').lastChild.textContent=m[0];return}
  $('dC').textContent='Copied';setTimeout(sent,900)}}
function duelPanel(g,r){const D=$('duel'),f=esc(who(g)),leave='<div class="row"><button data-x="leave">Wrestle a school instead</button></div>',first=!g.turns.length;
 if(r.over){const w=r.over.w,h=w<0?'It’s a draw,':w===g.me?'You win':f+' wins';const[hi,lo]=[...r.score].sort((a,b)=>b-a);cap(`${w<0?'Draw':g.names[w]+' wins'}, ${hi} to ${lo}.`);if(w===g.me)pop('You win!');
  // Whoever defended last has seen the end first, so they send the result.
  const tell=r.evs[r.n-1].i!==g.me;D.innerHTML=`${last2(g,r)}<h2>${h} ${hi}–${lo}</h2><p>${r.over.how}.</p>${tell?`<p>${f} hasn’t seen this yet. Send the result.</p>${sendBox()}`:''}<div class="row"><button${tell?'':' class="go"'} data-x="again">Challenge ${f} again</button><button data-x="leave">Wrestle a school</button></div>`;
  if(tell)wireSend(g,g.turns,()=>{});return}
 if(r.wait&&r.mover===g.me){cap(`Waiting for ${who(g)}.`);D.innerHTML=`${last2(g,r)}<h2>Waiting for ${f}</h2><p>You picked the ${E[r.id].name.toLowerCase()}. When ${f} answers, open the new link they send you.</p><p class="dim">Didn’t get there? Send it again.</p>${sendBox()}<div class="row"><button data-x="leave">Wrestle a school</button><button data-x="drop">Remove this challenge</button></div>`;return wireSend(g,g.turns,()=>{})}
 const pl=duelPlace(r);
 if(r.wait){const T={feet:'You’re both on your feet.',top:`${who(g)} is on top. You’re ${r.flat?'flat on your belly':'on the bottom'}.`,bot:`You’re on top. ${who(g)} is ${r.flat?'flat':'on the bottom'}.`}[pl];cap(g.turns.length===1?`${who(g)} challenges you!`:`${who(g)} has picked a move.`);if(g.turns.length===1&&!g.hi){g.hi=1;pop('Challenge!')}
  const could=duelMoves(r).filter(k=>k!=='cut'&&k!=='base').map(k=>k==='snap'?'snap down':E[k].name.toLowerCase());
  D.innerHTML=`${last2(g,r)}<div><h2>Pick your defense</h2><p>${esc(T)} ${f} has picked a move, but you can’t see it yet.</p></div><div class="mv">${DUEL[pl].def.map((d,i)=>`<button data-d="${i}"><b>${d[0]}</b><span>${d[1]}</span></button>`).join('')}</div><p class="dim">It could be a ${could.slice(0,-1).join(', ')} or ${could[could.length-1]}. First to ${DUEL.goal} points wins, or whoever leads after ${DUEL.limit} exchanges.</p>${leave}`;return}
 const at={feet:'You’re on your feet',top:r.flat?'You’re on top, and they’re flat':'You’re on top',bot:r.flat?'You’re flat on your belly':'You’re on the bottom'}[pl],worth={feet:'Worth 3',half:'Worth 2 to 4',cradle:'Worth 2 to 4',breakdown:'No points, but it sets up a turn or a pin',cut:'Gives them 1, then back to your feet',standup:'Worth 1',sitout:'Worth 1',switch:'Worth 2, and you end up on top',base:'No points, but makes your next escape easier'};
 const good=(k)=>{const m=DUEL[pl].mv[k];if(k==='cut'||k==='base')return'';const b=m.hit.indexOf(Math.min(...m.hit));return`. Stopped by “${DUEL[pl].def[b][0].toLowerCase()}”`};
 if(g.draft===undefined){cap(first?'Pick your first move.':'Your move.');
  D.innerHTML=`${last2(g,r)}<div><h2>${first?'Challenge a friend':'Your move'}</h2><p>${first?`Pick a move, then text it to a friend. They choose a defense without seeing it. First to ${DUEL.goal} points wins, or whoever leads after ${DUEL.limit} exchanges.`:`${at}. ${f} won’t see what you pick until they’ve chosen a defense.`}</p></div><div class="mv">${duelMoves(r).map((k,i)=>`<button data-o="${i}"><b>${E[k].name}</b><span>${worth[k]||worth[pl]}${good(k)}</span></button>`).join('')}</div>${leave}`;return}
 const id=duelMoves(r)[g.draft],t=[...g.turns,[g.draft,3]];cap(`${E[id].name}. Now send it.`);
 D.innerHTML=`<div><h2>${E[id].name}</h2><p>${first?'Who are you wrestling? Nicknames are best, because names are part of the link.':`Send it to ${f}. They won’t see your move until they’ve picked a defense.`}</p></div>${first?`<div class="nm"><label>Your name<input id="dY" maxlength="12" autocomplete="off" value="${esc(g.names[0])}"></label><label>Friend’s name<input id="dF" maxlength="12" autocomplete="off" value="${esc(g.names[1])}"></label></div>`:''}${sendBox()}<p class="dim">Text it opens your messages. You choose who gets it.</p><div class="row"><button data-x="undo">Change my move</button></div>`;
 wireSend(g,t,()=>{if(duel!==g||g.draft===undefined)return;if(first)store(NKEY,g.names[0]);g.turns=t;delete g.draft;keep(g);if(tab==='match')duelHome()})}
$('duel').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;const g=duel,d=b.dataset;
 if(d.x==='leave'){leaveDuel();$('duel').hidden=true;$('solo').hidden=false;matchHome()}
 else if(d.x==='new')openDuel('new');
 else if(d.x==='again'){const n=[g.names[g.me],who(g)];openDuel('new');duel.names=n;duelHome()}
 else if(d.x==='drop'){delete games[g.id];store(DKEY,{v:DUEL.v,g:games});leaveDuel();matchHome()}
 else if(d.x==='undo'){delete g.draft;duelPanel(g,replay(g.id,g.turns))}
 else if(d.o){g.draft=+d.o;duelPanel(g,replay(g.id,g.turns));$('main').scrollTop=0}
 // A defense is final as soon as it's tapped, and is stored before anything is shown.
 else if(d.d){const t=g.turns;t[t.length-1]=[t[t.length-1][0],+d.d];keep(g);$('main').scrollTop=0;duelHome()}};
hot?.snapshot?.(()=>({me,tab}));
hot?.ready?hot.ready(boot):boot(hot?.data||{});
onhashchange=readHash;readHash();
window.__app={get duel(){return duel},get st(){return st},get mt(){return mt},act};
}
