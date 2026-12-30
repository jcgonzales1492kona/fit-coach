const FOODS_RAW=`Chicken breast, cooked|165|31|0|3.6
Chicken breast, raw|120|22.5|0|2.6
Chicken thigh, cooked|209|26|0|10.9
Chicken thigh, raw|177|17.9|0|11.2
Chicken drumstick, cooked|172|28.3|0|5.7
Chicken wings, cooked|203|30.5|0|8.1
Rotisserie chicken|190|28|0|8
Ground chicken, cooked|189|23.3|0|10.9
Ground beef 90/10, cooked|217|26.1|0|11.7
Ground beef 80/20, cooked|254|25.9|0|16
Ground beef 93/7, raw|152|21|0|7
Sirloin steak, cooked|206|29|0|9.2
Ribeye steak, cooked|291|24|0|21
Flank steak, cooked|192|28|0|8
Beef jerky|410|33|11|26
Roast beef deli|120|20|2|3.5
Ground turkey 93/7, cooked|176|22.3|0|9.6
Ground turkey 99/1, cooked|130|28|0|1.5
Turkey breast, roasted|135|30|0|1
Turkey deli slices|104|17|4|2
Turkey bacon|226|30|3|10
Pork tenderloin, cooked|143|26|0|3.5
Pork chop, cooked|231|25.7|0|13.6
Bacon, cooked|541|37|1.4|42
Ham deli|145|21|1.5|5.5
Chicken sausage|170|14|3|11
Egg, whole|143|12.6|0.7|9.5
Egg whites|52|10.9|0.7|0.2
Liquid egg whites|48|10|1|0
Greek yogurt nonfat plain|59|10.3|3.6|0.4
Greek yogurt 2% plain|73|9.9|3.9|2
Greek yogurt whole plain|97|9|4|5
Greek yogurt vanilla nonfat|78|8.5|10|0
Cottage cheese 2%|84|11|4.3|2.3
Cottage cheese 1%|72|12.4|2.7|1
Skyr plain|63|11|4|0.2
Milk skim|34|3.4|5|0.1
Milk 2%|50|3.3|4.8|2
Milk whole|61|3.2|4.8|3.3
Almond milk unsweetened|15|0.6|0.3|1.2
Cheddar cheese|403|25|1.3|33
Mozzarella part-skim|254|24|2.8|16
String cheese|286|25|3.6|18
Parmesan|431|38|4.1|29
Swiss cheese|380|27|1.5|28
Feta|264|14|4|21
Cream cheese|342|6|4|34
Shredded Mexican blend|393|23|3|32
Butter|717|0.9|0.1|81
Whey protein powder|380|78|8|5
Casein protein powder|360|75|10|3
Plant protein powder|370|70|10|7
Protein bar (avg)|360|33|38|12
White rice, cooked|130|2.7|28|0.3
Brown rice, cooked|123|2.7|25.6|1
Jasmine rice, cooked|129|2.7|28|0.2
Quinoa, cooked|120|4.4|21.3|1.9
Rolled oats, dry|379|13.2|67.7|6.5
Oatmeal, cooked|71|2.5|12|1.5
Cream of rice, dry|370|6|82|0.5
Pasta, cooked|158|5.8|31|0.9
Pasta, dry|371|13|75|1.5
Whole wheat pasta, cooked|149|6|30|1.7
Egg noodles, cooked|138|4.5|25|2.1
Flour tortilla|306|8.2|50|8
Corn tortilla|218|5.7|44.6|2.9
Low carb tortilla|200|15|45|6
White bread|265|9|49|3.2
Whole wheat bread|252|12.5|43|3.5
Sourdough bread|274|11|52|2
Bagel|257|10|50|1.7
English muffin|227|8.9|44|1.7
Potato, baked|93|2.5|21|0.1
Sweet potato, baked|90|2|20.7|0.2
French fries|312|3.4|41|15
Black beans, cooked|132|8.9|23.7|0.5
Pinto beans, cooked|143|9|26|0.7
Kidney beans, cooked|127|8.7|22.8|0.5
Chickpeas, cooked|164|8.9|27.4|2.6
Lentils, cooked|116|9|20|0.4
Refried beans|91|5.4|15|1.2
Edamame|121|11.9|8.9|5.2
Tofu firm|144|17.3|2.8|8.7
Hummus|166|7.9|14.3|9.6
Granola|471|10|64|20
Cheerios|367|12|73|6.7
Corn flakes|357|7.5|84|0.4
Rice cakes|387|8|81|2.8
Crackers|484|9|67|21
Popcorn, air-popped|387|13|78|4.5
Tortilla chips|489|7|65|23
Broccoli|34|2.8|6.6|0.4
Spinach|23|2.9|3.6|0.4
Kale|49|4.3|8.8|0.9
Romaine lettuce|17|1.2|3.3|0.3
Mixed greens|20|1.5|3.5|0.2
Carrots|41|0.9|9.6|0.2
Bell pepper|31|1|6|0.3
Onion|40|1.1|9.3|0.1
Tomato|18|0.9|3.9|0.2
Cucumber|15|0.7|3.6|0.1
Zucchini|17|1.2|3.1|0.3
Green beans|31|1.8|7|0.2
Asparagus|20|2.2|3.9|0.1
Cauliflower|25|1.9|5|0.3
Brussels sprouts|43|3.4|9|0.3
Mushrooms|22|3.1|3.3|0.3
Corn kernels|86|3.3|19|1.4
Peas|81|5.4|14.5|0.4
Celery|16|0.7|3|0.2
Cabbage|25|1.3|5.8|0.1
Avocado|160|2|8.5|14.7
Salsa|36|1.5|7|0.2
Banana|89|1.1|22.8|0.3
Apple|52|0.3|13.8|0.2
Orange|47|0.9|11.8|0.1
Strawberries|32|0.7|7.7|0.3
Blueberries|57|0.7|14.5|0.3
Raspberries|52|1.2|11.9|0.7
Grapes|69|0.7|18|0.2
Pineapple|50|0.5|13|0.1
Mango|60|0.8|15|0.4
Watermelon|30|0.6|7.6|0.2
Pear|57|0.4|15|0.1
Peach|39|0.9|9.5|0.3
Cherries|63|1.1|16|0.2
Raisins|299|3.1|79|0.5
Dates|282|2.5|75|0.4
Frozen mixed berries|50|0.7|12|0.3
Peanut butter|588|25|20|50
Almond butter|614|21|19|56
Almonds|579|21|21.6|49.9
Peanuts|567|25.8|16|49
Walnuts|654|15|14|65
Cashews|553|18|30|44
Chia seeds|486|16.5|42|30.7
Olive oil|884|0|0|100
Avocado oil|884|0|0|100
Honey|304|0.3|82|0
Maple syrup|260|0|67|0.1
Jam|250|0.4|65|0.1
Dark chocolate 70%|598|7.8|46|43
Ketchup|112|1.7|26|0.1
Mayonnaise|680|1|0.6|75
Light mayo|260|0.5|9|25
Ranch dressing|430|1.3|6|45
BBQ sauce|172|0.8|41|0.6
Marinara sauce|50|1.5|8|1.5
Pizza, cheese|266|11|33|10
Burrito bowl (avg)|150|9|17|5
Ice cream vanilla|207|3.5|24|11
Orange juice|45|0.7|10.4|0.2
Sports drink|26|0|6.4|0
Chicken thigh, boneless skinless, raw|121|19.7|0|4.1
White rice, dry|365|7.1|80|0.7
Black beans, canned, drained|91|6|16.6|0.3
Corn, canned, drained|67|2.3|14.7|0.9
Lime juice|25|0.4|8.4|0.1
Ground turkey 93/7, raw|150|18.7|0|8.3
Chickpea pasta, dry|339|23.2|57.1|6.3
Garlic, raw|149|6.4|33.1|0.5
Lemon juice|22|0.4|6.9|0.2
Green chiles, canned|21|0.7|4.6|0.3
High-fiber whole wheat tortilla|157|11.4|44.3|5.7
Potato, raw|77|2.1|17.5|0.1
Chicken broth|7|1.4|0.4|0
Cornstarch|381|0.3|91.3|0.1
Worcestershire sauce|78|0|19.5|0
Fire-roasted diced tomatoes|24|0.8|5|0
Tomato paste|82|4.3|18.9|0.5
Cheddar cheese, reduced fat|316|27.4|2.7|20.4
Dijon mustard|66|4.4|5.8|3.3
Garlic powder|331|16.6|72.7|0.7
Onion powder|341|10.4|79.1|1
Smoked paprika|282|14.1|54|12.9
Milk 1%|42|3.4|5|1
Cream cheese, light|197|6.6|6.6|16.4
Pickled jalapeno|27|0.9|4.7|0.4
Whole Foods Lemon Rosemary Chicken Breast|164.7|16.5|1.2|7.1
Whole Foods Herb Roasted Brussels Sprouts|97.3|4.4|11.5|5.3
Whole Foods Creamy Yukon Gold Mashed Potatoes|177|2.65|14.2|12.4
Whole Foods Broccoli Crunch with Bacon|230.1|7.1|13.3|16.8
Chick-fil-A Egg White Grill|174.4|15.7|16.86|4.65
Private Selection Decadent Clusters Granola (Chocolate & Coarse Sea Salt)|433.3|6.67|66.67|13.33
Brown rice, dry|367|7.5|76.3|3.2
Carb Balance Burrito Tortillas|110|10|32|6
Wendy's Spicy Chicken Sandwich|221.3|11.07|21.74|10.28
Wendy's Natural-Cut Fries, Small|241|3.7|32.4|11.1
Wendy's Natural-Cut Fries, Medium|350|5|47|16
Wendy's Natural-Cut Fries, Large|470|7|63|21
Butterscotch Caramel Whole Milk Latte (16 oz)|67.1|2.66|8.52|2.66
Cheese Danish (cafe)|374|8|37.2|21.9
Bacon, Egg & Cheese with Chipotle Mayo|326|11.7|21.1|22
The Gaelic Chicken|153.4|9.92|9.68|8.58
Pita bread, white|275|9.1|55.7|1.2
Chicken Bacon Ranch Fried Rice|500|42|49|17`;
/* Wendy's calories, protein, carbs, and fat are the US NutritionServices values behind order.wendys.com (15 Dec 2026). That service returns servingSize 0, and the order pages do not list grams.
   Spicy Chicken Sandwich weight, 253 g, is from Chomp (https://chompfit.com/menus/wendys/spicy-chicken-sandwich/), not from wendys.com.
   Small Natural-Cut Fries weight, 108 g, is from FatSecret (https://foods.fatsecret.com/calories-nutrition/wendys/natural-cut-fries-small), not from wendys.com.
   Medium and Large fry weights are not published. Those foods use the official per-item numbers as the per 100 g values, and the quick-add logs 100 g as one menu serving.
   Cafe breakfast, 18 Dec 2026. Latte is USDA SR Legacy whole milk FDC 171265 (14 fl oz = 427 g), espresso FDC 171891 (2 fl oz = 59.2 g), and butterscotch or caramel topping FDC 168841 (2 tbsp = 41 g). Serving 527.2 g is 354 kcal, P14, C44.9, F14.
   Cheese danish is USDA SR Legacy FDC 172754: 374 kcal, 8 g protein, 37.2 g carbs, 21.9 g fat per 100 g. One pastry is the USDA portion of 71 g: 266 kcal, P5.7, C26.4, F15.5.
   Sandwich is USDA SR Legacy croissant with egg, cheese, and bacon FDC 173269 (1 item = 128 g) plus Hellmann's chipotle mayonnaise FDC 2302888 (1 tbsp = 13 g, 692 kcal, 0 g protein, 7.69 g carbs, 76.92 g fat per 100 g). Serving 141 g is 460 kcal, P16.5, C29.8, F31.
   The Gaelic Chicken full plate, 18 Dec 2026, from USDA SR Legacy portions. Breaded chicken breast FDC 170756, 1 breast with skin and breading, 203 g (230 kcal, 23.51 g protein, 6.03 g carbs, 12.44 g fat per 100 g). Mashed potatoes FDC 168555, 1 cup, 210 g (113 kcal, 1.86 g protein, 16.81 g carbs, 4.22 g fat per 100 g). Bacon FDC 167914, 2 cooked slices, 16.2 g (548 kcal, 35.73 g protein, 1.35 g carbs, 43.27 g fat per 100 g). Brussels sprouts FDC 169971, 1 cup cooked, 156 g (36 kcal, 2.55 g protein, 7.1 g carbs, 0.5 g fat per 100 g). Lemon caper sauce: butter FDC 173430, 1 tbsp, 14.2 g (717 kcal, 0.85 g protein, 0.06 g carbs, 81.11 g fat per 100 g); lemon juice FDC 167747, 1 tbsp, 15.25 g, half of the 30.5 g fl oz (22 kcal, 0.35 g protein, 6.9 g carbs, 0.24 g fat per 100 g); capers FDC 172238, 1 tbsp drained, 8.6 g (23 kcal, 2.36 g protein, 4.89 g carbs, 0.86 g fat per 100 g). Plate weight 623.25 g. Totals 956 kcal, 61.8 g protein, 60.3 g carbs, 53.5 g fat.
   Pita bread, white is USDA SR Legacy FDC 174915, Bread, pita, white, enriched: 275 kcal, 9.1 g protein, 55.7 g carbs, 1.2 g fat per 100 g. Hummus was already in Foods and was not changed.
   Chicken Bacon Ranch Fried Rice uses the published Stealth Health per-serving macros from https://stealthhealthcookbook.com/blogs/recipes/chicken-bacon-ranch-fried-rice (recipe makes 5): 500 kcal, 42 g protein, 49 g carbs, 17 g fat. The page does not publish a serving weight, so the per 100 g values equal those per-serving numbers and one serving logs 100 g. */
