import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const src=fs.readFileSync(path.join(root,'app.js'),'utf8');
const block=src.slice(src.indexOf('/* DAILY_TARGETS_START */'),src.indexOf('/* DAILY_TARGETS_END */'));
const ctx={};
vm.createContext(ctx);
vm.runInContext(block,ctx,{filename:'targets.js'});
const DAILY=vm.runInContext('DAILY',ctx);
const applyDailyTargets=vm.runInContext('applyDailyTargets',ctx);
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}
eq(DAILY.kcal,1900,'calorie target');
eq(DAILY.p,145,'protein target');
eq(DAILY.c,195,'carb target');
eq(DAILY.f,60,'fat target');
eq(DAILY.p*4+DAILY.c*4+DAILY.f*9,1900,'protein, carbs, and fat add up to 1900');
const phone={tgt1750:1,settings:{kcal:1750,p:145,c:165,f:55,unit:'lb',tdee:2200},
 log:{'2026-12-07':[{name:'Example oats',kcal:400,p:20}]},
 weights:[{d:'2026-12-07',w:186}],
 c180:{v:1,days:{'2026-12-08':{lesson:'Example lesson',rules:{alc:1}}}},
 holiday50:{v:1,days:{'2026-11-06':{note:'Example holiday'}}}};
assert(applyDailyTargets(phone),'the first load updates saved targets');
eq(phone.settings.kcal,1900,'saved calories become 1900');
eq(phone.settings.p,145,'saved protein stays 145');
eq(phone.settings.c,195,'saved carbs become 195');
eq(phone.settings.f,60,'saved fat becomes 60');
eq(phone.settings.tdee,2200,'maintenance is left alone');
eq(phone.log['2026-12-07'][0].kcal,400,'logged food stays');
eq(phone.weights[0].w,186,'weigh-ins stay');
eq(phone.c180.days['2026-12-08'].lesson,'Example lesson','180 entries stay');
eq(phone.holiday50.days['2026-11-06'].note,'Example holiday','Holiday 50 stays');
phone.settings.kcal=2000;
assert(!applyDailyTargets(phone),'a later edit is not overwritten');
eq(phone.settings.kcal,2000,'the edited target stays');
const fresh={settings:{kcal:1750,p:145,c:165,f:55}};
applyDailyTargets(fresh);
eq(fresh.settings.kcal,1900,'a new phone ends on 1900');
eq(fresh.tgt1750,1,'the older flag is still set');
eq(fresh.tgt1900,1,'the new flag is set');
assert(!/[\u2013\u2014]/.test(block),'target copy has no em dash');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
