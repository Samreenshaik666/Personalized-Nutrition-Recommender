# 🤖 AI Chatbot Setup Guide

This project now includes a **free local AI chatbot** powered by Ollama for personalized nutrition guidance.

## Features

✅ **Free & Local** - Uses Ollama (no paid APIs)  
✅ **Nutrition Expert** - Answers diet questions & provides guidance  
✅ **Safe** - Non-medical advice only  
✅ **Personalized** - Uses your BMI, diet plan, and health info  
✅ **Optional** - App works even if Ollama is not running

## Prerequisites

- Ollama installed: https://ollama.com/download
- Backend running: FastAPI with nutrition models
- Frontend running: React/Vite

## Setup Steps

### Step 1: Install Ollama

Download and install from: **https://ollama.com/download**

Available for:
- macOS
- Linux  
- Windows

### Step 2: Pull the Gemma3 Model

After installing Ollama, run this command in your terminal:

```bash
ollama pull gemma3
```

⏱️ **Time:** ~5-10 minutes (model size: ~2.5GB)  
☑️ **Note:** This only needs to be done once

### Step 3: Start Ollama

Run Ollama in the background:

```bash
ollama serve
```

✅ Ollama will be running at: `http://localhost:11434`

### Step 4: Start the Backend API

In another terminal, navigate to the backend directory:

```bash
cd backend
python -m uvicorn main:app --reload
```

✅ API running at: `http://localhost:8000`  
✅ Swagger UI: `http://localhost:8000/docs`

### Step 5: Start the Frontend

In another terminal, navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend running at: `http://localhost:5173`

### Step 6: Test the Chatbot

1. Open `http://localhost:5173` in your browser
2. Get your nutrition recommendation first (fill the form)
3. Go to the **💬 CHATBOT** tab
4. Ask a question like:
   - "What foods should I eat for my diet?"
   - "How can I improve my gut health?"
   - "What about breakfast options?"

## API Endpoint

### POST /chat

**Request:**
```json
{
  "message": "What should I eat for breakfast?",
  "bmi": 24.5,
  "diet_plan": "Balanced Diet",
  "obesity_level": "Normal"
}
```

**Response:**
```json
{
  "success": true,
  "reply": "For a balanced diet breakfast, try: Oats with fruits and milk, or Poha with vegetables..."
}
```

## Chatbot Behavior

✅ **Will do:**
- Give simple diet guidance
- Explain meal recommendations
- Answer questions about breakfast/lunch/dinner
- Suggest healthy foods
- Provide nutrition tips
- Explain why certain foods are recommended

❌ **Will NOT do:**
- Prescribe medicines
- Replace doctor consultation
- Give medical diagnoses
- Provide personal medical advice

## Troubleshooting

### "AI chatbot is not running. Please start Ollama and try again."

**Solution:** Make sure Ollama is running:
```bash
ollama serve
```

### Model not found error

**Solution:** Pull the model:
```bash
ollama pull gemma3
```

### Port 11434 already in use

**Solution:** Ollama is trying to use port 11434 which is in use. Either:
1. Stop other services using this port
2. Or use a different port: `ollama serve --addr 127.0.0.1:11435`

### Slow responses from chatbot

**Solution:** This is normal for local AI models. The first request may take 10-30 seconds. Subsequent requests are faster.

### Frontend can't reach backend

**Solution:** Make sure backend is running at `http://localhost:8000` and CORS is enabled.

## Performance Notes

- **First response:** 10-30 seconds (model loading)
- **Subsequent responses:** 5-15 seconds (depending on message length)
- **Memory usage:** ~3GB for gemma3 model

## API Requirements

Updated `requirements.txt` includes:
- `requests` - for calling Ollama API

Install with:
```bash
pip install -r requirements.txt
```

## What's New

### Backend Changes
- ✅ Added `import requests` for API calls
- ✅ Added `ChatInput` schema for chat requests
- ✅ Added `get_chatbot_reply()` function
- ✅ Added `POST /chat` endpoint
- ✅ Error handling if Ollama is not running

### Frontend Changes
- ✅ Added chatbot state management
- ✅ Added chat message history
- ✅ Added "💬 CHATBOT" tab
- ✅ Beautiful chat UI with bubbles
- ✅ Auto-scroll to latest messages
- ✅ Sends user health data to chatbot for context

## Keep Existing Features Safe

✅ Original `/predict` endpoint unchanged  
✅ All existing tabs work normally  
✅ Meal plans unaffected  
✅ Original models still loaded  
✅ Chatbot is completely optional

## Examples

### Example 1: Asking about breakfast
**You:** "What's a good breakfast for my diet plan?"  
**Bot:** "For a High-Protein Diet, try Eggs + Oats + Nuts. This provides about 25g protein and supports muscle building..."

### Example 2: Asking about gut health
**You:** "How can I improve my gut health?"  
**Bot:** "For gut health, include probiotic foods like curd or yogurt daily, increase fiber from vegetables and fruits..."

### Example 3: Ask about specific foods
**You:** "Can I eat rice?"  
**Bot:** "For your Low-Carb Diet plan, rice intake should be limited. Consider brown rice in smaller portions..."

## Support

If you encounter issues:
1. Check that Ollama is running: `ollama serve`
2. Check that the model is pulled: `ollama pull gemma3`
3. Verify API endpoint: `http://localhost:8000/docs`
4. Check browser console for errors
5. Check terminal for API errors

## Enjoy! 🥗🤖

Your app now has an AI nutrition assistant!
