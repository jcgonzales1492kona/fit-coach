const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4215;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'America/New_York',serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
await context.addInitScript(()=>{
  localStorage.setItem('fit',JSON.stringify({
    tgt1750:1,tgt1900:1,
    settings:{kcal:1900,p:145,c:195,f:60,unit:'lb',tdee:2200,tdeeSrc:'me',bar:45,barKg:20,plates:[45,25,10],platesKg:[20,10,5],rest:90},
    log:{'2026-12-19':[{name:'Example oats',g:80,kcal:300,p:12,slot:'b'}]},
    weights:[
      {d:'2026-12-06',w:188.4},{d:'2026-12-07',w:188.4},{d:'2026-12-08',w:188.4},{d:'2026-12-09',w:188.4},
      {d:'2026-12-10',w:188.4},{d:'2026-12-11',w:188.4},{d:'2026-12-12',w:188.4},
      {d:'2026-12-13',w:188.6},{d:'2026-12-14',w:188.5},{d:'2026-12-15',w:188.4},{d:'2026-12-16',w:188.5},
      {d:'2026-12-17',w:188.6},{d:'2026-12-18',w:188.4},{d:'2026-12-19',w:188.6}
    ],
    goals:{m1:{w:180,set:'2026-12-08',date:'2027-01-08'}},
    c180:{v:1,days:{}},holiday50:{v:1},
    mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},
    meals:[],sessions:[],custom:[],favs:[],recents:[],customEx:[]
  }));
});
const want=`FitCoach Weight, Sat Dec 19, 2026
Latest: 188.6 lb (Sat Dec 19)
7-day avg: 188.5 lb (prior 7-day: 188.4 lb, +0.1 lb) | 7/7 days logged
Goal: 180.0 lb (8.5 lb to go on 7-day avg)

Recent weigh-ins (last 14 days):
- Sat Dec 19: 188.6 lb
- Fri Dec 18: 188.4 lb
- Thu Dec 17: 188.6 lb
- Wed Dec 16: 188.5 lb
- Tue Dec 15: 188.4 lb
- Mon Dec 14: 188.5 lb
- Sun Dec 13: 188.6 lb
- Sat Dec 12: 188.4 lb
- Fri Dec 11: 188.4 lb
- Thu Dec 10: 188.4 lb
- Wed Dec 9: 188.4 lb
- Tue Dec 8: 188.4 lb
- Mon Dec 7: 188.4 lb
- Sun Dec 6: 188.4 lb`;
const page=await context.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&!/404|favicon/i.test(m.text()))errors.push(m.text())});
function fail(msg){console.error(msg);process.exitCode=1}
await page.goto(`http://127.0.0.1:${port}/index.html`,{waitUntil:'domcontentloaded'});
await page.waitForSelector('#weightcopy');
if((await page.evaluate(()=>today()))!=='2026-12-19')fail('clock '+await page.evaluate(()=>today()));
const text=await page.evaluate(()=>weightCopyText(today()));
if(text!==want)fail('summary\n'+text);
if(/[\u2013\u2014]|[\u{1F300}-\u{1FAFF}]/u.test(text))fail('dash or emoji');
if(/NaN|undefined/.test(text))fail('bad number '+text);
if(/EXAMPLE DATA/.test(await page.locator('body').innerText()))fail('example label is in the app');
const before=await page.evaluate(()=>localStorage.getItem('fit'));
await page.locator('#foodweight').scrollIntoViewIfNeeded();
await page.locator('#weightcopy').click();
await page.waitForTimeout(200);
if((await page.locator('#weightcopy').innerText())!=='Copied')fail('button did not confirm');
let clip='';
try{clip=await page.evaluate(()=>navigator.clipboard.readText())}catch(e){clip=''}
if(clip&&clip!==want)fail('clipboard '+clip);
const empty=await page.evaluate(()=>{const keep=S.weights;S.weights=[];const t=weightCopyText('2026-12-19');S.weights=keep;return t});
if(!empty.includes('No weigh-ins logged yet')||/NaN|undefined/.test(empty))fail('empty '+empty);
const noPrior=await page.evaluate(()=>{
  const keep=S.weights;
  S.weights=keep.filter(x=>x.d>='2026-12-13');
  const t=weightCopyText('2026-12-19');
  S.weights=keep;
  return t;
});
if(noPrior.includes('prior 7-day')||/NaN|undefined/.test(noPrior))fail('missing prior '+noPrior);
if(!noPrior.includes('7-day avg: 188.5 lb | 7/7 days logged'))fail('current only '+noPrior);
const old=await page.evaluate(()=>{
  const keep=S.weights;
  S.weights=[{d:'2026-11-01',w:190.2},{d:'2026-11-02',w:190.1},{d:'2026-11-03',w:189.9}];
  const t=weightCopyText('2026-12-19');
  S.weights=keep;
  return t;
});
if(!old.includes('- Tue Nov 3: 189.9 lb')||!old.includes('Latest: 189.9 lb (Tue Nov 3)'))fail('old fallback '+old);
if(/NaN|undefined/.test(old))fail('old nan '+old);
const fallback=await page.evaluate(async()=>{
  const orig=navigator.clipboard.writeText.bind(navigator.clipboard);
  navigator.clipboard.writeText=async()=>{throw new Error('blocked')};
  await copyWeight();
  navigator.clipboard.writeText=orig;
  return document.querySelector('#weightcopy').textContent;
});
if(fallback!=='Copied')fail('fallback did not confirm');
if((await page.evaluate(()=>localStorage.getItem('fit')))!==before)fail('stored data changed');
await page.addStyleTag({content:'header,nav{display:none !important}'});
await page.evaluate(()=>{const el=document.querySelector('#foodweight .whead');const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:8px 0;font-weight:700';el.after(p)});
await page.locator('#foodweight').screenshot({path:path.join(out,'weight_copy_example.png')});
fs.writeFileSync(path.join(out,'weight_copy_example.txt'),want);
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'weight copy check failed':'weight copy check passed');
await browser.close();
server.kill();
process.exit(process.exitCode||0);
