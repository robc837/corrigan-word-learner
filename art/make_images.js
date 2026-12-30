// icon, share picture, opening screens and store-style screenshots. usage: node make_images.js <site url>
const {chromium}=require('playwright'),fs=require('fs'),D=__dirname+'/';
const SP=[[375,667,2],[414,736,3],[375,812,3],[414,896,2],[414,896,3],[390,844,3],[428,926,3],[393,852,3],[430,932,3],[402,874,3],[440,956,3],[420,912,3]];
(async()=>{const b=await chromium.launch();fs.mkdirSync(D+'img',{recursive:true});
const p=await b.newPage();const shot=async(w,h,f,u)=>{await p.setViewportSize({width:w,height:h});await p.goto(u);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(100);await p.screenshot({path:D+'img/'+f})};
for(const[n,f]of[[192,'icon-192.png'],[512,'icon-512.png'],[180,'apple-touch-icon.png']])await shot(n,n,f,'file://'+D+'icon.html');
const ic=fs.readFileSync(D+'icon.html','utf8').match(/<g transform[\s\S]*<\/g>/)[0];
const page=(w,h,body)=>{const f=D+'tmp.html';fs.writeFileSync(f,`<!DOCTYPE html><meta charset=utf-8><style>@font-face{font-family:C;src:url(fonts/caslon-700.woff2)}@font-face{font-family:F;src:url(fonts/figtree.woff2);font-weight:300 900}body{margin:0;width:${w}px;height:${h}px;background:#b80f2e;color:#fff;overflow:hidden}</style>${body}`);return'file://'+f};
await shot(1200,630,'share.png',page(1200,630,`<div style="display:flex;align-items:center;height:100%;padding:0 80px;gap:60px;box-sizing:border-box"><svg viewBox="80 60 352 392" width="370">${ic}</svg><div><div style="font:700 92px/1 C">Corrigan<br>Word Learner</div><div style="font:500 34px/1.35 F;margin-top:26px">1,000 words worth knowing,<br>and how to say them</div></div></div>`));
for(const[w,h,d]of SP){const k=w+'x'+h;
 await shot(w*d,h*d,`splash-${k}@${d}.png`,page(w*d,h*d,`<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${22*d}px"><svg viewBox="80 60 352 392" width="${120*d}">${ic}</svg><div style="font:700 ${30*d}px C">Corrigan Word Learner</div></div>`))}
fs.unlinkSync(D+'tmp.html');fs.writeFileSync(D+'splash.json',JSON.stringify(SP));
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3}),q=await c.newPage();
await q.goto(process.argv[2]+'#w-ubiquitous');await q.waitForTimeout(600);await q.screenshot({path:D+'img/screen-learn.png'});
await q.goto(process.argv[2]+'#words');await q.waitForTimeout(400);await q.screenshot({path:D+'img/screen-words.png'});
await q.goto(process.argv[2]+'#quiz');await q.waitForTimeout(400);await q.screenshot({path:D+'img/screen-quiz.png'});
await b.close()})()
