if(!location.search.includes('fresh')&&window.localStorage&&!localStorage.getItem('ew_name'))localStorage.setItem('ew_name','"Kab"');
if(!location.search.includes('fresh')&&window.localStorage&&!localStorage.getItem('ew_face'))localStorage.setItem('ew_face','[0,0,1,0,0,0]');
const any=()=>{const c={};return new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:k===Symbol.iterator?function*(){}:k==='count'?3:k==='length'?0:k==='index'?null:(k in c?c[k]:(c[k]=any())),set:(t,k,v)=>(c[k]=v,true),apply:()=>any(),construct:()=>any()})};
window.require=()=>any();
