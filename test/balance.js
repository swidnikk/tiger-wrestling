const fs=require('fs');const {Match,rngOf}=eval(fs.readFileSync(__dirname+'/../src/engine.js','utf8')+';({Match,rngOf})');
const S=(v={})=>({set:50,shot:50,spr:50,top:50,bot:50,str:50,gas:50,...v});const pl=(v={})=>({attack:'legs',setup:60,pace:55,choice:'bottom',top:'turn',lead:'attack',...v});
function go(a,b,n=6000){let w=0,how={},pts=[0,0],ex=0,src={};const r=rngOf(7);for(let k=0;k<n;k++){const m=new Match(a,b,{rng:r});const o=m.run();w+=o.w===0;how[o.how]=(how[o.how]||0)+1;pts[0]+=m.score[0];pts[1]+=m.score[1];ex+=m.log.length;for(const q in m.src[0])src[q]=(src[q]||0)+m.src[0][q]}
for(const h in how)how[h]=+(how[h]/n*100).toFixed(1);for(const h in src)src[h]=+(src[h]/n).toFixed(2);return[(w/n*100).toFixed(1),pts.map(x=>(x/n).toFixed(1)).join('-'),(ex/n).toFixed(0),JSON.stringify(how),JSON.stringify(src)].join(' ')}
const b={s:S(),plan:pl()};console.time('t');console.log('even',go(b,b));console.timeEnd('t');
for(const k in S())console.log('+10',k,go({s:S({[k]:60}),plan:pl()},b).split(' ')[0]);
for(const [k,vs] of Object.entries({attack:['ties','counter'],setup:[10,35,85],pace:[30,80],choice:['top','neutral'],top:['ride','release'],lead:['protect']}))for(const v of vs)console.log(k,v,go({s:S(),plan:pl({[k]:v})},b).split(' ').slice(0,2).join(' '));
