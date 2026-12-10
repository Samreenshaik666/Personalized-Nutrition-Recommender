import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { generateMeals, generateFoods, generateWeeklyPlan, generateFourWeekPlan, generateReminders, buildProfile } from './utils';

// ─── FLOATING ICONS ──────────────────────────────────────────────────────────
const FloatingIcons = () => {
  const icons = ["🧬", "🥗", "🍎", "🌿", "💚"];
  return (
    <div className="floating-icons">
      {icons.map((icon, idx) => (
        <span key={idx} className={`float-icon icon-${idx}`}>{icon}</span>
      ))}
    </div>
  );
};

// ─── MEDICAL REPORT ANALYZER ─────────────────────────────────────────────────
const analyzeMedicalReport = (text) => {
  const t = text.toLowerCase();

  // Detect conditions from report text
  const conditions = [];
  const findings = [];

  // Blood Sugar / Diabetes
  const sugarMatch = t.match(/(?:fasting\s+)?(?:blood\s+)?(?:sugar|glucose)[^\d]*(\d+\.?\d*)/);
  if (sugarMatch) {
    const val = parseFloat(sugarMatch[1]);
    if (val > 126) { conditions.push('Diabetes'); findings.push({ label: `Blood Sugar: ${val} mg/dL`, status: 'danger' }); }
    else if (val > 100) { conditions.push('Pre-Diabetes'); findings.push({ label: `Blood Sugar: ${val} mg/dL`, status: 'warning' }); }
    else { findings.push({ label: `Blood Sugar: ${val} mg/dL`, status: 'ok' }); }
  }

  // Cholesterol
  const cholMatch = t.match(/(?:total\s+)?cholesterol[^\d]*(\d+\.?\d*)/);
  if (cholMatch) {
    const val = parseFloat(cholMatch[1]);
    if (val > 240) { conditions.push('High Cholesterol'); findings.push({ label: `Cholesterol: ${val} mg/dL`, status: 'danger' }); }
    else if (val > 200) { findings.push({ label: `Cholesterol: ${val} mg/dL`, status: 'warning' }); }
    else { findings.push({ label: `Cholesterol: ${val} mg/dL`, status: 'ok' }); }
  }

  // Blood Pressure
  const bpMatch = t.match(/(?:blood\s+pressure|bp)[^\d]*(\d{2,3})\s*\/\s*(\d{2,3})/);
  if (bpMatch) {
    const sys = parseInt(bpMatch[1]), dia = parseInt(bpMatch[2]);
    if (sys > 140 || dia > 90) { conditions.push('Hypertension'); findings.push({ label: `BP: ${sys}/${dia} mmHg`, status: 'danger' }); }
    else if (sys > 120 || dia > 80) { findings.push({ label: `BP: ${sys}/${dia} mmHg`, status: 'warning' }); }
    else { findings.push({ label: `BP: ${sys}/${dia} mmHg`, status: 'ok' }); }
  }

  // Hemoglobin / Anemia
  const hbMatch = t.match(/(?:hemoglobin|haemoglobin|hb)[^\d]*(\d+\.?\d*)/);
  if (hbMatch) {
    const val = parseFloat(hbMatch[1]);
    if (val < 10) { conditions.push('Severe Anemia'); findings.push({ label: `Hemoglobin: ${val} g/dL`, status: 'danger' }); }
    else if (val < 12) { conditions.push('Mild Anemia'); findings.push({ label: `Hemoglobin: ${val} g/dL`, status: 'warning' }); }
    else { findings.push({ label: `Hemoglobin: ${val} g/dL`, status: 'ok' }); }
  }

  // Uric Acid
  const uaMatch = t.match(/uric\s+acid[^\d]*(\d+\.?\d*)/);
  if (uaMatch) {
    const val = parseFloat(uaMatch[1]);
    if (val > 7) { conditions.push('High Uric Acid'); findings.push({ label: `Uric Acid: ${val} mg/dL`, status: 'danger' }); }
    else { findings.push({ label: `Uric Acid: ${val} mg/dL`, status: 'ok' }); }
  }

  // Thyroid TSH
  const tshMatch = t.match(/tsh[^\d]*(\d+\.?\d*)/);
  if (tshMatch) {
    const val = parseFloat(tshMatch[1]);
    if (val > 4.5) { conditions.push('Hypothyroidism'); findings.push({ label: `TSH: ${val} mIU/L`, status: 'danger' }); }
    else if (val < 0.5) { conditions.push('Hyperthyroidism'); findings.push({ label: `TSH: ${val} mIU/L`, status: 'warning' }); }
    else { findings.push({ label: `TSH: ${val} mIU/L`, status: 'ok' }); }
  }

  // Keyword detection as fallback
  if (t.includes('diabet')) conditions.push('Diabetes');
  if (t.includes('hypertens')) conditions.push('Hypertension');
  if (t.includes('anemi')) conditions.push('Anemia');
  if (t.includes('cholesterol') && t.includes('high')) conditions.push('High Cholesterol');
  if (t.includes('thyroid')) conditions.push('Thyroid Issues');
  if (t.includes('kidney') || t.includes('creatinine')) conditions.push('Kidney Concern');
  if (t.includes('liver') || t.includes('sgpt') || t.includes('sgot')) conditions.push('Liver Concern');
  if (t.includes('vitamin d') && (t.includes('deficien') || t.includes('low'))) conditions.push('Vitamin D Deficiency');
  if (t.includes('vitamin b12') && (t.includes('deficien') || t.includes('low'))) conditions.push('Vitamin B12 Deficiency');
  if (t.includes('iron deficien') || t.includes('ferritin')) conditions.push('Iron Deficiency');

  // Unique conditions
  const uniqueConditions = [...new Set(conditions)];

  // Generate food recommendations based on conditions
  const foodRecommendations = getFoodRecommendations(uniqueConditions);

  return { conditions: uniqueConditions, findings, foodRecommendations };
};

