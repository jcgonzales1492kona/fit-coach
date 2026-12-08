const {chromium}=await import(process.env.PW||'/tmp/pw/node_modules/playwright-core/index.mjs');
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv[2]||'/opt/cursor/artifacts';
fs.mkdirSync(out,{recursive:true});
const port=4195;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'America/New_York',serviceWorkers:'block'});
await context.addInitScript(()=>{
  const today=new Date().toLocaleDateString('en-CA');
  localStorage.setItem('fit',JSON.stringify({
    tgt1750:1,
    settings:{kcal:1750,p:145,c:165,f:55,unit:'lb',tdee:2200,tdeeSrc:'me',bar:45,barKg:20,plates:[45,25,10],platesKg:[20,10,5],rest:90},
    log:{'2026-12-01':[{fid:'ex',name:'Example oats',g:80,kcal:300,p:12,c:40,f:8,slot:'b'}],[today]:[{fid:'ex',name:'Example oats',g:100,kcal:400,p:20,c:50,f:10,slot:'b'}]},
    weights:[{d:today,w:186}],
    c180:{v:1,days:{[today]:{steps:8000,sleepH:7,sleepM:20,rules:{alc:1,ice:1,bar:1,nrg:1},yesterday:'Example recap.',lesson:'Example lesson.'}}},
    holiday50:{v:1,days:{'2026-11-06':{note:'Example holiday check',checks:{move:1}}},weeks:{},flex:[],steps:{}},
    sessions:[],custom:[],favs:[],recents:[],customEx:[],meals:[]
  }));
});
const page=await context.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&!/404|favicon/i.test(m.text()))errors.push(m.text())});
function fail(msg){console.error(msg);process.exitCode=1}
await page.goto(`http://127.0.0.1:${port}/index.html`,{waitUntil:'domcontentloaded'});
await page.waitForSelector('.rings');
const state=await page.evaluate(()=>{
  const today=new Date().toLocaleDateString('en-CA');
  return {kcal:S.settings.kcal,p:S.settings.p,c:S.settings.c,f:S.settings.f,flag:S.tgt1900,
    old:S.log['2026-12-01'][0].kcal,now:S.log[today][0].name,w:S.weights[0].w,
    lesson:S.c180.days[today].lesson,holiday:S.holiday50.days['2026-11-06'].note,
    left:document.querySelector('#food .muted.center').textContent,
    rings:document.querySelector('.rings').innerText};
});
if(state.kcal!==1900||state.p!==145||state.c!==195||state.f!==60||state.flag!==1)fail('targets '+JSON.stringify(state));
if(state.old!==300||state.now!=='Example oats'||state.w!==186||state.lesson!=='Example lesson.'||state.holiday!=='Example holiday check')fail('history changed '+JSON.stringify(state));
if(!state.rings.includes('1900')||!state.left.includes('1500'))fail('food view '+state.rings+' '+state.left);
if(/EXAMPLE DATA/.test(await page.locator('body').innerText()))fail('example label is in the app');
await page.addStyleTag({content:'header,nav{display:none !important}'});
await page.evaluate(()=>{
 const rings=document.querySelector('.rings'),left=document.querySelector('#food .muted.center');
 const wrap=document.createElement('div');wrap.id='shotfood';wrap.style.cssText='background:#0b1220;padding:12px';
 const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';
 rings.parentNode.insertBefore(wrap,rings);wrap.append(p,rings,left);
});
await page.locator('#shotfood').screenshot({path:path.join(out,'targets_food_example.png')});
await page.evaluate(()=>show('c180'));
await page.waitForSelector('#c180sum');
const card=await page.locator('#c180sum').innerText();
if(!card.includes('Daily target:')||!card.includes('1900 kcal | P145 C195 F60'))fail('summary target '+card);
if(/[\u2013\u2014]/.test(card))fail('em dash');
await page.evaluate(()=>{const el=document.querySelector('#c180sum');const p=document.createElement('p');p.textContent='EXAMPLE DATA. Not a real log.';p.style.cssText='margin:0 0 8px;font-weight:700';el.prepend(p)});
const box=await page.locator('#c180sum').boundingBox();
if(!box||box.height>844)fail('card height '+JSON.stringify(box));
await page.locator('#c180sum').screenshot({path:path.join(out,'targets_c180_example.png')});
await page.evaluate(()=>show('settings'));
const form=await page.evaluate(()=>({vals:[...document.querySelectorAll('#settings .card .grid4 input')].slice(0,4).map(i=>+i.value),sum:document.querySelector('#mcal').textContent}));
if(JSON.stringify(form.vals)!==JSON.stringify([1900,145,195,60])||form.sum!=='Macros = 1900 kcal')fail('settings form '+JSON.stringify(form));
await page.locator('#settings .card .grid4 input').first().fill('1910');
await page.locator('#settings .card .grid4 input').first().dispatchEvent('change');
const edited=await page.evaluate(()=>S.settings.kcal);
if(edited!==1910)fail('settings did not save '+edited);
await page.evaluate(()=>{S.settings.kcal=1900;save()});
if(errors.length)fail('console '+errors.join(' | '));
console.log(process.exitCode?'target check failed':'target check passed');
await browser.close();
server.kill();
process.exit(process.exitCode||0);
