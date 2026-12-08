/* 180 Challenge. Daily checks live in S.c180. Morning weight uses the shared S.weights list.
   Holiday 50 data is not read or written here. */
const C180_START='2026-12-08',C180_GOAL_LB=180,C180_XMAS='2026-12-24',C180_CHECK_LB=185;
const C180_RULES=[['alc','No alcohol'],['ice','No ice cream'],['bar','No protein bars'],['nrg','No energy drinks']];
let c180Sel='';
function c180Date(iso){const [y,m,d]=String(iso||'').split('-').map(Number);return new Date(y,(m||1)-1,d||1,12,0,0,0)}
function c180ISO(dt){return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0')}
function c180Shift(iso,n){const d=c180Date(iso);d.setDate(d.getDate()+n);return c180ISO(d)}
function c180Diff(a,b){return Math.round((c180Date(b)-c180Date(a))/86400000)}
function c180DayNum(iso){if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||'')||iso<C180_START)return null;return c180Diff(C180_START,iso)+1}
function c180Lb(lb,unit){return unit==='kg'?Math.round(lb*0.45359237*10)/10:lb}
function c180Goal(){const unit=(typeof S!=='undefined'&&S.settings&&S.settings.unit)||'lb';return c180Lb(C180_GOAL_LB,unit)}
function c180Check(unit){return c180Lb(C180_CHECK_LB,unit||((typeof S!=='undefined'&&S.settings&&S.settings.unit)||'lb'))}
function c180Mark(startW,goal,check){if(!(startW>goal))return 0;return Math.max(0,Math.min(1,(startW-check)/(startW-goal)))}
function c180Christmas(weights,iso,unit){unit=unit||'lb';const check=c180Check(unit),latest=c180LatestWeight(weights,iso);
 const by=c180LatestWeight(weights,C180_XMAS);
 if(iso>C180_XMAS)return {line:by&&by.w<=check?'185 by Christmas: reached':'185 by Christmas: not reached',reached:!!(by&&by.w<=check)};
 if(latest&&latest.w<=check)return {line:'185 by Christmas: reached',reached:true};
 const days=Math.max(0,c180Diff(iso,C180_XMAS)),togo=latest?Math.round((latest.w-check)*10)/10:null;
 const left=days===1?'1 day left':days+' days left';
 return {line:(togo==null?'-':togo+' '+unit)+' to 185 by Christmas | '+left,reached:false,days,togo}}
function c180Bag(state,make){const cur=state&&state.c180;if(!cur||typeof cur!=='object'){const blank={v:1,days:{}};if(make&&state)state.c180=blank;return blank}cur.days||(cur.days={});return cur}
function c180Read(state){const c=c180Bag(state,false);return {v:c.v||1,days:c.days||{}}}
function c180Day(iso,make){const c=c180Bag(S,!!make);if(!make)return (c.days||{})[iso]||{};c.days[iso]||={};return c.days[iso]}
function c180RulesOf(day){const r=day&&day.rules||{};return {alc:!!r.alc,ice:!!r.ice,bar:!!r.bar,nrg:!!r.nrg}}
function c180Complete(day){const r=c180RulesOf(day);return r.alc&&r.ice&&r.bar&&r.nrg}
function c180Saved(o){const c=o&&o.c180;if(!c||typeof c!=='object'||!c.days)return false;
 return Object.keys(c.days).some(k=>{const d=c.days[k];if(!d)return false;const r=d.rules||{};
  return !!(d.note||d.lesson||d.yesterday||d.steps!=null||d.sleepH!=null||d.sleepM!=null||r.alc||r.ice||r.bar||r.nrg)})}
function c180MigrateNotes(state){const c=state&&state.c180;if(!c||!c.days)return false;let changed=false;
 Object.keys(c.days).forEach(k=>{const d=c.days[k];if(!d||d.note==null||String(d.note).trim()==='')return;
  const n=String(d.note).trim();if(!d.lesson)d.lesson=n;else if(d.lesson!==n&&!String(d.lesson).includes(n))d.lesson=String(d.lesson)+' '+n;
  delete d.note;changed=true});return changed}
