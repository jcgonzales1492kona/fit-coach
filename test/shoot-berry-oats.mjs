const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4196;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'America/New_York',serviceWorkers:'block'});
await context.addInitScript(()=>{
  if(localStorage.getItem('fit'))return;
  localStorage.setItem('fit',JSON.stringify({
    tgt1750:1,tgt1900:1,
    settings:{kcal:1900,p:145,c:195,f:60,unit:'lb',tdee:2200,tdeeSrc:'me',bar:45,barKg:20,plates:[45,25,10],platesKg:[20,10,5],rest:90},
    log:{'2026-12-01':[{fid:'ex',name:'Example oats',g:80,kcal:300,p:12,c:40,f:8,slot:'b'}]},
    weights:[{d:'2026-12-01',w:186}],
    c180:{v:1,days:{'2026-12-08':{lesson:'Example lesson'}}},
    holiday50:{v:1,days:{'2026-11-06':{note:'Example holiday'}}},
    meals:[{id:'m-keep',name:'Example leftover bowl',course:'lunch',servings:1,items:[],note:'keep'}],
    mig:{mealSeed:1,mealSeedCookbook4:1,mealSeedBurrito:1,mealDropPlainZiti:1,mealCompute:1},
    sessions:[],custom:[],favs:[],recents:[],customEx:[]
  }));
});
const page=await context.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&!/404|favicon/i.test(m.text()))errors.push(m.text())});
function fail(msg){console.error(msg);process.exitCode=1}
await page.goto(`http://127.0.0.1:${port}/index.html#recipes`,{waitUntil:'domcontentloaded'});
await page.waitForSelector('#recipes h2');
const list=await page.locator('#recipes').innerText();
if(!list.includes('Snacks')||!list.includes('Berry Peanut Butter Overnight Oats'))fail('list '+list.slice(-500));
if(/EXAMPLE DATA/.test(list))fail('example label is in the app');
await page.locator('#recipes button',{hasText:'Berry Peanut Butter Overnight Oats'}).click();
await page.waitForSelector('#recipes ol');
const open=await page.locator('#recipes').innerText();
if(!open.includes('320 kcal')||!open.includes('Chobani vanilla Greek yogurt, 120 g')||!open.includes('Skippy Natural peanut butter, 16 g')||!open.includes('Stir together the oats, yogurt, peanut butter and milk in a jar.')||!open.includes('Log a serving'))fail('recipe '+open.slice(0,700));
if(/Full recipe not added yet/.test(open)||/[\u2013\u2014]/.test(open))fail('recipe copy '+open.slice(0,400));
await page.addStyleTag({content:'header,nav{display:none !important}body{padding-bottom:12px !important}'});
await page.evaluate(()=>{const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';document.querySelector('#recipes').prepend(p)});
await page.locator('#recipes').screenshot({path:path.join(out,'berry_oats_recipe_example.png')});
await page.evaluate(()=>show('food'));
await page.waitForSelector('.mcourse');
const snack=page.locator('.mcourse',{hasText:'Snacks'});
const snackText=await snack.innerText();
if(!snackText.includes('Berry Peanut Butter Overnight Oats'))fail('snack fill '+snackText);
await page.evaluate(()=>{
  const row=[...document.querySelectorAll('.mcourse')].find(el=>el.querySelector('.mlab')&&el.querySelector('.mlab').textContent==='Snacks');
  const box=document.createElement('div');box.id='snackshot';box.style.cssText='background:#121212;padding:12px';
  const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';
  row.before(box);box.append(p,row);
});
await page.locator('#snackshot').screenshot({path:path.join(out,'berry_oats_snack_example.png')});
await page.locator('.mcourse',{hasText:'Snacks'}).locator('button.mdd').click();
await page.waitForSelector('#modal:not([hidden])');
const modal=await page.locator('#modal').innerText();
const on=await page.locator('#modal .slp.on').innerText();
if(on!=='Snack'||!modal.includes('320 kcal')||!/Servings[\s\S]*\b1\b/.test(modal))fail('modal '+on+' '+modal.slice(0,400));
await page.locator('#modal .btn',{hasText:'Add to log'}).click();
await page.waitForSelector('#modal',{state:'hidden'});
const saved=await page.evaluate(()=>{
  const today=new Date().toLocaleDateString('en-CA');
  const row=(S.log[today]||[]).find(e=>e.name==='Berry Peanut Butter Overnight Oats');
  return {row,old:S.log['2026-12-01'][0].name,w:S.weights[0].w,lesson:S.c180.days['2026-12-08'].lesson,holiday:S.holiday50.days['2026-11-06'].note,kcal:S.settings.kcal,keep:S.meals.some(m=>m.id==='m-keep')};
});
if(!saved.row||saved.row.slot!=='s'||saved.row.sv!==1||Math.round(saved.row.kcal)!==320||saved.row.p!==18)fail('logged '+JSON.stringify(saved));
if(saved.old!=='Example oats'||saved.w!==186||saved.lesson!=='Example lesson'||saved.holiday!=='Example holiday'||saved.kcal!==1900||!saved.keep)fail('saved data '+JSON.stringify(saved));
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'berry oats check failed':'berry oats check passed');
await browser.close();
server.kill();
process.exit(process.exitCode||0);
