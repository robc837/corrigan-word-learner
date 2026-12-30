{
const O=Ogden,E=O.make(OGDEN),L=O.LIFE,$=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const gbp=n=>(n<0?'−£':'£')+Math.abs(n).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const m2=n=>n.toFixed(2);
class Bad extends Error{}
// Blank gives the default; anything unreadable, or outside the limits, is an error rather than a guess.
const num=(v,name,def,lo=0,hi=1e10)=>{
 const s=String(v??'').replace(/[£,\s]/g,'');
 if(!s){if(def===undefined)throw new Bad('Enter '+name+'.');return def}
 const n=Number(s);if(!isFinite(n)||n<lo||n>hi)throw new Bad('Check '+name+'.');return n};
const KIND={
 earn:['Loss of earnings','Annual net loss to retirement, with contingencies'],
 life:['Loss for life or between ages','One annual figure, one multiplier'],
 split:['Split multiplier','Annual figure changes at chosen ages'],
 term:['Fixed term','A set number of years, no mortality'],
 cost:['One-off or replacement cost','Paid at a future date, once or repeatedly'],
 past:['Past loss','Accident to trial, with interest']};
const NEW={
 earn:{pre:'',post:'',start:'',ret:'68',edu:'2',e1:true,d1:false,e2:false,d2:true,f1:'',f2:''},
 life:{amt:'',from:'',to:''},split:{f:'',bands:[{to:'',amt:''},{to:'',amt:''}]},
 term:{amt:'',yrs:'',delay:''},cost:{amt:'',first:'',every:'',to:''},past:{amt:'',got:'',rate:''}};
const local=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map((n,i)=>String(n).padStart(i?2:4,'0')).join('-');
const blank=()=>({eg:false,sex:'M',trial:local(new Date()),acc:'',dob:'',ay:'',am:'',older:'',death:'',heads:[]});
const example=()=>{const y=new Date().getFullYear();return{eg:true,sex:'M',trial:local(new Date()),acc:(y-3)+'-03-14',dob:'',ay:'40',am:'0',older:'',death:'',heads:[
 {k:'earn',name:'Loss of earnings',...NEW.earn,pre:'32000',post:'9000',e2:true},
 {k:'split',name:'Care and assistance',f:'',bands:[{to:'60',amt:'8000'},{to:'75',amt:'15000'},{to:'',amt:'32000'}]},
 {k:'term',name:'Physiotherapy',amt:'1200',yrs:'5',delay:''}]}};
let S,last=null;
try{S=JSON.parse(sessionStorage.getItem('ogden1'))}catch{}
if(!S||!S.heads)S=example();

const claimant=()=>{
 const ay=num(S.ay,'the age at trial',undefined,0,100),am=num(S.am,'the months (0 to 11)',0,0,11.999);
 const t=O.parse(S.trial),b=O.parse(S.dob),a=O.parse(S.acc);
 if(!Number.isInteger(ay))throw new Bad('Enter the age in whole years, and use the months box for the rest.');
 if(a&&t&&S.acc>S.trial)throw new Bad('The accident date is after the trial date.');
 if(a&&b&&S.acc<S.dob)throw new Bad('The accident date is before the date of birth.');
 const age=b&&t?O.years(b,t):ay+am/12;
 if(age<0)throw new Bad('The date of birth is after the trial date.');
 const death=num(S.death,'the agreed age at death',null,0,125);
 if(death!=null&&death<=age)throw new Bad('The agreed age at death must be later than the age at trial.');
 const older=num(S.older,'the years to add to the age',0,0,60);
 if(older&&death!=null)throw new Bad('Use either years added to age or an agreed age at death, not both.');
 if(age+older>100)throw new Bad('The tables cover ages at trial from 0 to 100 only.');
 return{sex:S.sex,age,death,older,since:a&&t?O.years(a,t):null}};
const ageTxt=a=>String(Math.round(a*100)/100);
const agesOk=(c,a,b)=>{if(b<=a)throw new Bad('The end age must be later than the start age.')};

// Each returns {total, past?, lines:[text], bar?}
const CALC={
 earn(h,c){
  const pre=num(h.pre,'the annual net earnings but for the accident'),post=num(h.post,'the residual earnings',0),ret=num(h.ret,'the retirement age',undefined,1,100);
  const st=num(h.start,'the age work starts',c.age,0,100);
  if(st<c.age)throw new Bad('Work cannot start before the age at trial. Leave that box blank.');agesOk(c,st,ret);
  const M=E.between(c,st,ret,E.work),lines=[st>c.age?`Multiplier from age ${ageTxt(st)} to ${ageTxt(ret)}: ${m2(E.work(c,ret))} − ${m2(E.work(c,st))} = ${m2(M)}`:`Multiplier to age ${ageTxt(ret)}: ${m2(M)}`];
  if(c.death!=null&&c.death<ret)lines.push('Stops at the agreed age at death. Lost years are not included');
  const side=(name,amt,emp,dis,over)=>{
   let f=num(over,'the contingency factor',null,0,1),src='entered by you';
   if(f==null){const r=E.factor(c,{emp,dis,edu:+h.edu,age:st});if(!r)throw new Bad(st>=55?'Tables A to D stop at age 54. Enter your own contingency factors in the override boxes.':'Tables A to D give no factor for this age and education level. Enter your own in the override boxes, or change the level.');f=r.f;src='Table '+r.table}
   const adj=O.r2(M*f),v=O.r2(amt*adj);
   lines.push(`${name}: ${gbp(amt)} × (${m2(M)} × ${f} = ${m2(adj)}) = ${gbp(v)}. Factor ${src}`);return v};
  const a=side('But for the accident',pre,h.e1,h.d1,h.f1),b=post?side('Less residual earnings',post,h.e2,h.d2,h.f2):0;
  return{total:O.r2(a-b),lines}},
 life(h,c){
  const amt=num(h.amt,'the annual loss'),from=num(h.from,'the start age',c.age,0,125),to=num(h.to,'the end age',L,0,125);
  if(from<c.age)throw new Bad('The start age is before trial. Claim that period as a past loss.');agesOk(c,from,to);
  const m=E.between(c,from,to),lines=[];
  if(from>c.age)lines.push(`Multiplier: ${m2(E.mult(c,to))} (trial to ${to===L?'end of life':'age '+ageTxt(to)}) − ${m2(E.mult(c,from))} (trial to age ${ageTxt(from)}) = ${m2(m)}`);
  const v=O.r2(amt*m);lines.push(`${gbp(amt)} × ${m2(m)} = ${gbp(v)}`);return{total:v,lines}},
 split(h,c){
  const f=num(h.f,'the contingency factor',1,0,1),lines=[],bar=[],B=f===1?E.mult:E.work;let from=c.age,total=0,sum=0;
  h.bands.forEach((b,i)=>{
   const end=i===h.bands.length-1,to=num(b.to,'the end age of period '+(i+1),end?L:undefined,0,125),amt=num(b.amt,'the annual figure for period '+(i+1));
   if(to<=from)throw new Bad(`Period ${i+1} must end after age ${ageTxt(from)}.`);
   const m=E.between(c,from,to,B),adj=O.r2(m*f),v=O.r2(amt*adj),lab=`${ageTxt(from)} to ${to===L?'life':ageTxt(to)}`;
   lines.push(`Age ${lab}: ${gbp(amt)} × ${f===1?m2(m):`(${m2(m)} × ${f} = ${m2(adj)})`} = ${gbp(v)}`);
   bar.push([lab,m]);sum=O.r2(sum+m);total=O.r2(total+v);from=to});
  lines.push(`Check: the periods add up to ${m2(sum)}; the single multiplier to ${from===L?'end of life':'age '+ageTxt(from)} is ${m2(B(c,from))}`);
  return{total,lines,bar}},
 term(h){
  const amt=num(h.amt,'the annual loss'),n=num(h.yrs,'the number of years',undefined,.01,125),d=num(h.delay,'the delay',0,0,125);
  const m=O.r2(O.certain(n)),lines=[`Multiplier for ${n} years certain (Table 36): ${m2(m)}`];let mm=m;
  if(d){const q=+O.discount(d).toFixed(4);mm=O.r2(m*q);lines.push(`Starting in ${d} years, discounted by ${q.toFixed(4)} (Table 35): ${m2(mm)}`)}
  const v=O.r2(amt*mm);lines.push(`${gbp(amt)} × ${m2(mm)} = ${gbp(v)}`);return{total:v,lines}},
 cost(h,c){
  const amt=num(h.amt,'the cost'),n=num(h.first,'the years until first payment',0,0,125),e=num(h.every,'the replacement interval',0,.1,100),q=+O.discount(n).toFixed(4),v=O.r2(amt*q);
  const lines=[`${n?`In ${n} years`:'Paid now'}: ${gbp(amt)} × ${q.toFixed(4)} (Table 35) = ${gbp(v)}`];
  if(!e)return{total:v,lines};
  const to=num(h.to,'the end age',L,0,125),s=c.age+n;agesOk(c,s,to);
  const m=E.between(c,s,to),y=O.r2(amt/e),w=O.r2(y*m);
  lines.push(`Replacements every ${e} years: ${gbp(amt)} ÷ ${e} = ${gbp(y)} a year × ${m2(m)} = ${gbp(w)}`);
  return{total:O.r2(v+w),lines}},
 past(h,c){
  if(c.since==null)throw new Bad('Enter the dates of accident and trial.');
  const amt=num(h.amt,'the annual loss'),got=num(h.got,'the sums received',0),r=num(h.rate,'the interest rate',0,0,50),y=O.r2(c.since),g=O.r2(amt*y),net=O.r2(g-got),i=O.r2(Math.max(0,net)*r/100/2*y);
  const lines=[`${gbp(amt)} × ${m2(y)} years${got?` − ${gbp(got)} received`:''} = ${gbp(net)}`];
  if(r)lines.push(`Interest: ${gbp(net)} × half of ${r}% × ${m2(y)} years = ${gbp(i)}`);
  return{total:O.r2(net+i),past:true,lines}}};

const NOTES=[
 'Losses to an age, for life or split between ages use the Government Actuary’s Additional Tables at +0.5% (January 2025). A multiplier between two later ages is the multiplier to the end age less the multiplier to the start age.',
 'Part years of age are interpolated as those tables direct. Multipliers are rounded to two decimal places before they are applied, as in the published examples.',
 'Fixed terms use Table 36 and future payments use Table 35. Neither allows for mortality.',
 'Contingency factors come from Tables A to D, by age at trial (or the age work starts). They are published for ages 16 to 54 only. For anyone older, enter your own.',
 '“Disabled” has the Ogden definition: lasting over a year, a substantial adverse effect on day-to-day activities, and a limit on the kind or amount of paid work.',
 'For reduced life expectancy, either add years to the age (Explanatory Notes, paragraph 15) or enter an agreed age at death (paragraph 16). Which one applies depends on the medical evidence.',
 'Replacement costs are annualised: the cost divided by the interval, times the multiplier. The first payment is added separately.',
 'Fatal accident dependency, Smith v Manchester awards, lost years and accommodation claims are not covered.',
 'Your entries stay in this browser tab. This is an aid to calculation, so check the figures before relying on them. Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>.'];
const inp=(i,k,l,v,ph='')=>`<label>${l}<input id="h${i}-${k}" data-i="${i}" data-k="${k}" inputmode="decimal" value="${esc(v)}" placeholder="${ph}"></label>`;
const chk=(i,k,l,v)=>`<label class="c"><input type="checkbox" id="h${i}-${k}" data-i="${i}" data-k="${k}" ${v?'checked':''}>${l}</label>`;
const FORM={
 earn:(h,i)=>`<fieldset><div class="g">${inp(i,'pre','Net annual earnings but for accident (£)',h.pre)}${inp(i,'post','Net annual residual earnings (£)',h.post,'None')}${inp(i,'start','Age work starts',h.start,'Trial')}${inp(i,'ret','Retirement age',h.ret)}
  <label>Education<select id="h${i}-edu" data-i="${i}" data-k="edu">${[['3','Level 3: degree or equivalent'],['2','Level 2: GCSE grade C/4 to A level'],['1','Level 1: below that']].map(([v,t])=>`<option value="${v}" ${h.edu===v?'selected':''}>${t}</option>`).join('')}</select></label></div></fieldset>
  <div class="g"><fieldset><legend>Before the accident</legend>${chk(i,'e1','Employed',h.e1)}${chk(i,'d1','Disabled',h.d1)}${inp(i,'f1','Override factor',h.f1,'From tables')}</fieldset>
  <fieldset><legend>At trial</legend>${chk(i,'e2','Employed',h.e2)}${chk(i,'d2','Disabled',h.d2)}${inp(i,'f2','Override factor',h.f2,'From tables')}</fieldset></div>`,
 life:(h,i)=>`<div class="g">${inp(i,'amt','Annual loss (£)',h.amt)}${inp(i,'from','From age',h.from,'Trial')}${inp(i,'to','To age',h.to,'Life')}</div>`,
 split:(h,i)=>h.bands.map((b,j)=>`<div class="band"><label>${j===h.bands.length-1?'Then until age':'Until age'}<input id="h${i}-b${j}-to" data-i="${i}" data-j="${j}" data-k="to" inputmode="decimal" value="${esc(b.to)}" placeholder="${j===h.bands.length-1?'Life':''}"></label><label>Annual figure (£)<input id="h${i}-b${j}-amt" data-i="${i}" data-j="${j}" data-k="amt" inputmode="decimal" value="${esc(b.amt)}"></label><button data-act="delband" data-i="${i}" data-j="${j}" aria-label="Remove period ${j+1}" ${h.bands.length<2?'disabled':''}>✕</button></div>`).join('')+
  `<div class="g"><button data-act="addband" data-i="${i}">Add a period</button>${inp(i,'f','Contingency factor (earnings only)',h.f,'None')}</div>`,
 term:(h,i)=>`<div class="g">${inp(i,'amt','Annual loss (£)',h.amt)}${inp(i,'yrs','Number of years',h.yrs)}${inp(i,'delay','Starts in how many years',h.delay,'Now')}</div>`,
 cost:(h,i)=>`<div class="g">${inp(i,'amt','Cost (£)',h.amt)}${inp(i,'first','Years until first payment',h.first,'Now')}${inp(i,'every','Replace every (years)',h.every,'Once only')}${inp(i,'to','Replace until age',h.to,'Life')}</div>`,
 past:(h,i)=>`<div class="g">${inp(i,'amt','Annual loss (£)',h.amt)}${inp(i,'got','Sums already received (£)',h.got,'None')}${inp(i,'rate','Special account rate (%)',h.rate,'No interest')}</div>`};
const TOP=['sex','trial','acc','dob','ay','am','older','death'];

const draw=()=>{
 TOP.forEach(k=>$(k).value=S[k]);
 $('heads').innerHTML=S.heads.map((h,i)=>`<section class="head"><div class="top"><span class="kind">${KIND[h.k][0]}</span><input id="h${i}-name" data-i="${i}" data-k="name" aria-label="Name of this loss" value="${esc(h.name)}"><span class="big" id="r${i}"></span><button data-act="del" data-i="${i}">Remove</button></div>${FORM[h.k](h,i)}<div id="b${i}"></div><div class="wk" id="w${i}" aria-live="polite"></div></section>`).join('')||'<p>No losses yet. Add one below.</p>';
 calc()};
let text='';
const calc=()=>{
 $('eg').hidden=!S.eg;$('undo').disabled=!last;
 const hasDob=!!(O.parse(S.dob)&&O.parse(S.trial));$('ay').readOnly=$('am').readOnly=hasDob;
 if(hasDob){const a=O.years(O.parse(S.dob),O.parse(S.trial));S.ay=String(Math.floor(a));S.am=String(Math.floor((a%1)*12));$('ay').value=S.ay;$('am').value=S.am}
 let c=null,why='';
 try{c=claimant()}catch(e){why=e.message}
 const out=[];
 if(c){
  $('whoNote').textContent=(c.since!=null?`${c.since.toFixed(2)} years from accident to trial. Age at accident ${Math.floor(c.age-c.since)}. `:'')+(c.death!=null?`Losses for life use a term certain ending at age ${ageTxt(c.death)} (Table 36). Earnings keep the standard tables.`:c.older?`Losses for life treat the claimant as ${ageTxt(c.age+c.older)}. Earnings keep the actual age.`:'');
  $('key').innerHTML=[[c.death!=null||c.older?'For life (adjusted)':'For life',L],...[60,65,67,68,70].filter(y=>y>c.age).map(y=>['Work to '+y,y])].map(([t,y])=>{let v='n/a';try{v=m2(y===L?E.mult(c,y):E.work(c,y))}catch{}return`<div><dt>${t}</dt><dd>${v}</dd></div>`}).join('');
  out.push(`${c.sex==='M'?'Male':'Female'}, aged ${ageTxt(c.age)} at trial${S.trial?' on '+S.trial:''}${S.acc?', accident on '+S.acc:''}`,`Ogden Tables 8th edition, discount rate +0.5%${c.death!=null?`, term certain to agreed age at death ${ageTxt(c.death)}`:c.older?`, ${c.older} years added to age for reduced life expectancy`:''}`,'');
 }else{$('whoNote').innerHTML=`<span class="err">${esc(why)}</span>`;$('key').innerHTML=''}
 let past=0,fut=0,bad=0;
 S.heads.forEach((h,i)=>{
  try{
   if(!c)throw new Bad('Complete the claimant details above.');
   const r=CALC[h.k](h,c);r.past?past+=r.total:fut+=r.total;
   $('r'+i).textContent=gbp(r.total);$('w'+i).innerHTML=r.lines.map(l=>`<div>${esc(l)}</div>`).join('');
   const all=r.bar?r.bar.reduce((a,b)=>a+b[1],0):0;
   $('b'+i).innerHTML=all?`<div class="bar" role="img" aria-label="Share of the multiplier in each period">${r.bar.map(([l,m])=>`<span style="width:${m/all*100}%">${esc(l)}</span>`).join('')}</div>`:'';
   out.push(`${h.name||KIND[h.k][0]}: ${gbp(r.total)}`,...r.lines.map(l=>'  '+l),'');
  }catch(e){bad++;$('r'+i).textContent='';$('b'+i).innerHTML='';$('w'+i).innerHTML=`<span class="err">${esc(e.message)}</span>`;out.push(`${h.name||KIND[h.k][0]}: NOT CALCULATED. ${e.message}`,'')}
 });
 $('tp').textContent=gbp(O.r2(past));$('tf').textContent=gbp(O.r2(fut));$('tt').textContent=gbp(O.r2(past+fut))+(bad?` (${bad} incomplete)`:'');
 out.push(`Past losses: ${gbp(O.r2(past))}`,`Future losses: ${gbp(O.r2(fut))}`,`Total: ${gbp(O.r2(past+fut))}${bad?` (excludes ${bad} incomplete)`:''}`);text=out.join('\n');
 try{sessionStorage.setItem('ogden1',JSON.stringify(S))}catch{}
};
const edit=e=>{
 const t=e.target,v=t.type==='checkbox'?t.checked:t.value;
 if(TOP.includes(t.id))S[t.id]=v;
 else if(t.dataset.k){const h=S.heads[t.dataset.i];(t.dataset.j!=null?h.bands[t.dataset.j]:h)[t.dataset.k]=v}else return;
 S.eg=false;calc()};
document.addEventListener('input',edit);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset.act,i=+b.dataset.i;
 const keep=()=>last=JSON.stringify(S);
 if(b.id==='clear'){keep();S=blank()}
 else if(b.id==='undo'){if(last)S=JSON.parse(last);last=null}
 else if(b.dataset.add){const k=b.dataset.add;S.heads.push({k,name:KIND[k][0],...structuredClone(NEW[k])})}
 else if(a==='del'){keep();S.heads.splice(i,1)}
 else if(a==='addband'){S.heads[i].bands.push({to:'',amt:''})}
 else if(a==='delband'){keep();S.heads[i].bands.splice(+b.dataset.j,1)}
 else if(b.id==='copy'){navigator.clipboard.writeText(text).then(()=>b.textContent='Copied',()=>b.textContent='Copy was blocked');setTimeout(()=>b.textContent='Copy schedule',2000);return}
 else return;
 draw();if(b.dataset.add)$(`h${S.heads.length-1}-name`).focus()});
$('add').innerHTML=Object.entries(KIND).map(([k,[t,d]])=>`<button data-add="${k}" title="${d}">${t}</button>`).join('');
$('notes').innerHTML=NOTES.map(n=>`<li>${n}</li>`).join('');
const hot=window.claude?.hot;hot?.snapshot(()=>S);
const start=d=>{if(d?.heads)S=d;draw()};
hot?.ready?hot.ready(start):start(hot?.data);
}
