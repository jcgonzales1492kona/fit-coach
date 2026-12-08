const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4193;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'America/New_York',serviceWorkers:'block'});
await context.addInitScript(()=>{
  if(localStorage.getItem('fit'))return;
  const all={alc:1,ice:1,bar:1,nrg:1};
  localStorage.setItem('fit',JSON.stringify({
    tgt1750:1,tgt1900:1,
    settings:{kcal:1800,p:150,c:160,f:50,unit:'lb',tdee:2100,tdeeSrc:'me',bar:45,barKg:20,plates:[45,25,10],platesKg:[20,10,5],rest:90},
    log:{'2020-01-01':[{fid:'ex',name:'Example oats',g:100,kcal:100,p:10,c:12,f:2,slot:'b'}]},
    holiday50:{v:1,days:{'2026-11-06':{note:'Example holiday check',checks:{move:1}}},weeks:{},flex:[],steps:{}},
    weights:[{d:'2026-12-08',w:184.2},{d:'2026-12-09',w:183.4},{d:'2026-12-10',w:182.8}],
    c180:{v:1,days:{
      '2026-12-08':{note:'Example old note',steps:8200,sleepH:7,sleepM:30,rules:{...all}},
      '2026-12-09':{steps:9100,sleepH:8,sleepM:0,rules:{...all},yesterday:'Example: walked after dinner.',lesson:'Example: a calm evening.'},
      '2026-12-10':{steps:7600,sleepH:6,sleepM:45,rules:{...all},yesterday:'Example: walked after dinner.',lesson:'Example: kept the rules on a long day.'}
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
await page.waitForSelector('#c180sum');
const moved=await page.evaluate(()=>S.c180.days['2026-12-08'].lesson==='Example old note'&&S.c180.days['2026-12-08'].note==null&&S.holiday50.days['2026-11-06'].note==='Example holiday check');
if(!moved)fail('old note was not kept as today\'s lesson');
await page.locator('#c180date').fill('2026-12-10');
await page.locator('#c180date').dispatchEvent('change');
await page.waitForFunction(()=>document.querySelector('#c180sum')&&document.querySelector('#c180sum').innerText.includes('Day 3'));
await page.addStyleTag({content:'header,nav{display:none !important}body{padding-bottom:12px !important}'});
await page.evaluate(()=>{const el=document.querySelector('#c180sum');const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';el.prepend(p);window.scrollTo(0,0)});
const box=await page.locator('#c180sum').boundingBox();
if(!box||box.height>844||box.width>390)fail('card does not fit one phone screen '+JSON.stringify(box));
const text=await page.locator('#c180sum').innerText();
for(const s of ['Day 3 of no alcohol','Weight: 182.8 lb (-0.6 lb, 7-day avg','Steps yesterday: 7600','Sleep: 6 hr 45 min','No alcohol','No ice cream','No protein bars','No energy drinks','Yesterday: Example: walked after dinner.','Today\'s lesson: Example: kept the rules on a long day.','Streak: 3 days | 2.8 lb to go to 180']){
  if(!text.includes(s))fail('summary missing '+s+' :: '+text);
}
if(/undefined|[\u2013\u2014]/.test(text))fail('blank or dash problem '+text);
await page.screenshot({path:path.join(out,'c180_summary_example.png')});
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'summary check failed':'summary check passed',JSON.stringify(box));
await browser.close();
server.kill();
process.exit(process.exitCode||0);
