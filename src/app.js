// ---- App -------------------------------------------------------------------
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pc=p=>Math.round(p*100)+'%';
// Game plan is turned off for now. Set PLAN to true to bring it back.
const PLAN=false;
const KEY='ahs-tigers-v1',FEEDBACK_URL='https://docs.google.com/forms/d/e/1FAIpQLScLxQHT_LSA72MSiEukXCu0NXekb3ZiIMYEHmtw9rsor-xa4Q/viewform',hot=window.claude?.hot;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch(e){}};
const fresh=(id,sc='analy',name)=>({id,sc,name:name||SCHOOLS[sc].name,s:{...ROSTER[id].s},plan:{...ROSTER[id].plan}});
const TABS=['lab','match','scoring',...(PLAN?['plan']:[])];
let me=fresh('rookie'),st=null,tab='lab',mv=M[0],on=[1,1,1],roles=[0,1],lab={},mt=null,busy=false,day=null,simRun=0;
// With Game plan off, a wrestler is just their style, so saved ratings can't change results out of sight.
const you=()=>PLAN?{s:me.s,plan:me.plan}:{s:ROSTER[me.id].s,plan:ROSTER[me.id].plan},myName=()=>PLAN?me.name:SCHOOLS[me.sc].name,hero=id=>({s:ROSTER[id].s,plan:ROSTER[id].plan});
const boot=d=>{let o=d&&d.me;if(!o)try{o=JSON.parse(localStorage.getItem(KEY));if(!o&&(o=JSON.parse(localStorage.getItem('mat-heroes-v1'))))delete o.name}catch(e){}
 if(o&&ROSTER[o.id]){const f=fresh(o.id,SCHOOLS[o.sc]?o.sc:'analy');me={id:o.id,sc:f.sc,name:String(o.name||f.name).slice(0,14),s:{...f.s,...o.s},plan:{...f.plan,...o.plan}}}
 try{st=new Stage($('stage'))}catch(e){$('cap').textContent='This browser could not start 3D graphics. The text, match and game plan still work.'}
 fill();$('t-plan').hidden=!PLAN;if(d&&d.tab)tab=d.tab;if(!TABS.includes(tab))tab='lab';show(tab)};
const cap=t=>{$('cap').textContent=t||''};
const pop=t=>{const e=$('pop');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
const setF=(i,sc,id)=>{if(st&&(st.F[i].id!==id||st.F[i].sc!==sc)){st.F[i].set(sc,id);st.dirty=1}};
// Technique shows the team bar, where each name is a menu. Match and Game plan show the scoreboard.
const teams=(a,b)=>{[[a,'A'],[b,'B']].forEach(([t,k])=>{$('sw'+k).style.background=SCHOOLS[t.sc].suit;$('nm'+k).textContent=t.name})};
const board=(a,b,sa,sb,c,sub)=>{const L=tab==='lab';$('teams').hidden=!L;$('score').hidden=L||tab==='scoring';if(L)return teams(a,b);const n=x=>x===undefined?'':`<b>${x}</b>`;$('score').innerHTML=`<div class="who"><i style="background:${SCHOOLS[a.sc].suit}"></i><span>${esc(a.name)}</span>${n(sa)}</div>${c===undefined?'<span></span>':`<div class="clock">${c}<small>${sub}</small></div>`}<div class="who r"><i style="background:${SCHOOLS[b.sc].suit}"></i><span>${esc(b.name)}</span>${n(sb)}</div>`};
const R=sc=>({sc,name:SCHOOLS[sc].name}),ME=()=>({sc:me.sc,name:myName()}),OP=sc=>({sc,name:sc===me.sc?'Practice partner':SCHOOLS[sc].name}),on2=()=>OP(mt.os).name;
const opts=(o,s)=>Object.entries(o).map(([k,n])=>`<option value="${k}"${k===s?' selected':''}>${esc(n)}</option>`).join('');
const names=()=>Object.fromEntries(Object.entries(ROSTER).map(([k,r])=>[k,r.name])),schools=()=>Object.fromEntries(Object.entries(SCHOOLS).map(([k,s])=>[k,`${s.name} ${s.mascot}`]));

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
 for(const i of['labA','labB','mC','mO','pC'])$(i).innerHTML=opts(schools());$('mA').innerHTML=$('pA').innerHTML=opts(names(),me.id);$('mB').innerHTML=opts(Object.fromEntries(Object.entries(names()).filter(([k])=>k!=='rookie')),'dropwire');$('mC').value=$('pC').value=me.sc;$('mO').value='petaluma';$('labB').value='petaluma';
}
function show(t){stopNext();tab=t;if(st)st.mode('mat');$('stage').classList.toggle('refs',t==='scoring');for(const k of['lab','match','scoring','plan']){$(k).hidden=k!==t;const b=$('t-'+k);k===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(k===t)$('navT').textContent=b.textContent}$('main').scrollTop=0;
 if(t==='lab')openMove(mv.id);if(t==='match')matchHome();if(t==='plan')planHome();if(t==='scoring')scoringHome()}
