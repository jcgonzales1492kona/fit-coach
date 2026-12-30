/* ---------- saved meals (loaded before app.js; functions only, mealMigrate() is called from app.js) ---------- */
const MEAL_SEED={name:'Chili-Lime Chicken Burrito Bowls',course:'lunch',servings:4,cook:{kcal:520,p:45},/* cookbook claim, shown for reference only */
 items:[['Chicken thigh, boneless skinless, raw',907],['White rice, dry',185],['Black beans, canned, drained',480],['Corn, canned, drained',250],['Bell pepper',120],['Onion',40],['Greek yogurt 2% plain',245],['Lime juice',45],['Olive oil',2]],
 note:'Per serving: about 420 g bowl base (160 g chicken, 135 g rice, 120 g beans), 105 g corn salsa, 65 g yogurt sour cream.'};
/* v31: remaining 4-day cookbook meals. cook is the claim for reference; label stays null so macros come from ingredients.
   Tortillas are 42 g each (8 per batch), an estimate. Spices, herbs, and cilantro are omitted. */
const MEAL_SEEDS=[
 {name:'Sheet Pan Turkey Tacos with Cottage Cheese Queso',course:'dinner',servings:4,cook:{kcal:550,p:45},
  items:[['Ground turkey 93/7, raw',680],['Bell pepper',240],['Onion',150],['Olive oil',2],['Cottage cheese 2%',340],['Cheddar cheese',113],['Green chiles, canned',113],['Salsa',185],['Low carb tortilla',336]],
  note:'Per serving: about 205 g taco filling, 155 g cottage cheese queso, 2 low-carb tortillas (42 g each, an estimate; check the bag), and 30 g salsa.'},
 {name:'Stealth-Health Chicken Pasta Salad',course:'lunch',servings:4,cook:{kcal:500,p:42},
  items:[['Chicken breast, raw',680],['Chickpea pasta, dry',227],['Cucumber',300],['Tomato',300],['Cottage cheese 2%',225],['Greek yogurt 2% plain',120],['Lemon juice',45],['Garlic, raw',5],['Olive oil',2]],
  note:'Per serving: about 395 g salad (125 g chicken, 125 g chickpea pasta, 145 g cucumber and tomatoes), 100 g herb dressing.'},
 {name:'High-Protein Baked Ziti',course:'dinner',servings:4,cook:{kcal:580,p:48},
  items:[['Ground beef 93/7, raw',567],['Onion',75],['Garlic, raw',15],['Marinara sauce',680],['Cottage cheese 2%',450],['Spinach',120],['Pasta, dry',227],['Mozzarella part-skim',227]],
  note:'Per serving: about 550 g baked ziti. Weigh the whole bake, subtract the dish, and divide by 4.'}];
let mealDraft=null;
const mealById=id=>(S.meals||[]).find(m=>m.id===id);
const mealR1=x=>Math.round(x*10)/10;
/* whole-recipe totals and per-serving numbers computed from ingredients */
function mealCalc(m){const t={kcal:0,p:0,c:0,f:0,miss:0};(m.items||[]).forEach(it=>{const f=foodById(it.fid),k=(+it.g||0)/100;if(!f){t.miss++;return}t.kcal+=f.kcal*k;t.p+=f.p*k;t.c+=f.c*k;t.f+=f.f*k});
 const n=+m.servings||1;return{kcal:Math.round(t.kcal/n),p:mealR1(t.p/n),c:mealR1(t.c/n),f:mealR1(t.f/n),miss:t.miss,total:t}}
function mealPer(m){return m.label?{kcal:Math.round(+m.label.kcal||0),p:mealR1(+m.label.p||0),c:mealR1(+m.label.c||0),f:mealR1(+m.label.f||0)}:mealCalc(m)}
function mealMigrate(){S.meals||=[];S.mig||={};mealSeed();mealSeedCookbook4();mealSeedBurrito();mealDropPlainZiti();mealUpdateEggBake();mealEnsureShipped();mealMigrateCompute()}
function mealItemsOf(seed){const items=(seed.items||[]).map(([n,g])=>{const f=FOODS.find(x=>x.name===n);return f?{fid:f.id,g}:null});return items.some(x=>!x)?null:items}
/* Phones that already saved the 4 portion egg bake get the 5 portion booklet in place. The food log is not rewritten. */
function mealUpdateEggBake(){const seed=MEAL_EGG,m=(S.meals||[]).find(x=>(x.name||'').toLowerCase()===seed.name.toLowerCase());if(!m)return;
 const items=mealItemsOf(seed);if(!items)return;
 const same=+m.servings===seed.servings&&(m.items||[]).length===items.length&&items.every((it,i)=>m.items[i]&&m.items[i].fid===it.fid&&+m.items[i].g===+it.g)&&m.note===seed.note;
 if(same)return;
 const log=JSON.stringify(S.log||null),weights=JSON.stringify(S.weights||null),c180=JSON.stringify(S.c180||null),h50=JSON.stringify(S.holiday50||null),goals=JSON.stringify(S.settings||null);
 m.servings=seed.servings;m.items=items;m.note=seed.note;m.course='breakfast';m.cook=seed.cook?{...seed.cook}:m.cook;m.label=null;delete m.src;
 if(JSON.stringify(S.log||null)!==log||JSON.stringify(S.weights||null)!==weights||JSON.stringify(S.c180||null)!==c180||JSON.stringify(S.holiday50||null)!==h50||JSON.stringify(S.settings||null)!==goals)return;
 save()}
function mealSlotKey(course){return {breakfast:'b',lunch:'l',dinner:'d',snack:'s'}[course]||''}
function mealSeed(){if(S.mig.mealSeed)return;S.mig.mealSeed=1;S.mig.mealCompute=1;
 if(S.meals.some(m=>m.name.toLowerCase()===MEAL_SEED.name.toLowerCase()))return;
 const items=MEAL_SEED.items.map(([n,g])=>{const f=FOODS.find(x=>x.name===n);return f?{fid:f.id,g}:null}).filter(Boolean);
 S.meals.push({id:'m'+Date.now(),name:MEAL_SEED.name,servings:MEAL_SEED.servings,items,note:MEAL_SEED.note,label:null,cook:{...MEAL_SEED.cook}})}
