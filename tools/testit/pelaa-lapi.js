/* Pelaa retken ja päivän retken selaimessa ja tarkistaa, että siirtoloki toistuu oikein */
const path = require('path'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..'), PAGE = 'file://' + path.join(ROOT, 'index.html');
const {chromium}=require('playwright');const fs=require('fs');const G=eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8')+';G');
(async()=>{const b=await chromium.launch();const errs=[];const DB={};
const mk=async(w,h,seed,S)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));await p.route(/^https?:/,r=>r.abort());
 await p.exposeFunction('_set',(k,v)=>{if(JSON.stringify(v)===undefined)throw 1;DB[k]=v});await p.exposeFunction('_get',k=>DB[k]??null);await p.exposeFunction('_all',c=>Object.entries(DB).filter(([k])=>k.startsWith(c+'/')).map(x=>x[1]));
 await p.addInitScript(([m,s])=>{if(!localStorage.getItem('katakombi-meta-v1'))localStorage.setItem('katakombi-meta-v1',JSON.stringify(m));if(s&&!localStorage.getItem('done')){localStorage.setItem('katakombi-retki-v1',JSON.stringify(s));localStorage.setItem('done','1')}
  const q=c=>({orderBy:()=>q(c),limit:()=>q(c),get:async()=>({docs:(await _all(c)).map(d=>({data:()=>d}))})});
  window.claude={use:async n=>n==='db'?{doc:k=>({set:v=>_set(k,v),get:async()=>{const v=await _get(k);return{exists:!!v,data:()=>v,metadata:{}}}}),collection:q}:null}},[seed,S]);
 await p.goto(PAGE,{waitUntil:'domcontentloaded'});await p.waitForTimeout(250);return p};
const play=async(p,max)=>{for(let i=0;i<max;i++){const st=await p.evaluate(()=>({d:dlg.open,h:dlg.querySelector('h2')?.textContent,s:!document.getElementById('shop').hidden,k:!document.getElementById('descend').hidden,R:JSON.parse(localStorage.getItem('katakombi-retki-v1')||'null')?.R}));
 if(st.d){if(/sammui|voitettu/.test(st.h))return st.h;await p.click('.acts button');continue}
 if(st.s){if(await p.$('#toShop')){await p.click('#toShop');continue}if(await p.$('#doors')){await p.click('#doors button');continue}const g=await p.$('.offer>.go:not([disabled])');if(g){await g.click();continue}await p.click('#toFloor');await p.waitForTimeout(30);continue}
 const R=st.R,F=R.F,P=[0,1,2,3,4,5,6];let t=null;
 for(const q of P){const a=F.tab[q];if(a.length&&[0,1,2,3].some(f=>G.canFound(R,G.last(a),f))){t=G.last(a);break}const i=a.findIndex((id,i)=>F.up[id]&&G.movable(R,{t:'tab',p:q,idx:i}));if(i>0&&!F.up[a[i-1]]&&P.some(x=>x!==q&&G.canTab(R,a[i],x))){t=a[i];break}}
 if(t==null&&F.waste.length){const c=G.last(F.waste);if([0,1,2,3].some(f=>G.canFound(R,c,f))||P.some(x=>G.canTab(R,c,x)))t=c}
 if(t==null&&st.k){await p.click('#descend');continue}
 await p.evaluate(t=>{const e=t==null?document.querySelector('.slot'):document.querySelector(`.card[data-id="${t}"]`);const b=document.getElementById('board');const o={bubbles:true,clientX:50,clientY:50,pointerId:1};e.dispatchEvent(new PointerEvent('pointerdown',o));b.dispatchEvent(new PointerEvent('pointerup',o))},t);
 if(t==null&&!F.stock.length&&!(F.turns&&F.waste.length)){await p.waitForTimeout(700);if(!await p.evaluate(()=>dlg.open)){await p.click('#menu');await p.click('.acts button:has-text("Luovuta")');await p.click('.acts button')}}}return 'max'};
await (async()=>{const p=await mk(390,844,{best:9,wins:1,asc:7,runs:3,feats:['peili','kello']});
 await p.click('#new');for(let i=0;i<2;i++)await p.click('#easier');await p.click('#harder');await p.click('.acts .go');await p.click('.opts button');
 console.log('retki',await play(p,900));await p.click('.feel button');await p.fill('#note','testi <b>');await p.click('.acts button:nth-child(2)');
 await p.click('#daily');await p.click('.acts button');console.log('päivän',await play(p,900));await p.click('.acts button:nth-child(2)');await p.waitForTimeout(200);await p.click('#diary');await p.waitForTimeout(300);await p.evaluate(()=>dlg.scrollTop=520);
})();
let p; // ulkoasu: täysikuu + kutoja, kolme ovea, vanha v1-tallennus
const R=G.newRun({seed:'z',hero:'kaivaja',asc:7,omen:'kuu',unl:[]});R.relics=['kartta','peili','orpo'];R.floor=2;R.bosses[3]='seitti';G.startFloor(R,{hz:['rauha']});G.last(R.F.tab[2])!=null&&(R.ench[G.last(R.F.tab[2])]='kirous');
p=await mk(390,844,{best:3,runs:2},{R,undoS:[]});await p.click('#cont');await p.waitForTimeout(200);
const S=JSON.parse(JSON.stringify(R));S.F.score=5000;G.endFloor(S);p=await mk(360,640,{best:3,runs:2},{R:S,undoS:[]});await p.click('#cont');await p.waitForTimeout(100);await p.evaluate(()=>document.getElementById('shop').scrollTop=9999);
// lokin toisto
const id=s=>'SHDC'.indexOf(s[0])*13+ +s.slice(1)-1;let ok=0,bad=0;
for(const k in DB)if(k.startsWith('moves/')){const m=DB[k],run=DB['runs/'+m.run];if(m.ev.some(e=>/ [cpfu]( |$)/.test(e.split(' |')[0])))continue;
 const pi=s=>s?s.split(' ').map(id):[];const t=m.deal.tab.map(pi);let st=pi(m.deal.stock),w=[],f=m.deal.found.map(pi);const at=c=>c==='w'?w:c[0]==='f'?f[c[1]-1]:t[c[1]-1];const boss=run.floors.find(x=>x.n===m.floor).boss;if(boss==='multa')continue;let good=true;
 for(const e of m.ev){const [,c,x,mv]=e.split(' |')[0].split(' ');if(c==='d')for(let i=0;i<m.draw&&st.length;i++)w.push(st.pop());if(c==='r'){st=w.reverse();w=[]}if(c==='m'){const[a,b]=mv.split('>'),i=at(a).indexOf(id(x));if(i<0){good=false;break}at(b).push(...at(a).splice(i))}}
 const F=run.floors.find(x=>x.n===m.floor);good&&=f.flat().length===F.found;good?ok++:bad++}
console.log('toistettu',ok,'virheitä',bad,'asiakirjoja',Object.keys(DB).length,'suurin',Math.max(...Object.values(DB).map(x=>JSON.stringify(x).length)));
const r=Object.values(DB).find(x=>x.note);console.log(JSON.stringify({...r,floors:r.floors.slice(0,1),shops:r.shops.slice(0,1)},null,0));console.log(errs);await b.close()})()
