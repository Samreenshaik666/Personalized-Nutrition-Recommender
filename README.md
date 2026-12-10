# Personalized Nutrition Recommender System using Gut Microbiome Data

## Project Status & Overview
In my project, I have successfully implemented the core pipeline including:
* **FastAPI Backend** 
* **Microbiome-based Diet Prediction**
* **Recommendation Engine** that maps diet types to specific food suggestions.

Overall, the system is fully functional at a basic level, and it is architecturally designed to be easily scalable into a real production-level application.

### Why Mock Data and Rule-Based Logic?
Currently, some advanced features like real WhatsApp API integration, GPT-based explanation generation, and a fully trained LightGBM model have purposefully not yet been implemented.

The reason is that this project was developed as a **prototype/MVP**. The primary focus was first on building a visually and architecturally complete working flow from user input to recommendation output. For simplicity, speed, and demonstration of the development stack, I used custom mock data and rule-based logic to substitute external boundaries.

### Future Improvements Roadmap
As part of future improvements, I plan to:
- **Integrate real-time communications**: Hook up real WhatsApp APIs (like Twilio).
- **LLM Integrations**: Connect to OpenAI GPT APIs for fully dynamic and intelligent explanations.
- **Machine Learning Expansion**: Currently, the system uses a synthetic microbiome dataset to demonstrate the end-to-end pipeline. As a next step, we plan to integrate a realistic dataset such as data from the Human Microbiome Project (HMP). This will improve the model's accuracy, allow more meaningful insights, and make the system closer to real-world applications. The architecture is already designed to support such datasets with minimal changes.
- **Frontend Enhancements**: Enhance the frontend with deeper interactive UI elements, robust charts, and persistent user features (e.g. Chat History, Profiles).
