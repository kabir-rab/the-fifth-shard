import { useEffect } from 'react';

// The game engine drives this markup directly, so React renders it once
export default function App() {
  useEffect(() => { import('./game/game.js'); }, []);
  return (
    <>
<canvas id="c" />
<div id="ui" className="screen" />
<div id="game" className="hide">
 <div id="me" className="hud" /><div id="obj" className="hud" /><div id="toast" className="hud" />
 <div id="top" className="hud"><button id="setB" aria-label="Settings"></button><button id="bagB" aria-label="Character" /><button id="leave" aria-label="Leave" /></div>
 <div id="up" className="hud hide" />
 <div id="shop" className="box hide" />
 <div id="stick"><i /></div>
 <div id="pad" className="hud"><button data-s="0" /><button data-s="1" /><button data-s="4" style={{display:'none'}} /><button data-s="2" /><button id="potB" /><button id="atk" className="primary" /></div>
 <button id="qbtn" className="hud hide" aria-label="Quest log" /><aside id="quest" />
 <button id="talk" className="hud hide" style={{pointerEvents:'auto'}}>Talk</button>
</div>
<div id="char" className="screen hide"><div className="box"><div className="row" style={{justifyContent:'space-between',alignItems:'center'}}><b id="cname"></b><button id="cx" style={{padding:'4px 14px'}}>Close</button></div><div className="doll"><div id="sw" className="slot" /><div id="st" className="slot" /><canvas id="pv" /><div id="sa" className="slot" /><div id="sp" className="slot" /></div><div id="stats" /><div id="rec" /></div></div>
<div id="set" className="screen hide"><div className="box" id="setbox" /></div>
<div id="dlg" className="screen hide" />
<div id="rot">Turn your phone sideways<br />to play</div>
    </>
  );
}
