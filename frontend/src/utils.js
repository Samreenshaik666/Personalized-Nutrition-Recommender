// DYNAMIC MEAL AND DIET GENERATORS

// Generate personalized meals based on user profile
export const generateMeals = (profile) => {
  const { goal, dietary, chronicDisease } = profile;

  const mealBases = {
    vegetarian: {
      protein: ['paneer', 'tofu', 'dal', 'chickpeas', 'beans', 'lentils'],
      breakfast: ['dosa', 'idli', 'oats', 'Greek yogurt', 'eggs', 'smoothie bowl'],
      lunch: ['vegetable biryani', 'dal with rice', 'chickpea curry', 'lentil soup'],
      dinner: ['khichdi', 'vegetable khichdi', 'dal makhani', 'vegetable stir-fry'],
      snacks: ['nuts', 'yogurt', 'fruit', 'seeds']
    },
    vegan: {
      protein: ['tofu', 'tempeh', 'beans', 'lentils', 'nuts', 'seeds'],
      breakfast: ['oats with nuts', 'smoothie bowl', 'toast with nut butter', 'fruit'],
      lunch: ['lentil curry', 'bean salad', 'tofu stir-fry', 'Buddha bowl'],
      dinner: ['vegetable curry', 'tofu dish', 'bean curry', 'quinoa bowl'],
      snacks: ['nuts', 'seeds', 'fruit', 'hummus']
    },
    nonVegetarian: {
      protein: ['chicken', 'fish', 'eggs', 'lean beef', 'turkey'],
      breakfast: ['eggs with toast', 'oatmeal', 'smoothie', 'paratha'],
      lunch: ['grilled chicken with quinoa', 'fish with rice', 'turkey wrap', 'tuna salad'],
      dinner: ['baked salmon', 'lean beef steak', 'grilled chicken', 'roasted fish'],
      snacks: ['eggs', 'nuts', 'yogurt', 'fruit']
    }
  };

  const dietType = dietary === 'Vegetarian' ? 'vegetarian' : dietary === 'Vegan' ? 'vegan' : 'nonVegetarian';
  const base = mealBases[dietType];

  let breakfast, lunch, dinner, snacks;

  // Weight loss: lighter, higher protein
  if (goal === 'Weight Loss') {
    breakfast = `${base.breakfast[0]} with ${base.protein[0]}`;
    lunch = `${base.lunch[0]} with vegetables`;
    dinner = `${base.dinner[0]} with leafy greens`;
    snacks = base.snacks[0];
  }
  // Weight gain: calorie-dense, healthy carbs
  else if (goal === 'Weight Gain') {
    breakfast = `${base.breakfast[1]} with nuts and honey`;
    lunch = `${base.lunch[1]} with healthy fats`;
    dinner = `${base.dinner[1]} with whole grains`;
    snacks = `${base.snacks[0]} with dates`;
  }
  // Maintenance: balanced
  else {
    breakfast = base.breakfast[Math.floor(Math.random() * base.breakfast.length)];
    lunch = base.lunch[Math.floor(Math.random() * base.lunch.length)];
    dinner = base.dinner[Math.floor(Math.random() * base.dinner.length)];
    snacks = base.snacks[Math.floor(Math.random() * base.snacks.length)];
  }

  // Adjust for chronic disease
  if (chronicDisease === 'Hypertension') {
    const modifications = ' (low-salt, no fried)';
    breakfast += modifications;
    lunch += modifications;
    dinner += modifications;
  } else if (chronicDisease === 'Diabetes') {
    const modifications = ' (low-sugar, high fiber)';
    breakfast += modifications;
    lunch += modifications;
    dinner += modifications;
  } else if (chronicDisease === 'Heart Disease') {
    const modifications = ' (low-saturated fat, heart-healthy)';
    breakfast += modifications;
    lunch += modifications;
    dinner += modifications;
  }

  return { breakfast, lunch, dinner, snacks };
};

