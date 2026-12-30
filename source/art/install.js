// Installing: a native prompt where the browser has one (Android, desktop), steps on iPhone.
{
const $=i=>document.getElementById(i),b=$('install'),d=$('idlg');
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ask=null;
const step=t=>$('isteps').innerHTML=t.map(x=>`<li>${x}</li>`).join('');
if(!app){
 b.hidden=false;
 if(ios)step(['Open this page in <b>Safari</b>, if it isn’t already.','Tap the <b>Share</b> icon, a square with an arrow. It may be behind the <b>…</b> button.','Scroll down and tap <b>Add to Home Screen</b>.','Tap <b>Add</b>.']);
 else step(['Open this page in <b>Chrome</b>, if it isn’t already.','Open the browser’s <b>menu</b>.','Tap <b>Install app</b> or <b>Add to Home screen</b>.']);
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
addEventListener('appinstalled',()=>{b.hidden=true;if(d.open)d.close()});
b.onclick=async()=>{if(ask){const a=ask;ask=null;a.prompt();return}d.showModal()};
$('iclose').onclick=()=>d.close();
d.onclick=e=>{if(e.target===d)d.close()};
// Updates: look for one at launch and whenever the app comes back to the front. A new version
// loads straight away if nothing has been tapped yet; otherwise a button offers it.
if('serviceWorker'in navigator){
 const had=!!navigator.serviceWorker.controller;let used=false,done=false;
 addEventListener('pointerdown',()=>used=true,{capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{})});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||done)return;done=true;if(used)$('newver').hidden=false;else location.reload()});
}
$('newver').onclick=()=>location.reload();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(async()=>{
 if(!app)return;
 navigator.storage?.persist?.().catch(()=>{});
 // wait until the service worker is in charge, or the first files would not be stored
 if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));
 // once installed, fetch the recordings quietly so words can be heard offline
 for(let i=0;i<50;i++){try{await fetch('clips/'+String(i).padStart(2,'0')+'.mp3')}catch(e){break}}
}).catch(()=>{});
}
