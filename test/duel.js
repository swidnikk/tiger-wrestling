// Run after any change to src/duel.js: node test/duel.js
const fs=require('fs'),assert=require('assert');
const {DUEL,replay,duelMoves,duelPlace,encodeDuel,decodeDuel,cleanName,rngOf}=new Function(['engine','duel'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n')+';return{DUEL,replay,duelMoves,duelPlace,encodeDuel,decodeDuel,cleanName,rngOf}')();
const R=rngOf(5),rnd=n=>Math.floor(R()*n);
// 1. Links: every step of random matches survives a round trip and gives the same result.
let longest=0,checked=0;
for(let k=0;k<1500;k++){const id=rnd(1<<24),names=[['Sam','Alex'],['José','李小龙'],['MMMMMMMMMMMM','WWWWWWWWWWWW'],['🐯🐯','a|b<i>']][k%4],turns=[];
 for(;;){const g=replay(id,turns);if(g.over)break;const o=rnd(duelMoves(g).length);
  for(const d of[3,rnd(3)]){const T=[...turns,[o,d]],s=encodeDuel({id,turns:T,names}),b=decodeDuel(s);assert.deepStrictEqual(b.turns,T);assert.strictEqual(b.id,id);assert.deepStrictEqual(b.names,names.map(cleanName));assert.deepStrictEqual(replay(b.id,b.turns),replay(id,T));assert(/^[\w.-]+$/.test(s));longest=Math.max(longest,s.length);checked++;if(d<3)turns.push([o,d])}}}
// 2. Damaged links are refused.
let bad=0,n=0;{const s=encodeDuel({id:123456,turns:[[0,1],[2,0],[1,3]],names:['Sam','Alex']});for(let i=0;i<s.length;i++)for(const c of'Aq7-'){if(s[i]===c)continue;n++;try{decodeDuel(s.slice(0,i)+c+s.slice(i+1))}catch(e){bad++}}for(let i=0;i<s.length;i++){n++;try{decodeDuel(s.slice(0,i))}catch(e){bad++}}}
assert(bad/n>.99,'damaged links accepted '+(n-bad));
// 3. Rules are frozen: if this fails, a result changed. Raise DUEL.v and update the number.
let h=0;{const r=rngOf(11);for(let k=0;k<400;k++){const turns=[];for(;;){const g=replay(k*7919,turns);if(g.over){h=(h*31+g.score[0]*7+g.score[1]*3+g.n+(g.over.w+2))>>>0;break}turns.push([Math.floor(r()*Math.min(duelPlace(g)==='feet'?5:4,duelMoves(g).length)),Math.floor(r()*3)])}}}
console.log('links ok:',checked,'| longest',longest,'| damaged refused',bad+'/'+n,'| rules',DUEL.v,h);
const FROZEN={1:1133202960};if(FROZEN[DUEL.v])assert.strictEqual(h,FROZEN[DUEL.v],'Rules changed: raise DUEL.v');
// 4. Balance: solve the whole game with best play on both sides.
// Reads outcome odds by sampling replay-like steps from the table, so it follows the real rules.
if(process.argv[2]==='balance'){
 const step=(s,id,d)=>{ // [chance, next state]; s={n,a,b,pos,flat}, a is the mover, pos: 0 feet, 1 mover on top, 2 mover on bottom
  const pl=['feet','top','bot'][s.pos],m=DUEL[pl].mv[id];let p=m.hit[d];if(s.flat&&pl==='top'&&id!=='cut')p+=.15;if(s.flat&&pl==='bot'&&id!=='base')p-=.25;p=Math.max(.03,p);
  const out=[],go=(q,a,b,pos,flat,win)=>q>0&&out.push([q,a,b,pos,flat,win]),{a,b}=s,miss=1-p;
  if(pl==='feet'){const t=id==='throw',nf=t?.4:id==='fireman'?.3:0;go(p*(1-nf),3,0,1,t);go(p*nf,5,0,1,t);go(miss*m.ctr,0,3,2,false);go(miss*(1-m.ctr),0,0,0,false)}
  else if(id==='breakdown'){go(p,0,0,1,true);go(miss,0,0,1,s.flat)}else if(id==='cut')go(1,0,1,0,false);
  else if(pl==='top'){const pin=s.flat?.2:0;go(p*pin,0,0,1,true,1);go(p*(.7-pin),2,0,1,true);go(p*.2,3,0,1,true);go(p*.1,4,0,1,true);go(miss*m.ctr,0,2,2,false);go(miss*(1-m.ctr),0,0,1,s.flat)}
  else if(id==='base'){go(p,0,0,2,false);go(miss,0,0,2,s.flat)}
  else if(id==='switch'){go(p,2,0,1,false);go(miss*.35,0,0,2,true);go(miss*.65,0,0,2,s.flat)}
  else{go(p,1,0,0,false);go(miss*.35,0,0,2,true);go(miss*.65,0,0,2,s.flat)}
  return out};
 const solve=A=>{const M=A.length,D=A[0].length,x=Array(M).fill(0),y=Array(D).fill(0),u=Array(M).fill(0),v=Array(D).fill(0);let i=0;for(let t=0;t<4000;t++){x[i]++;for(let d=0;d<D;d++)v[d]+=A[i][d];let j=0;for(let d=1;d<D;d++)if(v[d]<v[j])j=d;y[j]++;for(let k=0;k<M;k++)u[k]+=A[k][j];i=0;for(let k=1;k<M;k++)if(u[k]>u[i])i=k}
  return{v:(Math.max(...u)+Math.min(...v))/8000,x:x.map(q=>q/4000),y:y.map(q=>q/4000)}};
 const memo=new Map(),val=(n,a,b,pos,flat)=>{ // chance that the mover wins, a draw counts half
  if(a>=DUEL.goal)return 1;if(b>=DUEL.goal)return 0;if(n>=DUEL.limit&&a!==b)return a>b?1:0;if(n>=DUEL.max)return.5;
  const k=[n,a,b,pos,+flat].join();if(memo.has(k))return memo.get(k).v;
  const s={n,a,b,pos,flat},pl=['feet','top','bot'][pos],ids=Object.keys(DUEL[pl].mv).filter(q=>q!=='base'||flat);
  const A=ids.map(id=>[0,1,2].map(d=>step(s,id,d).reduce((t,[q,da,db,np,nf,w])=>t+q*(w?1:1-val(n+1,b+db,a+da,np===0?0:3-np,nf)),0)));
  const r=solve(A);r.ids=ids;memo.set(k,r);return r.v};
 console.log('first mover wins',(100*val(0,0,0,0,false)).toFixed(1)+'%');
 const show=(t,...k)=>{val(...k);const r=memo.get(k.map((q,i)=>i===4?+q:q).join());console.log(t.padEnd(26),r.ids.map((q,i)=>q+' '+Math.round(r.x[i]*100)).join(', '),'| defenses',r.y.map(q=>Math.round(q*100)).join('/'),'| value',r.v.toFixed(2))};
 show('feet, start',0,0,0,0,false);show('feet, down 0-3',6,0,3,0,false);show('feet, up 3-1',6,3,1,0,false);show('top, up 3-0',2,3,0,1,false);show('top, flat',2,3,0,1,true);show('bottom, down 0-3',1,0,3,2,false);show('bottom, flat',3,0,3,2,true);show('bottom, tied 3-3',5,3,3,2,false);
 // Lengths, and how much good reading is worth.
 const play=(P,Q,N=4000)=>{let len=[],w=0,dr=0,how={};for(let k=0;k<N;k++){const turns=[],id=rnd(1<<24);let g;for(;;){g=replay(id,turns);if(g.over)break;const s=[P,Q],i=g.mover;const o=s[i].m(g);g.next=o;const d=s[1-i].d(g);turns.push([o,d])}len.push(g.n);w+=g.over.w===0?1:g.over.w<0?.5:0;how[g.over.how.replace(/\d+ ex/,'N ex')]=(how[g.over.how.replace(/\d+ ex/,'N ex')]||0)+1}len.sort((a,b)=>a-b);return`wins ${(100*w/N).toFixed(1)}%, exchanges median ${len[N>>1]}, 10-90%: ${len[N*.1|0]}-${len[N*.9|0]}, `+Object.entries(how).map(([k,v])=>`${k} ${(100*v/N).toFixed(0)}%`).join(', ')};
 const pick=w=>{let x=R();for(let i=0;i<w.length;i++)if((x-=w[i])<=0)return i;return w.length-1};
 const st=g=>{const i=g.mover,k=[g.n,g.score[i],g.score[1-i],g.pos==='neutral'?0:g.ctl===i?1:2,+g.flat];val(k[0],k[1],k[2],k[3],!!k[4]);return memo.get(k.join())};
 const best={m:g=>pick(st(g).x),d:g=>pick(st(g).y)},rand={m:g=>rnd(duelMoves(g).length),d:()=>rnd(3)};
 console.log('best v best  ',play(best,best));console.log('best v random',play(best,rand));console.log('random v best',play(rand,best));console.log('random v random',play(rand,rand));
 const reader=q=>({m:best.m,d:g=>g.next!==undefined&&R()<q?DUEL[duelPlace(g)].mv[duelMoves(g)[g.next]].hit.reduce((b,h,i,a)=>h<a[b]?i:b,0):best.d(g)});
 for(const q of[.15,.3])console.log('reads '+q*100+'% of moves v best',play(reader(q),best).split(',')[0]);
 console.log('one move only v best',['double','single','snap','drag','throw'].map(q=>q+' '+play({m:g=>Math.max(0,duelMoves(g).indexOf(q)),d:best.d},best,2000).split('%')[0].slice(5)+'%').join(', '));
}
