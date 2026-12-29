// Everything the game keeps on this device, written to and read from one file.
// Only our own "ew_" keys: other games on the same address share this storage.
const PRE='ew_',FORMAT=1;
const own=()=>Object.keys(localStorage).filter(k=>k.startsWith(PRE));
export function pack(version){
  const data={};for(const k of own())data[k.slice(PRE.length)]=localStorage.getItem(k);
  return JSON.stringify({game:'the-fifth-shard',format:FORMAT,version,saved:new Date().toISOString(),data});
}
// Checks the whole file before anything on the device is touched
export function unpack(text){
  const wrong=()=>new Error('That is not a Fifth Shard save file.');
  let f;try{f=JSON.parse(text)}catch(e){throw wrong()}
  if(f?.game!='the-fifth-shard'||!f.data||typeof f.data!='object')throw wrong();
  if(f.format>FORMAT)throw new Error('That file is from a newer version. Update the game, then try again.');
  const list=Object.entries(f.data);
  if(!list.length)throw new Error('That save file is empty.');
  for(const[k,v]of list){if(!/^[\w-]+$/.test(k)||typeof v!='string')throw wrong();try{JSON.parse(v)}catch(e){throw wrong()}}
  return f;
}
// Replaces what is here. If writing fails part way, the old save is put back.
export function restore(f){
  const before=own().map(k=>[k,localStorage.getItem(k)]),wipe=()=>own().forEach(k=>localStorage.removeItem(k));
  try{wipe();for(const[k,v]of Object.entries(f.data))localStorage.setItem(PRE+k,v)}
  catch(e){wipe();for(const[k,v]of before)localStorage.setItem(k,v);throw new Error('There was no room to load that file. Nothing was changed.')}
}
