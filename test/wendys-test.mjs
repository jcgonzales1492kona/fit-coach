import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={S:{meals:[],mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},log:{'2026-12-15':[{name:'Example oats',kcal:100}]},weights:[],c180:{v:1},holiday50:{v:1},settings:{kcal:1900}},saves:0};
ctx.save=()=>{ctx.saves++};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),ctx,{filename:'data.js'});
vm.runInContext('function foodById(id){return FOODS.find(f=>f.id===id)}',ctx);
vm.runInContext(fs.readFileSync(path.join(root,'meals.js'),'utf8'),ctx,{filename:'meals.js'});
vm.runInContext(fs.readFileSync(path.join(root,'recipes.js'),'utf8'),ctx,{filename:'recipes.js'});
const mealEnsureShipped=vm.runInContext('mealEnsureShipped',ctx);
const mealPer=vm.runInContext('mealPer',ctx);
const mealCourse=vm.runInContext('mealCourse',ctx);
const recipeSteps=vm.runInContext('recipeSteps',ctx);
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}
const before=JSON.stringify(ctx.S.log);
mealEnsureShipped();
mealEnsureShipped();
const want=[
 ["Wendy's Spicy Chicken Sandwich",253,560,28,55,26],
 ["Wendy's Fries, Small",108,260,4,35,12],
 ["Wendy's Fries, Medium",100,350,5,47,16],
 ["Wendy's Fries, Large",100,470,7,63,21]];
for(const [name,g,kcal,p,c,f] of want){
 const rows=ctx.S.meals.filter(m=>m.name===name);
 eq(rows.length,1,name+' is added once');
 eq(mealCourse(rows[0]),'lunch',name+' is lunch');
 eq(rows[0].items[0].g,g,name+' serving grams');
 const v=mealPer(rows[0]);
 eq(v.kcal,kcal,name+' calories match Wendy\'s');
 eq(v.p,p,name+' protein');
 eq(v.c,c,name+' carbs');
 eq(v.f,f,name+' fat');
 assert(!recipeSteps(name),'no recipe for '+name);
 assert(!/[\u2013\u2014]/.test(rows[0].note),'no dash in '+name);
}
eq(JSON.stringify(ctx.S.log),before,'the food log stays');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
