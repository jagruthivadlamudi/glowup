
const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;


const makeWorkout = (
  id, name, type, time, level, location, image, exercises
) => ({
  id,
  name,
  type,
  time,
  level,
  location,
  img: `/images/workouts/${id}.jpg`,
  exercises: exercises.map(([name, sets, reps, rest, instructions]) => ({
    name,
    sets,
    reps,
    rest,
    instructions
  }))
});

export const workouts = [

  makeWorkout(
    1, "Full Body Strength", "Strength",
    "45 min", "Intermediate", "Gym",
    "photo-1581009146145-b5ef050c2e1e",
    [
      ["Goblet Squats", 3, "12 reps", "60 sec",
       "Hold a dumbbell at chest height. Lower into a squat and push through your feet to stand."],
      ["Dumbbell Bench Press", 3, "10 reps", "60 sec",
       "Lie on a bench and press the dumbbells upward with controlled movement."],
      ["Dumbbell Rows", 3, "12 reps", "60 sec",
       "Hinge at your hips and pull the dumbbells toward your waist."],
      ["Romanian Deadlifts", 3, "10 reps", "90 sec",
       "Keep your back neutral and hinge at the hips before returning upright."],
      ["Plank", 3, "30 sec", "30 sec",
       "Keep your body in a straight line while engaging your core."]
    ]
  ),

  makeWorkout(
    2, "Upper Body", "Strength",
    "30 min", "Intermediate", "Gym",
    "photo-1583454110551-21f2fa2afe61",
    [
      ["Dumbbell Shoulder Press", 3, "10 reps", "60 sec",
       "Press dumbbells overhead without arching your lower back."],
      ["Lat Pulldown", 3, "12 reps", "60 sec",
       "Pull the bar toward your upper chest while keeping your torso stable."],
      ["Bicep Curls", 3, "12 reps", "45 sec",
       "Keep your elbows close to your sides and curl the weights upward."],
      ["Tricep Pushdowns", 3, "12 reps", "45 sec",
       "Extend your elbows downward while keeping your upper arms still."]
    ]
  ),

  makeWorkout(
    3, "Lower Body", "Strength",
    "40 min", "Intermediate", "Gym",
    "photo-1534438327276-14e5300c3a48",
    [
      ["Squats", 3, "12 reps", "90 sec",
       "Lower your hips while keeping your chest lifted and knees aligned with your toes."],
      ["Leg Press", 3, "12 reps", "60 sec",
       "Press the platform away without locking your knees."],
      ["Reverse Lunges", 3, "10 each leg", "60 sec",
       "Step backward and lower both knees with control."],
      ["Glute Bridges", 3, "15 reps", "45 sec",
       "Lift your hips by squeezing your glutes."],
      ["Calf Raises", 3, "15 reps", "30 sec",
       "Rise onto your toes and slowly lower your heels."]
    ]
  ),

  makeWorkout(
    4, "HIIT Cardio", "HIIT",
    "20 min", "Intermediate", "Home",
    "photo-1518611012118-696072aa579a",
    [
      ["Jumping Jacks", 3, "30 sec", "30 sec",
       "Jump your feet apart while raising your arms overhead."],
      ["Mountain Climbers", 3, "30 sec", "30 sec",
       "From a plank, alternate bringing your knees toward your chest."],
      ["High Knees", 3, "30 sec", "30 sec",
       "Alternate lifting your knees while maintaining an upright posture."],
      ["Bodyweight Squats", 3, "30 sec", "30 sec",
       "Perform controlled squats at a comfortable pace."]
    ]
  ),

  makeWorkout(
    5, "Abs & Core", "Core",
    "15 min", "Beginner", "Home",
    "photo-1571019613454-1cb2f99b2d8b",
    [
      ["Plank", 3, "30 sec", "30 sec",
       "Engage your abdominal muscles and keep your hips level."],
      ["Dead Bugs", 3, "10 each side", "30 sec",
       "Lie on your back and extend opposite arms and legs slowly."],
      ["Bicycle Crunches", 3, "12 each side", "30 sec",
       "Rotate your torso gently toward the opposite knee."],
      ["Bird Dogs", 3, "10 each side", "30 sec",
       "Extend opposite arms and legs while keeping your back stable."]
    ]
  ),

  makeWorkout(
    6, "Stretch & Mobility", "Mobility",
    "20 min", "Beginner", "Home",
    "photo-1599901860904-17e6ed7083a0",
    [
      ["Cat Cow Stretch", 2, "10 reps", "15 sec",
       "Alternate gently rounding and extending your spine."],
      ["Hip Flexor Stretch", 2, "30 sec each side", "15 sec",
       "Kneel on one knee and gently shift your hips forward."],
      ["Child's Pose", 2, "45 sec", "15 sec",
       "Sit your hips toward your heels and extend your arms forward."],
      ["Thoracic Rotations", 2, "10 each side", "15 sec",
       "Rotate your upper back slowly through a comfortable range."]
    ]
  ),

  makeWorkout(
    7, "Beginner Home Workout", "Strength",
    "25 min", "Beginner", "Home",
    "photo-1571019613454-1cb2f99b2d8b",
    [
      ["Chair Squats", 3, "10 reps", "45 sec",
       "Sit back toward a sturdy chair and stand up with control."],
      ["Wall Push-ups", 3, "12 reps", "45 sec",
       "Place your hands against a wall and bend your elbows slowly."],
      ["Glute Bridges", 3, "12 reps", "30 sec",
       "Lie on your back and lift your hips."],
      ["Standing March", 3, "45 sec", "30 sec",
       "Alternate lifting your knees while standing upright."]
    ]
  ),

  makeWorkout(
    8, "Glutes & Legs", "Strength",
    "35 min", "Intermediate", "Gym",
    "photo-1534438327276-14e5300c3a48",
    [
      ["Hip Thrusts", 3, "12 reps", "60 sec",
       "Drive your hips upward while squeezing your glutes."],
      ["Bulgarian Split Squats", 3, "10 each leg", "60 sec",
       "Place your rear foot on a stable bench and lower slowly."],
      ["Romanian Deadlifts", 3, "12 reps", "60 sec",
       "Hinge at your hips while maintaining a neutral spine."],
      ["Cable Kickbacks", 3, "12 each leg", "45 sec",
       "Extend your leg backward without arching your back."]
    ]
  ),

  makeWorkout(
    9, "Push Day", "Strength",
    "45 min", "Advanced", "Gym",
    "photo-1581009146145-b5ef050c2e1e",
    [
      ["Bench Press", 4, "8 reps", "120 sec",
       "Lower the bar with control and press upward. Use safety supports or a spotter."],
      ["Incline Dumbbell Press", 3, "10 reps", "90 sec",
       "Press dumbbells upward from an inclined bench."],
      ["Shoulder Press", 3, "10 reps", "60 sec",
       "Press overhead while keeping your core engaged."],
      ["Lateral Raises", 3, "12 reps", "45 sec",
       "Raise dumbbells outward to shoulder height."],
      ["Tricep Pushdowns", 3, "12 reps", "45 sec",
       "Extend your elbows while keeping your upper arms stationary."]
    ]
  ),

  makeWorkout(
    10, "Pull Day", "Strength",
    "45 min", "Advanced", "Gym",
    "photo-1583454110551-21f2fa2afe61",
    [
      ["Pull-ups", 3, "6-10 reps", "90 sec",
       "Pull yourself upward without swinging. Use assistance if needed."],
      ["Seated Cable Rows", 4, "10 reps", "60 sec",
       "Pull the handle toward your torso with your back neutral."],
      ["Lat Pulldowns", 3, "12 reps", "60 sec",
       "Pull the bar toward your upper chest."],
      ["Face Pulls", 3, "15 reps", "45 sec",
       "Pull the rope toward your face with controlled movement."],
      ["Hammer Curls", 3, "12 reps", "45 sec",
       "Curl dumbbells while keeping your palms facing inward."]
    ]
  ),

  makeWorkout(
    11, "Low Impact Cardio", "Cardio",
    "25 min", "Beginner", "Home",
    "photo-1518611012118-696072aa579a",
    [
      ["March in Place", 3, "60 sec", "30 sec",
       "March at a comfortable pace while swinging your arms."],
      ["Side Steps", 3, "60 sec", "30 sec",
       "Step from side to side with soft knees."],
      ["Standing Knee Raises", 3, "45 sec", "30 sec",
       "Lift alternating knees without jumping."],
      ["Step Touches", 3, "60 sec", "30 sec",
       "Step sideways and bring your opposite foot inward."]
    ]
  ),

  makeWorkout(
    12, "Treadmill Endurance", "Cardio",
    "30 min", "Intermediate", "Gym",
    "photo-1534438327276-14e5300c3a48",
    [
      ["Warm-up Walk", 1, "5 min", "None",
       "Begin with a comfortable walking pace."],
      ["Brisk Walk or Jog", 1, "10 min", "None",
       "Increase your pace to a sustainable moderate intensity."],
      ["Incline Walk", 1, "10 min", "None",
       "Use a manageable incline and maintain good posture."],
      ["Cool-down Walk", 1, "5 min", "None",
       "Gradually reduce your speed until your breathing settles."]
    ]
  ),

  makeWorkout(
    13, "Bodyweight HIIT", "HIIT",
    "25 min", "Advanced", "Home",
    "photo-1518611012118-696072aa579a",
    [
      ["Burpees", 4, "30 sec", "30 sec",
       "Move from standing to plank and return with control."],
      ["Squat Jumps", 4, "30 sec", "30 sec",
       "Jump gently from a squat and land with soft knees."],
      ["Mountain Climbers", 4, "30 sec", "30 sec",
       "Alternate knee drives from a stable plank."],
      ["Skater Steps", 4, "30 sec", "30 sec",
       "Move side to side while maintaining balance."]
    ]
  ),

  makeWorkout(
    14, "Standing Core", "Core",
    "15 min", "Beginner", "Home",
    "photo-1571019613454-1cb2f99b2d8b",
    [
      ["Standing Knee Crunches", 3, "12 each side", "30 sec",
       "Bring one knee toward your torso while engaging your core."],
      ["Standing Side Crunches", 3, "12 each side", "30 sec",
       "Bring your elbow and knee toward each other."],
      ["Standing Torso Rotations", 3, "15 reps", "30 sec",
       "Rotate gently through your upper body."],
      ["Standing Bird Dogs", 3, "10 each side", "30 sec",
       "Extend opposite arms and legs while maintaining balance."]
    ]
  ),

  makeWorkout(
    15, "Advanced Core Circuit", "Core",
    "20 min", "Advanced", "Home",
    "photo-1571019613454-1cb2f99b2d8b",
    [
      ["Side Planks", 3, "40 sec each side", "30 sec",
       "Support your body on one forearm and keep your hips lifted."],
      ["Reverse Crunches", 3, "15 reps", "30 sec",
       "Curl your hips upward without using momentum."],
      ["Plank Shoulder Taps", 3, "20 reps", "30 sec",
       "Alternate tapping your shoulders while keeping your hips stable."],
      ["Hollow Body Hold", 3, "20 sec", "30 sec",
       "Engage your core and keep your lower back supported."]
    ]
  ),

  makeWorkout(
    16, "Morning Yoga Flow", "Flexibility",
    "20 min", "Beginner", "Home",
    "photo-1599901860904-17e6ed7083a0",
    [
      ["Mountain Pose", 2, "30 sec", "15 sec",
       "Stand tall and breathe slowly."],
      ["Downward Dog", 2, "30 sec", "15 sec",
       "Lift your hips upward and lengthen your spine."],
      ["Low Lunge", 2, "30 sec each side", "15 sec",
       "Step one foot forward and gently stretch your hips."],
      ["Seated Forward Fold", 2, "30 sec", "15 sec",
       "Hinge forward gently without forcing the stretch."],
      ["Relaxation Pose", 1, "3 min", "None",
       "Lie comfortably and focus on slow breathing."]
    ]
  ),

  makeWorkout(
    17, "Full Body Recovery", "Mobility",
    "20 min", "Beginner", "Home",
    "photo-1599901860904-17e6ed7083a0",
    [
      ["Shoulder Circles", 2, "15 reps", "15 sec",
       "Rotate your shoulders gently in both directions."],
      ["Hip Circles", 2, "10 each side", "15 sec",
       "Move your hips through a comfortable circular motion."],
      ["Ankle Rotations", 2, "10 each side", "15 sec",
       "Rotate each ankle slowly."],
      ["Hamstring Stretch", 2, "30 sec each leg", "15 sec",
       "Gently stretch the back of each thigh."],
      ["Deep Breathing", 1, "3 min", "None",
       "Relax your shoulders and breathe slowly."]
    ]
  ),

  makeWorkout(
    18, "Dumbbell Home Strength", "Strength",
    "30 min", "Intermediate", "Home",
    "photo-1581009146145-b5ef050c2e1e",
    [
      ["Dumbbell Squats", 3, "12 reps", "60 sec",
       "Hold dumbbells at your sides and lower into a squat."],
      ["Dumbbell Floor Press", 3, "12 reps", "60 sec",
       "Lie on the floor and press the dumbbells upward."],
      ["Bent Over Rows", 3, "12 reps", "60 sec",
       "Hinge forward and pull dumbbells toward your waist."],
      ["Dumbbell Reverse Lunges", 3, "10 each leg", "60 sec",
       "Step backward while holding light dumbbells."],
      ["Dumbbell Curls", 3, "12 reps", "45 sec",
       "Curl the weights upward without swinging your body."]
    ]
  )
];


