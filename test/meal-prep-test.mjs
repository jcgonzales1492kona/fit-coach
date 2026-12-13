import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={S:{meals:[],mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},
 log:{'2026-12-13':[{name:'Example oats',kcal:400,slot:'b'}]},
 weights:[{d:'2026-12-13',w:186}],
 c180:{v:1,days:{'2026-12-13':{lesson:'Example lesson'}}},
 holiday50:{v:1,days:{'2026-11-06':{note:'Example holiday'}}},
 settings:{kcal:1900,p:145,c:195,f:60}},saves:0};
ctx.save=()=>{ctx.saves++};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),ctx,{filename:'data.js'});
vm.runInContext('function foodById(id){return FOODS.find(f=>f.id===id)}',ctx);
vm.runInContext(fs.readFileSync(path.join(root,'meals.js'),'utf8'),ctx,{filename:'meals.js'});
vm.runInContext(fs.readFileSync(path.join(root,'recipes.js'),'utf8'),ctx,{filename:'recipes.js'});
const FOODS=vm.runInContext('FOODS',ctx);
const mealUpdateEggBake=vm.runInContext('mealUpdateEggBake',ctx);
const mealEnsureShipped=vm.runInContext('mealEnsureShipped',ctx);
const mealPer=vm.runInContext('mealPer',ctx);
const mealCourse=vm.runInContext('mealCourse',ctx);
const recipeCards=vm.runInContext('recipeCards',ctx);
const recipeItems=vm.runInContext('recipeItems',ctx);
const mealShipped=vm.runInContext('mealShipped',ctx);
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}
const fid=n=>{const f=FOODS.find(x=>x.name===n);if(!f)throw new Error('missing '+n);return f.id};
eq(FOODS[0].id,'b0','first food id stays');
eq(FOODS[0].name,'Chicken breast, cooked','cooked chicken stays first');
const rice=FOODS.find(f=>f.name==='Brown rice, dry');
eq(rice&&rice.kcal,367,'dry brown rice is the USDA value');
const before={log:JSON.stringify(ctx.S.log),weights:JSON.stringify(ctx.S.weights),c180:JSON.stringify(ctx.S.c180),h50:JSON.stringify(ctx.S.holiday50),kcal:ctx.S.settings.kcal};
ctx.S.meals=[{id:'m-egg',name:'Spinach, Turkey + Tomato Egg Bake',course:'breakfast',servings:4,cook:{kcal:430,p:50},label:null,
 items:[['Ground turkey 93/7, raw',340],['Bell pepper',120],['Onion',75],['Egg, whole',300],['Liquid egg whites',454],['Cottage cheese 1%',225],['Spinach',120],['Tomato',150],['Shredded Mexican blend',80]].map(([n,g])=>({fid:fid(n),g})),
 note:'old 4 portion note'}];
mealUpdateEggBake();mealEnsureShipped();
mealUpdateEggBake();mealEnsureShipped();
const eggs=ctx.S.meals.filter(m=>m.name==='Spinach, Turkey + Tomato Egg Bake');
eq(eggs.length,1,'the egg bake is updated in place');
eq(eggs[0].id,'m-egg','the saved meal id stays');
eq(eggs[0].servings,5,'the egg bake makes 5 portions');
eq(eggs[0].items.find(it=>it.fid===fid('Ground turkey 93/7, raw')).g,425,'turkey is 425 g raw');
eq(eggs[0].items.find(it=>it.fid===fid('Cottage cheese 2%')).g,281,'cottage cheese is 2% and 281 g');
assert(!eggs[0].items.some(it=>it.fid===fid('Cottage cheese 1%')),'the old 1% cottage cheese is gone');
const ev=mealPer(eggs[0]);
eq(ev.kcal,448,'egg bake calories come from the foods');
eq(ev.p,49.3,'egg bake protein');
eq(ev.c,11.3,'egg bake carbs');
eq(ev.f,22.2,'egg bake fat');
assert(ctx.S.meals.some(m=>m.name==='Chili-Lime Chicken Burrito Bowls'),'the older burrito bowls stay');
const sheet=ctx.S.meals.filter(m=>m.name==='Sheet-Pan Chicken Burrito Bowls');
eq(sheet.length,1,'the sheet pan bowls are added once');
eq(mealCourse(sheet[0]),'lunch','the sheet pan bowls are lunch');
eq(sheet[0].servings,5,'the sheet pan recipe makes 5 bowls');
const sv=mealPer(sheet[0]);
eq(sv.kcal,548,'sheet pan calories');
eq(sv.p,52.9,'sheet pan protein');
eq(sv.c,61.6,'sheet pan carbs');
eq(sv.f,9.1,'sheet pan fat');
const dinners={
 'Chicken, Potato + Broccoli':{kcal:619,p:58.6,c:58.5,f:17.9,food:'Chicken breast, cooked',g:150},
 'Turkey, Sweet Potato + Green Beans':{kcal:607,p:46.5,c:58.9,f:22.9,food:'Ground turkey 93/7, cooked',g:170},
 'Sirloin, Potato + Zucchini Peppers':{kcal:613,p:51.3,c:52.7,f:21.8,food:'Sirloin steak, cooked',g:150},
 'Pork Tenderloin, Sweet Potato + Broccoli':{kcal:611,p:57.8,c:57.9,f:17.7,food:'Pork tenderloin, cooked',g:180},
 'Chicken Thigh, Potato + Green Beans':{kcal:588,p:45.5,c:55.3,f:21.6,food:'Chicken thigh, cooked',g:140}};
