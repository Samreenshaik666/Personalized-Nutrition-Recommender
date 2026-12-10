import pandas as pd
import sqlite3
import os

# Database file
DB_FILE = 'nutrition.db'

def create_tables():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # Create patient_diet_data table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS patient_diet_data (
            Patient_ID TEXT,
            Age INTEGER,
            Gender TEXT,
            BMI REAL,
            Chronic_Disease TEXT,
            Blood_Pressure_Systolic INTEGER,
            Blood_Pressure_Diastolic INTEGER,
            Cholesterol_Level REAL,
            Blood_Sugar_Level REAL,
            Dietary_Habits TEXT,
            Recommended_Calories INTEGER,
            Recommended_Protein REAL,
            Recommended_Carbs REAL,
            Recommended_Fats REAL,
            Recommended_Meal_Plan TEXT
        )
    ''')

    # Create recommendation_history table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS recommendation_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            message TEXT,
            bacteroidetes REAL,
            firmicutes REAL,
            actinobacteria REAL,
            proteobacteria REAL,
            diet TEXT,
            health_score INTEGER,
            reply TEXT,
            generated_at TEXT
        )
    ''')

    conn.commit()
    conn.close()

def load_csv_to_db(csv_file):
    if not os.path.exists(csv_file):
        print(f"CSV file {csv_file} not found!")
        return

    df = pd.read_csv(csv_file)

    # Handle missing values: fill with None or default
    df = df.fillna({
        'Age': 0,
        'BMI': 0.0,
        'Blood_Pressure_Systolic': 0,
        'Blood_Pressure_Diastolic': 0,
        'Cholesterol_Level': 0.0,
        'Blood_Sugar_Level': 0.0,
        'Recommended_Calories': 0,
        'Recommended_Protein': 0.0,
        'Recommended_Carbs': 0.0,
        'Recommended_Fats': 0.0
    })

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # Avoid duplicates: check if Patient_ID exists
    existing_ids = set()
    cursor.execute("SELECT Patient_ID FROM patient_diet_data")
    existing_ids = {row[0] for row in cursor.fetchall()}

    for _, row in df.iterrows():
        if row['Patient_ID'] not in existing_ids:
            cursor.execute('''
                INSERT INTO patient_diet_data (
                    Patient_ID, Age, Gender, BMI, Chronic_Disease,
                    Blood_Pressure_Systolic, Blood_Pressure_Diastolic,
                    Cholesterol_Level, Blood_Sugar_Level, Dietary_Habits,
                    Recommended_Calories, Recommended_Protein, Recommended_Carbs,
                    Recommended_Fats, Recommended_Meal_Plan
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                row['Patient_ID'], row['Age'], row['Gender'], row['BMI'], row['Chronic_Disease'],
                row['Blood_Pressure_Systolic'], row['Blood_Pressure_Diastolic'],
                row['Cholesterol_Level'], row['Blood_Sugar_Level'], row['Dietary_Habits'],
                row['Recommended_Calories'], row['Recommended_Protein'], row['Recommended_Carbs'],
                row['Recommended_Fats'], row['Recommended_Meal_Plan']
            ))

    conn.commit()
    conn.close()
    print("Dataset loaded successfully!")

if __name__ == "__main__":
    create_tables()
    load_csv_to_db('Personalized_Diet_Recommendations_cleaned.csv')