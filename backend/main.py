import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import uvicorn
from dotenv import load_dotenv
import google.generativeai as genai
import json

load_dotenv()

# Configure Google Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-1.5-flash')
else:
    model = None
    print("WARNING: GEMINI_API_KEY not found in .env. AI processing will use basic analysis.")

app = FastAPI(title="CivicSense AI Processing Service")

class ProcessRequest(BaseModel):
    id: str
    text: str
    location: Optional[str] = "Unknown"

@app.post("/process-text")
async def process_text(request: ProcessRequest):
    try:
        if model:
            # Construct a prompt for structured output
            prompt = f"""
            Analyze the following social media/news post about a civic issue in India.
            Post text: "{request.text}"
            Reported location: "{request.location}"

            Provide the results in a JSON format with exactly these fields:
            - translated_text: The text translated to English (if not already in English)
            - sentiment: Must be one of: 'negative', 'neutral', 'positive' (most complaints are negative)
            - topic: Categorize into one: 'water', 'electricity', 'traffic', 'healthcare', 'roads', 'waste_management', 'crime', 'infrastructure', or 'other'
            - region: Extract the specific district or area if mentioned, otherwise use "{request.location}"
            - confidence: A numerical value between 0.0 and 1.0 representing analysis confidence

            Output only the valid JSON.
            """
            
            response = model.generate_content(prompt)
            # Remove markdown backticks if present
            content = response.text.strip()
            if content.startswith("```json"):
                content = content[7:-3].strip()
            elif content.startswith("```"):
                content = content[3:-3].strip()

            result = json.loads(content)
            return result
        else:
            # Very basic fallback analysis
            text_lower = request.text.lower()
            topic = "other"
            if any(k in text_lower for k in ["water", "supply", "leak"]): topic = "water"
            elif any(k in text_lower for k in ["traffic", "jam", "road", "pothole"]): topic = "traffic"
            elif any(k in text_lower for k in ["electricity", "power", "blackout", "light"]): topic = "electricity"
            elif any(k in text_lower for k in ["garbage", "trash", "waste", "clean"]): topic = "waste_management"
            
            return {
                "translated_text": request.text,
                "sentiment": "negative" if len(request.text) > 30 else "neutral",
                "topic": topic,
                "region": request.location,
                "confidence": 0.85
            }

    except Exception as e:
        print(f"Error processing AI: {e}")
        # Return fallback on error to ensure pipeline doesn't break
        return {
            "translated_text": request.text,
            "sentiment": "neutral",
            "topic": "other",
            "region": request.location,
            "confidence": 0.5
        }

@app.get("/health")
def health_check():
    return {"status": "ok", "gemini_ready": model is not None}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