function c180Dash(v){return v==null||v===''?'-':String(v)}
function c180Delta(weights,iso){const rows=c180WeightRows(weights),cur=rows.find(x=>x.d===iso);if(!cur)return null;
 const prev=rows.filter(x=>x.d<iso).pop();if(!prev)return null;return Math.round((cur.w-prev.w)*10)/10}
function c180AvgOn(iso){if(typeof wMA!=='function')return null;const hit=wMA().filter(x=>x.d===iso);return hit.length?Math.round(hit[hit.length-1].ma*10)/10:null}
function c180Summary(state,iso,asOf){const day=(c180Read(state).days||{})[iso]||{},rules=c180RulesOf(day);
 const rows=c180WeightRows(state&&state.weights),cur=rows.find(x=>x.d===iso),unit=(state&&state.settings&&state.settings.unit)||'lb';
 const delta=c180Delta(state&&state.weights,iso),avg=c180AvgOn(iso),num=c180DayNum(iso);
 const prog=c180Progress(state&&state.weights,iso),streak=c180Streak(c180Read(state).days,asOf&&asOf>=C180_START?asOf:null);
 const signed=delta==null?'-':(delta>0?'+':'')+delta+' '+unit;
 const weight=cur?cur.w+' '+unit+' ('+signed+', 7-day avg '+(avg==null?'-':avg+' '+unit)+')':'-';
 const sleep=(day.sleepH==null&&day.sleepM==null)?'-':c180Dash(day.sleepH)+' hr '+c180Dash(day.sleepM)+' min';
 const xmas=c180Christmas(state&&state.weights,iso,unit);
 const sg=state&&state.settings||{},tn=v=>isFinite(+v)?String(Math.round(+v)):'-';
 const target=tn(sg.kcal)+' kcal | P'+tn(sg.p)+' C'+tn(sg.c)+' F'+tn(sg.f);
 return {num,weight,steps:day.steps==null?'-':String(day.steps),sleep,rules,yesterday:day.yesterday||'',lesson:day.lesson||'',streak:streak.cur,togo:prog.togo,unit,xmas:xmas.line,target}}
function c180WeightRows(weights){const map={};(weights||[]).forEach(x=>{if(!x||!/^\d{4}-\d{2}-\d{2}$/.test(x.d||'')||!(+x.w>0))return;map[x.d]=+x.w});
 return Object.keys(map).sort().map(d=>({d,w:Math.round(map[d]*10)/10}))}
function c180StartWeight(weights){const rows=c180WeightRows(weights),on=rows.filter(x=>x.d>=C180_START);
 if(on.length)return on[0];const before=rows.filter(x=>x.d<C180_START);return before.length?before[before.length-1]:null}
function c180LatestWeight(weights,asOf){const rows=c180WeightRows(weights).filter(x=>!asOf||x.d<=asOf);return rows.length?rows[rows.length-1]:null}
function c180Progress(weights,asOf){const start=c180StartWeight(weights),latest=c180LatestWeight(weights,asOf),goal=c180Goal();
 if(!start||!latest)return {start:null,latest:null,lost:null,togo:null,pct:0,goal};
 const lost=Math.round((start.w-latest.w)*10)/10,togo=Math.round((latest.w-goal)*10)/10;
 let pct=0;if(start.w>goal)pct=Math.max(0,Math.min(1,(start.w-latest.w)/(start.w-goal)));
 else pct=latest.w<=goal?1:0;
 return {start,latest,lost,togo,pct,goal}}
function c180Streak(days,asOf){days=days||{};const as=asOf&&asOf>=C180_START?asOf:null;
 let best=0,run=0,prev=null;
 if(as){let d=C180_START;while(d<=as){if(c180Complete(days[d])&&prev&&c180Shift(prev,1)===d)run++;else run=c180Complete(days[d])?1:0;if(run>best)best=run;prev=c180Complete(days[d])?d:null;if(!c180Complete(days[d]))prev=null;d=c180Shift(d,1)}}
 let end=null;if(as&&c180Complete(days[as]))end=as;else if(as){const y=c180Shift(as,-1);if(y>=C180_START&&c180Complete(days[y]))end=y}
 let cur=0;if(end){let d=end;while(d>=C180_START&&c180Complete(days[d])){cur++;d=c180Shift(d,-1)}}
 return {cur,best}}
