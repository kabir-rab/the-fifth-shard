// Reads QR codes from the camera for both scanners (join a game, scan a player).
// The browser's own reader is used where it has one. Elsewhere, such as on iPhone, jsQR is loaded when a scan starts.
export const CAMERA={video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}}};
const MAX=1024; // longest side given to jsQR: enough for a full player card, light enough for older phones

async function builtIn(){
  try{
    const B=globalThis.BarcodeDetector;if(!B||!(await B.getSupportedFormats()).includes('qr_code'))return null;
    const d=new B({formats:['qr_code']});return async video=>(await d.detect(video)).map(f=>f.rawValue);
  }catch{return null}
}
async function bundled(){
  const jsQR=(await import('jsqr')).default,cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true});
  return async video=>{
    const w=video.videoWidth,h=video.videoHeight;if(!w||!h)return[];
    const k=Math.min(1,MAX/Math.max(w,h)),cw=Math.round(w*k),ch=Math.round(h*k);
    if(cv.width!=cw||cv.height!=ch){cv.width=cw;cv.height=ch}
    x.drawImage(video,0,0,cw,ch);
    const found=jsQR(x.getImageData(0,0,cw,ch).data,cw,ch,{inversionAttempts:'dontInvert'});
    return found?.data?[found.data]:[];
  };
}
// Gives a function that takes a playing video and returns the text of each code in view
export const qrReader=async()=>await builtIn()||await bundled();
