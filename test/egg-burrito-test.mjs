import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={S:{meals:[],mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},
 log:{'2026-12-14':[{name:'Example oats',kcal:224,slot:'b'}]},
 weights:[{d:'2026-12-14',w:186}],
 c180:{v:1,days:{'2026-12-14':{lesson:'Example lesson'}}},
 holiday50:{v:1,days:{}},
 settings:{kcal:1900,p:145,c:195,f:60}},saves:0};
ctx.save=()=>{ctx.saves++};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),ctx,{filename:'data.js'});
vm.runInContext('function foodById(id){return FOODS.find(f=>f.id===id)}',ctx);
vm.runInContext(fs.readFileSync(path.join(root,'meals.js'),'utf8'),ctx,{filename:'meals.js'});
vm.runInContext(fs.readFileSync(path.join(root,'recipes.js'),'utf8'),ctx,{filename:'recipes.js'});
const FOODS=vm.runInContext('FOODS',ctx);
const mealEnsureShipped=vm.runInContext('mealEnsureShipped',ctx);
const mealPer=vm.runInContext('mealPer',ctx);
const mealCourse=vm.runInContext('mealCourse',ctx);
const recipeSteps=vm.runInContext('recipeSteps',ctx);
const r1=x=>Math.round(x*10)/10;
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}
const tortilla=FOODS.find(f=>f.name==='Carb Balance Burrito Tortillas');
eq(tortilla.kcal,110,'tortilla calories per 100 g');
eq(tortilla.p,10,'tortilla protein per 100 g');
eq(tortilla.c,32,'tortilla carbs per 100 g');
eq(tortilla.f,6,'tortilla fat per 100 g');
const k=1;
eq(Math.round(tortilla.kcal*k),110,'100 g is 110 kcal');
eq(r1(tortilla.p*k),10,'100 g is 10 g protein');
eq(r1(tortilla.c*k),32,'100 g is 32 g carbs');
eq(r1(tortilla.f*k),6,'100 g is 6 g fat');
const before={log:JSON.stringify(ctx.S.log),weights:JSON.stringify(ctx.S.weights),c180:JSON.stringify(ctx.S.c180),h50:JSON.stringify(ctx.S.holiday50),kcal:ctx.S.settings.kcal};
mealEnsureShipped();
mealEnsureShipped();
const rows=ctx.S.meals.filter(m=>m.name==='Egg Bake Burrito');
eq(rows.length,1,'the burrito is added once');
eq(mealCourse(rows[0]),'breakfast','the burrito is breakfast');
eq(rows[0].servings,1,'the burrito is one serving');
eq(rows[0].items.find(it=>it.fid===tortilla.id).g,100,'the tortilla is 100 g');
eq(rows[0].items.find(it=>it.fid===FOODS.find(f=>f.name==='Ground turkey 93/7, raw').id).g,42.5,'half a serving uses 42.5 g raw turkey');
const v=mealPer(rows[0]);
eq(v.kcal,334,'burrito calories');
eq(v.p,34.6,'burrito protein');
eq(v.c,37.6,'burrito carbs');
eq(v.f,17.1,'burrito fat');
assert(Math.abs(v.p-35)<=1&&Math.abs(v.c-38)<=1&&Math.abs(v.f-17)<=1,'macros are about P35 C38 F17');
assert(!recipeSteps('Egg Bake Burrito'),'no recipe steps were added');
assert(!/[\u2013\u2014]/.test(rows[0].note+rows[0].name),'copy has no dash');
const egg=ctx.S.meals.find(m=>m.name==='Spinach, Turkey + Tomato Egg Bake');
eq(egg.servings,5,'the egg bake stays 5 portions');
eq(egg.items.find(it=>it.fid===FOODS.find(f=>f.name==='Ground turkey 93/7, raw').id).g,425,'the egg bake turkey stays 425 g');
eq(JSON.stringify(ctx.S.log),before.log,'the food log stays');
eq(JSON.stringify(ctx.S.weights),before.weights,'weigh-ins stay');
eq(JSON.stringify(ctx.S.c180),before.c180,'180 entries stay');
eq(JSON.stringify(ctx.S.holiday50),before.h50,'Holiday 50 stays');
eq(ctx.S.settings.kcal,before.kcal,'targets stay');
ctx.S.mig.mealHide={'egg bake burrito':1};
ctx.S.meals=ctx.S.meals.filter(m=>m.name!=='Egg Bake Burrito');
mealEnsureShipped();
assert(!ctx.S.meals.some(m=>m.name==='Egg Bake Burrito'),'a deleted burrito stays deleted');
eq(JSON.stringify(ctx.S.log),before.log,'deleting the burrito does not touch the log');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
