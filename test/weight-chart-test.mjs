import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={S:{weights:[],settings:{unit:'lb',kcal:1800,p:150,c:160,f:50,tdee:2100},goals:{},meals:[],mig:{},log:{'2020-01-01':[{name:'Example oats',kcal:100}]},sessions:[]},saves:0};
ctx.save=()=>{ctx.saves++};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),ctx,{filename:'data.js'});
vm.runInContext('function foodById(id){return FOODS.find(f=>f.id===id)||(S.custom||[]).find(f=>f.id===id)}',ctx,{filename:'foodById.js'});
vm.runInContext(fs.readFileSync(path.join(root,'goals.js'),'utf8'),ctx,{filename:'goals.js'});
vm.runInContext(fs.readFileSync(path.join(root,'meals.js'),'utf8'),ctx,{filename:'meals.js'});
const {wMA,weightAxisTicks,mealEnsureShipped,mealCalc,mealPer,mealCourse}=ctx;
const gDay=d=>vm.runInContext('gDay('+JSON.stringify(d)+')',ctx);
const gFmt=n=>vm.runInContext('gFmt('+n+')',ctx);

let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}

const before=JSON.stringify(ctx.S.log);
ctx.S.weights=[
 {d:'2026-10-13',w:170},{d:'2026-10-14',w:171},{d:'2026-10-16',w:169.5},
 {d:'2026-10-20',w:172},{d:'2026-10-23',w:168},{d:'2026-10-24',w:168.4},{d:'2026-10-24',w:180},
 {d:'2026-10-27',w:174},{d:'2026-10-30',w:166},
 {d:'2026-11-03',w:171},{d:'2026-11-04',w:170.5},{d:'2026-11-05',w:171.2},{d:'2026-11-06',w:173},
 {d:'2026-11-09',w:169}
];
const snap=JSON.stringify(ctx.S.weights);
const M=wMA();
eq(JSON.stringify(ctx.S.weights),snap,'reading the average does not change history');
eq(M.filter(x=>x.d==='2026-10-24').length,2,'two numbers on one date both stay on the chart');
eq(M.at(-1).d,'2026-11-09','the series ends on the latest date, after the gap');
eq(M.at(-1).w,169,'the latest dot is the logged number');
eq(Math.round(M.at(-1).ma*10)/10,170.9,'Nov 9 average is the mean of Nov 3, 4, 5, 6, and 9');
const nov6=M.filter(x=>x.d==='2026-11-06').at(-1);
eq(Math.round(nov6.ma*10)/10,171.4,'Nov 6 does not include the Nov 9 weigh-in');
const oct30=M.find(x=>x.d==='2026-10-30');
assert(Math.abs(oct30.ma-(168.4+180+174+166)/4)<1e-9,'a 3-day gap still uses only the dates inside the 6 days before');
eq(JSON.stringify(ctx.S.log),before,'weight math does not touch the food log');

const min=gDay('2026-10-13'),max=gDay('2026-12-14'),latest=gDay('2026-11-09');
const ticks=weightAxisTicks(min,max,[latest]);
eq(ticks[0],min,'axis starts at the first date');
eq(ticks.at(-1),max,'axis ends at the projection date');
assert(ticks.includes(latest),'the latest weigh-in is labeled');
assert(ticks.every((n,i)=>i===0||n>ticks[i-1]),'tick dates move forward');
assert(weightAxisTicks(latest,latest,[latest]).length===1,'one date does not invent extra ticks');
assert(!/—/.test(gFmt(latest)),'date labels stay plain');

