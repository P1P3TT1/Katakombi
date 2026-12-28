/* Botti pelaa retkiä. Käyttö: node enteet.js [retkiä] [taso 1-8] [enne] */
const path = require('path'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..'), PAGE = 'file://' + path.join(ROOT, 'index.html');
const fs=require('fs');const G=eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8')+';G');const N=+(process.argv[2]||300);const asc=+(process.argv[3]||1)-1;
const S={},BO={};let w=0,d=0,loop=0,fl=0,bad=0;
for(let i=0;i<N;i++){const R=G.newRun({unl:G.LOCKED,seed:'b'+i,omen:process.argv[4]||null,hero:['kaivaja','kauppias','meedio'][i%3],asc});
 while(1){let n=0;fl++;while(!G.met(R)&&!G.cleared(R)&&n++<900){const F=R.F;if(F.stock.length+F.waste.length+F.found.flat().length+F.tab.flat().length!==52)throw 'kortit';if(G.canFinish(R)){if(!G.finishStep(R)){bad++;break}continue}
  const h=G.hint(R);if(h){if(h.draw)G.draw(R);else G.move(R,G.locate(F,h.id),h.to);continue}
  const hp=G.helping?G.helping(R):[0].slice(0,R.potions.length);if(hp.length&&G.usePotion(R,hp[0]))continue;if(!G.candle(R))break;if(!G.useful(R))bad++}
  if(n>=900)loop++;G.flush();const ok=G.met(R)||G.cleared(R);const k=R.F.boss||'k'+R.floor;(BO[k]=BO[k]||[0,0])[0]++;if(!ok){d+=R.floor;break}BO[k][1]++;G.endFloor(R);if(R.phase==='won'){w++;d+=10;break}
  for(const i of[0,1,3,4,2])if(!G.why(R,R.shop[i]))G.buy(R,i,0);G.startFloor(R,R.doors[0])}}
console.log('taso',asc+1,'voitto',(100*w/N).toFixed(1)+'%','syvyys',(d/N).toFixed(2),'silmukoita',loop+'/'+fl,'tehottomia',bad);console.log('  ',Object.entries(BO).map(([k,v])=>k+':'+(v[1]/v[0]).toFixed(2)).join(' '));
