// Co-op: host a game, or join one by typing its number or scanning its QR code
import {icon} from '../game/icons.js';

export const showCode=room=>/^ew\d{6}$/.test(room)?room.slice(2,5)+' '+room.slice(5):room.slice(2).toUpperCase();
// Only the room is taken from a scanned code; the game never visits the address in it
export const roomFrom=text=>/[?&]join=(ew[a-z0-9]{4,8})(?![a-z0-9])/.exec(String(text))?.[1]||null;
export const roomTyped=text=>{const n=String(text).replace(/\D/g,'');return n.length==6?'ew'+n:null};

export const coopHtml=back=>`<div class="screen coop">${back}<h2>Co-op</h2><div class="cocols">
<section><h3>Host a game</h3><p>Open a lobby and invite up to three friends.</p><button class="primary" id="hostG">Host</button></section>
<section><h3>Join a game</h3><p>Type the number on the host's screen.</p>
<div class="coderow"><input id="code" inputmode="numeric" maxlength="7" placeholder="000 000" autocomplete="off" aria-label="Game number"><button class="primary" id="joinG">Join</button></div>
<div class="err" id="codeErr"></div><button id="scanG">Scan QR code</button></section></div></div>`;

let stream=null,looking=0;
export function stopJoinScan(){looking++;stream?.getTracks().forEach(t=>t.stop());stream=null}
export async function joinScan(ui,back,onBack,onRoom){
  stopJoinScan();const mine=++looking,$=s=>document.querySelector(s);
  ui(`<div class="screen coop">${back}<h2>Scan to join</h2><div class="coscan"><video id="cam" playsinline muted></video><p id="scanNote">Starting the camera…</p></div></div>`);
  $('#back').onclick=()=>{stopJoinScan();onBack()};
  const cannot=why=>{if($('#scanNote')){$('#scanNote').innerHTML=why+'<br>Open your <b>Camera app</b> and point it at the code, or go back and type the number.';$('#cam').classList.add('hide')}};
  let detector;
  try{if(!globalThis.BarcodeDetector||!(await globalThis.BarcodeDetector.getSupportedFormats()).includes('qr_code'))throw 0;detector=new globalThis.BarcodeDetector({formats:['qr_code']})}
  catch{return cannot('This browser cannot scan inside the game.')}
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    if(mine!=looking||!$('#cam')){s.getTracks().forEach(t=>t.stop());return}
    stream=s;const v=$('#cam');v.srcObject=s;await v.play();$('#scanNote').textContent="Point at the host's QR code";
    const look=async()=>{
      if(mine!=looking)return;if(!v.isConnected)return stopJoinScan();
      try{for(const f of await detector.detect(v)){const room=roomFrom(f.rawValue);if(room){stopJoinScan();return onRoom(room)}$('#scanNote').textContent='That is not a join code'}}catch{}
      setTimeout(look,250)};
    look();
  }catch{cannot('The camera is not available. Allow camera access and try again.')}
}