const FOODS=FOODS_RAW.split('\n').map((l,i)=>{const[n,k,p,c,f]=l.split('|');return{id:'b'+i,name:n,kcal:+k,p:+p,c:+c,f:+f}});
// exercises: name|primary muscle|type(c=compound,i=isolation)
const EX_RAW=`Barbell Bench Press|chest|c
Incline Dumbbell Press|chest|c
Dumbbell Bench Press|chest|c
Machine Chest Press|chest|c
Incline Barbell Press|chest|c
Cable Fly|chest|i
Pec Deck|chest|i
Push-Up|chest|c
Dip|chest|c
Pull-Up|back|c
Lat Pulldown|back|c
Barbell Row|back|c
Seated Cable Row|back|c
Chest-Supported Row|back|c
One-Arm Dumbbell Row|back|c
Machine Row|back|c
Straight-Arm Pulldown|back|i
Overhead Press|shoulders|c
Seated Dumbbell Press|shoulders|c
Machine Shoulder Press|shoulders|c
Dumbbell Lateral Raise|shoulders|i
Cable Lateral Raise|shoulders|i
Rear Delt Fly|shoulders|i
Face Pull|shoulders|i
Barbell Curl|biceps|i
Dumbbell Curl|biceps|i
Incline Dumbbell Curl|biceps|i
Hammer Curl|biceps|i
Cable Curl|biceps|i
Preacher Curl|biceps|i
Triceps Pushdown|triceps|i
Overhead Cable Extension|triceps|i
Skull Crusher|triceps|i
Close-Grip Bench Press|triceps|c
Dumbbell Overhead Extension|triceps|i
Back Squat|quads|c
Front Squat|quads|c
Hack Squat|quads|c
Leg Press|quads|c
Bulgarian Split Squat|quads|c
Walking Lunge|quads|c
Leg Extension|quads|i
Goblet Squat|quads|c
Romanian Deadlift|hamstrings|c
Stiff-Leg Deadlift|hamstrings|c
Lying Leg Curl|hamstrings|i
Seated Leg Curl|hamstrings|i
Good Morning|hamstrings|c
Nordic Curl|hamstrings|i
Hip Thrust|glutes|c
Glute Bridge|glutes|c
Cable Kickback|glutes|i
Hip Abduction Machine|glutes|i
Deadlift|glutes|c
Step-Up|glutes|c
Standing Calf Raise|calves|i
Seated Calf Raise|calves|i
Leg Press Calf Raise|calves|i
Cable Crunch|abs|i
Hanging Leg Raise|abs|i
Ab Wheel Rollout|abs|i
Plank|abs|i
Seated Dumbbell Shoulder Press|shoulders|c
Low Incline Dumbbell Press|chest|c
Neutral Grip Cable Row|back|c
Cable Lateral Raise (single arm)|shoulders|i
Cable Rope Triceps Pushdown|triceps|i
Heel-Elevated Goblet Squat|quads|c
Barbell Back Squat|quads|c
Dumbbell Bulgarian Split Squat|quads|c
Neutral Grip Lat Pulldown|back|c
Chest-Supported Dumbbell Row|back|c
Cable Face Pull|shoulders|i
Cable Straight Bar Biceps Curl|biceps|i
Barbell Romanian Deadlift|hamstrings|c
Barbell Hip Thrust|glutes|c
Dumbbell Reverse Lunge|glutes|c
Cable Glute Kickback|glutes|i`;
const EXERCISES=EX_RAW.split('\n').map(l=>{const[n,m,t]=l.split('|');return{name:n,muscle:m,type:t}});
const MUSCLES=['chest','back','shoulders','biceps','triceps','quads','hamstrings','glutes','calves','abs'];

