import json
import logging
import sys

from main import CivicSenseAIAgent

logging.basicConfig(level=logging.ERROR)
logger = logging.getLogger(__name__)

_agent = None


def get_agent():
    global _agent
    if _agent is None:
        _agent = CivicSenseAIAgent(device="cpu")
    return _agent


def normalize_source(source):
    source_map = {
        "portal": "user",
        "form": "user",
        "web_portal": "user",
        "news": "official",
        "news_api": "official",
    }
    return source_map.get(source, source or "user")


def normalize_topic(topic):
    topic_map = {
        "garbage": "waste_management",
        "road": "infrastructure",
        "pothole": "infrastructure",
        "drainage": "infrastructure",
        "unknown": "general",
        "other": "general",
    }
    return topic_map.get(topic, topic or "general")


def normalize_sentiment(sentiment):
    sentiment_map = {
        "POSITIVE": "positive",
        "NEGATIVE": "negative",
        "NEUTRAL": "neutral",
    }
    return sentiment_map.get(sentiment, (sentiment or "neutral").lower())


def main():
    try:
        payload = json.load(sys.stdin)
        complaint = {
            "text": payload.get("text", ""),
            "image_url": payload.get("imageUrl") or None,
            "user_location": payload.get("location") or None,
            "source": normalize_source(payload.get("source")),
        }

        result = get_agent().process_complaint(complaint)
        if "error" in result:
            raise RuntimeError(result["error"])

        result["source"] = complaint["source"]
        result["nlp"]["sentiment"] = normalize_sentiment(result["nlp"].get("sentiment"))
        result["nlp"]["topic"] = normalize_topic(result["nlp"].get("topic"))

        print(json.dumps(result, ensure_ascii=False))
    except Exception as exc:
        logger.exception("Bridge execution failed")
        print(json.dumps({"error": str(exc)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
