/* Recipes for the meals Jenna saved. Steps are copied from a saved note.
   A meal with no method in the source stays marked incomplete. */
let recipeSel='';
const RECIPE_STEPS={
 'pb berry oat smoothie':[
  'Blend the oats on their own first.',
  'Add the rest and blend until smooth.'],
 'berry pb yogurt smoothie':[
  'Pulse the 15 g rolled oats in the blender for a few seconds first if you want a smoother texture.',
  'Add the yogurt, frozen berries, milk, and peanut butter, then blend until thick and smooth. Add a splash of water or extra milk if needed to blend.'],
 'berry peanut butter overnight oats':[
  'Stir together the oats, yogurt, peanut butter and milk in a jar.',
  'Put the frozen berries on top.',
  'Refrigerate overnight and eat cold.',
  'For 5 jars, use 125 g oats, 600 g vanilla Greek yogurt, 80 g peanut butter, 150 g milk, and 375 g frozen berries. About 190 g oat and yogurt base plus 75 g berries per jar. Freeze the Thursday and Friday jars.'],
 'spinach, turkey + tomato egg bake':[
  'Mix the sausage spices (sage, fennel seed, garlic powder, black pepper, salt) into the ground turkey. Brown in a large skillet over medium heat, 8 to 10 min, breaking it up, until no pink remains (165 F).',
  'In the same skillet, soften the bell pepper and onion, 6 to 8 min.',
  'Heat the oven to 350 F and spray a 9x13 baking dish well.',
  'Spread the spinach in the dish, then layer the turkey, peppers, and onion. Scatter half the cheese over top.',
  'Blend the eggs, liquid egg whites, cottage cheese, salt, pepper, and garlic powder until smooth. Pour over the filling.',
  'Dot with the halved cherry tomatoes, cut side up, and sprinkle the rest of the cheese on top.',
  'Bake 40 to 45 min, until the center is set and no longer jiggles (160 F). Check at 35 min in a wide 9x13 pan.',
  'Cool 20 min, weigh the whole bake (subtract the dish), and cut into 5 equal portions (about 360 g each). Reheat covered 60 to 90 sec in the microwave or at 350 F for 10 to 15 min.'],
 'sheet-pan chicken burrito bowls':[
  'Pickles first: pack 150 g thinly sliced red onion into a jar. Warm 120 g apple cider vinegar, 120 g water, and 5 g salt (plus optional 5 g honey) until the salt dissolves, pour over the onions, cool, and refrigerate (needs 30 min).',
  'Simmer 225 g dry brown rice per package directions, about 40 to 45 min (or use a rice cooker). Fluff and cool.',
  'Toss 850 g cut chicken breast, 375 g sliced bell peppers, and 190 g sliced red onion with 12 g olive oil and the spices (chili powder, cumin, smoked paprika, garlic powder, salt) on a lined sheet pan in one layer.',
  'Roast at 425 F for 20 to 22 min, stirring once, until the chicken reads 165 F.',
  'Squeeze lime over the hot pan and toss.',
  'Pack 5 bowls: about 135 g brown rice, about 62 g black beans, and about 200 g chicken and veg per bowl.',
  'Pack 60 g salsa, 50 g lime Greek yogurt crema, and 25 g pickled onions in small separate cups. Reheat the bowl base vented 2 to 2.5 min with a spoon of water on the rice, then add cold toppings.'],
 'chicken, potato + broccoli':[
  'Roast 200 g skin-on potato and 250 g broccoli on one sheet pan at 425 F for 25 to 30 min while cooking the chicken breast in a skillet to 165 F.',
  'Finish the potato or veg with 14 g butter.'],
 'turkey, sweet potato + green beans':[
  'Bake 200 g sweet potato and steam or roast 250 g green beans.',
  'Brown the 93% lean ground turkey with taco seasoning for a quick skillet bowl, or shape into patties and cook to 165 F.',
  'Top the sweet potato with 7 g butter.'],
 'sirloin, potato + zucchini peppers':[
  'Toss 200 g skin-on potato, 150 g zucchini, and 100 g bell pepper with 7 g olive oil and roast on a sheet pan at 425 F.',
  'Sear the sirloin steak in a hot skillet, 3 to 4 min per side.'],
 'pork tenderloin, sweet potato + broccoli':[
  'Toss 200 g sweet potato and 250 g broccoli with 10 g olive oil and roast on one sheet pan with the pork tenderloin at 425 F for 20 to 25 min, until the pork reaches 145 F.'],
 'chicken thigh, potato + green beans':[
  'Season the boneless, skinless chicken thighs with smoked paprika and garlic powder and roast at 425 F for 22 to 25 min, to 175 F.',
  'Roast 180 g skin-on potato and steam or roast 250 g green beans.',
  'Finish with 7 g butter.'],
 'jalapeño popper mac n cheese':[
  'Air fry chicken 12 min at 375.',
  'Blend sauce.',
  'Cook pasta.',
  'Crisp diced bacon.',
  'Warm sauce in pan off heat.',
  'Combine with pasta and chicken.',
  'Top with bacon and chives.']};
