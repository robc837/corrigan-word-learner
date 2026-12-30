// node test.js : checks against the worked figures printed in the Ogden Tables and Additional Tables notes.
const {Ogden:O}=require('./engine.js'),E=O.make(require('./tables.js')),assert=require('assert'),L=O.LIFE;
const c=(sex,age,x={})=>({sex,age,death:null,older:0,...x}),eq=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-9,`${m}: got ${a}, expected ${b}`);
// Notes to the Additional Tables, January 2025, +0.5%
eq(E.mult(c('M',42),67),22.66,'male 42 to 67');eq(E.mult(c('F',52),L),31.95,'female 52 life');
eq(E.mult(c('F',34),L),47.06,'female 34 life');eq(E.mult(c('F',34),68),30.59,'female 34 to 68');eq(E.between(c('F',34),68,L),16.47,'pension from 68');
eq(E.mult(c('M',20),30),9.74,'20-30');eq(E.between(c('M',20),30,50),17.87,'30-50');eq(E.between(c('M',20),50,L),28.54,'50-life');eq(E.mult(c('M',20),L),56.15,'life');
// Interpolation, start and end
eq(E.mult(c('M',42.5),67),O.r2((E.mult(c('M',42),67)+E.mult(c('M',43),67))/2),'half-year start');
eq(E.mult(c('M',42),67.5),O.r2((E.mult(c('M',42),67)+E.mult(c('M',42),68))/2),'half-year end');
eq(E.mult(c('M',42.2),42.9),O.r2(O.certain(.7)),'inside one year');
// Splits always add up, for every age, including part years
for(const s of 'MF')for(let a=0;a<=95;a+=.25){const k=c(s,a),p=E.mult(k,a+3.3),q=E.between(k,a+3.3,a+9),r=E.between(k,a+9,L);eq(O.r2(p+q+r),E.mult(k,L),`split ${s}${a}`)}
// Reduced life expectancy
eq(E.mult(c('M',40,{older:5}),L),E.mult(c('M',45),L),'deemed older');eq(E.work(c('M',40,{older:5}),68),E.mult(c('M',40),68),'work unaffected');
eq(E.mult(c('M',40,{death:60}),L),19.03,'term certain 20');eq(E.work(c('M',40,{death:60}),68),19.03,'work stops at death');eq(E.work(c('M',40,{death:80}),68),E.mult(c('M',40),68),'work standard');
// Tables A to D: factors used in Explanatory Notes examples 7 to 11
const f=(s,a,emp,dis,edu)=>E.factor(c(s,a),{emp,dis,edu})?.f??null;
eq(f('F',35,1,0,2),.86,'C');eq(f('F',35,1,1,2),.44,'D');eq(f('M',48,1,0,1),.85,'A');eq(f('M',48,0,1,1),.11,'B');eq(f('F',21,1,0,3),.88,'C21');eq(f('F',21,1,1,3),.6,'D21');
assert.equal(f('M',55,1,0,2),null);assert.equal(f('M',17,1,0,3),null);
eq(O.years([1986,6,15],[2026,6,15]),40,'birthday');assert.ok(O.years([1986,6,15],[2026,6,14])<40);
console.log('All checks passed');
