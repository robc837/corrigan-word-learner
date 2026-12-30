// Ogden calculation engine. Every figure comes from the published tables (tables.js), except
// Tables 35 and 36, which are the closed formulas the published tables are printed from.
(function(root){
const RATE=0.005, V=1/(1+RATE), DELTA=Math.log(1+RATE), LIFE=Infinity;
const r2=x=>Math.round((x+1e-9)*100)/100;
const discount=n=>Math.pow(V,n);                       // Table 35
const certain=n=>n<=0?0:(1-Math.pow(V,n))/DELTA;       // Table 36, loss spread evenly through each year

function make(T){
 // T.add[sex][x] = +0.5% multipliers from age x to x+1, x+2, ... 125   T.cont.A..D = Tables A to D
 const cell=(s,x,y)=>{                                 // whole ages only
  if(y<=x)return 0;
  const row=T.add[s][x];if(!row)throw Error('The tables cover ages at trial from 0 to 100 only.');
  return row[Math.min(y,125)-x-1];
 };
 // Multiplier from trial (age x) to age y. Part years use the interpolation GAD sets out for the Additional Tables.
 const toAge=(s,x,y)=>{
  if(y<=x)return 0;
  y=Math.min(y,125);                                   // the tables end every life by 125
  const x0=Math.floor(x),fx=x-x0,y0=Math.floor(y),fy=y-y0;
  if(y0===x0)return certain(y-x);                      // both ages inside one year of age
  const atX=a=>fy?cell(s,a,y0)*(1-fy)+cell(s,a,y0+1)*fy:cell(s,a,y0);
  return fx?atX(x0)*(1-fx)+atX(x0+1)*fx:atX(x0);
 };
 // c = {sex, age, death, older}. death: agreed age at death, giving a term certain (Table 36). older: years added
 // to the age for a modest reduction in life expectancy (Explanatory Notes, para 15). Neither: tables as printed.
 const mult=(c,y)=>r2(c.death!=null?certain(Math.min(y,c.death)-c.age):toAge(c.sex,c.age+(c.older||0),y+(c.older||0)));
 // Working life keeps the claimant's own age (para 15), and stops at an agreed death before retirement.
 const work=(c,y)=>r2(c.death!=null&&c.death<y?certain(c.death-c.age):toAge(c.sex,c.age,y));
 const between=(c,a,b,m=mult)=>r2(Math.max(0,m(c,b)-(a>c.age?m(c,a):0)));
 const factor=(c,p)=>{                                 // p={emp,dis,edu:1|2|3,age}; null where no factor is published
  const t=c.sex==='M'?(p.dis?'B':'A'):(p.dis?'D':'C'),a=Math.floor(p.age??c.age);
  const row=T.cont[t].find(r=>a>=r[0]&&a<=r[1]);
  const f=row&&row[p.emp?2:3][3-p.edu];return f?{table:t,f}:null;
 };
 return {mult,work,between,factor};
}
// Exact age: whole years plus the part-year since the last birthday. Dates are [y,m,d].
const day=d=>Date.UTC(d[0],d[1]-1,d[2])/864e5;
const parse=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?[+m[1],+m[2],+m[3]]:null};
const years=(a,b)=>{                                   // from date a to date b
 const sign=day(b)<day(a)?-1:1;if(sign<0)[a,b]=[b,a];
 let n=b[0]-a[0];if(b[1]<a[1]||(b[1]===a[1]&&b[2]<a[2]))n--;
 const p=[a[0]+n,a[1],a[2]],q=[a[0]+n+1,a[1],a[2]];
 return sign*(n+(day(b)-day(p))/(day(q)-day(p)));
};
root.Ogden={RATE,LIFE,r2,discount,certain,make,parse,years};
})(typeof module==='object'?module.exports:self);
