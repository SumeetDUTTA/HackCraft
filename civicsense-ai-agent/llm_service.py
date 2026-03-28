"""
Groq LLM Service for Enhanced Complaint Analysis.
Provides intelligent summarization, priority extraction, and multi-signal reasoning.
"""

import json
import logging
from typing import Optional, Dict, Any
from groq import Groq
import config

logger = logging.getLogger(__name__)


class GroqLLMService:
    """
    Service for Groq-powered LLM analysis.
    Handles complaint summarization, priority scoring, and insight generation.
    """
    
    def __init__(self):
        """Initialize Groq client with configuration."""
        if not config.GROQ_API_KEY:
            logger.warning("GROQ_API_KEY not configured. LLM features will be unavailable.")
            self.client = None
        else:
            self.client = Groq(api_key=config.GROQ_API_KEY)
        
        self.model = config.GROQ_MODEL
        self.temperature = config.GROQ_TEMPERATURE
        self.max_tokens = config.GROQ_MAX_TOKENS
        self.cache = {}  # Simple response cache to avoid duplicate API calls
    
    def is_available(self) -> bool:
        """Check if Groq service is available."""
        return self.client is not None
    
    def summarize_complaint(self, complaint_text: str, source: str = "user") -> Dict[str, Any]:
        """
        Summarize a complaint into key insights.
        
        Args:
            complaint_text (str): Full complaint text
            source (str): Source of complaint (twitter, reddit, user, etc.)
        
        Returns:
            dict: {
                'summary': str,  # Brief 1-2 sentence summary
                'issue_type': str,  # Main category (flood, pothole, garbage, etc.)
                'urgency': str,  # "critical", "high", "medium", or "low"
                'key_phrases': list[str],  # Extracted key terms
                'estimated_severity': float  # 0.0-1.0 severity score
            }
        """
        if not self.is_available():
            logger.warning("Groq not available; returning placeholder summary.")
            return {
                "summary": complaint_text[:100] + ("..." if len(complaint_text) > 100 else ""),
                "issue_type": "unknown",
                "urgency": "medium",
                "key_phrases": [],
                "estimated_severity": 0.5
            }
        
        # Check cache to avoid duplicate API calls
        cache_key = f"summarize_{hash(complaint_text)}"
        if cache_key in self.cache:
            logger.debug(f"Cache hit for summarization")
            return self.cache[cache_key]
        
        prompt = f"""Analyze this civic complaint and provide a JSON response with exactly these fields:
{{
    "summary": "1-2 sentence summary of the issue",
    "issue_type": "one of: flood, pothole, garbage, fire, landslide, accident, clean, other",
    "urgency": "one of: critical, high, medium, low",
    "key_phrases": ["list", "of", "important", "keywords"],
    "estimated_severity": 0.5
}}

Complaint from {source}:
"{complaint_text}"

IMPORTANT: Respond with ONLY valid JSON, no markdown, no explanations."""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=self.temperature,
                max_tokens=self.max_tokens,
                timeout=10.0
            )
            
            response_text = response.choices[0].message.content.strip()
            
            # Parse JSON response
            result = json.loads(response_text)
            
            # Validate required fields
            required_fields = ["summary", "issue_type", "urgency", "key_phrases", "estimated_severity"]
            if not all(field in result for field in required_fields):
                logger.warning(f"Groq response missing required fields. Got: {result.keys()}")
                raise ValueError("Missing required fields in response")
            
            # Ensure severity is a float between 0-1
            result["estimated_severity"] = max(0.0, min(1.0, float(result["estimated_severity"])))
            
            self.cache[cache_key] = result
            logger.info(f"Summarized complaint as '{result['issue_type']}' with urgency '{result['urgency']}'")
            return result
        
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse Groq JSON response: {e}")
            return self._get_fallback_summary(complaint_text)
        except Exception as e:
            logger.error(f"Groq API error during summarization: {e}")
            return self._get_fallback_summary(complaint_text)
    
    def extract_priority_score(self, 
                               summary: Dict[str, Any],
                               nlp_score: float,
                               geo_verified: bool) -> Dict[str, Any]:
        """
        Generate a priority score by reasoning across multiple signals.
        
        Args:
            summary (dict): Output from summarize_complaint()
            nlp_score (float): NLP confidence score (0.0-1.0)
            geo_verified (bool): Whether location has been verified
        
        Returns:
            dict: {
                'priority_score': float,  # 0.0-1.0 combined priority
                'recommendation': str,  # "escalate", "investigate", "monitor", "low_priority"
                'reasoning': str  # Brief explanation of decision
            }
        """
        if not self.is_available():
            logger.warning("Groq not available; using heuristic priority.")
            return self._calc_heuristic_priority(summary, nlp_score, geo_verified)
        
        prompt = f"""Given these civic complaint signals, provide priority assessment as JSON:
{{
    "priority_score": 0.75,
    "recommendation": "one of: escalate, investigate, monitor, low_priority",
    "reasoning": "brief explanation"
}}

Signals:
- Issue Type: {summary.get('issue_type', 'unknown')}
- Urgency Flag: {summary.get('urgency', 'medium')}
- Severity (1-10): {int(summary.get('estimated_severity', 0.5) * 10)}
- NLP Confidence: {nlp_score:.2f}
- Location Verified: {geo_verified}

Respond with ONLY valid JSON."""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=256,
                timeout=10.0
            )
            
            result = json.loads(response.choices[0].message.content.strip())
            result["priority_score"] = max(0.0, min(1.0, float(result["priority_score"])))
            logger.info(f"Priority score calculated: {result['priority_score']:.2f} ({result['recommendation']})")
            return result
        
        except Exception as e:
            logger.error(f"Groq API error during priority extraction: {e}")
            return self._calc_heuristic_priority(summary, nlp_score, geo_verified)
    
    def generate_verification_context(self,
                                     complaint_text: str,
                                     nlp_result: Dict[str, Any],
                                     cv_result: Dict[str, Any],
                                     geo_result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate reasoning and confidence justification using multi-signal analysis.
        
        Args:
            complaint_text (str): Original complaint
            nlp_result (dict): NLP pipeline output
            cv_result (dict): CV pipeline output
            geo_result (dict): Geo engine output
        
        Returns:
            dict: {
                'context': str,  # Reasoning explanation
                'confidence_justification': str,  # Why this confidence level
                'recommended_action': str  # Next steps
            }
        """
        if not self.is_available():
            logger.warning("Groq not available; skipping verification context generation.")
            return {
                "context": "Signals analyzed through deterministic pipeline.",
                "confidence_justification": "Multi-source verification applied.",
                "recommended_action": "Review complaint priority and route to relevant authority."
            }
        
        # Building concise signal summary
        nlp_summary = f"Sentiment: {nlp_result.get('sentiment_score', 0.5):.2f}, Topic confidence: {nlp_result.get('topic_confidence', 0.5):.2f}"
        cv_summary = f"Image match: {cv_result.get('image_match_score', 0.0):.2f}" if cv_result else "No image"
        geo_summary = f"Location: {geo_result.get('region', 'unknown')}, Verified: {geo_result.get('geo_verified', False)}"
        
        prompt = f"""You are a JSON API. You must respond with ONLY a valid JSON object — no markdown, no code fences, no explanation, no extra text before or after.

Output exactly this structure:
{{
    "context": "brief explanation of the signal analysis",
    "confidence_justification": "why this complaint is credible or not",
    "recommended_action": "one of: escalate, investigate, archive, or monitor"
}}

Input signals:
- NLP: {nlp_summary}
- Vision: {cv_summary}
- Location: {geo_summary}
- Complaint: {complaint_text[:200]}

Return ONLY the JSON object. Do not wrap it in ```json``` or any other formatting."""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.2,
                max_tokens=256,
                timeout=10.0
            )
            
            raw = response.choices[0].message.content.strip()
            logger.debug(f"Raw Groq response: {raw}")
            
            # strip markdown code fences if model ignores instructions
            if raw.startswith("```"):
              raw = raw.split("```")[1]
              if raw.startswith("json"):
                raw = raw[4:]
            result = json.loads(raw.strip())
            return result
        
        except Exception as e:
            logger.error(f"Groq API error during context generation: {e}")
            return {
                "context": "Multi-signal verification applied.",
                "confidence_justification": "Deterministic analysis completed.",
                "recommended_action": "Route to relevant civic authority."
            }
    
    @staticmethod
    def _get_fallback_summary(text: str) -> Dict[str, Any]:
        """Fallback summary when Groq is unavailable."""
        return {
            "summary": text[:150],
            "issue_type": "unknown",
            "urgency": "medium",
            "key_phrases": [],
            "estimated_severity": 0.5
        }
    
    @staticmethod
    def _calc_heuristic_priority(summary: Dict[str, Any],
                                nlp_score: float,
                                geo_verified: bool) -> Dict[str, Any]:
        """Fallback priority calculation using heuristics."""
        urgency_weights = {"critical": 1.0, "high": 0.75, "medium": 0.5, "low": 0.25}
        urgency = summary.get("urgency", "medium")
        base_score = urgency_weights.get(urgency, 0.5)
        
        # Adjust for NLP and geo signals
        adjusted_score = base_score * 0.6 + nlp_score * 0.3 + (0.1 if geo_verified else 0.0)
        adjusted_score = max(0.0, min(1.0, adjusted_score))
        
        if adjusted_score >= 0.75:
            recommendation = "escalate"
        elif adjusted_score >= 0.5:
            recommendation = "investigate"
        elif adjusted_score >= 0.25:
            recommendation = "monitor"
        else:
            recommendation = "low_priority"
        
        return {
            "priority_score": adjusted_score,
            "recommendation": recommendation,
            "reasoning": f"Priority based on {urgency} urgency + NLP confidence + geo verification."
        }
