import { useEffect, useState } from 'react';
import { checkForUpdate } from './update.js';
import { VER } from './game/data.js';

// Shown while we look for updates and load the models, then the game starts
function Loader() {
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState('checking');
  useEffect(() => {
    (async () => {
      if (await checkForUpdate(() => setState('updating'))) return; // reloading
      setState('loading');
      try {
        const { preload } = await import('./game/assets.js');
        await preload(setProgress);
      } catch (err) {
        console.warn('Starting without models', err);
      }
      try {
        await import('./game/game.js');
        setState('done');
      } catch (err) {
        console.error(err);
        setState('failed');
      }
    })();
  }, []);
  if (state === 'done') return null;
  return (
    <div id="load">
      <img src="./logo.svg" alt="The Fifth Shard" />
      {state === 'failed'
        ? <button onClick={() => location.reload()}>Could not start. Tap to retry</button>
        : <>
            <div className={'lbar' + (state === 'loading' ? '' : ' busy')}><i style={state === 'loading' ? { width: progress * 100 + '%' } : undefined} /></div>
            <small>{state === 'checking' ? 'Checking for updates' : state === 'updating' ? 'Downloading a new version' : `Loading heroes and worlds, ${Math.round(progress * 100)}%`}</small>
            <small className="lver">{VER}</small>
          </>}
    </div>
  );
}

// The game engine drives this markup directly, so React renders it once
export default function App() {
  return (
    <>
<canvas id="c" />
<div id="ui" className="screen" />
<div id="bubbles" />
<div id="earned" className="hide" />
<div id="game" className="hide">
 <div id="me" className="hud" /><div id="obj" className="hud" /><div id="toast" className="hud" />
 <div id="top" className="hud"><button id="setB" aria-label="Settings"></button><button id="bagB" aria-label="Character" /><button id="invB" aria-label="Inventory" /><button id="leave" aria-label="Leave" /></div>
 <div id="up" className="hud hide" />
  <div id="clear" className="hud hide" />
 <div id="shop" className="box hide" />
 <div id="tut" className="hud hide" />
 <div id="perks" className="hud hide" />
 <div id="stick"><i /></div>
 <div id="pad" className="hud"><button data-s="0" /><button data-s="1" /><button data-s="4" style={{display:'none'}} /><button data-s="2" /><button id="potB" /><button id="shiftB" className="hide" /><div id="forms" className="hide" /><button id="atk" className="primary" /></div>
 <button id="qbtn" className="hud hide" aria-label="Quest log" /><aside id="quest" />
 <button id="talk" className="hud hide" style={{pointerEvents:'auto'}}>Talk</button>
  <button id="use" className="hud hide">Press</button><div id="pz" className="hud hide" />
</div>
<div id="char" className="screen hide"><div className="box"><div className="row" style={{justifyContent:'space-between',alignItems:'center'}}><b id="cname"></b><div id="ctabs" className="seg" /><button id="cx" className="ib" aria-label="Close" /></div><div className="doll"><div id="sw" className="slot" /><div id="st" className="slot" /><canvas id="pv" /><div id="sa" className="slot" /><div id="shm" className="slot" /><div id="sp" className="slot" /><div id="cpet" /></div><div id="cbag" /><div id="stats" /><div id="rec" /></div></div>
<div id="inv" className="screen hide" />
<div id="set" className="screen hide"><div className="box" id="setbox" /></div>
<div id="dlg" className="screen hide" />
<div id="rot">Turn your phone sideways<br />to play</div>
      <Loader />
    </>
  );
}
