import spacy
from transformers import pipeline
from textblob import TextBlob
import warnings

warnings.filterwarnings("ignore")


class NLPPipeline:
    def __init__(self):
        """Initialize NLP models and pipelines."""
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("spaCy model not found. Download it with: python -m spacy download en_core_web_sm")
            self.nlp = None
        
        self.sentiment_analyzer = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
        self.zero_shot = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
        
    def process_text(self, text):
        """
        Process text through NLP pipeline.
        
        Args:
            text (str): Input text to process
            
        Returns:
            dict: NLP processing results
        """
        if not text:
            return {"error": "Empty text"}
        
        # Sentiment analysis
        sentiment = self.sentiment_analyzer(text[:512])[0]
        
        # NER - extract entities
        entities = []
        if self.nlp:
            doc = self.nlp(text)
            entities = [(ent.text, ent.label_) for ent in doc.ents]
        
        # Topic classification
        topics = ["water", "garbage", "fire", "pothole", "electricity", "road", "drainage", "pollution"]
        classification = self.zero_shot(text[:512], topics, multi_label=True)
        
        return {
            "sentiment": sentiment["label"],
            "sentiment_score": sentiment["score"],
            "entities": entities,
            "topic": classification["labels"][0] if classification["labels"] else "unknown",
            "topic_confidence": classification["scores"][0] if classification["scores"] else 0.0,
            "all_topics": list(zip(classification["labels"], classification["scores"]))
        }
    
    def extract_locations(self, entities):
        """Extract location entities from recognized entities."""
        locations = [ent[0] for ent in entities if ent[1] == "GPE"]
        return locations
    
    def extract_organizations(self, entities):
        """Extract organization entities from recognized entities."""
        orgs = [ent[0] for ent in entities if ent[1] == "ORG"]
        return orgs
    
    def get_all_ners(self, text):
        """Get all named entities with their labels."""
        if not self.nlp:
            return {}
        
        doc = self.nlp(text)
        ner_dict = {}
        
        for ent in doc.ents:
            if ent.label_ not in ner_dict:
                ner_dict[ent.label_] = []
            ner_dict[ent.label_].append(ent.text)
        
        return ner_dict
