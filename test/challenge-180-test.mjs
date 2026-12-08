import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'edit.js'),'utf8'),ctx,{filename:'edit.js'});
vm.runInContext(fs.readFileSync(path.join(root,'challenge180.js'),'utf8'),ctx,{filename:'challenge180.js'});
const {c180DayNum,c180Streak,c180Progress,c180StartWeight,c180Complete,weightSet,weightOn}=ctx;
let pass=0,fail=0;
function assert(c,m){if(c){pass++;return}fail++;console.error('FAIL:',m)}
function eq(a,b,m){assert(a===b,m+' (got '+JSON.stringify(a)+', want '+JSON.stringify(b)+')')}
const all={alc:1,ice:1,bar:1,nrg:1};
eq(c180DayNum('2026-12-08'),1,'December 8 is Day 1');
eq(c180DayNum('2026-12-09'),2,'December 9 is Day 2');
eq(c180DayNum('2026-12-07'),null,'the day before the start has no day number');
const days={
 '2026-12-08':{rules:{...all}},
 '2026-12-09':{rules:{...all}},
 '2026-12-10':{rules:{alc:1}},
 '2026-12-11':{rules:{...all}}
};
eq(c180Streak(days,'2026-12-11').cur,1,'today complete counts only the current run');
eq(c180Streak(days,'2026-12-11').best,2,'best streak keeps the earlier two days');
eq(c180Streak(days,'2026-12-10').cur,2,'an open today still counts a streak ending yesterday');
const open={'2026-12-08':{rules:{...all}},'2026-12-09':{rules:{...all}}};
eq(c180Streak(open,'2026-12-10').cur,2,'yesterday stays in the streak when today is blank');
eq(c180Streak(open,'2026-12-10').best,2,'best matches that run');
assert(!c180Complete({rules:{alc:1,ice:1,bar:1}}),'three rules is not a streak day');
const weights=[{d:'2026-12-01',w:186},{d:'2026-12-08',w:184.2},{d:'2026-12-08',w:184},{d:'2026-12-11',w:182.1}];
eq(c180StartWeight(weights).d,'2026-12-08','start is the first challenge date, not the earlier weigh-in');
eq(c180StartWeight(weights).w,184,'the newest number on the start date is used');
const prog=c180Progress(weights,'2026-12-11');
eq(prog.lost,1.9,'pounds lost use the start and the latest');
eq(prog.togo,2.1,'pounds to go are latest minus 180');
eq(c180StartWeight([{d:'2026-12-01',w:186}]).w,186,'with no challenge weigh-in, start falls back to the latest earlier one');
let list=weightSet([{d:'2026-12-01',w:186},{d:'2020-01-01',w:150}],'2026-12-08',184.2);
list=weightSet(list,'2026-12-08',184.2);
eq(weightOn(list,'2026-12-08').length,1,'saving the same morning weight does not add a second row');
eq(weightOn(list,'2026-12-01').length,1,'another date stays');
const state={settings:{unit:'lb'},weights:[{d:'2026-12-09',w:183.4},{d:'2026-12-10',w:182.8}],c180:{v:1,days:{'2026-12-10':{note:'Old lesson',steps:7600,sleepH:6,sleepM:45,rules:{alc:1,ice:1,bar:1,nrg:1},yesterday:'Walked'}}}};
ctx.S=state;
vm.runInContext(`function wMA(){const rows=c180WeightRows(S.weights);return rows.map(x=>{const cut=c180Shift(x.d,-7);const win=rows.filter(y=>y.d<=x.d&&y.d>cut);return {d:x.d,w:x.w,ma:win.reduce((a,y)=>a+y.w,0)/win.length}})}`,ctx);
assert(ctx.c180MigrateNotes(state),'an old note is moved');
eq(state.c180.days['2026-12-10'].lesson,'Old lesson','the old note becomes today\'s lesson');
eq(state.c180.days['2026-12-10'].note,undefined,'the old note field is cleared');
assert(!ctx.c180MigrateNotes(state),'moving the note does not repeat');
const sum=ctx.c180Summary(state,'2026-12-10','2026-12-10');
eq(sum.weight,'182.8 lb (-0.6 lb, 7-day avg 183.1 lb)','weight shows the change and the 7-day average');
eq(sum.steps,'7600','steps stay on the summary');
eq(sum.sleep,'6 hr 45 min','sleep shows hours and minutes');
eq(sum.lesson,'Old lesson','the lesson is the moved note');
eq(sum.yesterday,'Walked','the recap is kept');
const blank=ctx.c180Summary({settings:{unit:'lb'},weights:[],c180:{days:{}}},'2026-12-08','2026-12-08');
eq(blank.weight,'-','a missing weight is a dash');
eq(blank.steps,'-','missing steps are a dash');
eq(blank.sleep,'-','missing sleep is a dash');
eq(blank.yesterday,'','an empty recap stays empty for the card to dash');
eq(ctx.c180Mark(190,180,185),0.5,'the 185 mark sits halfway from 190 to 180');
const xmasW=[{d:'2026-12-08',w:190},{d:'2026-12-10',w:187.2}];
eq(ctx.c180Christmas(xmasW,'2026-12-10','lb').line,'2.2 lb to 185 by Christmas | 14 days left','Christmas line counts pounds and days from the selected date');
eq(ctx.c180Christmas([{d:'2026-12-10',w:185}],'2026-12-10','lb').line,'185 by Christmas: reached','185 or under is reached');
eq(ctx.c180Christmas([{d:'2026-12-24',w:184.5}],'2026-12-25','lb').line,'185 by Christmas: reached','after Christmas the result stays reached');
eq(ctx.c180Christmas([{d:'2026-12-24',w:186}],'2026-12-26','lb').line,'185 by Christmas: not reached','after Christmas a miss is stated');
const src=fs.readFileSync(path.join(root,'challenge180.js'),'utf8');
assert(src.includes('185 by Christmas'),'the chart names the Christmas line');
assert(!src.includes('EXAMPLE DATA'),'the example label is not in the app');
assert(src.includes('Steps yesterday'),'the check-in asks for steps yesterday');
assert(src.includes("Yesterday recap")&&src.includes("Today's lesson"),'the note is two fields');
assert(!/[\u2013\u2014]/.test(src),'challenge copy has no em dash');
assert(!/S\.holiday50\s*=/.test(src),'the challenge does not write Holiday data');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
