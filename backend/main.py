from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import joblib
import pandas as pd
import os
import requests
import re

app = FastAPI(
    title="Personalized Nutrition Recommender API",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(__file__)

model = joblib.load(os.path.join(BASE_DIR, "meal_plan_model.pkl"))
preprocessor = joblib.load(os.path.join(BASE_DIR, "preprocessor.pkl"))
le = joblib.load(os.path.join(BASE_DIR, "label_encoder.pkl"))

print("✅ Models loaded!")


class UserInput(BaseModel):
    age: int
    gender: str
    height_cm: float
    weight_kg: float
    chronic_disease: str
    exercise_frequency: int
    dietary_habits: str


class ChatInput(BaseModel):
    message: str
    bmi: Optional[float] = None
    diet_plan: Optional[str] = None
    obesity_level: Optional[str] = None


MEAL_DETAILS = {
    "High-Protein Diet": {
        "description": "Ideal for active people who exercise regularly. Helps build and repair muscles.",
        "eat": ["Eggs", "Chicken", "Fish", "Paneer", "Lentils", "Greek Yogurt", "Tofu", "Nuts"],
        "avoid": ["Processed food", "Sugary drinks", "White bread", "Fried food"],
        "breakfast": "Eggs + Oats + Nuts",
        "lunch": "Grilled Chicken / Paneer + Brown Rice + Salad",
        "dinner": "Fish / Dal + Roti + Vegetables",
        "snacks": "Greek Yogurt / Protein shake / Boiled eggs",
        "calories": 2200,
        "protein": 150,
        "carbs": 200,
        "fats": 70,
    },
    "Low-Carb Diet": {
        "description": "Best for high BMI, diabetes, or obesity. Reduces blood sugar and promotes fat loss.",
        "eat": ["Eggs", "Meat", "Fish", "Leafy greens", "Avocado", "Nuts", "Seeds", "Paneer"],
        "avoid": ["Rice", "Bread", "Sugar", "Potatoes", "Pasta", "Sweet drinks"],
        "breakfast": "Eggs + Avocado + Green tea",
        "lunch": "Grilled Fish / Chicken + Salad (no rice)",
        "dinner": "Paneer / Tofu + Stir-fried Vegetables",
        "snacks": "Almonds / Walnuts / Cucumber slices",
        "calories": 1600,
        "protein": 120,
        "carbs": 80,
        "fats": 90,
    },
    "Low-Fat Diet": {
        "description": "Recommended for people with heart disease, hypertension, or overweight.",
        "eat": ["Fruits", "Vegetables", "Whole grains", "Legumes", "Low-fat dairy", "Oats"],
        "avoid": ["Butter", "Fried food", "Full-fat dairy", "Red meat", "Coconut oil"],
        "breakfast": "Oats + Fruits + Low-fat milk",
        "lunch": "Brown Rice + Dal + Vegetables",
        "dinner": "Roti + Sabzi + Curd (low fat)",
        "snacks": "Fruits / Rice cakes / Roasted chana",
        "calories": 1700,
        "protein": 80,
        "carbs": 250,
        "fats": 40,
    },
    "Balanced Diet": {
        "description": "Perfect for healthy individuals with normal BMI who want to maintain weight.",
        "eat": ["All food groups", "Rice", "Dal", "Vegetables", "Fruits", "Dairy", "Lean meat"],
        "avoid": ["Junk food", "Excessive sugar", "Processed snacks", "Alcohol"],
        "breakfast": "Poha / Upma + Fruits + Tea",
        "lunch": "Rice + Dal + Sabzi + Salad",
        "dinner": "Roti + Dal + Curd + Vegetables",
        "snacks": "Fruits / Chana / Nuts",
        "calories": 1900,
        "protein": 90,
        "carbs": 260,
        "fats": 60,
    }
}


@app.post("/predict")
def predict(user: UserInput):
    try:
        bmi = round(user.weight_kg / ((user.height_cm / 100) ** 2), 2)

        if bmi > 25:
            goal = "Weight Loss"
        elif bmi < 18.5:
            goal = "Weight Gain"
        else:
            goal = "Maintain Weight"

        if bmi < 18.5:
            bmi_cat = "Underweight"
        elif bmi < 25:
            bmi_cat = "Normal"
        elif bmi < 30:
            bmi_cat = "Overweight"
        else:
            bmi_cat = "Obese"

        input_df = pd.DataFrame([{
            "Age": user.age,
            "Height_cm": user.height_cm,
            "Weight_kg": user.weight_kg,
            "Exercise_Frequency": user.exercise_frequency,
            "BMI": bmi,
            "Gender": user.gender,
            "Chronic_Disease": user.chronic_disease,
            "Dietary_Habits": user.dietary_habits,
            "Goal": goal,
        }])

        NUMERIC = ["Age", "Height_cm", "Weight_kg", "Exercise_Frequency", "BMI"]
        CATEGORICAL = ["Gender", "Chronic_Disease", "Dietary_Habits", "Goal"]

        X = preprocessor.transform(input_df[NUMERIC + CATEGORICAL])
        pred = model.predict(X)
        meal_plan = le.inverse_transform(pred)[0]
        details = MEAL_DETAILS[meal_plan]

        return {
            "success": True,
            "meal_plan": meal_plan,
            "bmi": bmi,
            "bmi_category": bmi_cat,
            "goal": goal,
            "description": details["description"],
            "eat": details["eat"],
            "avoid": details["avoid"],
            "meal_schedule": {
                "breakfast": details["breakfast"],
                "lunch": details["lunch"],
                "dinner": details["dinner"],
                "snacks": details["snacks"],
            },
            "nutrition": {
                "calories": details["calories"],
                "protein": details["protein"],
                "carbs": details["carbs"],
                "fats": details["fats"],
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def get_chatbot_reply(message, bmi=None, diet_plan=None, obesity_level=None):
    context = f"""
You are an AI Nutrition Assistant.

User Question: {message}
BMI: {bmi}
Diet Plan: {diet_plan}
Obesity Level: {obesity_level}

IMPORTANT RULES:
- Answer ONLY in bullet points.
- Each line must start with exactly one dash (-).
- Do NOT use numbers (1,2,3).
- Do NOT repeat dashes (--).
- Do NOT write paragraphs.
- Keep each point short (1 line only).
- Give exactly 5 points.

Example:
- Eat protein-rich breakfast like eggs or oats
- Include vegetables in every meal
- Drink 2-3 liters of water daily
- Avoid fried and sugary foods
- Keep dinner light and early
"""

    try:
        response = requests.post(
            "http://127.0.0.1:11434/api/chat",
            json={
                "model": "phi3",
                "messages": [{"role": "user", "content": context}],
                "stream": False
            },
            timeout=180
        )

        data = response.json()
        return data.get("message", {}).get("content", "No response from AI")

    except Exception as e:
        return f"Chatbot error: {str(e)}"


@app.post("/chat")
def chat(user: ChatInput):
    reply = get_chatbot_reply(
        user.message,
        user.bmi,
        user.diet_plan,
        user.obesity_level
    )
    return {"reply": reply}


@app.get("/")
def root():
    return {"message": "✅ Nutrition Recommender API running!"}


@app.get("/health")
def health():
    return {"status": "running ✅"}


# ─── MEDICAL REPORT ENDPOINT ─────────────────────────────────────────────────

CONDITION_FOOD_MAP = {
    "Diabetes": {
        "to_eat": ["Bitter gourd (karela)", "Fenugreek seeds", "Barley", "Brown rice", "Oats",
                   "Leafy greens (spinach, methi)", "Legumes & dal", "Low-GI fruits (guava, berries)"],
        "to_avoid": ["White rice & bread", "Sugary drinks", "Sweets & desserts", "Potatoes",
                     "Refined carbohydrates", "Packaged snacks"],
        "tips": ["Monitor carb intake at each meal", "Walk 30 mins after major meals", "Eat every 3-4 hours"]
    },
    "Hypertension": {
        "to_eat": ["Bananas (potassium-rich)", "Beetroot", "Flaxseeds", "Oats", "Berries",
                   "Leafy greens", "Garlic", "Pomegranate"],
        "to_avoid": ["High-salt foods & pickles", "Processed & canned foods", "Fried foods",
                     "Red meat", "Alcohol", "Caffeinated drinks"],
        "tips": ["Limit salt to <2.3g/day (1 tsp)", "Practice deep breathing / yoga", "Check BP daily"]
    },
    "High Cholesterol": {
        "to_eat": ["Oats & oat bran", "Almonds & walnuts", "Avocado", "Olive oil",
                   "Fatty fish (salmon)", "Chia & flaxseeds", "Beans & legumes"],
        "to_avoid": ["Saturated fats (butter excess)", "Trans fats", "Red & processed meat",
                     "Fried foods", "Full-fat dairy", "Baked goods"],
        "tips": ["Replace butter with olive oil", "Eat fish twice a week", "Include 25-30g fiber daily"]
    },
    "Anemia": {
        "to_eat": ["Spinach & leafy greens", "Pomegranate", "Dates & raisins",
                   "Lentils & beans", "Beetroot", "Fortified cereals", "Vitamin C foods (lemon, amla)"],
        "to_avoid": ["Tea & coffee with meals", "Calcium supplements with iron meals", "Alcohol"],
        "tips": ["Take iron-rich foods with Vitamin C", "Cook in iron vessels", "Regular blood tests"]
    },
    "Hypothyroidism": {
        "to_eat": ["Iodine-rich foods (seaweed, fish)", "Selenium foods (brazil nuts)", "Eggs",
                   "Zinc-rich foods (pumpkin seeds, chickpeas)", "Berries", "Whole grains"],
        "to_avoid": ["Raw cruciferous vegetables in excess", "Soy products in excess",
                     "Gluten (if sensitive)", "Processed foods", "High-sugar foods"],
        "tips": ["Take medication on empty stomach", "Wait 1hr before eating after medication", "Exercise regularly"]
    },
    "Kidney Concern": {
        "to_eat": ["Low-potassium fruits (apple, grapes, berries)", "White rice", "Cabbage & cauliflower",
                   "Egg whites", "Olive oil"],
        "to_avoid": ["High-potassium foods (banana, potato, tomato excess)", "High-sodium foods",
                     "Red meat in excess", "Processed foods", "NSAIDs without doctor advice"],
        "tips": ["Monitor fluid intake as advised", "Monitor protein intake carefully", "Regular kidney function tests"]
    },
}

DEFAULT_REC = {
    "to_eat": ["Fresh vegetables", "Whole grains", "Legumes & lentils", "Fruits",
               "Low-fat dairy", "Nuts & seeds", "Lean proteins", "Water (2.5L+/day)"],
    "to_avoid": ["Processed foods", "Excess sugar", "Junk food", "Alcohol",
                 "Fried foods", "Refined flour", "Artificial additives"],
    "tips": ["Eat small frequent meals", "Stay well hydrated", "Include fiber-rich foods daily",
             "Exercise at least 30 minutes most days"]
}


def analyze_report_text(text: str):
    t = text.lower()
    conditions = []
    findings = []

    # Blood Sugar
    m = re.search(r'(?:fasting\s+)?(?:blood\s+)?(?:sugar|glucose)[^\d]*(\d+\.?\d*)', t)
    if m:
        val = float(m.group(1))
        if val > 126:
            conditions.append("Diabetes")
            findings.append({"label": f"Blood Sugar: {val} mg/dL", "status": "danger"})
        elif val > 100:
            conditions.append("Pre-Diabetes")
            findings.append({"label": f"Blood Sugar: {val} mg/dL", "status": "warning"})
        else:
            findings.append({"label": f"Blood Sugar: {val} mg/dL", "status": "ok"})

    # Cholesterol
    m = re.search(r'(?:total\s+)?cholesterol[^\d]*(\d+\.?\d*)', t)
    if m:
        val = float(m.group(1))
        if val > 240:
            conditions.append("High Cholesterol")
            findings.append({"label": f"Cholesterol: {val} mg/dL", "status": "danger"})
        elif val > 200:
            findings.append({"label": f"Cholesterol: {val} mg/dL", "status": "warning"})
        else:
            findings.append({"label": f"Cholesterol: {val} mg/dL", "status": "ok"})

    # Blood Pressure
    m = re.search(r'(?:blood\s+pressure|bp)[^\d]*(\d{2,3})\s*/\s*(\d{2,3})', t)
    if m:
        sys_v, dia_v = int(m.group(1)), int(m.group(2))
        if sys_v > 140 or dia_v > 90:
            conditions.append("Hypertension")
            findings.append({"label": f"BP: {sys_v}/{dia_v} mmHg", "status": "danger"})
        elif sys_v > 120 or dia_v > 80:
            findings.append({"label": f"BP: {sys_v}/{dia_v} mmHg", "status": "warning"})
        else:
            findings.append({"label": f"BP: {sys_v}/{dia_v} mmHg", "status": "ok"})

    # Hemoglobin
    m = re.search(r'(?:hemoglobin|haemoglobin|hb)[^\d]*(\d+\.?\d*)', t)
    if m:
        val = float(m.group(1))
        if val < 10:
            conditions.append("Severe Anemia")
            findings.append({"label": f"Hemoglobin: {val} g/dL", "status": "danger"})
        elif val < 12:
            conditions.append("Mild Anemia")
            findings.append({"label": f"Hemoglobin: {val} g/dL", "status": "warning"})
        else:
            findings.append({"label": f"Hemoglobin: {val} g/dL", "status": "ok"})

    # Keyword fallback
    if 'diabet' in t: conditions.append("Diabetes")
    if 'hypertens' in t: conditions.append("Hypertension")
    if 'anemi' in t: conditions.append("Anemia")
    if 'cholesterol' in t and 'high' in t: conditions.append("High Cholesterol")
    if 'thyroid' in t: conditions.append("Hypothyroidism")
    if 'kidney' in t or 'creatinine' in t: conditions.append("Kidney Concern")
    if 'liver' in t or 'sgpt' in t: conditions.append("Liver Concern")

    unique_conditions = list(set(conditions))

    # Build food recommendations
    to_eat, to_avoid, tips = set(), set(), set()
    for cond in unique_conditions:
        rec = CONDITION_FOOD_MAP.get(cond, None)
        if rec:
            for f in rec["to_eat"]: to_eat.add(f)
            for f in rec["to_avoid"]: to_avoid.add(f)
            for tp in rec["tips"]: tips.add(tp)

    if not to_eat:
        return {
            "conditions": unique_conditions,
            "findings": findings,
            "food_recommendations": DEFAULT_REC
        }

    return {
        "conditions": unique_conditions,
        "findings": findings,
        "food_recommendations": {
            "to_eat": list(to_eat),
            "to_avoid": list(to_avoid),
            "tips": list(tips)
        }
    }


class ReportTextInput(BaseModel):
    text: str


@app.post("/analyze-report")
def analyze_report(data: ReportTextInput):
    try:
        result = analyze_report_text(data.text)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze-report-file")
async def analyze_report_file(file: UploadFile = File(...)):
    try:
        content = await file.read()
        text = content.decode("utf-8", errors="ignore")
        result = analyze_report_text(text)
        return {"success": True, "filename": file.filename, **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))