function recipeSteps(name){return RECIPE_STEPS[String(name||'').toLowerCase()]||null}
function recipeSaved(name){return (S.meals||[]).find(m=>m.name.toLowerCase()===String(name||'').toLowerCase())||null}
function recipeItems(seed,saved){
 if(seed&&Array.isArray(seed.lines)&&seed.lines.length)return seed.lines.map(line=>({line:line}));
 if(saved&&Array.isArray(saved.items)&&saved.items.length)return saved.items.map(it=>{const f=typeof foodById==='function'?foodById(it.fid):null;return {name:f?f.name:'Missing food',g:+it.g||0}});
 return (seed.items||[]).map(([name,g])=>({name,g:+g||0}))}
function recipeModel(seed){
 const saved=recipeSaved(seed.name);
 if(saved)return saved;
 const items=(seed.items||[]).map(([n,g])=>{const f=typeof FOODS!=='undefined'&&FOODS.find(x=>x.name===n);return f?{fid:f.id,g}:null}).filter(Boolean);
 const row={name:seed.name,servings:seed.servings,items,note:seed.note||'',course:seed.course||mealGuessCourse(seed.name)};
 if(seed.label)row.label={...seed.label};
 if(seed.cook)row.cook={...seed.cook};
 return row}
function recipeCards(){
 const shipped=typeof mealShipped==='function'?mealShipped():[];
 const seen=new Set();
 const rows=shipped.map(seed=>{seen.add(seed.name.toLowerCase());const model=recipeModel(seed);return {name:seed.name,course:mealCourse(model),model,saved:recipeSaved(seed.name),steps:recipeSteps(seed.name)}});
 (S.meals||[]).forEach(m=>{if(seen.has(m.name.toLowerCase()))return;rows.push({name:m.name,course:mealCourse(m),model:m,saved:m,steps:recipeSteps(m.name)})});
 return rows}
function recipeOpen(enc){recipeSel=decodeURIComponent(enc||'');renderRecipes()}
function recipeBack(){recipeSel='';renderRecipes()}
function recipeLog(id){
 const m=typeof mealById==='function'?mealById(id):null;
 const slot=m&&typeof mealCourse==='function'&&typeof mealSlotKey==='function'?mealSlotKey(mealCourse(m)):'';
 if(slot&&typeof slotArm==='function')slotArm(slot);
 if(typeof mealPick==='function')mealPick(id)}
function renderRecipes(){
 const rows=recipeCards(),open=rows.find(r=>r.name===recipeSel);
 if(open){
  const m=open.model,v=mealPer(m),course={breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',snack:'Snacks'}[open.course]||(open.course.charAt(0).toUpperCase()+open.course.slice(1));
  const seed=typeof mealShipped==='function'?mealShipped().find(s=>s.name===open.name):null;
  const items=recipeItems(seed||{items:[]},open.saved);
  $('#recipes').innerHTML=`<button type="button" class="link" onclick="recipeBack()">‹ Recipes</button>
  <h2>${esc(open.name)}</h2>
  <p>${course} · ${m.servings} serving${m.servings===1?'':'s'}</p>
  <p><b>${v.kcal} kcal</b> · P${v.p} C${v.c} F${v.f} per serving</p>
  ${m.label?'<p class="muted">These per-serving numbers are the estimate stored with the meal.</p>':m.cook?`<p class="muted">Card says ${m.cook.kcal} kcal and ${m.cook.p} g protein. The numbers above come from the ingredient amounts.</p>`:''}
  ${open.steps?'':`<p class="muted">Full recipe not added yet.</p>`}
  <h3>Ingredients</h3>
  <p class="muted">Amounts are for the whole batch.</p>
  <ul class="rsteps">${items.map(it=>`<li>${it.line?esc(it.line):esc(it.name)+', '+it.g+' g'}</li>`).join('')||'<li>No ingredient amounts are saved.</li>'}</ul>
  ${open.steps?`<h3>Steps</h3><ol class="rsteps">${open.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${m.note?`<p class="mnote">${esc(m.note)}</p>`:''}`:`<h3>Saved note</h3><p class="mnote">${esc(m.note||'No note is saved.')}</p>`}
  ${open.saved?`<button type="button" class="btn" onclick="recipeLog('${open.saved.id}')">Log a serving</button>`:'<p class="muted">This meal is not in Meals, so it cannot be logged from here.</p>'}`;
  return}
 const groups=[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snack','Snacks']];
 $('#recipes').innerHTML=`<h2>Recipes</h2><p class="muted">Tap a recipe. A serving logs into Food.</p>`+groups.map(([key,label])=>{
  const list=rows.filter(r=>r.course===key);
  if(!list.length)return '';
  return `<h3>${label}</h3><div class="card">${list.map(r=>{const v=mealPer(r.model);return `<button type="button" class="rbtn" onclick="recipeOpen('${encodeURIComponent(r.name)}')"><b>${esc(r.name)}</b><small>${r.model.servings} serving${r.model.servings===1?'':'s'} · ${v.kcal} kcal${r.steps?'':' · Full recipe not added yet'}</small></button>`}).join('')}</div>`}).join('');
}
