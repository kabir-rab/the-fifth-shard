// Run before every build: every cape has its own crest.
import assert from 'node:assert/strict';
import {CRESTS,crestFor,crestSvg} from '../src/game/crests.js';
import {CAPES} from '../src/game/achievements.js';
import {ROLES} from '../src/game/data.js';

const worn=[...ROLES.filter(k=>k!='reaver'),'showoff'].map(k=>crestFor(k,0)),earned=CAPES.slice(1).map((c,i)=>crestFor('knight',i+1));
assert.ok([...worn,...earned].every(k=>CRESTS[k]),'no cape without a crest');
assert.equal(new Set([...worn,...earned]).size,worn.length+earned.length,'and no two alike');
for(const k in CRESTS){assert.ok(crestSvg(k).includes('<path'));for(const[d]of CRESTS[k].layers)assert.ok(!/NaN|undefined/.test(d),k)}
console.log('Crests OK');