for(const k of['lab','match','scoring','plan'])$('t-'+k).onclick=()=>{menu(false,true);busy=false;show(k)};
// Section menu in the header. Feedback is a plain link in it, so it always opens the form.
const menu=(open,back)=>{$('navL').hidden=!open;$('nav').setAttribute('aria-expanded',open);if(open)($('navL').querySelector('[aria-current]')||$('t-lab')).focus({preventScroll:true});else if(back)$('nav').focus({preventScroll:true})};
$('nav').onclick=()=>menu($('navL').hidden);$('fbTop').onclick=()=>setTimeout(()=>menu(false),200);
document.addEventListener('pointerdown',e=>{if(!$('navL').hidden&&!e.target.closest('.menu'))menu(false)},true);
document.querySelector('.menu').onkeydown=e=>{if($('navL').hidden)return;if(e.key==='Escape')return menu(false,true);const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const L=[...$('navL').children].filter(x=>!x.hidden);L[(L.indexOf(document.activeElement)+d+L.length)%L.length].focus()};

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
function openMove(id){mv=MV[id];lab.bag=(lab.bag||shuffled()).filter(k=>k!==id);on=[1,1,1];$('mv').value=id;if(!lab.pick){const L=Object.keys(SCHOOLS).slice(1);$('labA').value='analy';$('labB').value=L[M.indexOf(mv)%L.length]}
 $('mvT').textContent=mvName(mv);$('mvO').textContent=mv.one;$('mvP').innerHTML=`${bars(LEVEL[mv.id])} ${LEVELS[LEVEL[mv.id]]} · ${mv.g} · ${mv.pts}`;$('drill').textContent=mv.drill;$('legal').textContent=mv.legal;drawKeys();run(true,true)}
function drawKeys(){
 $('keys').innerHTML=mv.keys.map((k,i)=>`<button class="key" role="switch" aria-checked="${!!on[i]}" data-k="${i}"><i></i><b>${k[0]}</b><span>${on[i]?k[1]:k[2]}</span></button>`).join('');
 const e=E[mv.id],L0=mv.id==='sprawl'?1.1:e.base+(e.su||0)+(mv.id==='half'?.35:0)+.55;let L=L0;mv.keys.forEach((k,i)=>{if(!on[i])L-=k[3]});
 const p=sig(L);$('odds').textContent=pc(p);$('oddsB').style.width=pc(p);$('oddsT').textContent=on.every(Boolean)?'Model odds with every detail right, evenly matched':`Down from ${pc(sig(L0))} with every detail right`}
function seqNow(){const i=on.findIndex(x=>!x);if(i<0)return mv.ok;const f=mv.keys[i][4];if(f==='bad')return mv.bad;
 if(f==='reset')return[...mv.ok.slice(0,3),['neutral',1,mv.keys[i][2]]];
 return[mv.ok[0],...FX[f].map((s,k)=>k?s:[s[0],s[1],mv.keys[i][2]])]}
