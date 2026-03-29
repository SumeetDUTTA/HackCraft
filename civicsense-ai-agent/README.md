# 🧠 CivicSense AI Agent

A comprehensive AI agent for processing and verifying civic complaints using Natural Language Processing, Computer Vision, and Geo-tagging.

## 📋 Features

- **NLP Pipeline**: Sentiment analysis, topic classification, Named Entity Recognition
- **Computer Vision**: Image scene detection, image-text matching (CLIP), authenticity checking
- **Geo-tagging**: Location extraction and validation
- **Verification Engine**: Confidence scoring and duplicate detection
- **LLM Service**: Intelligent summarization, priority extraction, and multi-signal reasoning
- **Batch Processing**: Handle multiple complaints efficiently
- **Comprehensive Logging**: Track processing details

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- pip (Python package manager)
- 4GB+ RAM (8GB+ recommended)
- NVIDIA GPU (optional, for CUDA acceleration)

### Installation

1. **Navigate to project directory**:

   ```bash
   cd civicsense-ai-agent
   ```

2. **Create virtual environment**:

   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install dependencies**:

   Using `uv` (recommended for faster installation):

   ```bash
   pip install uv
   uv sync
   ```

   Or using pip directly:

   ```bash
   pip install -r requirements.txt
   ```

4. **Download spaCy model**:

   ```bash
   python -m spacy download en_core_web_sm
   ```

5. **Configure environment**:

   ```bash
   # Copy .env template and fill in your settings
   copy .env .env.local
   # Edit .env.local with your API keys and settings
   ```

### Running the Agent

**Basic Usage**:

```python
from main import CivicSenseAIAgent

# Initialize agent
agent = CivicSenseAIAgent(device="cpu")

# Process a complaint
complaint = {
    "text": "Severe water flooding in Delhi",
    "image_url": "https://example.com/flood.jpg",
    "user_location": "Delhi",
    "source": "twitter"
}

result = agent.process_complaint(complaint)
print(result)
```

**Run Examples**:

```bash
python main.py
```

## 📁 Project Structure

```
civicsense-ai-agent/
├── config.py                 # Configuration settings
├── nlp_pipeline.py          # Text processing module
├── cv_pipeline.py           # Image processing module
├── geo_engine.py            # Location extraction
├── verification_engine.py   # Confidence scoring
├── llm_service.py           # LLM/Groq integration
├── main.py                  # Main orchestrator
├── requirements.txt         # Dependencies
├── .env                     # Environment variables (template)
└── README.md               # This file
```

## 🔧 Key Components

### 1. NLP Pipeline (`nlp_pipeline.py`)

Processes text complaints through multiple stages:

- **Sentiment Analysis**: Determines sentiment (positive/negative/neutral)
- **Topic Classification**: Categorizes complaint type
- **Named Entity Recognition**: Extracts locations, organizations, people

```python
from nlp_pipeline import NLPPipeline

nlp = NLPPipeline()
result = nlp.process_text("Water flooding in Delhi Gate")
# Returns: sentiment, topic, entities, confidence scores
```

### 2. Computer Vision Pipeline (`cv_pipeline.py`)

Analyzes images from complaints:

- **Scene Detection**: Identifies what's in the image
- **CLIP Matching**: Matches image with text description
- **Authenticity Check**: Basic image manipulation detection

```python
from cv_pipeline import CVPipeline

cv = CVPipeline(device="cpu")
result = cv.process_image("https://example.com/image.jpg", "flood damage")
# Returns: scene label, match score, authenticity score
```

### 3. Geo Engine (`geo_engine.py`)

Extracts and validates locations:

- **Location Extraction**: From NER results
- **Geocoding**: Converts location names to coordinates
- **Caching**: Stores geocoded results for efficiency

```python
from geo_engine import GeoEngine

geo = GeoEngine()
result = geo.extract_location(entities, user_location="Delhi")
# Returns: region, latitude, longitude, verified status
```

### 4. Verification Engine (`verification_engine.py`)

Combines all signals into confidence score:

- **Weighted Scoring**: Source, NLP, Image, Geo, Cross-source
- **Threshold-based Verification**: Determines if complaint is verified
- **Duplicate Detection**: Identifies similar complaints

```python
from verification_engine import VerificationEngine

verification = VerificationEngine()
confidence = verification.calculate_confidence(nlp_result, cv_result, geo_result)
is_verified = verification.is_verified(confidence)
```

### 5. LLM Service (`llm_service.py`)

Groq-powered LLM service that provides advanced reasoning and prioritization:

- **Summarization**: Extracts key phrases, identifies issue type and urgency
- **Priority Scoring**: Assesses the severity and computes a priority score
- **Context Generation**: Provides explanation and recommends next steps

```python
from llm_service import GroqLLMService

llm = GroqLLMService()
summary = llm.summarize_complaint("Severe water flooding near Delhi Gate")
# Returns: summary, issue_type, urgency, key_phrases, estimated_severity
```

## 📊 Output Format

Each processed complaint returns:

