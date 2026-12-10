# Personalized Nutrition Recommender System Using Gut Microbiome Data

An AI-powered Personalized Nutrition Recommender System that uses gut microbiome data to provide personalized dietary recommendations and nutrition insights.

## 📌 Project Overview

The project aims to provide personalized nutrition recommendations based on gut microbiome information. It includes a frontend interface, FastAPI backend, microbiome-based diet prediction, and a recommendation engine that maps diet types to specific food suggestions.

The system demonstrates an end-to-end prototype, from user input to personalized recommendation output.

## 🚀 Key Features

- FastAPI backend for handling application requests.
- Microbiome-based diet prediction.
- Recommendation engine for suggesting suitable food options.
- Personalized dietary recommendations.
- Interactive frontend interface.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI

### Machine Learning
- LightGBM model artifacts
- Data preprocessing
- Gut microbiome-based prediction

## 📂 Project Structure

```text
Personalized-Nutrition-Recommender/
│
├── backend/
│   ├── requirements.txt
│   ├── obesity_lgbm_model.pkl
│   ├── obesity_feature_columns.pkl
│   ├── obesity_label_encoder.pkl
│   └── preprocessor.pkl
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 🔍 Current Implementation Status

The project is developed as a prototype/MVP, focusing on building a functional workflow from user input to recommendation output.

Some advanced features, including real WhatsApp API integration and GPT-based dynamic explanation generation, are not yet implemented.

The project currently uses mock data and rule-based logic for certain recommendation workflows.

## 🔮 Future Enhancements

- Integrate real-time WhatsApp APIs such as Twilio.
- Add GPT-based dynamic nutrition explanations.
- Integrate realistic microbiome datasets such as the Human Microbiome Project (HMP).
- Improve recommendation accuracy with additional real-world data.
- Add interactive charts, chat history and user profiles.

## 🎯 Project Objective

To develop a personalized nutrition recommendation platform that combines gut microbiome information, machine learning and dietary insights to support more personalized food choices.

