from llm_service import GroqLLMService
import logging

logger = logging.getLogger(__name__)


class VerificationEngine:
    def __init__(self):
        """Initialize verification engine with weights and Groq LLM service."""
        self.weights = {
            "source": 0.15,
            "nlp": 0.25,
            "image": 0.25,
            "geo": 0.20,
            "cross_source": 0.15
        }

        # Source credibility scores
        self.source_scores = {
            "twitter": 0.75,
            "reddit": 0.70,
            "news_api": 0.85,
            "user": 0.60,
            "official": 0.95
        }

        # Initialize Groq LLM service for enhanced reasoning
        self.llm_service = GroqLLMService()

    def calculate_confidence(self, nlp_result, cv_result, geo_result, source="user", cross_source_score=0.0):
        """
        Calculate overall confidence score combining all signals.

        Args:
            nlp_result (dict): NLP pipeline output
            cv_result (dict): CV pipeline output
            geo_result (dict): Geo engine output
            source (str): Data source
            cross_source_score (float): Corroboration score from independent sources (0.0 to 1.0)

        Returns:
            float: Confidence score (0.0 to 1.0)
        """
        # Extract individual scores
        nlp_score = self._calculate_nlp_score(nlp_result)
        image_score = self._calculate_image_score(cv_result)
        geo_score = self._calculate_geo_score(geo_result)
        source_score = self.source_scores.get(source, 0.60)
        # Ensure between 0 and 1
        cross_source_score = min(max(cross_source_score, 0.0), 1.0)

        # Weighted sum
        confidence = (
            self.weights["source"] * source_score +
            self.weights["nlp"] * nlp_score +
            self.weights["image"] * image_score +
            self.weights["geo"] * geo_score +
            self.weights["cross_source"] * cross_source_score
        )

        return min(max(confidence, 0.0), 1.0)  # Clamp between 0 and 1

    def _calculate_nlp_score(self, nlp_result):
        """Calculate score from NLP results."""
        if "error" in nlp_result:
            return 0.0

        sentiment_score = nlp_result.get("sentiment_score", 0.5)
        topic_confidence = nlp_result.get("topic_confidence", 0.5)

        # Combine sentiment and topic confidence
        nlp_score = (sentiment_score + topic_confidence) / 2
        return min(nlp_score, 1.0)

    def _calculate_image_score(self, cv_result):
        """Calculate score from CV results."""
        if "error" in cv_result or not cv_result:
            return 0.5  # Neutral if no image

        # Handle skipped image analysis
        if cv_result.get("skipped", False):
            return 0.5  # Neutral score for skipped analysis

        match_score = cv_result.get("image_match_score", 0.0)
        authenticity_score = cv_result.get("authenticity_score", 0.5)

        # Combine image quality with authenticity
        image_score = (match_score * 0.6 + authenticity_score * 0.4)
        return min(image_score, 1.0)

    def _calculate_geo_score(self, geo_result):
        """Calculate score from geo results."""
        if "error" in geo_result or not geo_result:
            return 0.5

        if geo_result.get("geo_verified", False):
            return 0.9

        if geo_result.get("region"):
            return 0.6  # Partial credit if location identified but not verified

        return 0.3  # Low score if no location found

    def is_verified(self, confidence_score, threshold=0.7):
        """Check if complaint meets verification threshold."""
        return confidence_score >= threshold

    def get_verification_details(self, nlp_result, cv_result, geo_result, source="user", cross_source_score=0.0):
        """Get detailed verification breakdown."""
        nlp_score = self._calculate_nlp_score(nlp_result)
        image_score = self._calculate_image_score(cv_result)
        geo_score = self._calculate_geo_score(geo_result)
        source_score = self.source_scores.get(source, 0.60)
        cross_source_score = min(max(cross_source_score, 0.0), 1.0)

        confidence = self.calculate_confidence(
            nlp_result, cv_result, geo_result, source, cross_source_score)

        return {
            "confidence": confidence,
            "is_verified": self.is_verified(confidence),
            "breakdown": {
                "source_score": source_score,
                "nlp_score": nlp_score,
                "image_score": image_score,
                "geo_score": geo_score,
                "cross_source_score": cross_source_score
            },
            "weights": self.weights
        }

    def get_verification_details_enhanced(self, complaint_text, nlp_result, cv_result, geo_result, source="user"):
        """
        Get detailed verification breakdown with optional Groq LLM reasoning.
        Keeps verification confidence deterministic and stores LLM priority separately.

        Args:
            complaint_text (str): Original complaint text
            nlp_result (dict): NLP pipeline output
            cv_result (dict): CV pipeline output
            geo_result (dict): Geo engine output
            source (str): Data source

        Returns:
            dict: Enhanced verification details including LLM reasoning
        """
        base_details = self.get_verification_details(
            nlp_result, cv_result, geo_result, source, cross_source_score=0.0)
        priority_score = 0.5
        llm_summary = None
        llm_priority = None
        llm_context = None
        enhanced = False

        # Enhance with LLM reasoning if available
        if self.llm_service.is_available():
            try:
                llm_summary = self.llm_service.summarize_complaint(
                    complaint_text, source)
                nlp_score = base_details["breakdown"]["nlp_score"]
                geo_verified = geo_result.get("geo_verified", False)
                llm_priority = self.llm_service.extract_priority_score(
                    llm_summary, nlp_score, geo_verified)
                llm_context = self.llm_service.generate_verification_context(
                    complaint_text, nlp_result, cv_result, geo_result
                )
                priority_score = llm_priority.get("priority_score", 0.5)
                enhanced = True
            except Exception as e:
                logger.error(
                    f"Error enhancing verification with LLM: {e}. Falling back to deterministic routing.")
        else:
            logger.debug(
                "LLM service not available. Using deterministic routing.")

        routing = self.get_routing_decision(
            confidence=base_details["confidence"],
            priority_score=priority_score,
        )

        return {
            **base_details,
            "routing": routing,
            "llm_summary": llm_summary,
            "llm_priority": llm_priority,
            "llm_context": llm_context,
            "enhanced": enhanced,
        }

    def set_source_credibility(self, source, score):
        """Update credibility score for a source."""
        if 0.0 <= score <= 1.0:
            self.source_scores[source] = score
        else:
            raise ValueError("Score must be between 0.0 and 1.0")

    def set_weights(self, new_weights):
        """Update verification weights."""
        if sum(new_weights.values()) != 1.0:
            raise ValueError("Weights must sum to 1.0")

        self.weights = new_weights

    def detect_duplicate(self, complaint, processed_complaints):
        """
        Simple duplicate detection based on text similarity.
        In production, use more sophisticated methods.
        """
        from difflib import SequenceMatcher

        current_text = complaint.get("text", "").lower()

        for processed in processed_complaints:
            processed_text = processed.get("text", "").lower()
            similarity = SequenceMatcher(
                None, current_text, processed_text).ratio()

            if similarity > 0.85:
                return True, similarity

        return False, 0.0

    def get_routing_decision(self, confidence, priority_score=0.5, verification_threshold=0.7, priority_threshold=0.8):
        """
        Decide how the complaint should be routed.

        Returns:
            dict: {
                "status": "verified" | "investigate" | "monitor",
                "needs_attention": bool,
                "reason": str
            }
        """
        is_verified = confidence >= verification_threshold
        is_high_priority = priority_score >= priority_threshold

        if is_verified:
            return {
                "status": "verified",
                "needs_attention": True,
                "reason": "Complaint passed verification threshold."
            }

        if is_high_priority:
            return {
                "status": "investigate",
                "needs_attention": True,
                "reason": "Complaint did not meet verification threshold but is high priority."
            }

        return {
            "status": "monitor",
            "needs_attention": False,
            "reason": "Complaint did not meet verification threshold and is not high priority."
        }