/* phones that already ran mealSeed still get the three later cookbook meals, once, if the name is missing */
function mealSeedCookbook4(){if(S.mig.mealSeedCookbook4)return;
 const have=new Set(S.meals.map(m=>m.name.toLowerCase())),base=Date.now(),add=[];
 for(let i=0;i<MEAL_SEEDS.length;i++){const seed=MEAL_SEEDS[i];if(have.has(seed.name.toLowerCase()))continue;
  const items=seed.items.map(([n,g])=>{const f=FOODS.find(x=>x.name===n);return f?{fid:f.id,g}:null});if(items.some(x=>!x))return;
  add.push({id:'m'+(base+i+1),name:seed.name,servings:seed.servings,items,note:seed.note,label:null,cook:{...seed.cook}})}
 add.forEach(m=>S.meals.push(m));S.mig.mealSeedCookbook4=1;save()}
/* v33: breakfast burritos. cook is the card claim (~430 kcal, 40 g protein); label stays null so macros come from ingredients.
   Turkey is 567 g of the shared 907 g raw batch. Spices are omitted. Tortillas are 70 g high-fiber whole wheat each. */
const MEAL_BURRITO={name:'High-Protein Breakfast Burritos',course:'breakfast',servings:8,cook:{kcal:430,p:40},
 items:[['Ground turkey 93/7, raw',567],['Egg, whole',400],['Liquid egg whites',454],['Cottage cheese 1%',150],['Bell pepper',240],['Onion',150],['Spinach',60],['Black beans, canned, drained',170],['High-fiber whole wheat tortilla',560],['Shredded Mexican blend',80],['Greek yogurt nonfat plain',200],['Salsa',200]],
 note:'Per serving: about 235 g cooked filling (110 g egg scramble, 53 g turkey sausage, 72 g veg, beans, and cheese) and 50 g yogurt-salsa swirl. Turkey is 567 g of the shared raw batch. Tortillas are 70 g each. Freezer-friendly; prep about 20 min, cook about 25 min.'};
function mealSeedBurrito(){if(S.mig.mealSeedBurrito)return;
 const seed=MEAL_BURRITO,have=(S.meals||[]).some(m=>m.name.toLowerCase()===seed.name.toLowerCase());
 if(have){S.mig.mealSeedBurrito=1;save();return}
 const items=seed.items.map(([n,g])=>{const f=FOODS.find(x=>x.name===n);return f?{fid:f.id,g}:null});if(items.some(x=>!x))return;
 S.meals.push({id:'m'+(Date.now()+4),name:seed.name,servings:seed.servings,items,note:seed.note,label:null,cook:{...seed.cook},course:seed.course});
 S.mig.mealSeedBurrito=1;save()}
/* v35: three more breakfast meals. cook is the card claim; label stays null so macros come from ingredients.
   Oats omit the optional whey and maple. The egg bake is the 5 portion 9x13 booklet.
   Spices, vanilla, cinnamon, and oil spray are omitted from the macro items. */
const MEAL_EGG={name:'Spinach, Turkey + Tomato Egg Bake',course:'breakfast',servings:5,cook:{kcal:430,p:50},
 items:[['Ground turkey 93/7, raw',425],['Bell pepper',190],['Onion',95],['Spinach',150],['Tomato',190],['Shredded Mexican blend',100],['Egg, whole',375],['Liquid egg whites',568],['Cottage cheese 2%',281]],
 lines:['425 g 93% lean ground turkey, raw','2 g dried sage, 1.5 g crushed fennel seed, 1.5 g garlic powder, 1 g black pepper, 4 g salt','190 g bell pepper, diced','95 g yellow onion, diced','150 g fresh spinach, roughly chopped','190 g cherry tomatoes, halved','100 g shredded Mexican blend cheese','Olive oil spray','375 g large eggs (7 to 8 eggs)','568 g liquid egg whites','281 g 2% cottage cheese','4 g salt, 1 g black pepper, 1.5 g garlic powder'],
 note:'Per portion: about 360 g cooked egg bake (weigh the whole bake, subtract the dish, and divide by 5). Fridge Mon to Wed; freeze Thu and Fri.'};
const MEAL_BREAKFAST=[
 {name:'Stealth-Health Berry Overnight Oats',course:'breakfast',servings:2,cook:{kcal:430,p:34},
  items:[['Greek yogurt nonfat plain',250],['Cottage cheese 1%',200],['Milk skim',165],['Rolled oats, dry',80],['Chia seeds',20],['Frozen mixed berries',200]],
  note:'Per serving: about 255 g oat base and 100 g berries (whole jar about 455 g). Base only, no whey or maple. 160 ml fat-free milk. Prep about 10 min; no cook. Fridge at least 6 hours.'},
 MEAL_EGG,
 {name:'Smoky Chicken Breakfast Bowls',course:'breakfast',servings:2,cook:{kcal:480,p:50},
  items:[['Chicken breast, raw',340],['Bell pepper',120],['Onion',75],['Potato, baked',240],['Olive oil',5],['Black beans, canned, drained',80],['Onion',60],['Salsa',120],['Greek yogurt nonfat plain',100],['Tomato',150]],
  note:'Per serving: about 350 g bowl base (190 g chicken and veg, 120 g roasted potatoes, 40 g beans) and 215 g cold toppings (salsa, yogurt, tomatoes, 30 g pickled onion). Potatoes are the cooked weight. Prep about 15 min, cook about 30 min.'}];
/* v34: one-shot flags never add a meal that was not in the script the phone loaded.
   Every launch adds any shipped name that is missing, unless that name was deleted. The food log is left as-is. */