// Generate foods to eat and avoid based on profile
export const generateFoods = (profile) => {
  const { goal, chronicDisease, dietary, exercise } = profile;

  let foodsToEat = ['Vegetables', 'Fruits', 'Whole Grains', 'Yogurt', 'Nuts'];
  let foodsToAvoid = ['Fast Food', 'Sugary Drinks', 'Fried Foods', 'Processed Snacks'];

  // Add protein based on exercise
  if (exercise >= 3) {
    foodsToEat = ['Chicken', 'Fish', 'Eggs', 'Protein-rich Grains', ...foodsToEat];
  }

  // Goal-specific foods
  if (goal === 'Weight Loss') {
    foodsToEat = ['Leafy Greens', 'Lean Proteins', 'High-Fiber Foods', ...foodsToEat];
    foodsToAvoid = [...foodsToAvoid, 'Calorie-Dense Foods', 'Oil/Ghee'];
  } else if (goal === 'Weight Gain') {
    foodsToEat = ['Nuts & Seeds', 'Whole Milk Products', 'Healthy Oils', 'Avocado', ...foodsToEat];
    foodsToAvoid = ['Low-Calorie Foods', 'Hard-to-Digest Foods'];
  }

  // Disease-specific foods
  if (chronicDisease === 'Hypertension') {
    foodsToEat = ['Low-Sodium Foods', 'Potassium-Rich Foods', 'Fresh Vegetables', ...foodsToEat];
    foodsToAvoid = [...foodsToAvoid, 'Pickles', 'Canned Foods', 'Salt', 'Processed Meat'];
  } else if (chronicDisease === 'Diabetes') {
    foodsToEat = ['High-Fiber Foods', 'Low GI Foods', 'Bitter Gourd', 'Leafy Greens', ...foodsToEat];
    foodsToAvoid = [...foodsToAvoid, 'Refined Carbs', 'Sugary Foods', 'Sweets'];
  } else if (chronicDisease === 'Heart Disease') {
    foodsToEat = ['Fatty Fish', 'Olive Oil', 'Nuts', 'Whole Grains', ...foodsToEat];
    foodsToAvoid = [...foodsToAvoid, 'Saturated Fats', 'Trans Fats', 'Red Meat'];
  }

  // Dietary habit adjustments
  if (dietary === 'Vegetarian') {
    foodsToEat = foodsToEat.filter(f => !f.includes('Fish') && !f.includes('Chicken') && !f.includes('Meat'));
    foodsToEat = ['Paneer', 'Dal', 'Legumes', 'Plant Proteins', ...foodsToEat];
  } else if (dietary === 'Vegan') {
    foodsToEat = foodsToEat.filter(f => !f.includes('Milk') && !f.includes('Eggs') && !f.includes('Fish'));
    foodsToEat = ['Tofu', 'Tempeh', 'Plant Proteins', 'Nuts & Seeds', ...foodsToEat];
  }

  return { foodsToEat: [...new Set(foodsToEat)], foodsToAvoid: [...new Set(foodsToAvoid)] };
};

// Generate personal 7-day weekly meal plan
export const generateWeeklyPlan = (profile) => {
  const { goal, dietary } = profile;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const basePlans = {
    weightLoss: [
      { breakfast: 'Egg white omelet with vegetables', lunch: 'Grilled chicken breast with green salad', dinner: 'Baked fish with steamed broccoli' },
      { breakfast: 'Oatmeal with berries and yogurt', lunch: 'Turkey wrap with hummus', dinner: 'Lean beef with brown rice and carrots' },
      { breakfast: 'Smoothie bowl with fruits', lunch: 'Grilled fish with mixed vegetables', dinner: 'Chicken stir-fry with brown rice' },
      { breakfast: 'Greek yogurt with granola (small portion)', lunch: 'Tuna salad with olive oil', dinner: 'Grilled salmon with sweet potato' },
      { breakfast: 'Whole grain toast with almond butter', lunch: 'Chicken with quinoa salad', dinner: 'Baked cod with steamed vegetables' },
      { breakfast: 'Vegetable and egg scramble', lunch: 'Lentil soup with whole wheat bread', dinner: 'Turkey meatballs with zucchini noodles' },
      { breakfast: 'Chia seed pudding with fruits', lunch: 'Chickpea salad with feta', dinner: 'Grilled chicken with roasted vegetables' }
    ],
    weightGain: [
      { breakfast: 'Oatmeal with nuts, honey and milk', lunch: 'Chicken biryani with yogurt', dinner: 'Paneer butter masala with naan' },
      { breakfast: 'Smoothie with protein powder, banana and nut butter', lunch: 'Lamb kebab with rice and nuts', dinner: 'Dal makhani with ghee and rice' },
      { breakfast: 'Pancakes with honey and almonds', lunch: 'Fish curry with coconut milk and rice', dinner: 'Chicken tikka with garlic naan' },
      { breakfast: 'Paratha with ghee and curd', lunch: 'Mutton biryani with almonds', dinner: 'Butter chicken with rice' },
      { breakfast: 'Whole milk with almonds and dates', lunch: 'Paneer tikka with rice and nuts', dinner: 'Shrimp curry with coconut milk' },
      { breakfast: 'French toast with nuts and honey', lunch: 'Chicken haleem with bread', dinner: 'Vegetable biryani with paneer' },
      { breakfast: 'Milkshake with oats, nuts and banana', lunch: 'Fish biryani with yogurt', dinner: 'Dal with ghee and whole grain rice' }
    ],
    maintenance: [
      { breakfast: 'Oatmeal with berries', lunch: 'Grilled chicken with quinoa', dinner: 'Baked salmon with sweet potato' },
      { breakfast: 'Eggs with whole wheat toast', lunch: 'Turkey wrap with hummus', dinner: 'Lean beef with brown rice' },
      { breakfast: 'Smoothie bowl', lunch: 'Grilled fish with vegetables', dinner: 'Chicken stir-fry' },
      { breakfast: 'Greek yogurt with granola', lunch: 'Tuna salad', dinner: 'Lamb kebabs with pita' },
      { breakfast: 'Avocado toast', lunch: 'Chicken with pasta', dinner: 'Baked cod' },
      { breakfast: 'Paneer paratha', lunch: 'Vegetable biryani', dinner: 'Dal makhani with rice' },
      { breakfast: 'Idli with sambar', lunch: 'Chickpea curry', dinner: 'Vegetable khichdi' }
    ],
    vegetarian: [
      { breakfast: 'Dosa with sambar', lunch: 'Dal with brown rice', dinner: 'Vegetable curry with whole wheat roti' },
      { breakfast: 'Idli with chutney', lunch: 'Chickpea salad', dinner: 'Paneer tikka with rice' },
      { breakfast: 'Overnight oats with nuts', lunch: 'Lentil soup with salad', dinner: 'Tofu stir-fry with brown rice' },
      { breakfast: 'Vegetable paratha', lunch: 'Bean curry with rice', dinner: 'Vegetable biryani' },
      { breakfast: 'Smoothie bowl with seeds', lunch: 'Paneer fried rice', dinner: 'Mixed vegetable curry' },
      { breakfast: 'Poha with peanuts', lunch: 'Chickpea and spinach curry', dinner: 'Dal with quinoa' },
      { breakfast: 'Upma with vegetables', lunch: 'Sprout salad with paneer', dinner: 'Vegetable khichdi' }
    ]
  };

  let selectedPlan = basePlans.maintenance;
  if (goal === 'Weight Loss') selectedPlan = basePlans.weightLoss;
  else if (goal === 'Weight Gain') selectedPlan = basePlans.weightGain;
  else if (dietary === 'Vegetarian' || dietary === 'Vegan') selectedPlan = basePlans.vegetarian;

  const weeklyPlan = {};
  days.forEach((day, idx) => {
    weeklyPlan[day] = selectedPlan[idx % selectedPlan.length];
  });

  return weeklyPlan;
};

