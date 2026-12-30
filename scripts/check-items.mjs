// Run before every build: every item model, its data and its texture must be where it is asked for,
// and repainting must change only the chosen pixels.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';

const src=readFileSync('src/game/items.js','utf8');
const files=[...src.matchAll(/\['((?:bottle|smokebomb|resource|spellbook)\w*)',0x/g)].map(m=>m[1]);
assert.equal(files.length,7,'seven items come from files');
for(const name of files){
  const path=`public/models/items/${name}.gltf`,gltf=JSON.parse(readFileSync(path,'utf8'));
  for(const{uri}of[...gltf.buffers,...gltf.images])assert.ok(existsSync(join(dirname(path),uri)),`${name}: ${uri} is missing`);
}
assert.ok(readFileSync('public/models/Skeleton_Minion.glb').includes('Skeleton_Minion_Head'),'the skull is in the skeleton');

const code=src.slice(src.indexOf('export function repaint'),src.indexOf('function skin(')).replace('export ','');
const repaint=new Function(code+'return repaint')();
const px=new Uint8ClampedArray([40,160,120,255, 200,150,100,255]); // bottle glass, then cork
repaint(px,0xff0000,(h,s)=>h>130&&h<215&&s>.3);
assert.ok(px[0]>100&&px[1]==0&&px[2]==0,'glass takes the new colour');
assert.deepEqual([...px.slice(4,7)],[200,150,100],'cork is left alone');
console.log('Items OK');