const getFoodRecommendations = (conditions) => {
  const defaultRec = {
    toEat: ['Fresh vegetables', 'Whole grains', 'Legumes & lentils', 'Fruits', 'Low-fat dairy', 'Nuts & seeds', 'Water (2.5L+)', 'Lean proteins'],
    toAvoid: ['Processed foods', 'Excess sugar', 'Junk food', 'Alcohol', 'Fried foods', 'Refined flour', 'Artificial additives'],
    tips: ['Eat small frequent meals', 'Stay well hydrated', 'Include fiber-rich foods', 'Exercise regularly']
  };

  if (conditions.length === 0) return defaultRec;

  const toEat = new Set();
  const toAvoid = new Set();
  const tips = new Set();

  conditions.forEach(cond => {
    switch(cond) {
      case 'Diabetes':
      case 'Pre-Diabetes':
        ['Bitter gourd (karela)', 'Fenugreek seeds', 'Barley', 'Brown rice', 'Oats', 'Leafy greens (spinach, methi)', 'Legumes & dal', 'Cinnamon water', 'Low-GI fruits (guava, berries)', 'Nuts in moderation'].forEach(f => toEat.add(f));
        ['White rice & bread', 'Sugary drinks & juices', 'Sweets & desserts', 'Potatoes & starchy vegs', 'Refined carbohydrates', 'Packaged snacks', 'Full-fat dairy'].forEach(f => toAvoid.add(f));
        ['Monitor carb intake at each meal', 'Eat every 3-4 hours to stabilize sugar', 'Walk 30 mins after major meals'].forEach(t => tips.add(t));
        break;
      case 'Hypertension':
        ['Bananas (potassium)', 'Beetroot', 'Flaxseeds', 'Oats', 'Berries', 'Low-fat dairy', 'Leafy greens', 'Garlic', 'Watermelon', 'Pomegranate juice'].forEach(f => toEat.add(f));
        ['High-salt foods & pickles', 'Processed & canned foods', 'Fried & fatty foods', 'Red meat', 'Caffeinated drinks', 'Alcohol', 'Bakery items'].forEach(f => toAvoid.add(f));
        ['Limit salt to <2.3g/day (1 tsp)', 'Practice deep breathing / yoga', 'Check BP daily at same time'].forEach(t => tips.add(t));
        break;
      case 'High Cholesterol':
        ['Oats & oat bran', 'Almonds & walnuts', 'Avocado', 'Olive oil', 'Fatty fish (salmon/mackerel)', 'Chia seeds', 'Flaxseeds', 'Beans & legumes', 'Garlic', 'Apples & citrus fruits'].forEach(f => toEat.add(f));
        ['Saturated fats (butter, ghee excess)', 'Trans fats (margarine)', 'Red & processed meat', 'Fried foods', 'Full-fat dairy', 'Baked goods', 'Coconut oil in excess'].forEach(f => toAvoid.add(f));
        ['Replace butter with olive oil', 'Eat fish twice a week', 'Include 25-30g fiber daily'].forEach(t => tips.add(t));
        break;
      case 'Anemia':
      case 'Severe Anemia':
      case 'Mild Anemia':
      case 'Iron Deficiency':
        ['Spinach & leafy greens', 'Pomegranate', 'Dates & raisins', 'Liver (once/week)', 'Lentils & beans', 'Tofu', 'Fortified cereals', 'Beetroot', 'Pumpkin seeds', 'Vitamin C foods (lemon, amla)'].forEach(f => toEat.add(f));
        ['Tea & coffee with meals (block iron)', 'Calcium supplements with iron', 'Calcium-rich foods during iron meals', 'Alcohol'].forEach(f => toAvoid.add(f));
        ['Take iron-rich foods with Vitamin C', 'Cook in iron vessels to boost iron', 'Get regular blood tests'].forEach(t => tips.add(t));
        break;
      case 'Hypothyroidism':
        ['Iodine-rich foods (seaweed, fish)', 'Selenium foods (brazil nuts, tuna)', 'Zinc-rich foods (pumpkin seeds, chickpeas)', 'Eggs', 'Cruciferous vegs (cooked, not raw)', 'Berries', 'Whole grains'].forEach(f => toEat.add(f));
        ['Raw cruciferous vegs (kale, broccoli, cabbage in excess)', 'Soy-based products in excess', 'Gluten (if sensitive)', 'Processed foods', 'High-sugar foods'].forEach(f => toAvoid.add(f));
        ['Take thyroid medication on empty stomach', 'Wait 1 hr before eating after medication', 'Exercise regularly to boost metabolism'].forEach(t => tips.add(t));
        break;
      case 'High Uric Acid':
        ['Cherries & berries', 'Low-fat dairy', 'Complex carbs', 'Vegetables (except asparagus)', 'Citrus fruits', 'Coffee in moderation', 'Tofu (in moderation)', 'Water (3L+)'].forEach(f => toEat.add(f));
        ['Red meat & organ meats', 'Seafood (sardines, anchovies)', 'Alcohol especially beer', 'High-fructose corn syrup', 'Sugary drinks', 'Yeast extracts', 'Pulses in excess'].forEach(f => toAvoid.add(f));
        ['Drink 3+ liters water daily', 'Avoid crash diets', 'Lose weight gradually if overweight'].forEach(t => tips.add(t));
        break;
      case 'Vitamin D Deficiency':
        ['Fortified milk & cereals', 'Egg yolks', 'Fatty fish (salmon, tuna)', 'Mushrooms (sun-exposed)', 'Fortified orange juice', 'Yogurt', 'Tofu (fortified)'].forEach(f => toEat.add(f));
        ['Avoid excessive sunscreen during brief morning sun exposure', 'Limit dark sodas', 'Minimize alcohol'].forEach(f => toAvoid.add(f));
        ['Get 15-20 mins of morning sunlight daily', 'Take Vitamin D3 supplement as prescribed', 'Pair with Vitamin K2 for absorption'].forEach(t => tips.add(t));
        break;
      case 'Vitamin B12 Deficiency':
        ['Eggs', 'Dairy (milk, curd, paneer)', 'Fortified cereals', 'Fish & shellfish', 'Meat (if non-veg)', 'Nutritional yeast', 'Fortified plant milk'].forEach(f => toEat.add(f));
        ['Excessive alcohol', 'Antacids long-term (inhibit B12 absorption)'].forEach(f => toAvoid.add(f));
        ['Take B12 supplement if vegetarian', 'Get B12 injection if severely deficient', 'Re-test after 3 months of supplementation'].forEach(t => tips.add(t));
        break;
      case 'Kidney Concern':
        ['Low-potassium fruits (apple, grapes, berries)', 'White rice & white bread', 'Cabbage & cauliflower', 'Egg whites', 'Olive oil', 'Onion & garlic'].forEach(f => toEat.add(f));
        ['High-potassium foods (banana, potato, tomato in excess)', 'High-phosphorus foods (dairy, nuts in excess)', 'High-sodium foods', 'Red meat in excess', 'Processed foods', 'NSAIDs / pain killers without doctor advice'].forEach(f => toAvoid.add(f));
        ['Limit fluid intake if advised by doctor', 'Monitor protein intake carefully', 'Regular kidney function tests'].forEach(t => tips.add(t));
        break;
      case 'Liver Concern':
        ['Leafy greens', 'Coffee (1-2 cups/day)', 'Oatmeal', 'Berries', 'Grapes', 'Nuts', 'Fatty fish', 'Olive oil', 'Turmeric'].forEach(f => toEat.add(f));
        ['Alcohol (avoid completely)', 'Fried & fatty foods', 'Added sugars', 'Refined carbs', 'Red & processed meat', 'Raw shellfish'].forEach(f => toAvoid.add(f));
        ['Avoid all alcohol', 'Maintain healthy weight', 'Exercise 30 mins most days', 'Take medications only as prescribed'].forEach(t => tips.add(t));
        break;
      default:
        defaultRec.toEat.forEach(f => toEat.add(f));
        defaultRec.toAvoid.forEach(f => toAvoid.add(f));
    }
  });

  return {
    toEat: toEat.size > 0 ? [...toEat] : defaultRec.toEat,
    toAvoid: toAvoid.size > 0 ? [...toAvoid] : defaultRec.toAvoid,
    tips: tips.size > 0 ? [...tips] : defaultRec.tips
  };
};