const makeMeal = (
  id, name, type, cal, protein, carbs, fat,
  goal, diet, time, image, ingredients, steps
) => ({
  id,
  name,
  type,
  cal,
  protein,
  carbs,
  fat,
  goals: [goal],
  diet,
  time,
  servings: 1,
  img: `/images/meals/${id}.jpg`,
  ingredients,
  steps
});

export const meals = [

  // =====================================
  // FAT LOSS MEALS
  // =====================================

  makeMeal(
    1, "Greek Yogurt Berry Bowl", "Breakfast",
    340, 28, 38, 8,
    "fat_loss", "Vegetarian", "5 min",
    "photo-1488477181946-6428a0291777",
    [
      "1 cup plain Greek yogurt",
      "1/2 cup mixed berries",
      "1/4 cup granola",
      "1 tsp chia seeds",
      "1 tsp honey"
    ],
    [
      "Add Greek yogurt to a serving bowl.",
      "Wash and add the mixed berries.",
      "Sprinkle granola and chia seeds on top.",
      "Drizzle with honey and serve."
    ]
  ),

  makeMeal(
    2, "Chicken Power Salad", "Lunch",
    410, 42, 28, 14,
    "fat_loss", "Non-Vegetarian", "20 min",
    "photo-1540420773420-3366772f4999",
    [
      "120g chicken breast",
      "2 cups mixed greens",
      "1/2 cucumber",
      "1/2 cup cherry tomatoes",
      "1/3 cup cooked quinoa",
      "2 tsp olive oil",
      "1 tbsp lemon juice",
      "Salt and pepper"
    ],
    [
      "Season the chicken with salt and pepper.",
      "Grill until the internal temperature reaches 165°F.",
      "Chop the vegetables and add to a bowl.",
      "Add cooked quinoa and sliced chicken.",
      "Dress with olive oil and lemon juice."
    ]
  ),

  makeMeal(
    6, "Turkey Veggie Wrap", "Lunch",
    430, 35, 44, 13,
    "fat_loss", "Non-Vegetarian", "10 min",
    "photo-1626700051175-6818013e1d4f",
    [
      "1 large whole wheat tortilla",
      "120g sliced cooked turkey breast",
      "1/4 avocado",
      "1/2 cup lettuce",
      "1/4 cup shredded carrots",
      "2 tbsp Greek yogurt"
    ],
    [
      "Warm the tortilla in a skillet.",
      "Spread Greek yogurt over the tortilla.",
      "Layer turkey, avocado and vegetables.",
      "Fold the sides and roll tightly.",
      "Slice in half and serve."
    ]
  ),

  makeMeal(
    7, "Moong Dal Chilla", "Breakfast",
    310, 19, 43, 7,
    "fat_loss", "Vegetarian", "25 min",
    "",
    [
      "1/2 cup dry yellow moong dal",
      "2 tbsp chopped onion",
      "1 green chili",
      "1/2 tsp cumin",
      "1 tsp oil",
      "Salt to taste",
      "Water as needed"
    ],
    [
      "Soak moong dal for at least 3 hours.",
      "Drain and blend with a little water.",
      "Mix in onion, chili, cumin and salt.",
      "Spread batter thinly on a heated skillet.",
      "Cook both sides until golden and serve."
    ]
  ),

  makeMeal(
    8, "Egg White Spinach Toast", "Breakfast",
    300, 28, 32, 7,
    "fat_loss", "Vegetarian", "10 min",
    "",
    [
      "5 egg whites",
      "2 slices whole grain bread",
      "1 cup spinach",
      "1 tsp olive oil",
      "Salt and black pepper"
    ],
    [
      "Toast the bread.",
      "Heat olive oil in a skillet.",
      "Sauté spinach until wilted.",
      "Add egg whites and scramble until fully cooked.",
      "Serve over toast."
    ]
  ),

  makeMeal(
    9, "Tofu Lettuce Cups", "Dinner",
    320, 23, 22, 16,
    "fat_loss", "Vegan", "20 min",
    "",
    [
      "150g firm tofu",
      "4 large lettuce leaves",
      "1/2 cup shredded carrots",
      "1/2 cup bell peppers",
      "1 tbsp soy sauce",
      "1 tsp sesame oil",
      "1 garlic clove"
    ],
    [
      "Drain and crumble the tofu.",
      "Heat sesame oil and sauté garlic.",
      "Add tofu and vegetables.",
      "Stir in soy sauce and cook for 7 minutes.",
      "Spoon the mixture into lettuce leaves."
    ]
  ),

  makeMeal(
    10, "Lemon Shrimp Quinoa", "Dinner",
    390, 35, 40, 10,
    "fat_loss", "Non-Vegetarian", "25 min",
    "",
    [
      "150g peeled shrimp",
      "3/4 cup cooked quinoa",
      "1 cup broccoli",
      "2 tsp olive oil",
      "1 tbsp lemon juice",
      "1 garlic clove"
    ],
    [
      "Prepare quinoa according to package instructions.",
      "Steam broccoli until tender.",
      "Heat oil and sauté minced garlic.",
      "Add shrimp and cook until firm and opaque.",
      "Combine with quinoa, broccoli and lemon juice."
    ]
  ),

  makeMeal(
    11, "Masoor Dal Soup", "Dinner",
    300, 18, 44, 6,
    "fat_loss", "Vegan", "30 min",
    "",
    [
      "1/3 cup dry red lentils",
      "1 small tomato",
      "1/4 onion",
      "1 small carrot",
      "1/2 tsp turmeric",
      "1 tsp olive oil",
      "2 cups water",
      "Salt and cumin"
    ],
    [
      "Rinse the lentils thoroughly.",
      "Sauté onion, carrot and spices in oil.",
      "Add chopped tomato, lentils and water.",
      "Simmer for 20 minutes until soft.",
      "Season and serve warm."
    ]
  ),

  makeMeal(
    12, "Cottage Cheese Apple Bowl", "Snack",
    240, 25, 28, 4,
    "fat_loss", "Vegetarian", "5 min",
    "",
    [
      "1 cup low-fat cottage cheese",
      "1 small apple",
      "1/4 tsp cinnamon"
    ],
    [
      "Add cottage cheese to a bowl.",
      "Chop the apple into small pieces.",
      "Mix together and sprinkle with cinnamon."
    ]
  ),

  makeMeal(
    13, "Crispy Roasted Chickpeas", "Snack",
    220, 10, 32, 6,
    "fat_loss", "Vegan", "30 min",
    "",
    [
      "3/4 cup cooked chickpeas",
      "1 tsp olive oil",
      "1/2 tsp paprika",
      "1/4 tsp cumin",
      "Salt to taste"
    ],
    [
      "Preheat the oven to 400°F.",
      "Drain and thoroughly dry the chickpeas.",
      "Toss with olive oil and spices.",
      "Roast for 20–25 minutes until crispy.",
      "Allow to cool before serving."
    ]
  ),

  // =====================================
  // MUSCLE GAIN MEALS
  // =====================================

  makeMeal(
    3, "Protein Oatmeal", "Breakfast",
    510, 32, 65, 14,
    "muscle_gain", "Vegetarian", "10 min",
    "photo-1517673132405-a56a62b18caf",
    [
      "1/2 cup rolled oats",
      "1 cup milk",
      "1/2 scoop protein powder",
      "1 banana",
      "1 tbsp peanut butter"
    ],
    [
      "Cook oats in milk for 5 minutes.",
      "Remove from heat and stir in protein powder.",
      "Slice banana over the oatmeal.",
      "Top with peanut butter and serve."
    ]
  ),

  makeMeal(
    4, "Chicken Rice Bowl", "Lunch",
    620, 48, 72, 16,
    "muscle_gain", "Non-Vegetarian", "30 min",
    "photo-1547592180-85f173990554",
    [
      "130g chicken breast",
      "1 1/4 cups cooked rice",
      "1 cup mixed vegetables",
      "2 tsp olive oil",
      "1 tbsp soy sauce",
      "Garlic and black pepper"
    ],
    [
      "Season chicken with garlic and pepper.",
      "Cook chicken until it reaches 165°F internally.",
      "Sauté vegetables in olive oil.",
      "Place cooked rice in a bowl.",
      "Add chicken, vegetables and soy sauce."
    ]
  ),

  makeMeal(
    5, "Salmon & Sweet Potato", "Dinner",
    650, 44, 58, 25,
    "muscle_gain", "Non-Vegetarian", "35 min",
    "photo-1467003909585-2f8a72700288",
    [
      "170g salmon fillet",
      "250g sweet potato",
      "1 cup broccoli",
      "1 tsp olive oil",
      "1 tbsp lemon juice",
      "Garlic, salt and pepper"
    ],
    [
      "Preheat the oven to 400°F.",
      "Cube sweet potato and toss with olive oil.",
      "Roast sweet potato for 25–30 minutes.",
      "Season salmon and bake until it reaches 145°F.",
      "Serve with steamed broccoli and lemon."
    ]
  ),

  makeMeal(
    14, "Paneer Protein Bowl", "Lunch",
    650, 35, 62, 30,
    "muscle_gain", "Vegetarian", "25 min",
    "",
    [
      "150g paneer",
      "3/4 cup cooked brown rice",
      "1 cup bell peppers and onions",
      "1 tsp olive oil",
      "1/2 tsp garam masala",
      "1/2 tsp turmeric",
      "Salt to taste"
    ],
    [
      "Cut paneer into cubes.",
      "Heat oil and sauté vegetables.",
      "Add paneer and spices.",
      "Cook until paneer is lightly golden.",
      "Serve over cooked brown rice."
    ]
  ),

  makeMeal(
    15, "Peanut Butter Banana Smoothie", "Snack",
    540, 36, 59, 18,
    "muscle_gain", "Vegetarian", "5 min",
    "",
    [
      "1 banana",
      "1 cup milk",
      "1 scoop protein powder",
      "1 tbsp peanut butter",
      "2 tbsp rolled oats",
      "Ice cubes"
    ],
    [
      "Add all ingredients to a blender.",
      "Blend until smooth and creamy.",
      "Add water if needed to adjust consistency.",
      "Pour into a glass and serve."
    ]
  ),

  makeMeal(
    16, "Egg Avocado Burrito", "Breakfast",
    590, 32, 50, 30,
    "muscle_gain", "Vegetarian", "15 min",
    "",
    [
      "3 eggs",
      "1 large whole wheat tortilla",
      "1/4 avocado",
      "1/4 cup black beans",
      "2 tbsp shredded cheese",
      "2 tbsp salsa"
    ],
    [
      "Scramble eggs until fully cooked.",
      "Warm the tortilla.",
      "Add eggs, beans, avocado and cheese.",
      "Top with salsa and roll tightly.",
      "Toast the burrito lightly in a skillet."
    ]
  ),

  makeMeal(
    17, "High Protein Beef Pasta", "Dinner",
    700, 49, 78, 22,
    "muscle_gain", "Non-Vegetarian", "30 min",
    "",
    [
      "150g lean ground beef",
      "90g dry whole wheat pasta",
      "1/2 cup tomato sauce",
      "1 garlic clove",
      "1 tsp olive oil",
      "1 tbsp Parmesan cheese",
      "Italian seasoning"
    ],
    [
      "Cook pasta according to package instructions.",
      "Heat oil and sauté garlic.",
      "Cook ground beef to an internal temperature of 160°F.",
      "Add tomato sauce and seasoning.",
      "Combine with pasta and top with Parmesan."
    ]
  ),

  makeMeal(
    18, "Chana Masala Rice Bowl", "Lunch",
    650, 24, 108, 15,
    "muscle_gain", "Vegan", "30 min",
    "",
    [
      "1 cup cooked chickpeas",
      "1 cup cooked basmati rice",
      "1 small tomato",
      "1/2 onion",
      "2 tsp oil",
      "1 tsp chana masala",
      "1/2 tsp cumin"
    ],
    [
      "Heat oil and sauté onion and cumin.",
      "Add chopped tomato and chana masala.",
      "Cook until tomatoes soften.",
      "Add chickpeas and a little water.",
      "Simmer for 10 minutes and serve over rice."
    ]
  ),

  makeMeal(
    19, "Chicken Pesto Sandwich", "Lunch",
    580, 45, 48, 23,
    "muscle_gain", "Non-Vegetarian", "15 min",
    "",
    [
      "120g cooked chicken breast",
      "2 large slices whole grain bread",
      "1 tbsp pesto",
      "30g mozzarella",
      "1/2 tomato",
      "Fresh spinach"
    ],
    [
      "Toast the bread lightly.",
      "Spread pesto over the bread.",
      "Layer cooked chicken, mozzarella and tomato.",
      "Add spinach and close the sandwich.",
      "Grill until the cheese melts."
    ]
  ),

  makeMeal(
    20, "Chocolate Overnight Oats", "Breakfast",
    550, 38, 65, 16,
    "muscle_gain", "Vegetarian", "5 min + chilling",
    "",
    [
      "1/2 cup rolled oats",
      "3/4 cup milk",
      "1 scoop chocolate protein powder",
      "1 tbsp chia seeds",
      "1/2 banana",
      "1 tbsp peanut butter"
    ],
    [
      "Combine oats, milk and protein powder in a jar.",
      "Stir in chia seeds and peanut butter.",
      "Cover and refrigerate overnight.",
      "Top with sliced banana before serving."
    ]
  ),

  // =====================================
  // MAINTENANCE MEALS
  // =====================================

  makeMeal(
    21, "Avocado Egg Toast", "Breakfast",
    430, 22, 38, 22,
    "maintenance", "Vegetarian", "10 min",
    "",
    [
      "2 eggs",
      "2 slices whole grain bread",
      "1/2 small avocado",
      "1 tsp lemon juice",
      "Chili flakes",
      "Salt and pepper"
    ],
    [
      "Toast the bread.",
      "Mash avocado with lemon juice and salt.",
      "Cook eggs until whites and yolks are firm.",
      "Spread avocado over toast.",
      "Top with eggs and chili flakes."
    ]
  ),

  makeMeal(
    22, "Salmon Quinoa Bowl", "Dinner",
    520, 36, 44, 22,
    "maintenance", "Non-Vegetarian", "25 min",
    "",
    [
      "120g salmon",
      "3/4 cup cooked quinoa",
      "1/2 cucumber",
      "1 cup spinach",
      "2 tsp olive oil",
      "1 tbsp lemon juice"
    ],
    [
      "Season salmon with salt and pepper.",
      "Bake or pan-cook until it reaches 145°F.",
      "Place quinoa and spinach in a bowl.",
      "Add sliced cucumber and cooked salmon.",
      "Drizzle with olive oil and lemon juice."
    ]
  ),

  makeMeal(
    23, "Vegetable Poha", "Breakfast",
    350, 9, 56, 10,
    "maintenance", "Vegan", "20 min",
    "",
    [
      "3/4 cup dry flattened rice",
      "1/4 cup peas",
      "1/4 onion",
      "1 tbsp peanuts",
      "1 tsp oil",
      "1/2 tsp mustard seeds",
      "1/4 tsp turmeric",
      "Lemon juice"
    ],
    [
      "Rinse poha and allow it to soften.",
      "Heat oil and add mustard seeds.",
      "Add onion, peanuts and peas.",
      "Mix in turmeric and softened poha.",
      "Cook for 3–5 minutes and add lemon juice."
    ]
  ),

  makeMeal(
    24, "Hummus Veggie Sandwich", "Lunch",
    390, 14, 52, 14,
    "maintenance", "Vegan", "10 min",
    "",
    [
      "2 slices whole grain bread",
      "1/4 cup hummus",
      "1/4 avocado",
      "1/2 cucumber",
      "1/2 tomato",
      "Fresh spinach"
    ],
    [
      "Toast the bread if desired.",
      "Spread hummus over both slices.",
      "Add sliced avocado, cucumber and tomato.",
      "Layer spinach and close the sandwich."
    ]
  ),

  makeMeal(
    25, "Rajma Rice Bowl", "Lunch",
    510, 19, 87, 10,
    "maintenance", "Vegan", "25 min",
    "",
    [
      "3/4 cup cooked kidney beans",
      "3/4 cup cooked basmati rice",
      "1 tomato",
      "1/2 onion",
      "2 tsp oil",
      "1/2 tsp cumin",
      "1/2 tsp garam masala"
    ],
    [
      "Heat oil and sauté cumin and onion.",
      "Add chopped tomato and spices.",
      "Add fully cooked kidney beans and water.",
      "Simmer for 10–15 minutes.",
      "Serve over warm basmati rice."
    ]
  ),

  makeMeal(
    26, "Chicken Fajita Bowl", "Dinner",
    490, 40, 48, 15,
    "maintenance", "Non-Vegetarian", "25 min",
    "",
    [
      "120g chicken breast",
      "1/2 cup cooked rice",
      "1 cup sliced bell peppers",
      "1/2 onion",
      "1/4 avocado",
      "1 tsp olive oil",
      "1 tsp fajita seasoning"
    ],
    [
      "Slice chicken and season with fajita spices.",
      "Cook chicken in oil until it reaches 165°F.",
      "Sauté peppers and onions.",
      "Place rice in a serving bowl.",
      "Add chicken, vegetables and avocado."
    ]
  ),

  makeMeal(
    27, "Caprese Pasta", "Dinner",
    480, 20, 61, 17,
    "maintenance", "Vegetarian", "20 min",
    "",
    [
      "75g dry whole wheat pasta",
      "60g fresh mozzarella",
      "1 cup cherry tomatoes",
      "1 tsp olive oil",
      "Fresh basil",
      "1 tsp balsamic vinegar"
    ],
    [
      "Cook pasta according to package instructions.",
      "Halve tomatoes and chop mozzarella.",
      "Drain pasta and toss with olive oil.",
      "Add tomatoes, mozzarella and basil.",
      "Finish with balsamic vinegar."
    ]
  ),

  makeMeal(
    28, "Banana Almond Toast", "Snack",
    300, 9, 43, 12,
    "maintenance", "Vegan", "5 min",
    "",
    [
      "2 slices whole grain bread",
      "1 tbsp almond butter",
      "1/2 banana",
      "1/4 tsp cinnamon"
    ],
    [
      "Toast the bread.",
      "Spread almond butter evenly.",
      "Top with sliced banana.",
      "Sprinkle cinnamon and serve."
    ]
  ),

  makeMeal(
    29, "Berry Kefir Smoothie", "Snack",
    290, 15, 42, 7,
    "maintenance", "Vegetarian", "5 min",
    "",
    [
      "1 cup plain kefir",
      "1/2 cup mixed berries",
      "1/2 banana",
      "1 tbsp chia seeds",
      "Ice cubes"
    ],
    [
      "Add kefir and fruit to a blender.",
      "Add chia seeds and ice.",
      "Blend until smooth.",
      "Pour into a glass and serve."
    ]
  ),

  makeMeal(
    30, "Trail Mix Yogurt Bowl", "Snack",
    350, 25, 30, 15,
    "maintenance", "Vegetarian", "5 min",
    "",
    [
      "1 cup plain Greek yogurt",
      "1 tbsp almonds",
      "1 tbsp walnuts",
      "1 tbsp raisins",
      "1 tsp honey"
    ],
    [
      "Place Greek yogurt in a bowl.",
      "Roughly chop almonds and walnuts.",
      "Add nuts and raisins to the yogurt.",
      "Drizzle with honey and serve."
    ]
  )
];
