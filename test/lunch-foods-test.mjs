import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={S:{meals:[],mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},
 log:{'2026-12-11':[{name:'Example oats',kcal:400}]},
 weights:[{d:'2026-12-11',w:186}],
 c180:{v:1,days:{'2026-12-11':{lesson:'Example lesson'}}},
 holiday50:{v:1,days:{'2026-11-06':{note:'Example holiday'}}},
 settings:{kcal:1900,p:145,c:195,f:60}},saves:0};
ctx.save=()=>{ctx.saves++};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),ctx,{filename:'data.js'});
vm.runInContext('function foodById(id){return FOODS.find(f=>f.id===id)}',ctx);
vm.runInContext(fs.readFileSync(path.join(root,'meals.js'),'utf8'),ctx,{filename:'meals.js'});
const FOODS=vm.runInContext('FOODS',ctx);
const mealEnsureShipped=vm.runInContext('mealEnsureShipped',ctx);
const mealPer=vm.runInContext('mealPer',ctx);
const mealCourse=vm.runInContext('mealCourse',ctx);
const r1=x=>Math.round(x*10)/10;
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}
function shown(f,g){const k=g/100;return {kcal:Math.round(f.kcal*k),p:r1(f.p*k),c:r1(f.c*k),f:r1(f.f*k)}}

eq(FOODS[0].id,'b0','the first built-in food id stays');
eq(FOODS[0].name,'Chicken breast, cooked','the first built-in food stays');
const jalIdx=FOODS.findIndex(f=>f.name==='Pickled jalapeno');
eq(FOODS[jalIdx+1]&&FOODS[jalIdx+1].name,'Whole Foods Lemon Rosemary Chicken Breast','lunch foods stay right after pickled jalapeno');
const labels=[
 ['Whole Foods Lemon Rosemary Chicken Breast',85,{kcal:140,p:14,c:1,f:6}],
 ['Whole Foods Herb Roasted Brussels Sprouts',113,{kcal:110,p:5,c:13,f:6}],
 ['Whole Foods Creamy Yukon Gold Mashed Potatoes',113,{kcal:200,p:3,c:16,f:14}],
 ['Whole Foods Broccoli Crunch with Bacon',113,{kcal:260,p:8,c:15,f:19}],
 ['Chick-fil-A Egg White Grill',172,{kcal:300,p:27,c:29,f:8}]];
for(const [name,g,want] of labels){
 const f=FOODS.find(x=>x.name===name);
 assert(f,'food '+name);
 eq(JSON.stringify(shown(f,g)),JSON.stringify(want),name+' at '+g+' g matches the label');
}
const before={log:JSON.stringify(ctx.S.log),weights:JSON.stringify(ctx.S.weights),c180:JSON.stringify(ctx.S.c180),h50:JSON.stringify(ctx.S.holiday50),kcal:ctx.S.settings.kcal};
mealEnsureShipped();
mealEnsureShipped();
eq(ctx.S.meals.filter(m=>m.name==='Whole Foods Lunch Bowl').length,1,'the lunch bowl is added once');
eq(ctx.S.meals.filter(m=>m.name==='Chick-fil-A Egg White Grill').length,1,'the sandwich meal is added once');
const bowl=ctx.S.meals.find(m=>m.name==='Whole Foods Lunch Bowl');
const cfa=ctx.S.meals.find(m=>m.name==='Chick-fil-A Egg White Grill');
eq(mealCourse(bowl),'lunch','the bowl is lunch');
eq(mealCourse(cfa),'breakfast','the sandwich is breakfast');
eq(bowl.servings,1,'the bowl is one serving');
eq(cfa.servings,1,'the sandwich is one serving');
const grams=bowl.items.map(it=>FOODS.find(f=>f.id===it.fid).name+' '+it.g).join('|');
eq(grams,'Whole Foods Lemon Rosemary Chicken Breast 170|Whole Foods Herb Roasted Brussels Sprouts 115|Whole Foods Creamy Yukon Gold Mashed Potatoes 60|Whole Foods Broccoli Crunch with Bacon 45','bowl portions');
const bv=mealPer(bowl),cv=mealPer(cfa);
eq(bv.kcal,602,'bowl calories');
eq(bv.p,37.9,'bowl protein');
eq(bv.c,29.8,'bowl carbs');
eq(bv.f,33.2,'bowl fat');
eq(cv.kcal,300,'sandwich calories');
eq(cv.p,27,'sandwich protein');
eq(cv.c,29,'sandwich carbs');
eq(cv.f,8,'sandwich fat');
eq(bowl.note,'170 g Lemon Rosemary Chicken Breast, 115 g Herb Roasted Brussels Sprouts, 60 g Creamy Yukon Gold Mashed Potatoes, 45 g Broccoli Crunch with Bacon.','bowl note');
eq(cfa.note,'1 sandwich (172 g): 300 kcal, 27 g protein, 29 g carbs, 8 g fat.','sandwich note');
assert(!/[\u2013\u2014]/.test(bowl.note+cfa.note+labels.map(x=>x[0]).join('')),'copy has no dash');
eq(JSON.stringify(ctx.S.log),before.log,'the food log stays');
eq(JSON.stringify(ctx.S.weights),before.weights,'weigh-ins stay');
eq(JSON.stringify(ctx.S.c180),before.c180,'180 entries stay');
eq(JSON.stringify(ctx.S.holiday50),before.h50,'Holiday 50 stays');
eq(ctx.S.settings.kcal,before.kcal,'targets stay');
ctx.S.mig.mealHide={'whole foods lunch bowl':1,'chick-fil-a egg white grill':1};
ctx.S.meals=ctx.S.meals.filter(m=>m.name!=='Whole Foods Lunch Bowl'&&m.name!=='Chick-fil-A Egg White Grill');
mealEnsureShipped();
assert(!ctx.S.meals.some(m=>m.name==='Whole Foods Lunch Bowl'),'a deleted lunch bowl stays deleted');
assert(!ctx.S.meals.some(m=>m.name==='Chick-fil-A Egg White Grill'),'a deleted sandwich stays deleted');
eq(JSON.stringify(ctx.S.log),before.log,'deleting a shipped meal does not touch the log');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
