#!/bin/sh
# Puts the game, a stand-in 3D engine and the tests together in tests/.out
set -e
T=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$T"); O="$T/.out"
ESBUILD=${ESBUILD:-$R/node_modules/.bin/esbuild}
[ -x "$ESBUILD" ] || ESBUILD=$(command -v esbuild) || { echo "esbuild not found: run npm ci first"; exit 1; }
rm -rf "$O"; mkdir -p "$O"
cp "$T"/browser/* "$T"/page/* "$T/package.json" "$O"/
cp -r "$R/src/story" "$R/src/game" "$R/src/ui" "$O"/
cp -r "$R/public/cards" "$R/public/help" "$O"/
cp "$R/src/net.js" "$R/src/seal.js" "$R/src/styles.css" "$O"/
cd "$O"
echo ';window.__t={enterStage,storyTick,start,load,save,menu,heroStep,mapStep,dialog,summary,get G(){return G},get V(){return V},me,lobbyTest(r,n){role=r;myId=r=="host"?"h":"x";room="abc";const all={h:{name:"Kab",c:"knight",ready:true},x:{name:"Sam",c:"mage",ready:true},y:{name:"Priya",c:"ranger"},z:{name:"Leo",c:"rogue"}};lobby=Object.fromEntries(Object.entries(all).slice(0,n||3));if(G)G=null;$("#game").classList.add("hide");lobbyScreen()}};' >> game/game.js
echo ';window.__t.endless=P.endless;' >> game/game.js
echo ';{const L=load,V=save,mine=()=>RS.heroes().length;window.__t.load=(k,d)=>k=="story"&&mine()?RS.loadStory():k=="endless"&&mine()?RS.loadEndless():L(k,d);window.__t.save=(k,v)=>{if(k=="story"&&mine())return RS.saveStory(v);if(k=="endless"&&mine())return RS.saveEndless(v);V(k,v);if(k=="beaten")RS.markDone()};window.__t.hero=()=>{if(!RS.heroes().length)RS.addHero({c:"knight",name:"Tess"})};window.__t.character=()=>{if(!RS.heroes().length)RS.addHero({c:"knight",name:"Kab"});menu();document.querySelector("#editMe").click();document.querySelector(".hcard.main [data-do=edit]").click()}}' >> game/game.js
"$ESBUILD" game/game.js --bundle --platform=neutral --format=cjs --external:three --external:'three/*' --external:peerjs --external:qrcode --external:jsqr --outfile=run.js --log-level=warning && sed -i -E 's/__toESM\((require\("(three[^"]*|peerjs|qrcode|jsqr)"\))(, 1)?\)/\1/g' run.js && sed -i '1i const exports={},module={exports};' run.js && sed -i -E 's/import_qrcode[0-9]*\.default\.toDataURL\(/(async()=>"data:image\/gif;base64,R0lGODlhAQABAIAAAP\/\/\/wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==")(/' run.js
sed -i '1i "use strict";' run.js
python3 - <<'PY'
import re,glob
for n in ['index.html','join.html']:
    h=open(n).read()
    h=re.sub(r'<link rel="stylesheet" href="ui/[^"]*">','',h)
    h=h.replace('<body>',''.join(f'<link rel="stylesheet" href="{f}">' for f in sorted(glob.glob('ui/*.css')))+'<body>',1)
    open(n,'w').write(h)
PY
sed 's/require("peerjs")/(window.__Peer)/' run.js > runj.js