function run(play=true,fr){stopNext();const A=$('labA').value,B=$('labB').value,sw=mv.swap&&mv.id!=='sprawl';
 // the person doing the technique is always on the left of the board
 const me0=mv.id==='sprawl'?1:sw?1:0;roles=me0?[1,0]:[0,1];setF(0,A,mv.a);setF(1,B,mv.b);board(R(A),R(B));
 const s=seqNow();lab.s=s;if(!st)return cap(s[0][2]);
 st.speed=slow(.4,1);st.load(s,roles,{fresh:fr!==false,play,onStep:(i,c)=>{lab.i=i;cap(c)},onEnd:playNext});if(fr!==false)st.snapCam=1;$('play').textContent=play?'Pause':'Play'}
$('mv').onchange=e=>openMove(e.target.value);
$('lvl').oninput=e=>setLevel(+e.target.value);
// Some phones only let you drag a slider, so a tap on a stop works too.
$('lvl').onclick=e=>{if(!e.detail)return;const b=$('lvlBox').getBoundingClientRect(),x=(e.clientX-b.left-18)/(b.width-36);setLevel(x<.25?1:x<.75?2:3);$('lvl').value=level};
$('labA').onchange=$('labB').onchange=()=>{lab.pick=1;run()};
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
const sb=()=>board(ME(),OP(mt.os),mt.m.score[0],mt.m.score[1],mm(mt.m.clock),PN[mt.m.period]);
function matchHome(){busy=false;if(mt&&!mt.m.over){setF(0,me.sc,me.id);setF(1,mt.os,mt.o);sb();if(st)st.load([[idle(),.2,'']],[mt.m.ctl===1?1:0,mt.m.ctl===1?0:1],{fresh:true});$('mGo').textContent='Restart match';if(!mt.auto)next();else{mt.auto=false;next()}return}
 $('mA').value=me.id;$('mC').value=me.sc;home2()}
function home2(){$('setupM').hidden=false;const o=opp(),os=$('mO').value;setF(0,me.sc,me.id);setF(1,os,o);board(ME(),OP(os),0,0,mm(+$('mL').value),'Ready');cap('Pick an opponent, then start the match.');if(st){st.load([['neutral',.3,'']],[0,1],{fresh:true});st.snapCam=1}
 $('ask').innerHTML=`<div class="why"><h3>This opponent: ${ROSTER[o].name.toLowerCase()}</h3><p>${ROSTER[o].blurb}</p>${scout(o)}</div>`;$('why').innerHTML='';$('log').innerHTML='';$('en').innerHTML='';$('mGo').textContent='Start match';$('mInfo').textContent=day?ROUND[day.r]:''}
const scout=o=>{const s=Object.entries(ROSTER[o].s).sort((a,b)=>b[1]-a[1]),lo=s.slice(-2).map(x=>SK[x[0]].toLowerCase()),hi=s.slice(0,2).map(x=>SK[x[0]].toLowerCase());return`<p><b>Strong:</b> ${hi.join(', ')}. <b>Weak:</b> ${lo.join(', ')}.</p>`};
$('mA').onchange=e=>{me=fresh(e.target.value,me.sc,myName());save();mt=null;day=null;home2()};$('mC').onchange=e=>{school(e.target.value);mt=null;day=null;home2()};$('mB').onchange=$('mO').onchange=()=>{mt=null;day=null;home2()};$('mL').onchange=$('mF').onchange=()=>{mt=null;day=null;home2()};
const school=sc=>{if(me.name===SCHOOLS[me.sc].name)me.name=SCHOOLS[sc].name;me.sc=sc;save()};
function start(auto){$('mA').value=me.id;
 if($('mF').value==='day'){if(!day||day.done){const pool=Object.keys(ROSTER).filter(k=>k!=='rookie'&&k!==me.id).sort(()=>Math.random()-.5);const sc=Object.keys(SCHOOLS).filter(k=>k!==me.sc).sort(()=>Math.random()-.5);day={r:0,e:100,pool:pool.slice(0,3),sc}}$('mB').value=day.pool[day.r];$('mO').value=day.sc[day.r]}else day=null;
 mt={o:opp(),os:$('mO').value,auto,rows:[]};mt.m=new Match(you(),hero(mt.o),{len:+$('mL').value,e0:day?day.e:100,e1:day?[100,92,86][day.r]:100});setF(0,me.sc,me.id);setF(1,mt.os,mt.o);busy=false;
 $('mInfo').textContent=day?ROUND[day.r]:'';$('mGo').textContent='Restart match';$('why').innerHTML='';$('log').innerHTML='';if(st)st.load([['neutral',.4,'']],[0,1],{fresh:true});cap('Whistle.');next()}