const MEAL_COURSE_NAME={
 'high-protein breakfast burritos':'breakfast',
 'stealth-health berry overnight oats':'breakfast',
 'spinach, turkey + tomato egg bake':'breakfast',
 'smoky chicken breakfast bowls':'breakfast',
 'chili-lime chicken burrito bowls':'lunch',
 'chicken pasta salad':'lunch',
 'stealth-health chicken pasta salad':'lunch',
 'sheet pan turkey tacos with cottage cheese queso':'dinner',
 'baked ziti':'dinner',
 'high-protein baked ziti':'dinner',
 'chicken + gravy protein mash bowls':'dinner',
 'turkey chili rice bowl':'dinner',
 'high-protein chicken mac and cheese':'dinner',
 'slow cooker high-protein chicken mac and cheese':'dinner',
 'jalapeño popper mac n cheese':'dinner',
 'berry peanut butter overnight oats':'snack',
 'whole foods lunch bowl':'lunch',
 'chick-fil-a egg white grill':'breakfast',
 'yogurt, granola & berry bowl':'snack',
 'berry pb yogurt smoothie':'snack',
 'pb berry oat smoothie':'breakfast',
 'sheet-pan chicken burrito bowls':'lunch',
 'chicken, potato + broccoli':'dinner',
 'turkey, sweet potato + green beans':'dinner',
 'sirloin, potato + zucchini peppers':'dinner',
 'pork tenderloin, sweet potato + broccoli':'dinner',
 'chicken thigh, potato + green beans':'dinner',
 'egg bake burrito':'breakfast',
 'wendy\'s spicy chicken sandwich':'lunch',
 'wendy\'s fries, small':'lunch',
 'wendy\'s fries, medium':'lunch',
 'wendy\'s fries, large':'lunch',
 'butterscotch caramel whole milk latte (16 oz)':'breakfast',
 'cheese danish':'breakfast',
 'bacon, egg & cheese with chipotle mayo':'breakfast',
 'the gaelic chicken':'lunch',
 'homemade chicken hummus flatbread plate':'dinner',
 'chicken bacon ranch fried rice':'lunch'};
/* Card calories and protein. Carbs and fat are estimates from the foods above.
   Mash ingredients are 1,120 g of the about 1,560 g batch. The rest is not in this meal. Spices are omitted. */
const MEAL_MASH={name:'Chicken + Gravy Protein Mash Bowls',course:'dinner',servings:4,cook:{kcal:530,p:56},
 label:{kcal:530,p:56,c:66.1,f:11.7},
 items:[['Potato, raw',1005],['Cottage cheese 2%',287],['Greek yogurt nonfat plain',215],['Butter',11],['Chicken broth',536],['Chicken breast, raw',680],['Mushrooms',227],['Onion',150],['Garlic, raw',6],['Olive oil',10],['Cornstarch',20],['Worcestershire sauce',5],['Green beans',340]],
 note:'Per serving: one bowl, about 645 g cooked (280 g protein mash, 125 g sliced chicken, 160 g mushroom gravy, 80 g green beans). Card numbers are 530 kcal and 56 g protein. Carbs and fat are estimates. This uses 1,120 g of about 1,560 g of mash. Spices are omitted.'};
/* Cooking Guide estimate for calories, protein, carbs, and fat. The app does not store fiber. */
const MEAL_CHILI={name:'Turkey Chili Rice Bowl',course:'dinner',servings:4,cook:{kcal:670,p:52},
 label:{kcal:670,p:52,c:73,f:17},
 items:[['Ground turkey 93/7, raw',680],['Onion',148],['Bell pepper',148],['Fire-roasted diced tomatoes',412],['Kidney beans, cooked',248],['Tomato paste',16],['Chicken broth',120],['White rice, cooked',600],['Greek yogurt nonfat plain',200],['Cheddar cheese, reduced fat',60],['Onion',80]],
 note:'Per serving: one bowl, about 350 g cooked chili, 150 g cooked white rice, and toppings (50 g nonfat Greek yogurt, 15 g reduced-fat cheddar, 20 g pickled red onion). Makes 4. The chili batch is about 1,400 g cooked. Macros are an estimate: 670 kcal, 52 g protein, 73 g carbs, 17 g fat. About 7 g fiber is not stored. Chili powder, cumin, oregano, salt, and green onion are omitted. Rice is the cooked weight.'};
/* Cooking Guide estimates. Fiber stays in the note. Salt and pepper are omitted. Elbow macaroni is dry pasta. */
const MEAL_MAC_ITEMS=[['Chicken breast, raw',600],['Pasta, dry',225],['Broccoli',300],['Cottage cheese 1%',340],['Greek yogurt nonfat plain',240],['Cheddar cheese, reduced fat',85],['Parmesan',20]];
const MEAL_MAC={name:'High-Protein Chicken Mac and Cheese',course:'dinner',servings:4,cook:{kcal:600,p:67},
 label:{kcal:600,p:67,c:58,f:12},
 items:[...MEAL_MAC_ITEMS,['Chicken broth',120],['Dijon mustard',10],['Garlic powder',3],['Onion powder',3],['Smoked paprika',3],['Olive oil',5]],
 note:'Stovetop. Serves 4. About 4 g fiber per serving. 5 portions instead of 4 is about 480 kcal and 53 g protein each. Estimates from Cooking Guide. Keeps 4 days in the fridge.'};
const MEAL_MAC_SLOW={name:'Slow Cooker High-Protein Chicken Mac and Cheese',course:'dinner',servings:4,cook:{kcal:600,p:67},
 label:{kcal:600,p:67,c:58,f:12},
 items:[...MEAL_MAC_ITEMS,['Chicken broth',360],['Dijon mustard',10],['Garlic powder',3],['Onion powder',3],['Smoked paprika',3]],
 note:'Slow cooker, 3 hr low or 1.5 hr high. Serves 4. About 4 g fiber per serving. Estimates from Cooking Guide. Never cook the dairy on high. Keeps 4 days in the fridge.'};