// ─── FOOD ANALYSIS ENGINE ─────────────────────────────────────────────────────
const analyzeFoodIntake = (breakfast, lunch, dinner, snacks, waterLiters) => {
  const allFood = `${breakfast} ${lunch} ${dinner} ${snacks}`.toLowerCase();
  const proteinKeywords = ['chicken', 'fish', 'egg', 'eggs', 'paneer', 'tofu', 'soy', 'protein', 'meat', 'beef', 'mutton'];
  const moderateProteinKeywords = ['milk', 'curd', 'yogurt', 'dal', 'beans', 'lentils', 'pulses'];
  let proteinLevel = 'Low';
  if (proteinKeywords.some(w => allFood.includes(w))) proteinLevel = 'High';
  else if (moderateProteinKeywords.some(w => allFood.includes(w))) proteinLevel = 'Moderate';

  const fiberKeywords = ['oats', 'brown rice', 'whole wheat', 'vegetables', 'salad', 'fruits', 'banana', 'apple', 'orange', 'berries', 'broccoli', 'spinach', 'carrot'];
  const goodFiberKeywords = ['dal', 'beans', 'sprouts', 'nuts', 'seeds', 'lentils'];
  let fiberLevel = 'Low';
  if (fiberKeywords.some(w => allFood.includes(w))) fiberLevel = 'High';
  else if (goodFiberKeywords.some(w => allFood.includes(w))) fiberLevel = 'Good';

  const probioticKeywords = ['curd', 'yogurt', 'buttermilk', 'kefir', 'kimchi', 'kombucha', 'fermented'];
  const hasProbiotics = probioticKeywords.some(w => allFood.includes(w));

  const highProcessedKeywords = ['chips', 'coke', 'pepsi', 'soda', 'pizza', 'burger', 'fries', 'fried', 'noodles', 'maggi', 'packaged', 'frozen', 'fast food'];
  const moderateProcessedKeywords = ['bread', 'biscuit', 'cake', 'ice cream'];
  let processedLevel = 'Low';
  if (highProcessedKeywords.some(w => allFood.includes(w))) processedLevel = 'High';
  else if (moderateProcessedKeywords.some(w => allFood.includes(w))) processedLevel = 'Moderate';

  const sugaryKeywords = ['coke', 'pepsi', 'soda', 'sweet', 'sugar', 'candy', 'chocolate', 'cake', 'ice cream', 'pastry', 'donut', 'juice', 'cold drink'];
  const hasSugary = sugaryKeywords.some(w => allFood.includes(w));

  let hydrationLevel = 'Low';
  if (waterLiters >= 2.5) hydrationLevel = 'Excellent';
  else if (waterLiters >= 1.5) hydrationLevel = 'Good';

  let gutScore = 5;
  if (hasProbiotics) gutScore += 2;
  if (fiberLevel === 'High') gutScore += 2;
  if (fiberLevel === 'Good') gutScore += 1;
  if (goodFiberKeywords.some(w => allFood.includes(w))) gutScore += 1;
  if (['nuts', 'seeds'].some(w => allFood.includes(w))) gutScore += 1;
  if (hydrationLevel === 'Excellent') gutScore += 1;
  if (processedLevel === 'High') gutScore -= 2;
  if (hasSugary) gutScore -= 2;
  if (allFood.includes('fried')) gutScore -= 1;
  if (hydrationLevel === 'Low') gutScore -= 1;
  gutScore = Math.max(0, Math.min(10, gutScore));

  let gutStatus = 'Needs Improvement';
  if (gutScore >= 8) gutStatus = 'Excellent';
  else if (gutScore >= 6) gutStatus = 'Good Gut Support';
  else if (gutScore >= 4) gutStatus = 'Moderate Gut Support';

  const allGoodFoods = ['curd', 'yogurt', 'buttermilk', 'dal', 'vegetables', 'fruits', 'banana', 'apple', 'oats', 'brown rice', 'whole wheat', 'sprouts', 'nuts', 'seeds', 'paneer', 'tofu', 'berries', 'orange', 'papaya', 'broccoli', 'spinach'];
  const goodFoodsList = allGoodFoods.filter(f => allFood.includes(f));
  const allBadFoods = ['chips', 'coke', 'pepsi', 'soda', 'pizza', 'burger', 'fries', 'fried', 'noodles', 'maggi', 'biscuit', 'cake', 'ice cream', 'candy', 'chocolate', 'sugary', 'packaged', 'processed', 'cold drink', 'samosa', 'pakora', 'pastry', 'donut'];
  const foodsToLimit = allBadFoods.filter(f => allFood.includes(f));

  let feedback = hasProbiotics ? 'Good inclusion of probiotic foods for gut health. ' : 'Add curd or yogurt to support gut health. ';
  if (processedLevel === 'High') feedback += 'Processed foods may disturb digestion. Try reducing them. ';
  if (fiberLevel === 'Low') feedback += 'Increase fiber with vegetables, fruits, or oats. ';
  if (hydrationLevel === 'Low') feedback += `Water intake is ${waterLiters}L which is low. Aim for 2.5L daily. `;
  else if (hydrationLevel === 'Excellent') feedback += 'Great hydration! Keep drinking 2.5L+ water daily. ';
  if (hasSugary) feedback += 'Sugary drinks can harm gut bacteria. Replace with water. ';
  if (gutScore >= 8) feedback += 'Excellent! Your meals support good gut health. Keep it up!';

  const suggestions = [];
  if (!hasProbiotics) suggestions.push('Add curd or yogurt once daily');
  if (processedLevel === 'High') suggestions.push('Replace chips with nuts or fresh fruit');
  if (fiberLevel === 'Low') suggestions.push('Include oats, banana, or vegetables in meals');
  if (hydrationLevel === 'Low') suggestions.push('Increase water intake to 2.5L (10 glasses)');
  if (!allFood.includes('fruit') && !allFood.includes('banana') && !allFood.includes('apple')) suggestions.push('Add one fruit like apple or banana');
  if (hasSugary) suggestions.push('Replace coke/soda with water or buttermilk');
  if (suggestions.length === 0) suggestions.push('Continue your current diet and add variety in fruits and seeds');

  return {
    proteinLevel, fiberLevel, hasProbiotics, processedLevel, hasSugary, hydrationLevel,
    gutScore, gutStatus, goodFoodsList: [...new Set(goodFoodsList)], foodsToLimit: [...new Set(foodsToLimit)],
    feedback, suggestions: suggestions.slice(0, 5)
  };
};

