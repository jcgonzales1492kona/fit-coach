const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4229;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'America/New_York',serviceWorkers:'block'});
await context.addInitScript(()=>{
  localStorage.setItem('fit',JSON.stringify({
    tgt1750:1,tgt1900:1,
    settings:{kcal:1900,p:145,c:195,f:60,unit:'lb',tdee:2200,tdeeSrc:'me',bar:45,barKg:20,plates:[45,25,10],platesKg:[20,10,5],rest:90},
    log:{'2026-12-20':[{name:'Example oats',g:80,kcal:300,p:12,slot:'b'}]},
    weights:[{d:'2026-12-20',w:188.6}],
    sessions:[{date:'2026-12-18',day:'Push',week:0,sets:[{ex:'Barbell Bench Press',muscle:'chest',w:95,r:8,rir:2}]}],
    myPlan:{name:'Old Push Pull Legs',schedule:['Rest','Rest','Rest','Push','Pull','Legs','Cond'],days:[{name:'Push',ex:[{name:'Barbell Bench Press',muscle:'chest',type:'c',reps:['6-10','6-10']}]}]},
    meso:{program:1,split:'Old Push Pull Legs',goal:'hypertrophy',schedule:['Rest','Rest','Rest','Push','Pull','Legs','Cond'],plan:[{name:'Push',ex:[{name:'Barbell Bench Press',muscle:'chest',type:'c',reps:['6-10','6-10']}]}],week:0,day:0},
    c180:{v:1,days:{}},holiday50:{v:1},
    mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1,schedThu:1},
    meals:[],custom:[],favs:[],recents:[],customEx:[]
  }));
});
const page=await context.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&!/404|favicon/i.test(m.text()))errors.push(m.text())});
function fail(msg){console.error(msg);process.exitCode=1}
await page.goto(`http://127.0.0.1:${port}/index.html#workout`,{waitUntil:'domcontentloaded'});
await page.waitForSelector('#phases');
const info=await page.evaluate(()=>{
  const names=S.meso.plan.flatMap(d=>d.ex.map(e=>e.name));
  const demos=names.map(n=>({n,id:vidId({name:n}),url:demoUrl({name:n})}));
  return {
    name:S.meso.split,phase:phaseKey(),week:S.meso.week,day:S.meso.plan[S.meso.day].name,
    days:S.meso.plan.map(d=>d.name),nEx:names.length,names,
    sets:S.meso.plan[0].ex.map(e=>nSets(e,S.meso.week)),
    rir:rirShow(S.meso.plan[0].ex[0]),
    sessions:S.sessions.length,bench:S.sessions[0].sets[0].w,
    log:S.log['2026-12-20'][0].name,weight:S.weights[0].w,kcal:S.settings.kcal,
    flag:S.mig.progDec29,demos,
    text:document.getElementById('workout').innerText
  };
});
if(info.name!=='Dec 29 Hypertrophy Block (Upper/Lower)')fail('program '+info.name);
if(info.phase!=='w1'||info.day!=='Upper A: Push Focus')fail('default '+JSON.stringify({phase:info.phase,day:info.day}));
if(info.nEx!==24)fail('exercise count '+info.nEx);
if(info.sets.some(n=>n!==2)||info.rir!=='3')fail('week1 sets/rir '+JSON.stringify(info.sets)+' '+info.rir);
if(info.sessions!==1||info.bench!==95||info.log!=='Example oats'||info.weight!==188.6||info.kcal!==1900)fail('history changed '+JSON.stringify(info));
if(!info.flag)fail('migration flag missing');
if(/Thu Push, Fri Pull, Sat Legs/.test(info.text))fail('old caption still shown');
if(!/Week 1 from Tue Dec 29/.test(info.text))fail('new caption missing');
if(!/Double progression/.test(info.text))fail('progression note missing');
if(/[\u2013\u2014]/.test(info.text))fail('dash in workout copy');
const kept=info.demos.filter(d=>d.id);
const missingDemo=info.demos.filter(d=>!d.id).map(d=>d.n);
if(kept.length<23)fail('too few demos '+kept.length+' missing '+missingDemo.join(', '));
if(!missingDemo.includes('Chest-Supported Dumbbell Row')||missingDemo.length!==1)fail('unexpected missing demos '+missingDemo.join(', '));
await page.locator('#phases .chip',{hasText:'Weeks 3-6'}).click();
const mid=await page.evaluate(()=>({
  phase:phaseKey(),
  bench:nSets(S.meso.plan[0].ex[0],S.meso.week),
  lat:nSets(S.meso.plan[0].ex[4],S.meso.week),
  benchLabel:setsLabel(S.meso.plan[0].ex[0]),
  latLabel:setsLabel(S.meso.plan[0].ex[4]),
  benchRir:rirShow(S.meso.plan[0].ex[0]),
  latRir:rirShow(S.meso.plan[0].ex[4]),
  rest:S.meso.plan[0].ex[0].rest,
  caption:document.querySelector('#workout .weeks.sched + p, #workout p.muted')&&document.getElementById('workout').innerText
}));
if(mid.phase!=='w36'||mid.bench!==3||mid.lat!==3||mid.benchLabel!=='3 sets'||mid.latLabel!=='2-3 sets')fail('weeks 3-6 '+JSON.stringify(mid));
if(mid.benchRir!=='1-2'||mid.latRir!=='0-1'||mid.rest!==150)fail('weeks 3-6 rir/rest '+JSON.stringify(mid));
if(!/Week 2 on: Mon Upper A/.test(mid.caption))fail('week2 caption missing');
await page.locator('#phases .chip',{hasText:'Week 7 Deload'}).click();
const dl=await page.evaluate(()=>({
  phase:phaseKey(),
  bench:nSets(S.meso.plan[0].ex[0],S.meso.week),
  lat:nSets(S.meso.plan[0].ex[4],S.meso.week),
  rir:rirShow(S.meso.plan[0].ex[0])
}));
if(dl.phase!=='dl'||dl.bench!==2||dl.lat!==1||dl.rir!=='3-4')fail('deload '+JSON.stringify(dl));
await page.locator('#phases .chip',{hasText:'Week 1'}).click();
await page.locator('button.btn.wide',{hasText:'Start workout'}).click();
await page.waitForSelector('.stbl');
const active=await page.evaluate(()=>({rows:S.active.sets[0].length,rest:S.meso.plan[0].ex[0].rest,rir:curRIR(S.meso.plan[0].ex[0])}));
if(active.rows!==2||active.rest!==150||active.rir!==3)fail('active '+JSON.stringify(active));
await page.evaluate(()=>{showOv=true;S.active=null;S.sessions=[];renderWorkout()});
await page.locator('#phases').scrollIntoViewIfNeeded();
if(/EXAMPLE DATA/.test(await page.locator('body').innerText()))fail('example label is in the app');
await page.addStyleTag({content:'header,nav{display:none !important}'});
await page.evaluate(()=>{const el=document.querySelector('#workout .ovh');const p=document.createElement('p');p.textContent='EXAMPLE DATA. Empty workout history for review.';p.style.cssText='margin:8px 0;font-weight:700';el.before(p)});
await page.screenshot({path:path.join(out,'workout_dec29_example.png'),fullPage:true});
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'dec29 workout check failed':'dec29 workout check passed');
console.log('demos kept',kept.map(d=>d.n+' -> '+d.id).join(' | '));
await browser.close();
server.kill();
process.exit(process.exitCode||0);
