const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4202;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'America/New_York',serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
await context.addInitScript(()=>{
  localStorage.setItem('fit',JSON.stringify({
    tgt1750:1,tgt1900:1,
    settings:{kcal:1900,p:145,c:195,f:60,unit:'lb',tdee:2200,tdeeSrc:'me',bar:45,barKg:20,plates:[45,25,10],platesKg:[20,10,5],rest:90},
    log:{'2026-12-14':[
      {name:'Spinach, Turkey + Tomato Egg Bake',meal:'m1',sv:0.5,kcal:224,p:24.6,c:5.4,f:11.2,slot:'b'},
      {name:'Example chicken',g:180,kcal:600,p:40.4,c:70.2,f:12.4,slot:'l'},
      {name:'Example berries',g:50,kcal:400,p:39.2,c:53.6,f:6.3,slot:'s'}
    ],'2026-12-01':[{name:'Example oats',g:80,kcal:300,p:12,slot:'b'}]},
    weights:[{d:'2026-12-01',w:186}],
    c180:{v:1,days:{}},holiday50:{v:1},
    mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},
    meals:[],sessions:[],custom:[],favs:[],recents:[],customEx:[]
  }));
});
const want=`FitCoach, Mon Dec 14, 2026
1,224 / 1,900 kcal | P 104/145 g | C 129/195 g | F 30/60 g
Left: 676 kcal, 41 g protein

Breakfast: 224 kcal | P 25 C 5 F 11
- Spinach, Turkey + Tomato Egg Bake, 0.5 servings: 224 kcal | P 25 C 5 F 11
Lunch: 600 kcal | P 40 C 70 F 12
- Example chicken, 180 g: 600 kcal | P 40 C 70 F 12
Dinner: not logged yet
Snack: 400 kcal | P 39 C 54 F 6
- Example berries, 50 g: 400 kcal | P 39 C 54 F 6`;
const page=await context.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&!/404|favicon/i.test(m.text()))errors.push(m.text())});
function fail(msg){console.error(msg);process.exitCode=1}
await page.goto(`http://127.0.0.1:${port}/index.html`,{waitUntil:'domcontentloaded'});
await page.waitForSelector('#daycopy');
await page.evaluate(()=>{viewDate='2026-12-14';renderFood()});
const text=await page.evaluate(()=>dayCopyText(viewDate));
if(text!==want)fail('summary\n'+text);
if(/[\u2013\u2014]|[\u{1F300}-\u{1FAFF}]/u.test(text))fail('dash or emoji');
if(/EXAMPLE DATA/.test(await page.locator('body').innerText()))fail('example label is in the app');
const before=await page.evaluate(()=>localStorage.getItem('fit'));
await page.locator('#daycopy').click();
await page.waitForTimeout(200);
if((await page.locator('#daycopy').innerText())!=='Copied')fail('button did not confirm');
let clip='';
try{clip=await page.evaluate(()=>navigator.clipboard.readText())}catch(e){clip=''}
if(clip&&clip!==want)fail('clipboard '+clip);
const over=await page.evaluate(()=>{
  const keep=S.log['2026-12-14'];
  S.log['2026-12-14']=[{name:'Example big',g:100,kcal:2000,p:200,c:10,f:10,slot:'b'},{name:'Example side',g:20,kcal:50,p:1,c:2,f:1,slot:'x'}];
  const t=dayCopyText('2026-12-14');
  S.log['2026-12-14']=keep;
  return t;
});
if(!over.includes('Over: 150 kcal, Over: 56 g protein'))fail('over '+over.split('\n')[2]);
if(!over.includes('x: 50 kcal | P 1 C 2 F 1')||!over.includes('Lunch: not logged yet'))fail('extra slot '+over);
if((await page.evaluate(()=>localStorage.getItem('fit')))!==before)fail('stored data changed');
await page.addStyleTag({content:'header,nav{display:none !important}'});
await page.evaluate(()=>{const el=document.querySelector('.dayline');const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:8px 0;font-weight:700';el.before(p)});
await page.screenshot({path:path.join(out,'copy_day_example.png')});
fs.writeFileSync(path.join(out,'copy_day_example.txt'),want);
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'copy check failed':'copy check passed');
await browser.close();
server.kill();
process.exit(process.exitCode||0);