/* Cooking Guide estimate. 14 oz chicken is 397 g. Ten center-cut bacon slices are about 55 g cooked. Seasoning, jalapeno juice, and chives stay in the note. */
const MEAL_POPPER={name:'Jalapeño Popper Mac N Cheese',course:'dinner',servings:5,cook:{kcal:510,p:40},
 label:{kcal:510,p:40,c:65,f:12},
 items:[['Chicken breast, raw',397],['Bacon, cooked',55],['Pasta, dry',380],['Cottage cheese 2%',300],['Cream cheese, light',80],['Milk 1%',60],['Pickled jalapeno',50],['Honey',25]],
 note:'Makes 5 servings. 14 oz chicken breast seasoned with salt, garlic, onion, pepper, paprika; 10 slices center cut bacon; 380 g elbow pasta. Sauce: 300 g 2% cottage cheese, 80 g light cream cheese, 60 g 1% milk, 10 diced pickled jalapeno pieces, 2 tbsp pickled jalapeno juice, 25 g honey, salt and pepper. Air fry chicken 12 min at 375, blend sauce, cook pasta, crisp diced bacon, warm sauce in pan off heat, combine with pasta and chicken, top with bacon and chives.'};
/* One jar. Numbers come from Foods already in the app. Optional milk or water is not included. */
const MEAL_BERRY_OATS={name:'Berry Peanut Butter Overnight Oats',course:'snack',servings:1,
 items:[['Rolled oats, dry',25],['Greek yogurt vanilla nonfat',120],['Frozen mixed berries',75],['Peanut butter',16]],
 lines:['Rolled oats, 25 g','Chobani vanilla Greek yogurt, 120 g','Frozen mixed berries, 75 g','Skippy Natural peanut butter, 16 g (about 1 tbsp)','Milk or water, 2 to 3 tbsp (optional, to loosen)'],
 note:'1 jar is 1 serving. Yogurt is the vanilla nonfat Greek yogurt in Foods (Chobani vanilla). Peanut butter is the peanut butter in Foods (Skippy Natural, about 1 tbsp). Add 2 to 3 tbsp milk or water to loosen. That liquid is optional and is not in the numbers. Keeps about 4 days in the fridge.'};
const MEAL_WF_LUNCH={name:'Whole Foods Lunch Bowl',course:'lunch',servings:1,
 items:[['Whole Foods Lemon Rosemary Chicken Breast',170],['Whole Foods Herb Roasted Brussels Sprouts',115],['Whole Foods Creamy Yukon Gold Mashed Potatoes',60],['Whole Foods Broccoli Crunch with Bacon',45]],
 note:'170 g Lemon Rosemary Chicken Breast, 115 g Herb Roasted Brussels Sprouts, 60 g Creamy Yukon Gold Mashed Potatoes, 45 g Broccoli Crunch with Bacon.'};
const MEAL_CFA={name:'Chick-fil-A Egg White Grill',course:'breakfast',servings:1,
 items:[['Chick-fil-A Egg White Grill',172]],
 note:'1 sandwich (172 g): 300 kcal, 27 g protein, 29 g carbs, 8 g fat.'};
const MEAL_GRANOLA_BOWL={name:'Yogurt, Granola & Berry Bowl',course:'snack',servings:1,
 items:[['Greek yogurt nonfat plain',170],['Private Selection Decadent Clusters Granola (Chocolate & Coarse Sea Salt)',30],['Frozen mixed berries',70]],
 note:'170 g nonfat Greek yogurt, 30 g Private Selection Decadent Clusters Granola, 70 g frozen mixed berries.'};
const MEAL_PB_BERRY={name:'PB Berry Oat Smoothie',course:'breakfast',servings:1,
 items:[['Greek yogurt nonfat plain',200],['Frozen mixed berries',150],['Milk 2%',150],['Rolled oats, dry',30],['Peanut butter',16],['Honey',7]],
 lines:['200 g nonfat plain Greek yogurt','150 g frozen berries','150 g 2% milk','30 g oats','16 g peanut butter','7 g honey'],
 note:'1 serving: 200 g nonfat plain Greek yogurt, 150 g frozen berries, 150 g 2% milk, 30 g rolled oats, 16 g peanut butter, 7 g honey.'};
const MEAL_SMOOTHIE={name:'Berry PB Yogurt Smoothie',course:'snack',servings:1,
 items:[['Greek yogurt nonfat plain',170],['Frozen mixed berries',80],['Milk 1%',120],['Peanut butter',15],['Rolled oats, dry',15]],
 lines:['170 g nonfat Greek yogurt','80 g frozen mixed berries','120 ml (1/2 cup) 1% milk','15 g peanut butter (about 1 tbsp)','15 g old-fashioned rolled oats'],
 note:'170 g nonfat Greek yogurt, 80 g frozen mixed berries, 120 ml (1/2 cup) 1% milk, 15 g peanut butter, 15 g rolled oats.'};
const MEAL_SHEET_BOWL={name:'Sheet-Pan Chicken Burrito Bowls',course:'lunch',servings:5,cook:{kcal:550,p:52},
 items:[['Chicken breast, raw',850],['Bell pepper',375],['Onion',190],['Olive oil',12],['Lime juice',30],['Brown rice, dry',225],['Black beans, canned, drained',312],['Onion',125],['Salsa',300],['Greek yogurt nonfat plain',250]],
 lines:['850 g boneless skinless chicken breast, raw, cut in 3 cm pieces','375 g bell peppers, sliced','190 g red onion, sliced','12 g olive oil','7.5 g chili powder, 4 g cumin, 4 g smoked paprika, 2.5 g garlic powder, 6 g salt','30 g lime juice (1 lime)','225 g dry brown rice','312 g drained black beans','150 g red onion, thinly sliced, for pickles (125 g counted, 25 g per bowl)','120 g apple cider vinegar, 120 g water, 5 g salt, optional 5 g honey','300 g salsa','250 g plain nonfat Greek yogurt'],
 note:'Per bowl: about 135 g cooked brown rice, about 62 g drained black beans, about 200 g cooked chicken, peppers, and onion, plus cold toppings packed separate (60 g salsa, 50 g plain nonfat Greek yogurt, 25 g pickled onions).'};
