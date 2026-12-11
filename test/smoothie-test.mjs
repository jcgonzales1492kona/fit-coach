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
vm.runInContext(fs.readFileSync(path.join(root,'recipes.js'),'utf8'),ctx,{filename:'recipes.js'});
const FOODS=vm.runInContext('FOODS',ctx);
const mealEnsureShipped=vm.runInContext('mealEnsureShipped',ctx);
const mealPer=vm.runInContext('mealPer',ctx);
const mealCourse=vm.runInContext('mealCourse',ctx);
const recipeCards=vm.runInContext('recipeCards',ctx);
const recipeItems=vm.runInContext('recipeItems',ctx);
const mealShipped=vm.runInContext('mealShipped',ctx);
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}

const before={log:JSON.stringify(ctx.S.log),weights:JSON.stringify(ctx.S.weights),c180:JSON.stringify(ctx.S.c180),h50:JSON.stringify(ctx.S.holiday50),kcal:ctx.S.settings.kcal};
mealEnsureShipped();
mealEnsureShipped();
const rows=ctx.S.meals.filter(m=>m.name==='Berry PB Yogurt Smoothie');
eq(rows.length,1,'the smoothie is added once');
eq(mealCourse(rows[0]),'snack','the smoothie is a snack');
eq(rows[0].servings,1,'the smoothie is one serving');
eq(rows[0].note,'170 g nonfat Greek yogurt, 80 g frozen mixed berries, 120 ml (1/2 cup) 1% milk, 15 g peanut butter, 15 g rolled oats.','smoothie note');
const grams=rows[0].items.map(it=>FOODS.find(f=>f.id===it.fid).name+' '+it.g).join('|');
eq(grams,'Greek yogurt nonfat plain 170|Frozen mixed berries 80|Milk 1% 120|Peanut butter 15|Rolled oats, dry 15','smoothie portions');
const v=mealPer(rows[0]);
eq(v.kcal,336,'smoothie calories');
eq(v.p,27.9,'smoothie protein');
eq(v.c,34.9,'smoothie carbs');
eq(v.f,10.6,'smoothie fat');
const card=recipeCards().find(c=>c.name==='Berry PB Yogurt Smoothie');
assert(card&&card.course==='snack'&&card.steps&&card.steps.length===2,'the recipe is under Snacks with two steps');
eq(card.steps[0],'Pulse the 15 g rolled oats in the blender for a few seconds first if you want a smoother texture.','first blend step');
eq(card.steps[1],'Add the yogurt, frozen berries, milk, and peanut butter, then blend until thick and smooth. Add a splash of water or extra milk if needed to blend.','second blend step');
const lines=recipeItems(mealShipped().find(s=>s.name==='Berry PB Yogurt Smoothie'),card.saved).map(x=>x.line);
eq(lines.join('|'),'170 g nonfat Greek yogurt|80 g frozen mixed berries|120 ml (1/2 cup) 1% milk|15 g peanut butter (about 1 tbsp)|15 g old-fashioned rolled oats','recipe ingredients');
assert(!/[\u2013\u2014]/.test(rows[0].note+card.steps.join('')+lines.join('')),'copy has no dash');
eq(JSON.stringify(ctx.S.log),before.log,'the food log stays');
eq(JSON.stringify(ctx.S.weights),before.weights,'weigh-ins stay');
eq(JSON.stringify(ctx.S.c180),before.c180,'180 entries stay');
eq(JSON.stringify(ctx.S.holiday50),before.h50,'Holiday 50 stays');
eq(ctx.S.settings.kcal,before.kcal,'targets stay');
ctx.S.mig.mealHide={'berry pb yogurt smoothie':1};
ctx.S.meals=ctx.S.meals.filter(m=>m.name!=='Berry PB Yogurt Smoothie');
mealEnsureShipped();
assert(!ctx.S.meals.some(m=>m.name==='Berry PB Yogurt Smoothie'),'a deleted smoothie stays deleted');
eq(JSON.stringify(ctx.S.log),before.log,'deleting the smoothie does not touch the log');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
