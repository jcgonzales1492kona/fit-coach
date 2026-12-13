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

const name='Private Selection Decadent Clusters Granola (Chocolate & Coarse Sea Salt)';
const food=FOODS.find(f=>f.name===name);
assert(food,'granola is in the food list');
eq(FOODS[FOODS.findIndex(f=>f.name===name)+1].name,'Brown rice, dry','granola stays in place ahead of later foods');
eq(FOODS[0].id,'b0','earlier food ids stay');
const k=30/100;
eq(Math.round(food.kcal*k),130,'30 g is 130 kcal');
eq(r1(food.p*k),2,'30 g is 2 g protein');
eq(r1(food.c*k),20,'30 g is 20 g carbs');
eq(r1(food.f*k),4,'30 g is 4 g fat');
const before={log:JSON.stringify(ctx.S.log),weights:JSON.stringify(ctx.S.weights),c180:JSON.stringify(ctx.S.c180),h50:JSON.stringify(ctx.S.holiday50),kcal:ctx.S.settings.kcal};
mealEnsureShipped();
mealEnsureShipped();
const rows=ctx.S.meals.filter(m=>m.name==='Yogurt, Granola & Berry Bowl');
eq(rows.length,1,'the bowl is added once');
eq(mealCourse(rows[0]),'snack','the bowl is a snack');
eq(rows[0].servings,1,'the bowl is one serving');
eq(rows[0].note,'170 g nonfat Greek yogurt, 30 g Private Selection Decadent Clusters Granola, 70 g frozen mixed berries.','bowl note');
const grams=rows[0].items.map(it=>FOODS.find(f=>f.id===it.fid).name+' '+it.g).join('|');
eq(grams,'Greek yogurt nonfat plain 170|'+name+' 30|Frozen mixed berries 70','bowl portions');
const v=mealPer(rows[0]);
eq(v.kcal,265,'bowl calories');
eq(v.p,20,'bowl protein');
eq(v.c,34.5,'bowl carbs');
eq(v.f,4.9,'bowl fat');
assert(!/[\u2013\u2014]/.test(rows[0].name+rows[0].note+name),'copy has no dash');
eq(JSON.stringify(ctx.S.log),before.log,'the food log stays');
eq(JSON.stringify(ctx.S.weights),before.weights,'weigh-ins stay');
eq(JSON.stringify(ctx.S.c180),before.c180,'180 entries stay');
eq(JSON.stringify(ctx.S.holiday50),before.h50,'Holiday 50 stays');
eq(ctx.S.settings.kcal,before.kcal,'targets stay');
ctx.S.mig.mealHide={'yogurt, granola & berry bowl':1};
ctx.S.meals=ctx.S.meals.filter(m=>m.name!=='Yogurt, Granola & Berry Bowl');
mealEnsureShipped();
assert(!ctx.S.meals.some(m=>m.name==='Yogurt, Granola & Berry Bowl'),'a deleted bowl stays deleted');
eq(JSON.stringify(ctx.S.log),before.log,'deleting the bowl does not touch the log');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
