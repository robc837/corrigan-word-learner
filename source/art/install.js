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
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(async()=>{
 if(!app)return;
 navigator.storage?.persist?.().catch(()=>{});
 // wait until the service worker is in charge, or the first files would not be stored
 if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));
 // once installed, fetch the recordings quietly so words can be heard offline
 for(let i=0;i<50;i++){try{await fetch('clips/'+String(i).padStart(2,'0')+'.mp3')}catch(e){break}}
}).catch(()=>{});
}