const MEAL_DINNERS=[
 {name:'Chicken, Potato + Broccoli',course:'dinner',servings:1,
  items:[['Chicken breast, cooked',150],['Potato, baked',200],['Broccoli',250],['Butter',14]],
  lines:['150 g cooked chicken breast','200 g skin-on potato, baked','250 g broccoli','14 g butter'],
  note:'Mon dinner plate (cooked weights): 150 g cooked chicken breast, 200 g skin-on potato, 250 g broccoli, 14 g butter. Buy 400 g raw chicken breast for 2.'},
 {name:'Turkey, Sweet Potato + Green Beans',course:'dinner',servings:1,
  items:[['Ground turkey 93/7, cooked',170],['Sweet potato, baked',200],['Green beans',250],['Butter',7]],
  lines:['170 g cooked 93% lean ground turkey','200 g baked sweet potato','250 g green beans','7 g butter'],
  note:'Tue dinner plate (cooked weights): 170 g cooked 93% lean ground turkey, 200 g baked sweet potato, 250 g green beans, 7 g butter. Buy 450 g raw turkey for 2.'},
 {name:'Sirloin, Potato + Zucchini Peppers',course:'dinner',servings:1,
  items:[['Sirloin steak, cooked',150],['Potato, baked',200],['Zucchini',150],['Bell pepper',100],['Olive oil',7]],
  lines:['150 g cooked sirloin steak','200 g skin-on potato','150 g zucchini','100 g bell pepper','7 g olive oil'],
  note:'Wed dinner plate (cooked weights): 150 g cooked sirloin steak, 200 g skin-on potato, 150 g zucchini, 100 g bell pepper, 7 g olive oil. Buy 400 g raw sirloin for 2.'},
 {name:'Pork Tenderloin, Sweet Potato + Broccoli',course:'dinner',servings:1,
  items:[['Pork tenderloin, cooked',180],['Sweet potato, baked',200],['Broccoli',250],['Olive oil',10]],
  lines:['180 g cooked pork tenderloin','200 g baked sweet potato','250 g broccoli','10 g olive oil'],
  note:'Thu dinner plate (cooked weights): 180 g cooked pork tenderloin, 200 g baked sweet potato, 250 g broccoli, 10 g olive oil. Buy 480 g raw pork tenderloin for 2.'},
 {name:'Chicken Thigh, Potato + Green Beans',course:'dinner',servings:1,
  items:[['Chicken thigh, cooked',140],['Potato, baked',180],['Green beans',250],['Butter',7]],
  lines:['140 g cooked boneless skinless chicken thigh','180 g skin-on potato','250 g green beans','7 g butter'],
  note:'Fri dinner plate (cooked weights): 140 g cooked boneless skinless chicken thigh, 180 g skin-on potato, 250 g green beans, 7 g butter. Buy 360 g raw chicken thighs for 2.'}];
/* Half a serving is one tenth of the 5 portion egg bake. The tortilla is 100 g. */
const MEAL_EGG_BURRITO={name:'Egg Bake Burrito',course:'breakfast',servings:1,
 items:[['Ground turkey 93/7, raw',42.5],['Bell pepper',19],['Onion',9.5],['Spinach',15],['Tomato',19],['Shredded Mexican blend',10],['Egg, whole',37.5],['Liquid egg whites',56.8],['Cottage cheese 2%',28.1],['Carb Balance Burrito Tortillas',100]],
 note:'Half a serving of Spinach, Turkey + Tomato Egg Bake, as half the recipe grams, plus 100 g Carb Balance Burrito Tortillas.'};
const MEAL_WENDYS=[
 {name:"Wendy's Spicy Chicken Sandwich",course:'lunch',servings:1,
  items:[["Wendy's Spicy Chicken Sandwich",253]],
  note:'One Spicy Chicken Sandwich. Official Wendy\'s numbers: 560 kcal, 28 g protein, 55 g carbs, 26 g fat.'},
 {name:"Wendy's Fries, Small",course:'lunch',servings:1,
  items:[["Wendy's Natural-Cut Fries, Small",108]],
  note:'One small Natural-Cut Fries. Official Wendy\'s numbers: 260 kcal, 4 g protein, 35 g carbs, 12 g fat.'},
 {name:"Wendy's Fries, Medium",course:'lunch',servings:1,
  items:[["Wendy's Natural-Cut Fries, Medium",100]],
  note:'One medium Natural-Cut Fries. Official Wendy\'s numbers: 350 kcal, 5 g protein, 47 g carbs, 16 g fat. Wendy\'s does not publish a gram weight, so this logs 100 g as one serving.'},
 {name:"Wendy's Fries, Large",course:'lunch',servings:1,
  items:[["Wendy's Natural-Cut Fries, Large",100]],
  note:'One large Natural-Cut Fries. Official Wendy\'s numbers: 470 kcal, 7 g protein, 63 g carbs, 21 g fat. Wendy\'s does not publish a gram weight, so this logs 100 g as one serving.'}];
