import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={S:{meals:[],mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},log:{'2026-12-18':[{name:'Example oats',kcal:100}]},weights:[{d:'2026-12-18',w:186}],c180:{v:1},holiday50:{v:1},settings:{kcal:1900,p:145,c:195,f:60}},saves:0};
ctx.save=()=>{ctx.saves++};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),ctx,{filename:'data.js'});
vm.runInContext('function foodById(id){return FOODS.find(f=>f.id===id)}',ctx);
vm.runInContext(fs.readFileSync(path.join(root,'meals.js'),'utf8'),ctx,{filename:'meals.js'});
const FOODS=vm.runInContext('FOODS',ctx);
const mealEnsureShipped=vm.runInContext('mealEnsureShipped',ctx);
const mealPer=vm.runInContext('mealPer',ctx);
const mealCourse=vm.runInContext('mealCourse',ctx);
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}
const before={log:JSON.stringify(ctx.S.log),kcal:ctx.S.settings.kcal};
mealEnsureShipped();
mealEnsureShipped();
const want=[
 ['Butterscotch Caramel Whole Milk Latte (16 oz)','Butterscotch Caramel Whole Milk Latte (16 oz)',527.2,354,14,44.9,14],
 ['Cheese Danish','Cheese Danish (cafe)',71,266,5.7,26.4,15.5],
 ['Bacon, Egg & Cheese with Chipotle Mayo','Bacon, Egg & Cheese with Chipotle Mayo',141,460,16.5,29.8,31]];
for(const [meal,food,g,kcal,p,c,f] of want){
 const rows=ctx.S.meals.filter(m=>m.name===meal);
 eq(rows.length,1,meal+' is added once');
 eq(mealCourse(rows[0]),'breakfast',meal+' is breakfast');
 eq(rows[0].servings,1,meal+' is one serving');
 const item=rows[0].items[0];
 eq(FOODS.find(x=>x.id===item.fid).name,food,meal+' uses its food');
 assert(Math.abs(item.g-g)<1e-9,meal+' grams '+item.g);
 const v=mealPer(rows[0]);
 eq(v.kcal,kcal,meal+' calories');
 eq(v.p,p,meal+' protein');
 eq(v.c,c,meal+' carbs');
 eq(v.f,f,meal+' fat');
 assert(rows[0].note.includes(String(kcal)+' kcal'),meal+' note states calories');
 assert(!/[\u2013\u2014]/.test(rows[0].note+meal),'no dash in '+meal);
}
const snack=ctx.S.meals.find(m=>m.name==='Berry PB Yogurt Smoothie');
eq(mealPer(snack).kcal,336,'the snack smoothie stays');
eq(JSON.stringify(ctx.S.log),before.log,'the food log stays');
eq(ctx.S.settings.kcal,before.kcal,'targets stay');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