const VIDEOS={"Barbell Bench Press": "ptpmRrzRtWQ", "Incline Dumbbell Press": "0f6-uCUKqgA", "Dumbbell Bench Press": "YQ2s_Y7g5Qk", "Machine Chest Press": "NwzUje3z0qY", "Cable Fly": "4mfLHnFL0Uw", "Pec Deck": "O-OBCfyh9Fw", "Push-Up": "5aRHy5ZPjwk", "Dip": "yN6Q1UI_xkE", "Pull-Up": "Hdc7Mw6BIEE", "Lat Pulldown": "O94yEoGXtBY", "Barbell Row": "axoeDmW0oAY", "Seated Cable Row": "UCXxvVItLoM", "One-Arm Dumbbell Row": "djKXLt7kv7Q", "Machine Row": "5XfV6hvcxCE", "Straight-Arm Pulldown": "G9uNaXGTJ4w", "Overhead Press": "_RlRDWO2jfg", "Seated Dumbbell Press": "HzIiNhHhhtA", "Machine Shoulder Press": "WvLMauqrnK8", "Dumbbell Lateral Raise": "4hTUCDUQaNA", "Cable Lateral Raise": "lq7eLC30b9w", "Rear Delt Fly": "qfc70k40318", "Face Pull": "cc0tasCalHg", "Barbell Curl": "-moSw0_zJ5c", "Dumbbell Curl": "iixND1P2lik", "Incline Dumbbell Curl": "aTYlqC_JacQ", "Hammer Curl": "XOEL4MgekYE", "Cable Curl": "opFVuRi_3b8", "Preacher Curl": "sxA__DoLsgo", "Triceps Pushdown": "popGXI-qs98", "Overhead Cable Extension": "1u18yJELsh0", "Skull Crusher": "8t2a93BjDec", "Back Squat": "bEv6CCg2BC8", "Front Squat": "v-mQm_droHg", "Hack Squat": "rYgNArpwE7E", "Leg Press": "B6rGDcfyPto", "Bulgarian Split Squat": "jNihW0WDIL4", "Walking Lunge": "eFWCn5iEbTU", "Leg Extension": "ljO4jkwv8wQ", "Romanian Deadlift": "_oyxCn2iSjU", "Lying Leg Curl": "n5WDXD_mpVY", "Seated Leg Curl": "Orxowest56U", "Good Morning": "f23vXjoG2e8", "Hip Thrust": "xDmFkJxPzeM", "Cable Kickback": "dJa_Nf4zdik", "Deadlift": "VL5Ab0T07e4", "Standing Calf Raise": "xLikAVQTKqc", "Cable Crunch": "6GMKPQVERzw", "Hanging Leg Raise": "7FwGZ8qY5OU", "Goblet Squat": "7-80HiXX1K8", "Seated Dumbbell Shoulder Press": "HzIiNhHhhtA", "Seated Dumbbell Overhead Press": "HzIiNhHhhtA", "Low Incline Dumbbell Press": "0f6-uCUKqgA", "Neutral Grip Cable Row": "UCXxvVItLoM", "Cable Lateral Raise (single arm)": "lq7eLC30b9w", "Single Arm Cable Lateral Raise": "lq7eLC30b9w", "Cable Rope Triceps Pushdown": "popGXI-qs98", "Heel-Elevated Goblet Squat": "7-80HiXX1K8", "Barbell Back Squat": "bEv6CCg2BC8", "Dumbbell Bulgarian Split Squat": "jNihW0WDIL4", "Neutral Grip Lat Pulldown": "O94yEoGXtBY", "Cable Face Pull": "cc0tasCalHg", "Cable Straight Bar Biceps Curl": "opFVuRi_3b8", "Barbell Romanian Deadlift": "_oyxCn2iSjU", "Barbell Hip Thrust": "xDmFkJxPzeM", "Dumbbell Reverse Lunge": "eFWCn5iEbTU", "Cable Glute Kickback": "dJa_Nf4zdik"};