function c180Selected(){const t=typeof today==='function'?today():C180_START;let d=/^\d{4}-\d{2}-\d{2}$/.test(c180Sel)?c180Sel:t;
 if(d>t)d=t;if(t>=C180_START&&d<C180_START)d=C180_START;return d}
function c180Nice(iso){return c180Date(iso).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}
function c180Toggle(key){const iso=c180Selected();if(!C180_RULES.some(x=>x[0]===key))return;
 if(iso> (typeof today==='function'?today():iso)){toast('That date is in the future.');return}
 if(iso<C180_START){toast('The challenge starts December 8, 2026.');return}
 const hold=JSON.stringify(S.holiday50||null),food=JSON.stringify(S.log||null),weights=JSON.stringify(S.weights||null);
 const day=c180Day(iso,true);day.rules||={};if(day.rules[key])delete day.rules[key];else day.rules[key]=1;
 if(!day.rules.alc&&!day.rules.ice&&!day.rules.bar&&!day.rules.nrg)delete day.rules;
 if(JSON.stringify(S.holiday50||null)!==hold||JSON.stringify(S.log||null)!==food||JSON.stringify(S.weights||null)!==weights){toast('Stopped. Saved logs were left as they are.');return}
 save();renderC180()}
function c180Pick(iso){if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||''))return;const t=typeof today==='function'?today():iso;
 if(iso>t){toast('That date is in the future.');return}if(iso<C180_START){toast('The challenge starts December 8, 2026.');return}c180Sel=iso;renderC180()}
function c180ShiftDay(n){const d=c180Shift(c180Selected(),n);c180Pick(d)}
function c180Save(){const iso=c180Selected(),t=typeof today==='function'?today():iso;
 if(iso>t){toast('That date is in the future.');return}if(iso<C180_START){toast('The challenge starts December 8, 2026.');return}
 const raw=$('#c180wt')?String($('#c180wt').value||'').trim().replace(',','.'):'';
 let w=null;if(raw){w=Math.round((+raw)*10)/10;if(!(w>0)){toast('Type a weight, or leave it blank.');return}}
 const steps=$('#c180steps')?String($('#c180steps').value||'').trim():'';
 let stepN=null;if(steps!==''){stepN=+steps;if(!isFinite(stepN)||stepN<0||Math.round(stepN)!==stepN){toast('Steps should be a whole number, or blank.');return}}
 const hs=$('#c180sh')?String($('#c180sh').value||'').trim():'',ms=$('#c180sm')?String($('#c180sm').value||'').trim():'';
 let sleep=null;if(hs!==''||ms!==''){const h=hs===''?0:+hs,m=ms===''?0:+ms;
  if(!isFinite(h)||h<0||h>24||!isFinite(m)||m<0||m>59||Math.round(m)!==m){toast('Sleep uses hours and 0 to 59 minutes.');return}sleep={h,m}}
 const yesterday=$('#c180yest')?String($('#c180yest').value||'').replace(/\s+/g,' ').trim().slice(0,280):'';
 const lesson=$('#c180lesson')?String($('#c180lesson').value||'').replace(/\s+/g,' ').trim().slice(0,280):'';
 const hold=JSON.stringify(S.holiday50||null),food=JSON.stringify(S.log||null),goals=JSON.stringify(S.settings||null);
 const others=JSON.stringify((S.weights||[]).filter(x=>x&&x.d!==iso));
 if(w!=null&&typeof weightSet==='function')S.weights=weightSet(S.weights,iso,w);
 const day=c180Day(iso,true);
 if(stepN==null)delete day.steps;else day.steps=stepN;
 if(!sleep){delete day.sleepH;delete day.sleepM}else{day.sleepH=sleep.h;day.sleepM=sleep.m}
 if(yesterday)day.yesterday=yesterday;else delete day.yesterday;
 if(lesson)day.lesson=lesson;else delete day.lesson;
 delete day.note;
 if(JSON.stringify(S.holiday50||null)!==hold||JSON.stringify(S.log||null)!==food||JSON.stringify(S.settings||null)!==goals){toast('Stopped. Other saved data was left as it is.');return}
 if(JSON.stringify((S.weights||[]).filter(x=>x&&x.d!==iso))!==others){toast('Stopped. Another date was left as it is.');return}
 save();renderC180();toast('Saved for this date.')}