// ─── METRICS ─────────────────────────────────────────────────────────────────
const calculateMetrics = (age, gender, height, weight, exercise, disease) => {
  const bmi = (weight / ((height / 100) ** 2)).toFixed(1);
  let bmiCategory = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 30) bmiCategory = 'Overweight';
  else if (bmi >= 30) bmiCategory = 'Obese';

  let goal = 'Maintenance';
  if (bmi > 25) goal = 'Weight Loss';
  else if (bmi < 18.5) goal = 'Weight Gain';

  let bmr = gender === 'Male'
    ? 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
    : 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);

  let activityFactor = 1.2;
  if (exercise >= 2 && exercise <= 3) activityFactor = 1.375;
  else if (exercise >= 4 && exercise <= 5) activityFactor = 1.55;
  else if (exercise >= 6) activityFactor = 1.725;

  let calories = Math.round(bmr * activityFactor);
  if (goal === 'Weight Loss') calories -= 500;
  else if (goal === 'Weight Gain') calories += 300;

  const protein = Math.round(weight * (exercise >= 3 ? 2.0 : 1.6));
  const carbs = Math.round((calories * 0.4) / 4);
  const fats = Math.round((calories * 0.25) / 9);

  let dietPlan = 'Balanced';
  if (exercise >= 3) dietPlan = 'High-Protein';
  else if (bmi > 25) dietPlan = 'Low-Carb';
  else if (disease !== 'None') dietPlan = 'Low-Fat';

  return { bmi, bmiCategory, goal, calories, protein, carbs, fats, dietPlan };
};