for(const [name,want] of Object.entries(dinners)){
 const rows=ctx.S.meals.filter(m=>m.name===name);
 eq(rows.length,1,name+' is added once');
 eq(mealCourse(rows[0]),'dinner',name+' is dinner');
 eq(rows[0].servings,1,name+' is one plate');
 eq(rows[0].items.find(it=>it.fid===fid(want.food)).g,want.g,name+' uses the cooked weight');
 const v=mealPer(rows[0]);
 eq(v.kcal,want.kcal,name+' calories');
 eq(v.p,want.p,name+' protein');
 eq(v.c,want.c,name+' carbs');
 eq(v.f,want.f,name+' fat');
}
const cards=recipeCards();
const oats=cards.find(c=>c.name==='Berry Peanut Butter Overnight Oats');
assert(oats&&oats.steps.length===4&&oats.steps[3].includes('125 g oats')&&oats.steps[3].includes('375 g frozen berries'),'oats steps include the 5 jar batch');
eq(oats.model.servings,1,'oats still log as one jar');
const eggCard=cards.find(c=>c.name==='Spinach, Turkey + Tomato Egg Bake');
eq(eggCard.steps.length,8,'egg bake has the full method');
eq(cards.find(c=>c.name==='Sheet-Pan Chicken Burrito Bowls').steps.length,7,'burrito bowls have the full method');
for(const name of Object.keys(dinners))assert(cards.find(c=>c.name===name).steps.length>=1,name+' has a method');
const copy=mealShipped().filter(s=>s.name==='Sheet-Pan Chicken Burrito Bowls'||dinners[s.name]||s.name==='Spinach, Turkey + Tomato Egg Bake'||s.name==='Berry Peanut Butter Overnight Oats').map(s=>s.note+(s.lines||[]).join('')).join('')+cards.filter(c=>c.steps).map(c=>c.steps.join('')).join('');
assert(!/[\u2013\u2014]/.test(copy),'booklet copy has no dash');
const lines=recipeItems(mealShipped().find(s=>s.name==='Spinach, Turkey + Tomato Egg Bake'),eggCard.saved).map(x=>x.line);
assert(lines.some(x=>x.includes('425 g 93% lean ground turkey'))&&lines.some(x=>x.includes('Olive oil spray')),'egg bake ingredients include spices and spray');
eq(JSON.stringify(ctx.S.log),before.log,'the food log stays');
eq(JSON.stringify(ctx.S.weights),before.weights,'weigh-ins stay');
eq(JSON.stringify(ctx.S.c180),before.c180,'180 entries stay');
eq(JSON.stringify(ctx.S.holiday50),before.h50,'Holiday 50 stays');
eq(ctx.S.settings.kcal,before.kcal,'targets stay');
ctx.S.mig.mealHide={'chicken, potato + broccoli':1};
ctx.S.meals=ctx.S.meals.filter(m=>m.name!=='Chicken, Potato + Broccoli');
mealEnsureShipped();
assert(!ctx.S.meals.some(m=>m.name==='Chicken, Potato + Broccoli'),'a deleted dinner stays deleted');
eq(JSON.stringify(ctx.S.log),before.log,'deleting a dinner does not touch the log');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
