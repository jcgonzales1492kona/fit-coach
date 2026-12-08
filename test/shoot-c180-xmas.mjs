const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4194;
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
    weights:[{d:'2026-12-08',w:190},{d:'2026-12-09',w:188.6},{d:'2026-12-10',w:187.2}],
    c180:{v:1,days:{
      '2026-12-08':{steps:8000,sleepH:7,sleepM:15,rules:{...all},yesterday:'Example start.',lesson:'Example: first morning.'},
      '2026-12-09':{steps:9000,sleepH:7,sleepM:40,rules:{...all}},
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
await page.waitForSelector('#c180chart');
await page.locator('#c180date').fill('2026-12-10');
await page.locator('#c180date').dispatchEvent('change');
await page.waitForFunction(()=>document.querySelector('#c180sum')&&document.querySelector('#c180sum').innerText.includes('14 days left'));
const app=await page.evaluate(()=>document.body.innerText.includes('EXAMPLE DATA'));
if(app)fail('example label is in the app');
await page.addStyleTag({content:'header,nav{display:none !important}body{padding-bottom:8px !important}'});
await page.evaluate(()=>{const el=document.querySelector('#c180sum');const p=document.createElement('p');p.id='exonly';p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';el.prepend(p);window.scrollTo(0,0)});
const fit=await page.evaluate(()=>{
  const sum=document.querySelector('#c180sum').getBoundingClientRect();
  const chart=document.querySelector('#c180chart').getBoundingClientRect();
  const mark=document.querySelector('.c180mark').getBoundingClientRect();
  return {sumH:sum.height,sumTop:sum.top,chartBottom:chart.bottom,mark:mark.width>0};
});
if(fit.sumH>844||!fit.mark)fail('summary card does not fit one phone screen '+JSON.stringify(fit));
await page.setViewportSize({width:390,height:Math.ceil(fit.chartBottom+24)});
const text=await page.locator('#c180sum').innerText();
if(!text.includes('Streak: 3 days | 7.2 lb to go to 180'))fail('streak line '+text);
if(!text.includes('2.2 lb to 185 by Christmas | 14 days left'))fail('christmas line '+text);
if(/[\u2013\u2014]/.test(text))fail('em dash');
await page.screenshot({path:path.join(out,'c180_christmas_example.png')});
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'christmas check failed':'christmas check passed',JSON.stringify(fit));
await browser.close();
server.kill();
process.exit(process.exitCode||0);
