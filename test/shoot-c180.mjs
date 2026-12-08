const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4192;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:900},deviceScaleFactor:2,timezoneId:'America/New_York',serviceWorkers:'block'});
await context.addInitScript(()=>{
  if(localStorage.getItem('fit'))return;
  const all={alc:1,ice:1,bar:1,nrg:1};
  localStorage.setItem('fit',JSON.stringify({
    tgt1750:1,tgt1900:1,
    settings:{kcal:1800,p:150,c:160,f:50,unit:'lb',tdee:2100,tdeeSrc:'me',bar:45,barKg:20,plates:[45,25,10],platesKg:[20,10,5],rest:90},
    log:{'2020-01-01':[{fid:'ex',name:'Example oats',g:100,kcal:100,p:10,c:12,f:2,slot:'b'}]},
    holiday50:{v:1,days:{'2026-11-06':{checks:{move:1},note:'Example holiday check'}},weeks:{},flex:[],steps:{}},
    weights:[{d:'2026-12-01',w:186},{d:'2026-12-08',w:184.2},{d:'2026-12-09',w:183.4},{d:'2026-12-10',w:182.8},{d:'2026-12-11',w:182.1}],
    c180:{v:1,days:{
      '2026-12-08':{steps:8200,sleepH:7,sleepM:30,rules:{...all},note:'Example: packed lunch.'},
      '2026-12-09':{steps:9100,sleepH:8,sleepM:0,rules:{...all},note:'Example: walked after dinner.'},
      '2026-12-10':{steps:7600,sleepH:6,sleepM:45,rules:{...all},note:'Example: kept the rules on a long day.'}
    }},
    sessions:[],custom:[],favs:[],recents:[],customEx:[],meals:[]
  }));
});
const page=await context.newPage();
await page.clock.install({time:new Date('2026-12-11T17:00:00Z')});
const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&!/404|favicon/i.test(m.text()))errors.push(m.text())});
function fail(msg){console.error(msg);process.exitCode=1}
await page.goto(`http://127.0.0.1:${port}/index.html#c180`,{waitUntil:'domcontentloaded'});
await page.waitForSelector('#c180form');
const info=await page.evaluate(()=>({
  today:today(),
  day:document.querySelector('#c180form h3').textContent,
  streak:document.querySelector('#c180prog').innerText,
  holiday:S.holiday50.days['2026-11-06'].note,
  oats:S.log['2020-01-01'][0].name,
  goal:S.settings.kcal,
  weights:S.weights.filter(x=>x.d==='2026-12-11').length
}));
if(info.today!=='2026-12-11')fail('clock '+info.today);
if(!info.day.includes('Day 4'))fail('day '+info.day);
if(!info.streak.includes('Streak')||!info.streak.includes('Best'))fail('streak '+info.streak);
if(info.holiday!=='Example holiday check'||info.oats!=='Example oats'||info.goal!==1800)fail('saved data '+JSON.stringify(info));
await page.locator('#c180form .chip',{hasText:'No alcohol'}).click();
await page.locator('#c180form .chip',{hasText:'No alcohol'}).click();
const rules=await page.evaluate(()=>!!(S.c180.days['2026-12-11']&&S.c180.days['2026-12-11'].rules&&S.c180.days['2026-12-11'].rules.alc));
if(rules)fail('uncheck did not clear');
await page.addStyleTag({content:'header,nav{display:none !important}body{padding-bottom:12px !important}'});
await page.evaluate(()=>{
  const mark=el=>{const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';el.prepend(p)};
  mark(document.querySelector('#c180prog'));
});
await page.locator('#c180prog').screenshot({path:path.join(out,'c180_progress_example.png')});
await page.locator('#c180date').fill('2026-12-10');
await page.locator('#c180date').dispatchEvent('change');
await page.waitForFunction(()=>document.querySelector('#c180form h3')&&document.querySelector('#c180form h3').textContent.includes('Day 3'));
await page.evaluate(()=>{const el=document.querySelector('#c180form');const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';el.prepend(p)});
await page.locator('#c180form').screenshot({path:path.join(out,'c180_checkin_example.png')});
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'180 browser check failed':'180 browser check passed');
await browser.close();
server.kill();
process.exit(process.exitCode||0);
