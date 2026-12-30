// Loads every model before the game starts
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {modelJobs} from './models.js';
import {sceneryJobs} from './scenery.js';
import {itemJobs} from './items.js';

export async function preload(onProgress){
  const loader=new GLTFLoader();
  const get=file=>Promise.race([loader.loadAsync('./models/'+file),new Promise((_,no)=>setTimeout(()=>no(new Error('timed out: '+file)),20000))]);
  const [first,second,...rest]=[...modelJobs(get),...sceneryJobs(get),...itemJobs(get)],total=rest.length+2;
  let done=0,failed=0;
  const run=job=>job().catch(err=>{failed++;console.warn('Model not loaded',err)}).finally(()=>onProgress(++done/total));
  await run(first);await run(second);
  const queue=[...rest],worker=async()=>{while(queue.length)await run(queue.shift())};
  await Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]);
  return failed;
}
