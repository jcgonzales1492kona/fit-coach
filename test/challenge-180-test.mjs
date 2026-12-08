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
const src=fs.readFileSync(path.join(root,'challenge180.js'),'utf8');
assert(!/[\u2013\u2014]/.test(src),'challenge copy has no em dash');
assert(!/S\.holiday50\s*=/.test(src),'the challenge does not write Holiday data');
console.log(fail?`failed ${fail}, passed ${pass}`:`passed ${pass}`);
process.exit(fail?1:0);
