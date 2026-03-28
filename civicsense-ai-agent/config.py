import os
from dotenv import load_dotenv

load_dotenv()

# Model configs
SPACY_MODEL = "en_core_web_sm"
TRANSFORMERS_MODEL = "distilbert-base-uncased"

# MongoDB
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = "civicsense"
RAW_POSTS = "raw_posts"
PROCESSED_POSTS = "processed_posts"

# Thresholds
CONFIDENCE_THRESHOLD = 0.7
IMAGE_MATCH_THRESHOLD = 0.6

# API Keys
GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

# Groq LLM Configuration
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
GROQ_TEMPERATURE = 0.3  # Lower = more deterministic (good for classification)
GROQ_MAX_TOKENS = 1024  # Reasonable limit for complaint analysis

# Device
DEVICE = "cuda"  # Change to "cpu" if no GPU available