// ─── APP COMPONENT ────────────────────────────────────────────────────────────
function App() {
  // DARK MODE STATE
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');

  // LOGIN STATE
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('userMobile'));
  const [mobileNumber, setMobileNumber] = useState(localStorage.getItem('userMobile') || '');
  const [mobileInput, setMobileInput] = useState('');
  const [mobileError, setMobileError] = useState('');

  // FORM STATE
  const [formData, setFormData] = useState({
    age: '', gender: 'Male', height: '', weight: '', disease: 'None',
    exercise: '3', dietary: 'Regular', breakfast: '', lunch: '', dinner: '', snacks: '', water: '2'
  });

  // RESULT STATE
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [dynamicMeals, setDynamicMeals] = useState(null);
  const [dynamicFoods, setDynamicFoods] = useState(null);
  const [weeklyMealPlan, setWeeklyMealPlan] = useState(null);
  const [fourWeekMealPlan, setFourWeekMealPlan] = useState(null);
  const [reminderTimes, setReminderTimes] = useState([]);

  // CHATBOT STATE
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef(null);

  // NOTIFICATION STATE
  const [notifEnabled, setNotifEnabled] = useState(false);
  const intervalsRef = useRef([]);

  // MEDICAL REPORT STATE
  const [reportText, setReportText] = useState('');
  const [reportAnalysis, setReportAnalysis] = useState(null);
  const [reportAnalyzing, setReportAnalyzing] = useState(false);
  const [reportFileName, setReportFileName] = useState('');
  const fileInputRef = useRef(null);

  // ─── DARK MODE EFFECT ──────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark-body');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-body');
    }
  }, [darkMode]);

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  const handleLogin = (e) => {
    e.preventDefault();
    setMobileError('');
    if (!mobileInput || mobileInput.length !== 10 || !/^\d{10}$/.test(mobileInput)) {
      setMobileError('Enter a valid 10-digit mobile number');
      return;
    }
    localStorage.setItem('userMobile', mobileInput);
    setMobileNumber(mobileInput);
    setIsLoggedIn(true);
    setMobileInput('');
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('userMobile');
      setIsLoggedIn(false);
      setMobileNumber('');
      setResult(null);
      clearDynamicState();
      setFormData({ age: '', gender: 'Male', height: '', weight: '', disease: 'None', exercise: '3', dietary: 'Regular', breakfast: '', lunch: '', dinner: '', snacks: '', water: '2' });
    }
  };

  // ─── FORM ──────────────────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.age || !formData.height || !formData.weight || !formData.breakfast || !formData.lunch || !formData.dinner || !formData.snacks) {
      alert('Please fill all fields');
      return;
    }
    const metrics = calculateMetrics(parseInt(formData.age), formData.gender, parseFloat(formData.height), parseFloat(formData.weight), parseInt(formData.exercise), formData.disease);
    const foodAnalysis = analyzeFoodIntake(formData.breakfast, formData.lunch, formData.dinner, formData.snacks, parseFloat(formData.water));
    const userProfile = buildProfile(formData, metrics);
    setDynamicMeals(generateMeals(userProfile));
    setDynamicFoods(generateFoods(userProfile));
    setWeeklyMealPlan(generateWeeklyPlan(userProfile));
    setFourWeekMealPlan(generateFourWeekPlan(userProfile));
    setReminderTimes(generateReminders(userProfile));
    setResult({ ...metrics, ...foodAnalysis, formData });
    setActiveTab(0);
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const clearDynamicState = () => {
    setDynamicMeals(null); setDynamicFoods(null);
    setWeeklyMealPlan(null); setFourWeekMealPlan(null);
    setReminderTimes([]); setChatMessages([]); setChatInput('');
    setReportText(''); setReportAnalysis(null); setReportFileName('');
  };

  // ─── MEDICAL REPORT HANDLING ──────────────────────────────────────────────
  const handleReportFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setReportFileName(file.name);
    setReportAnalyzing(true);
    setReportAnalysis(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      setReportText(text);
      setTimeout(() => {
        const analysis = analyzeMedicalReport(text);
        setReportAnalysis(analysis);
        setReportAnalyzing(false);
      }, 1500);
    };
    reader.onerror = () => { setReportAnalyzing(false); alert('Could not read file. Please try a .txt file.'); };
    reader.readAsText(file);
  };

  const handleReportTextInput = () => {
    if (!reportText.trim()) { alert('Please paste or type your medical report text first.'); return; }
    setReportAnalyzing(true);
    setReportAnalysis(null);
    setTimeout(() => {
      const analysis = analyzeMedicalReport(reportText);
      setReportAnalysis(analysis);
      setReportAnalyzing(false);
    }, 1200);
  };

  // ─── VOICE INPUT ──────────────────────────────────────────────────────────
  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Voice input works only in Google Chrome."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US"; recognition.continuous = false; recognition.interimResults = false;
    setIsListening(true); recognition.start();
    recognition.onresult = (event) => { setChatInput(event.results[0][0].transcript); setIsListening(false); };
    recognition.onerror = () => { setIsListening(false); alert("Voice input failed. Please try again."); };
    recognition.onend = () => setIsListening(false);
  };

  // ─── CHATBOT ──────────────────────────────────────────────────────────────
  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          bmi: Number(result?.bmi) || null,
          diet_plan: result?.dietPlan || result?.diet_plan || 'Balanced Diet',
          obesity_level: result?.obesity_level || result?.bmiCategory || 'Unknown',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Chat request failed');
      setChatMessages(prev => [...prev, { role: 'bot', content: data.reply || 'Sorry, I could not generate a response.' }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'bot', content: '❌ Could not reach chatbot. Check that FastAPI backend is running and Ollama is active.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  // ─── NOTIFICATIONS ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!notifEnabled || !isLoggedIn) return;
    if (Notification.permission === 'granted') {
      const checkTime = setInterval(() => {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        const remindTimes = reminderTimes.length > 0 ? reminderTimes : ['08:00','10:00','12:00','13:00','14:00','16:00','18:00','20:00'];
        if (remindTimes.includes(timeStr)) {
          new Notification('🥗 Nutrition Reminder', { body: 'Time for your next meal. Stay healthy!', icon: '🥗' });
        }
      }, 60000);
      intervalsRef.current.push(checkTime);
      return () => { clearInterval(checkTime); intervalsRef.current = intervalsRef.current.filter(i => i !== checkTime); };
    }
  }, [notifEnabled, isLoggedIn, reminderTimes]);

  const requestNotifPermission = async () => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') setNotifEnabled(true);
      else if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') setNotifEnabled(true);
      }
    }
  };

  const testNotif = () => new Notification('🥗 Test Notification', { body: `Reminder sent to +91 ${mobileNumber}. Keep tracking your nutrition!`, icon: '🥗' });
  const getFormattedReminderTimes = () => reminderTimes.map(t => t).join(', ');

  // ─── RENDER ───────────────────────────────────────────────────────────────
  const themeClass = darkMode ? 'dark' : '';

  if (!isLoggedIn) {
    return (
      <div className={themeClass}>
        <FloatingIcons />
        <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)} title="Toggle dark/light mode">
          {darkMode ? '☀️' : '🌙'}
        </button>
        <div className="login-container">
          <div className="login-card">
            <h1>🥗 Nutrition AI</h1>
            <p>Personalized Meal Planning with AI</p>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>📱 Mobile Number</label>
                <input
                  type="tel" placeholder="Enter 10-digit number"
                  value={mobileInput}
                  onChange={(e) => setMobileInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                />
                {mobileError && <p style={{ color: '#dc2626', marginTop: '0.5rem', fontSize: '0.9rem' }}>{mobileError}</p>}
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>Login →</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={themeClass}>
      <FloatingIcons />
      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)} title="Toggle dark/light mode">
        {darkMode ? '☀️' : '🌙'}
      </button>

      <div className="app-wrapper">
        <header className="header">
          <h1>🥗 Nutrition AI Meal Planner</h1>
          <div className="header-right">
            <span style={{ opacity: 0.85, fontSize: '0.95rem' }}>👤 {mobileNumber}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        <div className="main-container">
          {!result ? (
            <div className="form-section">
              <h2 style={{ color: 'var(--primary)', marginBottom: '1.5rem', fontSize: '1.55rem' }}>📝 Your Profile</h2>
              <form onSubmit={handleSubmit} className="form-grid">
                <div><label>Age</label><input type="number" name="age" value={formData.age} onChange={handleChange} placeholder="e.g. 25" /></div>
                <div><label>Gender</label><select name="gender" value={formData.gender} onChange={handleChange}><option>Male</option><option>Female</option><option>Other</option></select></div>
                <div><label>Height (cm)</label><input type="number" name="height" value={formData.height} onChange={handleChange} placeholder="e.g. 165" /></div>
                <div><label>Weight (kg)</label><input type="number" name="weight" value={formData.weight} onChange={handleChange} placeholder="e.g. 70" /></div>
                <div><label>Chronic Disease</label><select name="disease" value={formData.disease} onChange={handleChange}><option>None</option><option>Diabetes</option><option>Hypertension</option><option>Heart Disease</option></select></div>
                <div><label>Exercise (days/week)</label><select name="exercise" value={formData.exercise} onChange={handleChange}>{[0,1,2,3,4,5,6,7].map(i => <option key={i}>{i}</option>)}</select></div>
                <div><label>Dietary Habits</label><select name="dietary" value={formData.dietary} onChange={handleChange}><option>Regular</option><option>Vegetarian</option><option>Vegan</option><option>Non-Vegetarian</option></select></div>
                <div><label>Water (Liters)</label><select name="water" value={formData.water} onChange={handleChange}>{[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map(i => <option key={i} value={i}>{i}L</option>)}</select></div>
                <div style={{ gridColumn: '1 / -1' }}><label>🌅 Breakfast Eaten</label><textarea name="breakfast" placeholder="What did you eat for breakfast?" value={formData.breakfast} onChange={handleChange} /></div>
                <div style={{ gridColumn: '1 / -1' }}><label>☀️ Lunch Eaten</label><textarea name="lunch" placeholder="What did you eat for lunch?" value={formData.lunch} onChange={handleChange} /></div>
                <div style={{ gridColumn: '1 / -1' }}><label>🌙 Dinner Eaten</label><textarea name="dinner" placeholder="What did you eat for dinner?" value={formData.dinner} onChange={handleChange} /></div>
                <div style={{ gridColumn: '1 / -1' }}><label>🍎 Snacks Eaten</label><textarea name="snacks" placeholder="What snacks did you have?" value={formData.snacks} onChange={handleChange} /></div>
                <button type="submit" className="btn-primary" style={{ gridColumn: '1 / -1', padding: '16px', fontSize: '1.05rem' }}>🌟 GET MY MEAL PLAN</button>
              </form>
            </div>
          ) : (
            <div className="result-section">
              {/* TABS */}
              <div className="tabs">
                {['📊 YOUR PLAN', '🎯 NUTRITION', '🍽️ MEALS', '✅ FOODS', '📅 WEEKLY', '📈 4-WEEK', '🔍 ANALYSIS', '🔔 NOTIFY', '💬 CHAT', '🏥 REPORT'].map((tab, i) => (
                  <button key={i} className={`tab ${activeTab === i ? 'active' : ''}`} onClick={() => setActiveTab(i)}>{tab}</button>
                ))}
              </div>

              {/* TAB 0: YOUR PLAN */}
              {activeTab === 0 && (
                <div className="card">
                  <h3>📊 Your Recommended Plan</h3>
                  <div style={{ fontSize: '2.2rem', color: 'var(--primary)', marginBottom: '1.5rem', fontWeight: '700' }}>{result.dietPlan}</div>
                  <div style={{ marginBottom: '1.5rem', lineHeight: '1.9' }}>
                    <p style={{ margin: '8px 0' }}><strong>BMI:</strong> {result.bmi} — {result.bmiCategory}</p>
                    <p style={{ margin: '8px 0' }}><strong>Goal:</strong> {result.goal}</p>
                  </div>
                  <button onClick={() => { setResult(null); clearDynamicState(); }} className="btn-primary">← Back to Form</button>
                </div>
              )}

              {/* TAB 1: NUTRITION */}
              {activeTab === 1 && (
                <div className="card">
                  <h3>🎯 Daily Nutrition Targets</h3>
                  <div className="nutrition-grid">
                    <div className="nut-card"><div>📊 {result.calories}</div><div>Calories/day</div></div>
                    <div className="nut-card"><div>🥩 {result.protein}g</div><div>Protein</div></div>
                    <div className="nut-card"><div>🍞 {result.carbs}g</div><div>Carbs</div></div>
                    <div className="nut-card"><div>🧈 {result.fats}g</div><div>Fats</div></div>
                  </div>
                </div>
              )}

              {/* TAB 2: MEALS */}
              {activeTab === 2 && (
                <div className="card">
                  <h3>🍽️ Daily Meal Schedule</h3>
                  <div className="meal-schedule">
                    <div><strong>🌅 Breakfast:</strong> {dynamicMeals?.breakfast}</div>
                    <div><strong>☀️ Lunch:</strong> {dynamicMeals?.lunch}</div>
                    <div><strong>🌙 Dinner:</strong> {dynamicMeals?.dinner}</div>
                    <div><strong>🍎 Snacks:</strong> {dynamicMeals?.snacks}</div>
                  </div>
                </div>
              )}

              {/* TAB 3: FOODS */}
              {activeTab === 3 && (
                <div className="card">
                  <h3 style={{ color: 'var(--primary)' }}>✅ FOODS TO EAT / ❌ FOODS TO AVOID</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                    <div><strong>✅ Foods to Eat:</strong><ul>{dynamicFoods?.foodsToEat.map(f => <li key={f}>{f}</li>)}</ul></div>
                    <div><strong>❌ Foods to Avoid:</strong><ul>{dynamicFoods?.foodsToAvoid.map(f => <li key={f}>{f}</li>)}</ul></div>
                  </div>
                </div>
              )}

              {/* TAB 4: WEEKLY */}
              {activeTab === 4 && (
                <div className="card">
                  <h3>📅 Weekly Meal Plan</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="meal-table">
                      <thead><tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr></thead>
                      <tbody>
                        {weeklyMealPlan && Object.entries(weeklyMealPlan).map(([day, meals]) => (
                          <tr key={day}><td><strong>{day}</strong></td><td>{meals.breakfast}</td><td>{meals.lunch}</td><td>{meals.dinner}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 5: 4-WEEK */}
              {activeTab === 5 && (
                <div className="card">
                  <h3>📈 4-Week Progressive Plan</h3>
                  {fourWeekMealPlan && fourWeekMealPlan.map((plan, idx) => (
                    <div key={idx} style={{ marginBottom: '1.5rem', padding: '1.2rem', backgroundColor: 'var(--four-week-bg)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ color: 'var(--primary)' }}>{plan.week}: {plan.focus}</h4>
                      <p><strong>Target:</strong> {plan.target}</p>
                      <p><strong>Focus:</strong> {plan.suggestion}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 6: ANALYSIS */}
              {activeTab === 6 && (
                <div className="card analysis-card">
                  <h3 style={{ color: 'var(--primary)' }}>📊 Today's Food Intake Analysis</h3>
                  <h4>1. Foods Entered Today</h4>
                  <ul>
                    <li>Breakfast: {result.formData.breakfast}</li>
                    <li>Lunch: {result.formData.lunch}</li>
                    <li>Dinner: {result.formData.dinner}</li>
                    <li>Snacks: {result.formData.snacks}</li>
                    <li>Water Intake: {parseFloat(result.formData.water)} Liters</li>
                  </ul>
                  <h4>2. Nutrition Summary</h4>
                  <ul>
                    <li>Protein: {result.proteinLevel}</li>
                    <li>Fiber: {result.fiberLevel}</li>
                    <li>Probiotic Foods: {result.hasProbiotics ? 'Present' : 'Absent'}</li>
                    <li>Processed Foods: {result.processedLevel}</li>
                    <li>Sugary Intake: {result.hasSugary ? 'Present' : 'Absent'}</li>
                    <li>Hydration: {result.hydrationLevel}</li>
                  </ul>
                  <h4>3. Gut Health Support Score</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', margin: '1rem 0' }}>
                    <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                      <svg style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border-color)" strokeWidth="8" />
                        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--primary)" strokeWidth="8" strokeDasharray={`${(result.gutScore / 10) * 314} 314`} />
                      </svg>
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 'bold', fontSize: '1.4rem', color: 'var(--primary)' }}>{result.gutScore}/10</div>
                    </div>
                    <div><p><strong>Status:</strong> {result.gutStatus}</p></div>
                  </div>
                  <h4>4. Good Foods for Gut</h4><p>{result.goodFoodsList.length > 0 ? result.goodFoodsList.join(', ') : 'None'}</p>
                  <h4>5. Foods to Limit</h4><p>{result.foodsToLimit.length > 0 ? result.foodsToLimit.join(', ') : 'None'}</p>
                  <h4>6. Personalized Feedback</h4><p>{result.feedback}</p>
                  <h4>7. Suggestions for Next Day</h4>
                  <ul>{result.suggestions.map((sug, i) => <li key={i}>{sug}</li>)}</ul>
                </div>
              )}

              {/* TAB 7: NOTIFICATIONS */}
              {activeTab === 7 && (
                <div className="card">
                  <h3>🔔 Meal Reminders & Notifications</h3>
                  <p><strong>Registered Mobile:</strong> +91 {mobileNumber}</p>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Reminders at: {getFormattedReminderTimes()}</p>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button className={notifEnabled ? 'btn-primary' : 'btn-secondary'} onClick={() => { if (!notifEnabled) requestNotifPermission(); else setNotifEnabled(false); }}>
                      {notifEnabled ? '✅ Notifications Enabled' : '🔔 Enable Notifications'}
                    </button>
                    <button className="btn-secondary" onClick={testNotif}>🧪 Test Notification</button>
                  </div>
                  {notifEnabled && <p style={{ marginTop: '1rem', color: 'var(--primary)' }}>✅ You'll receive meal reminders throughout the day!</p>}
                </div>
              )}

              {/* TAB 8: CHATBOT */}
              {activeTab === 8 && (
                <div className="card">
                  <h3>💬 AI Nutrition Assistant</h3>
                  <div className="chat-area">
                    {chatMessages.length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>
                        Start a conversation with your AI nutrition assistant! 🤖
                      </p>
                    ) : (
                      chatMessages.map((msg, idx) => (
                        <div key={idx} style={{ marginBottom: '1rem', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                          <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}>
                            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit', lineHeight: '1.7', fontSize: '0.95rem' }}>
                              {msg.content}
                            </pre>
                          </div>
                        </div>
                      ))
                    )}
                    {chatLoading && (
                      <div style={{ textAlign: 'left', marginBottom: '1rem' }}>
                        <div className="chat-typing">
                          <span></span><span></span><span></span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  <form onSubmit={handleChatSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about your nutrition, diet, health tips..." disabled={chatLoading}
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="btn-secondary" onClick={startVoiceInput} disabled={chatLoading || isListening} title="Voice input">
                      {isListening ? '🎙️' : '🎤'}
                    </button>
                    <button type="submit" className="btn-primary" disabled={chatLoading || !chatInput.trim()}>
                      {chatLoading ? '...' : 'Send'}
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 9: MEDICAL REPORT */}
              {activeTab === 9 && (
                <div className="card">
                  <h3>🏥 Medical Report — Food Suggestions</h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.7' }}>
                    Upload your hospital medical report (PDF text / .txt file) or paste the report text below. Our system will analyze key health markers and suggest personalized foods.
                  </p>

                  {/* File upload */}
                  <div className="report-upload-zone" onClick={() => fileInputRef.current?.click()}>
                    <input ref={fileInputRef} type="file" accept=".txt,.csv" onChange={handleReportFile} style={{ display: 'none' }} />
                    <span className="upload-icon">📋</span>
                    <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                      {reportFileName ? `✅ ${reportFileName}` : 'Click to Upload Medical Report'}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Supports .txt files — paste your lab report or blood test results</p>
                  </div>

                  {/* OR paste text */}
                  <div style={{ margin: '1.2rem 0', textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 600 }}>— OR —</div>
                  <div>
                    <label>Paste Report Text</label>
                    <textarea
                      value={reportText}
                      onChange={(e) => { setReportText(e.target.value); setReportAnalysis(null); }}
                      placeholder="Paste your medical report text here...&#10;Example:&#10;Blood Sugar: 140 mg/dL&#10;Cholesterol: 220 mg/dL&#10;Blood Pressure: 145/92 mmHg&#10;Hemoglobin: 10.5 g/dL"
                      style={{ minHeight: '140px', fontFamily: 'monospace', fontSize: '0.92rem' }}
                    />
                    <button className="btn-accent" onClick={handleReportTextInput} style={{ marginTop: '0.8rem' }} disabled={reportAnalyzing}>
                      {reportAnalyzing ? '⏳ Analyzing...' : '🔬 Analyze Report & Suggest Foods'}
                    </button>
                  </div>

                  {/* Analyzing animation */}
                  {reportAnalyzing && (
                    <div className="analyzing-pulse">
                      <div className="pulse-dot"></div>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Analyzing medical report... Identifying health markers...</span>
                    </div>
                  )}

                  {/* Results */}
                  {reportAnalysis && !reportAnalyzing && (
                    <div className="report-result-card">
                      {/* Conditions detected */}
                      <div style={{ marginBottom: '1.2rem' }}>
                        <h4 style={{ color: 'var(--primary)', marginBottom: '0.8rem', fontSize: '1.1rem' }}>🔍 Conditions Detected</h4>
                        {reportAnalysis.conditions.length > 0 ? (
                          <div>
                            {reportAnalysis.conditions.map((c, i) => (
                              <span key={i} className="condition-badge badge-warning">⚠️ {c}</span>
                            ))}
                          </div>
                        ) : (
                          <span className="condition-badge badge-ok">✅ No critical conditions detected — General wellness recommendations</span>
                        )}
                      </div>

                      {/* Findings */}
                      {reportAnalysis.findings.length > 0 && (
                        <div style={{ marginBottom: '1.2rem' }}>
                          <h4 style={{ color: 'var(--primary)', marginBottom: '0.8rem', fontSize: '1rem' }}>📊 Key Findings</h4>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {reportAnalysis.findings.map((f, i) => (
                              <span key={i} className={`condition-badge badge-${f.status}`}>{f.label}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Food grid */}
                      <h4 style={{ color: 'var(--primary)', marginBottom: '0.8rem', fontSize: '1.1rem' }}>🥗 Personalized Food Recommendations</h4>
                      <div className="report-food-grid">
                        <div className="report-food-card">
                          <h5>✅ Foods to Eat</h5>
                          <ul>
                            {reportAnalysis.foodRecommendations.toEat.map((f, i) => <li key={i}>🟢 {f}</li>)}
                          </ul>
                        </div>
                        <div className="report-food-card">
                          <h5>❌ Foods to Avoid</h5>
                          <ul>
                            {reportAnalysis.foodRecommendations.toAvoid.map((f, i) => <li key={i}>🔴 {f}</li>)}
                          </ul>
                        </div>
                      </div>

                      {/* Tips */}
                      <div style={{ marginTop: '1.2rem', padding: '1rem', borderRadius: '12px', background: 'var(--four-week-bg)', border: '1px solid var(--border-color)' }}>
                        <h5 style={{ color: 'var(--accent)', marginBottom: '0.7rem' }}>💡 Health Tips</h5>
                        <ul style={{ paddingLeft: '18px', lineHeight: '2' }}>
                          {reportAnalysis.foodRecommendations.tips.map((t, i) => <li key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{t}</li>)}
                        </ul>
                      </div>

                      <p style={{ marginTop: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                        ⚠️ These suggestions are informational only. Please consult your doctor or registered dietitian before making dietary changes based on your medical report.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
