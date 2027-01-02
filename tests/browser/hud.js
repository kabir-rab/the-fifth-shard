// The health panel keeps its width, sits small in the corner; the pencil clears the cards
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];
for(const[w,h,inset]of[[844,390],[780,330],[667,375],[1280,720]]){
  const pg=await b.newPage({viewport:{width:w,height:h}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+__dirname+'/index.html');await pg.waitForTimeout(700);
  await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('ew_face','[0,0,1,0,0,0]');__t.me.name='Drakwar';__t.me.c='mage';__t.menu()});await pg.waitForTimeout(500);
  const m=await pg.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),e=r('#editMe'),first=[...document.querySelectorAll('#story,#solo')].map(x=>x.getBoundingClientRect().left),hit=document.elementFromPoint(e.left+e.width/2,e.top+e.height/2);return{pencil:[Math.round(e.left),Math.round(e.right)],cards:Math.round(Math.min(...first)),clickable:!!hit.closest('#editMe')}});
  console.log(w,JSON.stringify(m),m.pencil[1]<m.cards&&m.clickable?'ok':'\nFAIL pencil');
  await pg.screenshot({path:'m'+w+'.png'});
  await pg.evaluate(()=>__t.heroStep('story'));await pg.waitForTimeout(200);await pg.click('#next');await pg.waitForTimeout(300);await pg.click('#tskip');await pg.waitForTimeout(900);
  const s=await pg.evaluate(()=>['#me .who','#me .who>div','#me .bar.hp','#atk'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return q+' '+Math.round(r.width)+'x'+Math.round(r.height)}).join(' | '));
  console.log(w,s);await pg.screenshot({path:'h'+w+'.png'});await pg.close();
}
console.log('errors',errs);await b.close()})();