const MEAL_CAFE=[
 {name:'Butterscotch Caramel Whole Milk Latte (16 oz)',course:'breakfast',servings:1,
  items:[['Butterscotch Caramel Whole Milk Latte (16 oz)',527.2]],
  note:'16 oz cafe latte: 14 fl oz whole milk, a double shot of espresso (2 fl oz), and 2 tbsp butterscotch caramel topping. One serving is 527.2 g: 354 kcal, 14 g protein, 44.9 g carbs, 14 g fat.'},
 {name:'Cheese Danish',course:'breakfast',servings:1,
  items:[['Cheese Danish (cafe)',71]],
  note:'One cheese danish, the USDA pastry portion of 71 g: 266 kcal, 5.7 g protein, 26.4 g carbs, 15.5 g fat.'},
 {name:'Bacon, Egg & Cheese with Chipotle Mayo',course:'breakfast',servings:1,
  items:[['Bacon, Egg & Cheese with Chipotle Mayo',141]],
  note:'One croissant with egg, cheese, and bacon (128 g) plus 1 tbsp chipotle mayonnaise (13 g). One serving is 141 g: 460 kcal, 16.5 g protein, 29.8 g carbs, 31 g fat.'}];
const MEAL_GAELIC={name:'The Gaelic Chicken',course:'lunch',servings:1,
 items:[['The Gaelic Chicken',623.25]],
 note:'Full plate: 203 g breaded chicken breast, 210 g mashed potatoes, 16.2 g cooked bacon (2 slices), 156 g cooked Brussels sprouts (1 cup), and lemon caper sauce (14.2 g butter, 15.25 g lemon juice, 8.6 g capers). One serving is 623.25 g: 956 kcal, 61.8 g protein, 60.3 g carbs, 53.5 g fat.'};
const MEAL_FLATBREAD={name:'Homemade Chicken Hummus Flatbread Plate',course:'dinner',servings:1,
 items:[['Chicken breast, cooked',140],['Pita bread, white',50],['Hummus',30],['Broccoli',150],['Tomato',50],['Potato, baked',75],['Olive oil',4]],
 note:'1 serving: 140 g cooked chicken breast, 50 g pita bread, 30 g hummus, 150 g broccoli, 50 g tomatoes, 75 g roasted potato, and 4 g olive oil. 583 kcal, 56.8 g protein, 59.7 g carbs, 13.3 g fat.'};
const MEAL_CBR_RICE={name:'Chicken Bacon Ranch Fried Rice',course:'lunch',servings:1,
 items:[['Chicken Bacon Ranch Fried Rice',100]],
 note:'One serving (recipe makes 5): rice, ranch-seasoned chicken, bacon, and about 50 g jalapeno ranch. Published Stealth Health macros: 500 kcal, 42 g protein, 49 g carbs, 17 g fat. The recipe does not publish a serving weight, so this logs 100 g as one serving.'};
function mealShipped(){return [MEAL_SEED,...MEAL_SEEDS,MEAL_BURRITO,...MEAL_BREAKFAST,MEAL_MASH,MEAL_CHILI,MEAL_MAC,MEAL_MAC_SLOW,MEAL_POPPER,MEAL_BERRY_OATS,MEAL_WF_LUNCH,MEAL_CFA,MEAL_GRANOLA_BOWL,MEAL_PB_BERRY,MEAL_SMOOTHIE,MEAL_SHEET_BOWL,...MEAL_DINNERS,MEAL_EGG_BURRITO,...MEAL_WENDYS,...MEAL_CAFE,MEAL_GAELIC,MEAL_FLATBREAD,MEAL_CBR_RICE]}
/* Exact name only. High-Protein Baked Ziti stays. Logged entries keep their saved numbers. */
function mealDropPlainZiti(){if(S.mig.mealDropPlainZiti)return;const next=S.meals.filter(m=>(m.name||'').trim().toLowerCase()!=='baked ziti');
 if(next.length!==S.meals.length)S.meals=next;S.mig.mealDropPlainZiti=1;save()}
function mealGuessCourse(name){const n=(name||'').toLowerCase().trim();
 if(MEAL_COURSE_NAME[n])return MEAL_COURSE_NAME[n];
 if(/breakfast|oat|omelet|omelette|pancake|waffle/.test(n))return 'breakfast';
 if(/ziti|lasagna|casserole|taco|stir-fry|stir fry|curry/.test(n))return 'dinner';
 return 'lunch'}
function mealCourse(m){return m&&(m.course==='breakfast'||m.course==='lunch'||m.course==='dinner'||m.course==='snack')?m.course:mealGuessCourse(m&&m.name)}
function mealEnsureShipped(){S.mig.mealHide||={};const base=Date.now();let changed=false;
 mealShipped().forEach((seed,i)=>{const key=seed.name.toLowerCase();if(S.mig.mealHide[key])return;
  if(S.meals.some(m=>m.name.toLowerCase()===key))return;
  const items=seed.items.map(([n,g])=>{const f=FOODS.find(x=>x.name===n);return f?{fid:f.id,g}:null});if(items.some(x=>!x))return;
  const row={id:'m'+(base+50+i),name:seed.name,servings:seed.servings,items,note:seed.note||'',label:seed.label?{...seed.label}:null,course:seed.course||mealGuessCourse(seed.name)};
  if(seed.cook)row.cook={...seed.cook};S.meals.push(row);changed=true});
 (S.meals||[]).forEach(m=>{if(m.course==='breakfast'||m.course==='lunch'||m.course==='dinner'||m.course==='snack')return;m.course=mealGuessCourse(m.name);changed=true});
 if(changed)save()}