function c180Draw(pts){if(!pts.length||typeof mkChart!=='function')return;
 const goal=c180Goal(),xOf=iso=>c180Diff(C180_START,iso),last=Math.max(xOf(pts[pts.length-1].d),typeof today==='function'&&today()>=C180_START?c180Diff(C180_START,today()):0);
 mkChart('c180chart','line',[],[
  {label:'Weight',data:pts.map(x=>({x:xOf(x.d),y:x.w})),showLine:false,pointRadius:3,borderColor:'#8E8E93',backgroundColor:'#8E8E93'},
  {label:'7-day avg',data:pts.map(x=>({x:xOf(x.d),y:x.ma})),borderColor:'#22c55e',pointRadius:0,borderWidth:2,tension:.25},
  {label:'185 by Christmas',data:[{x:0,y:c180Check()},{x:Math.max(last,1),y:c180Check()}],borderColor:'#f59e0b',borderDash:[2,3],pointRadius:0,borderWidth:1.5},
  {label:'180 lb',data:[{x:0,y:goal},{x:Math.max(last,1),y:goal}],borderColor:'#3b82f6',borderDash:[5,4],pointRadius:0,borderWidth:1.5}
 ],{scales:{x:{type:'linear',min:0,max:Math.max(last,1),ticks:{color:'#94a3b8',maxRotation:0,maxTicksLimit:4,callback:v=>c180Shift(C180_START,Math.round(v)).slice(5)},grid:{color:'#1e293b'}},
  y:{ticks:{color:'#94a3b8'},grid:{color:'#1e293b'}}},plugins:{legend:{labels:{color:'#cbd5e1',boxWidth:10,font:{size:10}}}}})}
function c180Card(sum,unit){const mark=(on,label)=>`<li class="${on?'':'off'}"><b>${on?'\u2713':'X'}</b> ${label}</li>`;
 const togo=sum.togo==null?'-':sum.togo+' '+unit;
 return `<article class="card" id="c180sum">
 <p class="c180lead">Day ${sum.num==null?'-':sum.num} of no alcohol, no ice cream, no protein bars, no energy drinks until 180 lb</p>
 <p><b>Daily target:</b> ${esc(sum.target||'-')}</p>
 <p><b>Weight:</b> ${esc(sum.weight)}</p>
 <p><b>Steps yesterday:</b> ${esc(sum.steps)}</p>
 <p><b>Sleep:</b> ${esc(sum.sleep)}</p>
 <ul class="c180rules">${C180_RULES.map(([k,label])=>mark(sum.rules[k],label)).join('')}</ul>
 <p><b>Yesterday:</b> ${esc(sum.yesterday||'-')}</p>
 <p><b>Today's lesson:</b> ${esc(sum.lesson||'-')}</p>
 <p><b>Streak:</b> ${sum.streak} day${sum.streak===1?'':'s'} | ${esc(togo)} to go to 180</p>
 <p>${esc(sum.xmas||'-')}</p>
 </article>`}