$('mGo').onclick=()=>start(false);$('mAuto').onclick=()=>{if(mt&&!mt.m.over){mt.auto=!mt.auto;if(!busy)next()}else start(true)};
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
 if(ev.nf&&!ev.fall&&!['half','cradle'].includes(id)&&id!=='throw'&&id!=='sitout')tail.push('pin');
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
function showMove(id){if(!st)return;const g=id==='near2'?nf:id,[P0,who]=ACTION[id];st.mode('mat');setF(0,'analy','rookie');setF(1,'petaluma','metronome');cap(E2[id]);st.speed=.75;
 st.load(P0.map((k,i)=>[k,i===P0.length-1?1.1:.4,null]),who?[1,0]:[0,1],{fresh:true,onEnd:()=>{if(tab==='scoring')showSignal(g)}});st.snapCam=1}
const E2={takedown:'Analy scores a takedown.',reversal:'Analy starts on the bottom and ends up on top.',escape:'Analy starts on the bottom and gets free.',near2:'Analy turns Petaluma and holds the back close to the mat.',fall:'Analy holds both of Petaluma\'s shoulders down.'};
function scoringHome(){board(ME(),R('petaluma'));showSignal(sigId)}
for(const [i,r]of[['sideG',false],['sideR',true]])$(i).onclick=()=>{red=r;$('sideG').setAttribute('aria-pressed',!r);$('sideR').setAttribute('aria-pressed',r);showSignal(sigId)};
$('scoring').onclick=e=>{const b=e.target.closest('[data-g],[data-a]');if(!b)return;b.dataset.g?showSignal(b.dataset.g):showMove(b.dataset.a)};

// Game plan ----------------------------------------------------------------------
const Q=['attack','setup','pace','choice','top','lead'];
function planHome(){busy=false;$('pA').value=me.id;$('pC').value=me.sc;$('pN').value=me.name;
 $('sliders').innerHTML=Object.entries(SK).map(([k,n])=>`<label class="sl"><span>${n}</span><input type="range" id="s-${k}" min="20" max="90" value="${me.s[k]}"><b id="v-${k}">${me.s[k]}</b></label>`).join('');
 for(const q of Q){const e=$('q-'+q),val=me.plan[q];if(q==='setup'||q==='pace'){const o=[...e.options].map(x=>+x.value);e.value=o.reduce((a,b)=>Math.abs(b-val)<Math.abs(a-val)?b:a);me.plan[q]=+e.value}else e.value=val}
 setF(0,me.sc,me.id);planB();cap(ROSTER[me.id].blurb);if(st){st.load([['neutral',.3,null]],[0,1],{fresh:true});st.snapCam=1}
 if(!$('res').innerHTML)simulate()}
const planB=()=>{const o=me.sc==='petaluma'?'analy':'petaluma';setF(1,o,'tidewall');board(ME(),R(o))};
$('pC').onchange=e=>{school(e.target.value);mt=null;$('pN').value=me.name;setF(0,me.sc,me.id);planB()};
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
// Feedback buttons stay hidden until FEEDBACK_URL holds the form's link.
for(const i of['fbTop','fbBox']){$(i).hidden=!FEEDBACK_URL}
if(FEEDBACK_URL)$('fbTop').href=$('fbEnd').href=FEEDBACK_URL;
hot?.snapshot?.(()=>({me,tab}));
hot?.ready?hot.ready(boot):boot(hot?.data||{});
window.__app={get st(){return st},get mt(){return mt},act};
}