// Generate 4-week progressive plan
export const generateFourWeekPlan = (profile) => {
  const { goal } = profile;

  if (goal === 'Weight Loss') {
    return [
      { week: 'Week 1', focus: '🔥 Fat Loss Kickoff', target: '-500 cal/day', suggestion: 'Focus on lean proteins and vegetables, eliminate sugary drinks' },
      { week: 'Week 2', focus: '💪 Protein Boost', target: '-500 cal/day', suggestion: 'Increase protein to 40% of calories, add strength training support' },
      { week: 'Week 3', focus: '🌿 Clean Carbs', target: '-400 cal/day', suggestion: 'Switch to complex carbs, increase fiber intake for satiety' },
      { week: 'Week 4', focus: '⚡ Steady Loss', target: '-400 cal/day', suggestion: 'Maintain momentum, introduce healthy fats for hormone balance' }
    ];
  } else if (goal === 'Weight Gain') {
    return [
      { week: 'Week 1', focus: '🍽️ Calorie Surplus Start', target: '+300 cal/day', suggestion: 'Introduce extra meals: mid-morning snack and evening snack' },
      { week: 'Week 2', focus: '💪 Protein Loading', target: '+400 cal/day', suggestion: 'Increase protein to build muscle, add nuts and seeds to meals' },
      { week: 'Week 3', focus: '🥜 Healthy Fats', target: '+400 cal/day', suggestion: 'Include avocado, olive oil, and full-fat dairy products' },
      { week: 'Week 4', focus: '🎯 Strength Building', target: '+400 cal/day', suggestion: 'Combine high calories with strength training for muscle gains' }
    ];
  } else {
    return [
      { week: 'Week 1', focus: '⚖️ Balance Foundation', target: 'Maintenance', suggestion: 'Establish baseline healthy eating patterns with balanced meals' },
      { week: 'Week 2', focus: '💚 Nutrient Optimization', target: 'Maintenance', suggestion: 'Focus on micronutrients and food variety for optimal health' },
      { week: 'Week 3', focus: '🏃 Activity Sync', target: 'Maintenance', suggestion: 'Align nutrition with exercise routine for energy and recovery' },
      { week: 'Week 4', focus: '✨ Sustainability', target: 'Maintenance', suggestion: 'Build sustainable habits that can last long-term' }
    ];
  }
};

// Generate personalized reminders
export const generateReminders = (profile) => {
  const { goal, exercise, chronicDisease } = profile;
  const baseReminders = ['08:00', '12:00', '16:00', '20:00'];

  if (goal === 'Weight Loss') {
    return ['07:00', '10:00', '12:00', '15:00', '18:00', '21:00'];
  } else if (goal === 'Weight Gain') {
    return ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
  } else if (exercise >= 5) {
    return ['07:00', '09:00', '12:00', '15:00', '18:00', '21:00'];
  } else if (chronicDisease === 'Diabetes') {
    return ['07:00', '10:00', '13:00', '15:00', '18:00', '20:00'];
  }

  return baseReminders;
};

// Build user profile object from form data
export const buildProfile = (formData, metrics) => {
  return {
    age: parseInt(formData.age),
    gender: formData.gender,
    height: parseFloat(formData.height),
    weight: parseFloat(formData.weight),
    chronicDisease: formData.disease,
    exerciseFrequency: parseInt(formData.exercise),
    dietaryHabits: formData.dietary,
    BMI: metrics.bmi,
    goal: metrics.goal,
    planType: metrics.dietPlan
  };
};