function renderC180(){
 if(c180MigrateNotes(S))save();
 const iso=c180Selected(),t=typeof today==='function'?today():iso,day=c180Read(S).days[iso]||{},rules=c180RulesOf(day);
 const num=c180DayNum(iso),prog=c180Progress(S.weights,t),streak=c180Streak(c180Read(S).days,t>=C180_START?t:null);
 const unit=(S.settings&&S.settings.unit)||'lb';
 const wt=typeof weightOn==='function'?weightOn(S.weights,iso):[];
 const shown=wt.length?wt[wt.length-1].w:'';
 const ma=typeof wMA==='function'?wMA().filter(x=>x.d>=C180_START&&x.d<=t):[];
 const lost=prog.lost==null?'':prog.lost>=0?prog.lost+' '+unit+' lost':(Math.abs(prog.lost))+' '+unit+' up';
 const pct=Math.round(prog.pct*100),mark=prog.start?Math.round(c180Mark(prog.start.w,prog.goal,c180Check())*100):0;
 const xmas=c180Christmas(S.weights,iso,unit);
 const sum=c180Summary(S,iso,iso);
 $('#c180').innerHTML=`<div class="ovh"><h2>180 Challenge</h2></div>
 ${c180Card(sum,unit)}
 <div class="card" id="c180prog"><h3>Progress</h3>
 ${prog.start?`<p>Start ${prog.start.w} ${unit} on ${c180Date(prog.start.d).toLocaleDateString('en-US',{month:'short',day:'numeric'})}. Latest ${prog.latest.w} ${unit}.</p>
 <p><b>${lost}</b> · ${prog.togo>0?prog.togo+' '+unit+' to go':prog.togo===0?'At 180':'Past 180'}</p>
 <div class="c180bar" aria-hidden="true"><i style="width:${pct}%"></i><b class="c180mark" style="left:${mark}%"></b></div>
 <p class="muted">${pct}% of the way from the start weight to 180. ${esc(xmas.line)}</p>`:'<p class="muted">Log a morning weight to see progress. The start weight is the first weigh-in on or after December 8.</p>'}
 <p>Streak <b>${streak.cur}</b> day${streak.cur===1?'':'s'} · Best <b>${streak.best}</b></p>
 <p class="muted">A streak day has all four rules checked. Today still counts if yesterday was complete.</p>
 ${ma.length?`<div class="chart"><canvas id="c180chart"></canvas></div>`:'<p class="muted">The chart appears after a weigh-in in the challenge.</p>'}
 </div>
 <div class="card" id="c180form"><h3>${num?`Day ${num}`:'Before Day 1'}</h3>
 <p>${c180Nice(iso)}</p>
 <div class="h50nav"><button type="button" onclick="c180ShiftDay(-1)" aria-label="Previous day">Prev</button><label class="grow">Date<input id="c180date" type="date" value="${iso}" min="${C180_START}" max="${t}" onchange="c180Pick(this.value)"></label><button type="button" onclick="c180ShiftDay(1)" aria-label="Next day">Next</button></div>
 <label>Morning weight (${unit})<input id="c180wt" inputmode="decimal" value="${shown}" placeholder="Same list as Food"></label>
 <p class="muted">Leave blank to keep the weigh-in that is already saved. Saving again updates this date only.</p>
 <label>Steps yesterday<input id="c180steps" inputmode="numeric" value="${day.steps!=null?day.steps:''}" placeholder="Optional"></label>
 <div class="inl"><label class="grow">Sleep hours<input id="c180sh" inputmode="numeric" value="${day.sleepH!=null?day.sleepH:''}" placeholder="Hours"></label><label class="grow">Minutes<input id="c180sm" inputmode="numeric" value="${day.sleepM!=null?day.sleepM:''}" placeholder="0 to 59"></label></div>
 <div class="c180checks" role="group" aria-label="Rules">${C180_RULES.map(([k,label])=>`<button type="button" class="chip${rules[k]?' on':''}" aria-pressed="${rules[k]?'true':'false'}" onclick="c180Toggle('${k}')">${label}</button>`).join('')}</div>
 <label>Yesterday recap<input id="c180yest" maxlength="280" value="${esc(day.yesterday||'')}" placeholder="Optional"></label>
 <label>Today's lesson<input id="c180lesson" maxlength="280" value="${esc(day.lesson||'')}" placeholder="Optional"></label>
 <button type="button" class="btn" onclick="c180Save()">Save this date</button></div>`;
 if(ma.length)c180Draw(ma.map(x=>({d:x.d,w:x.w,ma:Math.round(x.ma*10)/10})));
}