const MEAL_COURSES=[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snack','Snacks']];
function mealGroups(){const g={breakfast:[],lunch:[],dinner:[],snack:[]};(S.meals||[]).forEach(m=>g[mealCourse(m)].push(m));return g}
/* v25: the seeded bowl used the cookbook override (520 kcal, P45); switch it to the ingredient numbers unless she changed it */
function mealMigrateCompute(){if(S.mig.mealCompute)return;S.mig.mealCompute=1;
 const m=S.meals.find(x=>x.name.toLowerCase()===MEAL_SEED.name.toLowerCase());
 if(!m||!m.label||m.src!=='cookbook'||+m.label.kcal!==MEAL_SEED.cook.kcal||+m.label.p!==MEAL_SEED.cook.p||+m.label.c!==61.3||+m.label.f!==10.5)return;
 m.label=null;delete m.src;m.cook={...MEAL_SEED.cook};const v=mealPer(m),t=today();
 const old=(S.log[t]||[]).filter(e=>e.meal===m.id&&e.sv>0&&Math.abs(e.kcal/e.sv-MEAL_SEED.cook.kcal)<1);
 const msg=`${m.name} now uses its ingredient numbers: ${v.kcal} kcal · P${v.p} per serving.`;
 setTimeout(()=>old.length?toast(msg+` Update today's ${old.length===1?'entry':old.length+' entries'}?`,20000,'Update',()=>{old.forEach(e=>Object.assign(e,{kcal:v.kcal*e.sv,p:v.p*e.sv,c:v.c*e.sv,f:v.f*e.sv}));save();if(!$('#food').hidden)renderFood();toast(`Updated today's ${m.name}.`,3000)}):toast(msg,6000),400)}
function mealCourseTap(key){const list=mealGroups()[key]||[];
 document.querySelectorAll('.mmenu').forEach(el=>{if(el.id!=='mmenu-'+key)el.hidden=true});
 if(list.length===1){mealPick(list[0].id);return}
 const menu=$('#mmenu-'+key);if(!menu)return;menu.hidden=!menu.hidden;
 const btn=menu.parentElement.querySelector('.mdd');if(btn)btn.setAttribute('aria-expanded',menu.hidden?'false':'true')}
function mealRow(){const g=mealGroups();
 const blocks=MEAL_COURSES.map(([key,label])=>{const list=g[key];
  const face=list.length===1?list[0].name:list.length?'Choose a meal':'No meals yet';
  const menu=list.length>1?`<div class="mmenu" id="mmenu-${key}" hidden role="listbox">${list.map(m=>`<button type="button" role="option" onclick="mealPick('${m.id}')">${esc(m.name)}</button>`).join('')}</div>`:'';
  return `<div class="mcourse"><div class="mlab">${label}</div><div class="msel"><button type="button" class="mdd" ${list.length?'':'disabled'} onclick="mealCourseTap('${key}')" aria-haspopup="${list.length>1?'listbox':'dialog'}" aria-expanded="false"><span>${esc(face)}</span><i aria-hidden="true">▾</i></button>${menu}</div></div>`}).join('');
 return `<h4>Meals</h4><div class="mcourses">${blocks}</div><button class="chip add" onclick="mealForm()">+ New meal</button>`}
function mealSearch(words){return(S.meals||[]).filter(m=>words.every(w=>m.name.toLowerCase().includes(w))).map(m=>{const v=mealPer(m);
 return `<div class="row tap" onclick="mealPick('${m.id}')"><div><b>${esc(m.name)}</b><small>per serving · P${v.p} C${v.c} F${v.f} · <i class="sbadge mbadge">Meal</i></small></div><div class="rt">${v.kcal}</div></div>`}).join('')}
function mealPick(id){document.querySelectorAll('.mmenu').forEach(el=>el.hidden=true);const m=mealById(id);if(!m)return;const slot=mealSlotKey(mealCourse(m));if(slot&&typeof slotArm==='function')slotArm(slot);const v=mealPer(m),c=m.label?mealCalc(m):null;
 modal(`<h3>${esc(m.name)} <i class="sbadge mbadge">Meal</i></h3><p class="muted">${v.kcal} kcal · P${v.p} C${v.c} F${v.f} per serving · recipe makes ${m.servings}</p>
 ${m.label?`<p class="muted">Using ${m.src==='cookbook'?'cookbook':'label'} numbers.${c&&c.total.kcal?` Ingredients add up to ${c.kcal} kcal · P${c.p} per serving.`:''}</p>`:m.cook?`<p class="muted">Cookbook says ${m.cook.kcal} kcal; ingredients add up to ${v.kcal}.</p>`:''}${m.note?`<p class="mnote">${esc(m.note)}</p>`:''}
 <label>Servings<div class="inl"><button class="btn sec sm" onclick="mealStep(-0.5)">−</button><input id="msv" type="number" inputmode="decimal" step="0.5" min="0.5" value="1" oninput="mealPrev('${id}')"><button class="btn sec sm" onclick="mealStep(0.5)">+</button></div></label>
 <div id="mprev" class="muted"></div>${slotPills()}<div class="inl"><button class="btn" onclick="mealLog('${id}')">Add to log</button><button class="btn sec" onclick="mealForm('${id}')">Edit meal</button></div>`);mealPrev(id)}
function mealStep(d){const e=$('#msv'),v=Math.max(0.5,Math.round(((+e.value||0)+d)*2)/2);e.value=v;e.oninput()}
function mealPrev(id){const m=mealById(id),v=mealPer(m),n=+$('#msv').value||0;$('#mprev').textContent=`${n} serving${n===1?'':'s'}: ${Math.round(v.kcal*n)} kcal · P${mealR1(v.p*n)} C${mealR1(v.c*n)} F${mealR1(v.f*n)}`}
function mealLog(id){const m=mealById(id),n=+$('#msv').value;if(!m||!(n>0))return;const v=mealPer(m);
 (S.log[viewDate]||=[]).push({fid:m.id,meal:m.id,sv:n,name:m.name,g:0,kcal:v.kcal*n,p:v.p*n,c:v.c*n,f:v.f*n,slot:slotTake(),t:Date.now()});save();closeModal();renderFood()}
/* new / edit form */
function mealForm(id){const m=id&&mealById(id);mealDraft=m?structuredClone(m):{id:null,name:'',servings:1,items:[],label:null,note:'',course:'lunch'};if(m)mealDraft.course=mealCourse(m);const d=mealDraft;
 modal(`<h3>${m?'Edit meal':'New meal'}</h3><label>Name<input id="mfn" value="${esc(d.name)}" oninput="mealDraft.name=this.value"></label>
 <label>Course<select id="mfc" onchange="mealDraft.course=this.value">${MEAL_COURSES.map(([k,l])=>`<option value="${k}" ${d.course===k?'selected':''}>${l}</option>`).join('')}</select></label>
 <label>Servings the recipe makes<input id="mfs" type="number" inputmode="decimal" step="0.5" min="0.5" value="${d.servings}" oninput="mealDraft.servings=+this.value||0;mealFormSum()"></label>
 <h4>Ingredients (grams for the whole recipe)</h4><div id="mfi"></div>
 <input id="mfq" placeholder="🔍 Add an ingredient from your foods" autocomplete="off" oninput="mealFormSearch()"><div id="mfr"></div>
 <label class="mchk"><input type="checkbox" id="mfl" ${d.label?'checked':''} onchange="mealFormLabel(this.checked)"> Use label numbers instead (per serving)</label>
 <div id="mflv" class="grid4" ${d.label?'':'hidden'}>${['kcal','p','c','f'].map(k=>`<label>${{kcal:'kcal',p:'Protein',c:'Carbs',f:'Fat'}[k]}<input id="mfl_${k}" type="number" inputmode="decimal" value="${d.label?d.label[k]:''}" oninput="mealDraft.label&&(mealDraft.label.${k}=+this.value||0);mealFormSum()"></label>`).join('')}</div>
 <label>Note (optional)<input id="mfnote" value="${esc(d.note||'')}" oninput="mealDraft.note=this.value"></label>
 <p id="mfsum" class="mnote"></p><p id="mferr" class="warn muted"></p>
 <div class="inl"><button class="btn" onclick="mealSave()">Save meal</button>${m?`<button class="btn danger" onclick="mealDel('${m.id}')">Delete</button>`:''}</div>`);mealFormItems()}
function mealFormItems(){const d=mealDraft;$('#mfi').innerHTML=d.items.length?d.items.map((it,i)=>{const f=foodById(it.fid);
  return `<div class="row mrow"><div class="grow"><b>${f?esc(f.name):'Missing food'}</b><small>${f?`${f.kcal} kcal per 100g`:'This food was deleted'}</small></div><input class="mg" type="number" inputmode="decimal" value="${it.g}" oninput="mealDraft.items[${i}].g=+this.value||0;mealFormSum()" aria-label="grams"><span class="muted">g</span><button class="x" onclick="mealDraft.items.splice(${i},1);mealFormItems()">✕</button></div>`}).join(''):'<p class="muted">No ingredients yet.</p>';mealFormSum()}
function mealFormSearch(){const q=$('#mfq').value.toLowerCase().trim();if(!q){$('#mfr').innerHTML='';return}const w=q.split(/\s+/);
 $('#mfr').innerHTML=allFoods().filter(f=>{const h=(f.name+' '+(f.brand||'')).toLowerCase();return w.every(x=>h.includes(x))}).slice(0,8).map(f=>`<div class="row tap" onclick="mealFormAdd('${f.id}')"><div><b>${esc(f.name)}</b><small>per 100g · ${f.kcal} kcal · P${f.p} C${f.c} F${f.f}${f.barcode?' · <i class="sbadge">Scanned</i>':''}</small></div><div class="rt">+</div></div>`).join('')||'<p class="muted">No match.</p>'}
function mealFormAdd(fid){mealDraft.items.push({fid,g:100});$('#mfq').value='';$('#mfr').innerHTML='';mealFormItems();const g=document.querySelectorAll('#mfi .mg');if(g.length){g[g.length-1].focus();g[g.length-1].select()}}
function mealFormLabel(on){const d=mealDraft;if(on){const c=mealCalc(d);d.label={kcal:c.kcal||0,p:c.p||0,c:c.c||0,f:c.f||0};['kcal','p','c','f'].forEach(k=>$('#mfl_'+k).value=d.label[k]||'')}else d.label=null;$('#mflv').hidden=!on;mealFormSum()}
function mealFormSum(){const d=mealDraft,c=mealCalc(d),v=mealPer(d);if($('#mferr'))$('#mferr').textContent='';
 $('#mfsum').textContent=(d.label?`Per serving (label): ${v.kcal} kcal · P${v.p} C${v.c} F${v.f}`:`Per serving: ${c.kcal} kcal · P${c.p} C${c.c} F${c.f}`)+(d.label&&c.total.kcal?`. Ingredients say ${c.kcal} kcal · P${c.p}.`:'')}
function mealSave(){const d=mealDraft,err=t=>{$('#mferr').textContent=t};d.name=$('#mfn').value.trim();d.servings=+$('#mfs').value||0;d.course=$('#mfc').value;d.items=d.items.filter(it=>(+it.g)>0);
 if(d.course!=='breakfast'&&d.course!=='lunch'&&d.course!=='dinner'&&d.course!=='snack')d.course='lunch';
 if(!d.name)return err('Give the meal a name.');if(!(d.servings>0))return err('Servings must be more than 0.');
 if(d.label&&!(+d.label.kcal>0))return err('Enter the label calories per serving.');if(!d.label&&!d.items.length)return err('Add at least one ingredient with grams, or use label numbers.');
 if(!d.label&&!(mealCalc(d).kcal>0))return err('These ingredients add up to 0 kcal.');
 S.meals||=[];if(d.id){const i=S.meals.findIndex(m=>m.id===d.id);if(i>=0){if(!d.label)delete d.src;S.meals[i]=d}}else{d.id='m'+Date.now();S.meals.push(d)}
 save();toast(`Saved ${d.name}.`,2500);mealDraft=null;renderFood();mealPick(d.id)}
function mealDel(id){const m=mealById(id);if(!m||!confirm(`Delete the meal "${m.name}"? Entries you already logged stay.`))return;
 const key=m.name.toLowerCase();if(mealShipped().some(s=>s.name.toLowerCase()===key)){S.mig.mealHide||={};S.mig.mealHide[key]=1}
 S.meals=S.meals.filter(x=>x.id!==id);save();closeModal();renderFood()}