```json
{
  "timestamp": "2024-03-26T10:30:45.123456",
  "text": "Original complaint text",
  "source": "twitter",
  "nlp": {
    "sentiment": "negative",
    "sentiment_score": 0.95,
    "topic": "water",
    "topic_confidence": 0.89,
    "entities": [["Delhi", "GPE"]]
  },
  "cv": {
    "image_label": "flood",
    "image_match_score": 0.78,
    "image_verified": true,
    "authenticity_score": 0.85
  },
  "geo": {
    "region": "Delhi",
    "latitude": 28.7041,
    "longitude": 77.1025,
    "geo_verified": true
  },
  "verification": {
    "confidence": 0.87,
    "is_verified": true,
    "is_duplicate": false,
    "breakdown": {
      "source_score": 0.75,
      "nlp_score": 0.92,
      "image_score": 0.78,
      "geo_score": 0.90,
      "cross_source_score": 0.80
    }
  }
}
```

## 🎛️ Configuration

### Device Selection

Set processing device in `.env` or code:

```python
agent = CivicSenseAIAgent(device="cuda")  # For GPU
agent = CivicSenseAIAgent(device="cpu")   # For CPU
```

### API Keys Configuration

Ensure these are set in your `.env` file:

```env
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here
```

### Verification Thresholds

Modify in `verification_engine.py`:

```python
# Adjust confidence threshold (default: 0.7)
is_verified = verification.is_verified(confidence, threshold=0.75)

# Update source credibility scores
verification.set_source_credibility("twitter", 0.80)
```

### Custom Weights

Customize verification weights:

```python
new_weights = {
    "source": 0.20,
    "nlp": 0.30,
    "image": 0.20,
    "geo": 0.20,
    "cross_source": 0.10
}
verification.set_weights(new_weights)
```

## 📝 Usage Examples

### Single Complaint

```python
from main import CivicSenseAIAgent

agent = CivicSenseAIAgent()
complaint = {
    "text": "Pothole on Main Street",
    "user_location": "Mumbai",
    "source": "user"
}
result = agent.process_complaint(complaint)
```

### Batch Processing

```python
complaints = [
    {"text": "Flood in area A", "source": "twitter"},
    {"text": "Garbage pile in area B", "source": "user"},
    {"text": "Fire incident in area C", "source": "news_api"}
]

results = agent.batch_process(complaints)
```

### Export Results

```python
agent.export_results("output.json")
verified = agent.get_verified_complaints()
```

## 🔍 Logging

The agent provides detailed logging of processing steps:

```
[2024-03-26 10:30:45] INFO - Initializing CivicSense AI Agent...
[2024-03-26 10:30:46] INFO - ✓ NLP Pipeline initialized
[2024-03-26 10:30:47] INFO - ✓ CV Pipeline initialized
[2024-03-26 10:30:47] INFO - Processing new complaint...
[2024-03-26 10:30:48] INFO - [1/5] Running NLP Pipeline...
[2024-03-26 10:30:49] INFO -   • Sentiment: negative
[2024-03-26 10:30:49] INFO - [2/5] Running Computer Vision Pipeline...
...
```

## 🐛 Troubleshooting

### Issue: "spaCy model not found"

```bash
python -m spacy download en_core_web_sm
```

### Issue: "CUDA out of memory"

```python
agent = CivicSenseAIAgent(device="cpu")  # Switch to CPU
```

### Issue: "Geocoder timeout"

- This is normal for large batches
- The engine will return partial results
- Locations are cached for retry efficiency

### Issue: Transformer models downloading

- First run will download models (large files)
- Ensure stable internet connection
- Models are cached locally for subsequent runs

## ⚙️ Performance Tips

1. **Use GPU**: Set `device="cuda"` if available (20-50x faster)
2. **Batch Processing**: Process multiple complaints together
3. **Caching**: Geo locations are cached automatically
4. **Model Optimization**: Use quantized models for faster inference

## 📚 API Reference

### CivicSenseAIAgent

#### Methods

- `process_complaint(complaint_data)` - Process single complaint
- `batch_process(complaints_list)` - Process multiple complaints
- `get_processed_complaints()` - Retrieve all processed complaints
- `get_verified_complaints()` - Get only verified complaints
- `export_results(filepath)` - Export results to JSON
- `clear_history()` - Clear processing history

### NLPPipeline

- `process_text(text)` - Full NLP processing
- `extract_locations(entities)` - Extract location entities
- `get_all_ners(text)` - Get all named entities

### CVPipeline

- `process_image(image_url, text_description)` - Process single image
- `batch_process_images(image_urls, text_descriptions)` - Batch image processing

### GeoEngine

- `extract_location(entities, user_location)` - Extract and verify location
- `validate_coordinates(latitude, longitude)` - Validate coordinates
- `clear_cache()` - Clear location cache

### VerificationEngine

- `calculate_confidence(nlp_result, cv_result, geo_result, source)` - Calculate confidence
- `is_verified(confidence_score, threshold)` - Check if verified
- `detect_duplicate(complaint, processed_complaints)` - Detect duplicates
- `set_source_credibility(source, score)` - Update source credibility
- `set_weights(new_weights)` - Update verification weights

### GroqLLMService

- `summarize_complaint(complaint_text, source)` - Summarize complaint and extract metadata
- `extract_priority_score(summary, nlp_score, geo_verified)` - Generate priority score
- `generate_verification_context(...)` - Generate reasoning and context

## 📄 License

This project is part of CivicSense platform.

## 🤝 Support

For issues or questions, please refer to the main CivicSense documentation.