ctx.S.meals=[{id:'m-keep',name:'Example leftover bowl',course:'lunch',servings:1,items:[],note:'keep'}];
ctx.S.mig={mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1};
const logBefore=JSON.stringify(ctx.S.log),kcal=ctx.S.settings.kcal;
mealEnsureShipped();
mealEnsureShipped();
const mash=ctx.S.meals.filter(m=>m.name==='Chicken + Gravy Protein Mash Bowls');
eq(mash.length,1,'the new dinner is added once');
eq(mealCourse(mash[0]),'dinner','it is filed under Dinner');
eq(mash[0].servings,4,'the recipe makes 4 bowls');
eq(mash[0].label.kcal,530,'calories are the card number');
eq(mash[0].label.p,56,'protein is the card number');
const calc=mealCalc(mash[0]);
eq(mash[0].label.c,calc.c,'carb estimate matches the ingredients');
eq(mash[0].label.f,calc.f,'fat estimate matches the ingredients');
eq(calc.c,66.1,'estimated carbs per serving');
eq(calc.f,11.7,'estimated fat per serving');
eq(mealPer(mash[0]).kcal,530,'logging uses the card calories');
assert(mash[0].note.includes('280 g protein mash')&&mash[0].note.includes('125 g sliced chicken')&&mash[0].note.includes('estimates'),'the note keeps the bowl portions and says the macros that are estimates');
eq(vm.runInContext(`(()=>{const m=S.meals.find(x=>x.name==='Chicken + Gravy Protein Mash Bowls');return m.items.find(it=>FOODS.find(f=>f.id===it.fid).name==='Potato, raw').g})()`,ctx),1005,'only the mash used in the bowls is counted');
const chili=ctx.S.meals.filter(m=>m.name==='Turkey Chili Rice Bowl');
eq(chili.length,1,'the chili bowl is added once');
eq(mealCourse(chili[0]),'dinner','the chili bowl is dinner');
eq(chili[0].servings,4,'the chili batch makes 4 bowls');
eq(chili[0].label.kcal,670,'chili calories are the estimate');
eq(chili[0].label.p,52,'chili protein is the estimate');
eq(chili[0].label.c,73,'chili carbs are the estimate');
eq(chili[0].label.f,17,'chili fat is the estimate');
eq(mealPer(chili[0]).kcal,670,'logging uses the chili estimate');
assert(!('fiber' in chili[0].label),'fiber is not stored');
assert(chili[0].note.includes('350 g cooked chili')&&chili[0].note.includes('estimate')&&!/—/.test(chili[0].note),'the note names the bowl and stays plain');
eq(vm.runInContext(`(()=>{const m=S.meals.find(x=>x.name==='Turkey Chili Rice Bowl');const g=n=>m.items.find(it=>FOODS.find(f=>f.id===it.fid).name===n).g;return g('Ground turkey 93/7, raw')+'|'+g('White rice, cooked')})()`,ctx),'680|600','turkey is the raw batch and rice is the cooked batch');
for(const [name,broth,oil] of [['High-Protein Chicken Mac and Cheese',120,5],['Slow Cooker High-Protein Chicken Mac and Cheese',360,0]]){
 const rows=ctx.S.meals.filter(m=>m.name===name);
 eq(rows.length,1,name+' is added once');
 eq(mealCourse(rows[0]),'dinner',name+' is dinner');
 eq(rows[0].servings,4,name+' serves 4');
 eq(rows[0].label.kcal,600,name+' calories');
 eq(rows[0].label.p,67,name+' protein');
 eq(rows[0].label.c,58,name+' carbs');
 eq(rows[0].label.f,12,name+' fat');
 eq(mealPer(rows[0]).kcal,600,name+' logs the estimate');
 assert(!('fiber' in rows[0].label),name+' does not store fiber');
 assert(rows[0].note.includes('Estimates from Cooking Guide')&&rows[0].note.includes('4 g fiber')&&!/—/.test(rows[0].note),name+' note stays plain');
 const grams=vm.runInContext(`(()=>{const m=S.meals.find(x=>x.name===${JSON.stringify(name)});const g=n=>{const it=m.items.find(x=>FOODS.find(f=>f.id===x.fid).name===n);return it?it.g:0};return [g('Chicken breast, raw'),g('Pasta, dry'),g('Chicken broth'),g('Olive oil')].join('|')})()`,ctx);
 eq(grams,'600|225|'+broth+'|'+oil,name+' batch weights');
}
const popper=ctx.S.meals.filter(m=>m.name==='Jalapeño Popper Mac N Cheese');
eq(popper.length,1,'the popper mac is added once');
eq(mealCourse(popper[0]),'dinner','the popper mac is dinner');
eq(popper[0].servings,5,'the popper mac makes 5');
eq(popper[0].label.kcal,510,'popper calories');
eq(popper[0].label.p,40,'popper protein');
eq(popper[0].label.c,65,'popper carbs');
eq(popper[0].label.f,12,'popper fat');
eq(mealPer(popper[0]).kcal,510,'popper logs the estimate');
assert(popper[0].note.startsWith('Makes 5 servings.')&&popper[0].note.includes('top with bacon and chives.')&&!/—/.test(popper[0].note),'the popper note is the plain recipe text');
eq(vm.runInContext(`(()=>{const m=S.meals.find(x=>x.name==='Jalapeño Popper Mac N Cheese');const g=n=>m.items.find(it=>FOODS.find(f=>f.id===it.fid).name===n).g;return [g('Chicken breast, raw'),g('Pasta, dry'),g('Cottage cheese 2%'),g('Cream cheese, light'),g('Milk 1%'),g('Honey')].join('|')})()`,ctx),'397|380|300|80|60|25','popper batch weights');
const oats=ctx.S.meals.filter(m=>m.name==='Berry Peanut Butter Overnight Oats');
eq(oats.length,1,'the overnight oats jar is added once');
eq(mealCourse(oats[0]),'snack','the jar is a snack');
eq(oats[0].servings,1,'the jar is one serving');
eq(mealPer(oats[0]).kcal,320,'the jar logs the food-data calories');
eq(mealPer(oats[0]).p,18,'the jar logs the food-data protein');
eq(mealPer(oats[0]).c,41.1,'the jar logs the food-data carbs');
eq(mealPer(oats[0]).f,9.9,'the jar logs the food-data fat');
eq(ctx.S.meals.find(m=>m.id==='m-keep').note,'keep','an existing meal stays');
eq(JSON.stringify(ctx.S.log),logBefore,'adding the meal does not change the food log');
eq(ctx.S.settings.kcal,kcal,'saved goals stay');
ctx.S.mig.mealHide={'chicken + gravy protein mash bowls':1,'turkey chili rice bowl':1,'high-protein chicken mac and cheese':1,'slow cooker high-protein chicken mac and cheese':1,'jalapeño popper mac n cheese':1,'berry peanut butter overnight oats':1};
ctx.S.meals=ctx.S.meals.filter(m=>!['Chicken + Gravy Protein Mash Bowls','Turkey Chili Rice Bowl','High-Protein Chicken Mac and Cheese','Slow Cooker High-Protein Chicken Mac and Cheese','Jalapeño Popper Mac N Cheese','Berry Peanut Butter Overnight Oats'].includes(m.name));
mealEnsureShipped();
assert(!ctx.S.meals.some(m=>m.name==='Chicken + Gravy Protein Mash Bowls'),'a deleted shipped meal is not put back');
assert(!ctx.S.meals.some(m=>m.name==='Turkey Chili Rice Bowl'),'a deleted chili bowl is not put back');
assert(!ctx.S.meals.some(m=>m.name==='High-Protein Chicken Mac and Cheese'),'a deleted stovetop mac stays deleted');
assert(!ctx.S.meals.some(m=>m.name==='Slow Cooker High-Protein Chicken Mac and Cheese'),'a deleted slow cooker mac stays deleted');
assert(!ctx.S.meals.some(m=>m.name==='Jalapeño Popper Mac N Cheese'),'a deleted popper mac stays deleted');
assert(!ctx.S.meals.some(m=>m.name==='Berry Peanut Butter Overnight Oats'),'a deleted oats jar stays deleted');
assert(ctx.S.meals.some(m=>m.id==='m-keep'),'deleting one meal leaves the others');

console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
