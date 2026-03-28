# 🧠 CivicSense AI — Full Architecture (AI + NLP + Computer Vision)

## 📥 Data Sources

- User Complaint Form (text + image)
- Social Media (Twitter/Reddit)
- News APIs

---

## 🔄 Data Flow Overview

Input (text + image)
→ Backend (Node.js)
→ MongoDB (raw_posts)
→ AI Processing (Python)
→ Verification Engine
→ MongoDB (processed_posts)
→ Dashboard (Next.js)

---

## ⚙️ 1. Data Ingestion Layer (Backend)

- Built using Node.js + Express
- Collects data from:
  - APIs
  - User input
- Stores raw data

### Example

```json
{
  "text": "Water flooding in Delhi",
  "image_url": "...",
  "source": "twitter"
}

🗄️ 2. Database Layer (MongoDB)
raw_posts

    Stores unprocessed data

processed_posts

    Stores AI + verification results

🧠 3. NLP Pipeline (Text Processing)

    Language Detection

    Translation

    Sentiment Analysis

    Topic Classification

    Named Entity Recognition (NER)

Output:

    sentiment

    topic

    region

👁️ 4. Computer Vision Pipeline (Image Processing)

    Image Input (URL)

    Scene Detection (flood, garbage, fire, etc.)

    CLIP Model (image ↔ text similarity)

    Image Authenticity Check

Output:

    image_label

    image_match_score

    image_verified

🌍 5. Geo-Tagging Engine

    Extract location from text (NER)

    Use metadata (user input / tweet location)

    Optional: Maps API

Output:

    region

    geo_verified

🔍 6. Verification Engine

Combines multiple signals:

    Source credibility

    NLP consistency

    Image-text matching

    Geo-location validation

    Duplicate detection

    Cross-source validation

Confidence Formula:

confidence_score =
  source_score +
  nlp_score +
  image_score +
  geo_score +
  cross_source_score

✅ 7. Final Output (Processed Data)

{
  "text": "...",
  "sentiment": "negative",
  "topic": "water",
  "region": "Delhi",
  "image_verified": true,
  "geo_verified": true,
  "confidence": 0.87,
  "is_verified": true
}

📊 8. Analytics Layer

    Trend detection

    Region-wise aggregation

    Alert generation

🖥️ 9. Frontend Dashboard

    Heatmap (region-wise complaints)

    Trending issues

    Sentiment charts

    Alerts

    Verified complaints only

🚀 One-Line Summary

Multimodal AI system that combines NLP, computer vision, and geo-analysis to verify and analyze real-world complaints in real-time.
