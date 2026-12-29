// The story map: one card per chapter, one node per stage
export const chaptersHtml=({chapters,levels,reach,now,stars,hard,level,back})=>{
  const key=l=>(hard?'h:':'')+l.id,got=levels.reduce((n,l)=>n+(stars[key(l)]||0),0);
  let i=0;
  const cards=chapters.map((c,ci)=>{
    const nodes=c.levels.map(()=>{const n=i++,l=levels[n],open=n<=reach,s=stars[key(l)]||0;
      return `<button class="node${n==now?' now':''}${open?'':' locked'}" ${open?`data-level="${n}"`:'disabled'}><i>${open?n+1:'🔒'}</i><span><b>${l.name}</b><small>${'★'.repeat(s)}<u>${'★'.repeat(3-s)}</u></small></span></button>`}).join('');
    return `<section class="chap${i-c.levels.length>reach?' locked':''}"><h3><small>Chapter ${ci+1}</small>${c.name}</h3>${nodes}</section>`}).join('');
  return `<div class="screen cmap">${back}<header><h2>Your story${hard?' <em>Heroic</em>':''}</h2><small>Level ${level} hero · ★ ${got} of ${levels.length*3}</small></header>
  <div class="chaps">${cards}</div>
  <footer><button id="newS">New game</button><button id="cont" class="primary">Continue: stage ${now+1}</button></footer></div>`;
};
