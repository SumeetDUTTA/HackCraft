import json
import logging
from datetime import datetime

from cv_pipeline import CVPipeline
from geo_engine import GeoEngine
from nlp_pipeline import NLPPipeline
from verification_engine import VerificationEngine

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


class CivicSenseAIAgent:
    """
    Main AI Agent for CivicSense platform.
    Orchestrates NLP, Computer Vision, Geo-tagging, and Verification pipelines.
    """

    def __init__(self, device="cpu"):
        """
        Initialize the AI agent with all pipelines.

        Args:
            device (str): "cpu" or "cuda" for processing device
        """
        logger.info("Initializing CivicSense AI Agent...")

        try:
            self.nlp = NLPPipeline()
            logger.info("✓ NLP Pipeline initialized")

            self.cv = CVPipeline(device=device)
            logger.info("✓ CV Pipeline initialized")

            self.geo = GeoEngine()
            logger.info("✓ Geo Engine initialized")

            self.verification = VerificationEngine()
            logger.info("✓ Verification Engine initialized")

            self.processed_complaints = []
            logger.info("✓ CivicSense AI Agent ready!")

        except Exception as e:
            logger.error(f"Error initializing agent: {e}")
            raise

    def process_complaint(self, complaint_data):
        """
        Process a single complaint through all available pipelines.

        Args:
            complaint_data (dict):
                {
                    "text": str (required),
                    "image_url": str (optional),
                    "user_location": str (optional),
                    "source": str (optional, default="user")
                }

        Returns:
            dict: Processed complaint with analysis and verification results
        """
        logger.info("-" * 60)
        logger.info("Processing new complaint...")

        if not complaint_data or "text" not in complaint_data:
            logger.error("Invalid input: 'text' field is required")
            return {"error": "Text field is required"}

        text = complaint_data["text"]
        if not isinstance(text, str) or not text.strip():
            logger.error("Invalid input: complaint text cannot be empty")
            return {"error": "Complaint text cannot be empty"}

        text = text.strip()
        image_url = complaint_data.get("image_url")
        user_location = complaint_data.get("user_location")
        source = complaint_data.get("source", "user")

        logger.info(f"Text: {text[:50]}...")
        logger.info(f"Source: {source}")

        try:
            logger.info("[1/5] Running NLP Pipeline...")
            nlp_result = self.nlp.process_text(text)
            if "error" in nlp_result:
                logger.error(f"NLP processing failed: {nlp_result['error']}")
                return {"error": f"NLP processing failed: {nlp_result['error']}"}

            logger.info(f"  • Sentiment: {nlp_result['sentiment']}")
            logger.info(f"  • Topic: {nlp_result['topic']}")
            logger.info(f"  • Entities found: {len(nlp_result['entities'])}")

            cv_result = {}
            if image_url:
                logger.info("[2/5] Running Computer Vision Pipeline...")
                cv_result = self.cv.process_image(image_url, text)
                logger.info(f"  • Scene: {cv_result.get('image_label', 'unknown')}")
                logger.info(f"  • Match Score: {cv_result.get('image_match_score', 0):.2f}")
                logger.info(f"  • Authenticity: {cv_result.get('authenticity_score', 0):.2f}")
            else:
                logger.info("[2/5] Skipping CV Pipeline (no image provided)")

            logger.info("[3/5] Running Geo Engine...")
            geo_result = self.geo.extract_location(nlp_result["entities"], user_location)
            logger.info(f"  • Region: {geo_result.get('region', 'Not found')}")
            logger.info(f"  • Geo Verified: {geo_result.get('geo_verified', False)}")

            logger.info("[4/5] Calculating Verification Score...")
            verification_details = self.verification.get_verification_details_enhanced(
                text, nlp_result, cv_result, geo_result, source
            )

            confidence = verification_details["confidence"]
            is_verified = verification_details["is_verified"]
            routing = verification_details.get("routing", {})

            logger.info(f"  • Confidence (deterministic): {confidence:.2f}")
            logger.info(f"  • Verified: {is_verified}")
            if routing:
                logger.info(f"  • Routing: {routing.get('status', 'unknown')}")

            llm_priority = verification_details.get("llm_priority")
            if verification_details.get("enhanced") and llm_priority:
                logger.info(f"  • LLM Priority: {llm_priority.get('recommendation', 'unknown')}")

            logger.info("[5/5] Checking for Duplicates...")
            is_duplicate, similarity = self.verification.detect_duplicate(
                complaint_data, self.processed_complaints
            )
            logger.info(f"  • Duplicate: {is_duplicate} (similarity: {similarity:.2f})")

            processed_output = {
                "timestamp": datetime.now().isoformat(),
                "text": text,
                "source": source,
                "nlp": {
                    "sentiment": nlp_result["sentiment"],
                    "sentiment_score": nlp_result["sentiment_score"],
                    "topic": nlp_result["topic"],
                    "topic_confidence": nlp_result["topic_confidence"],
                    "entities": nlp_result["entities"],
                },
                "cv": cv_result if cv_result else {"skipped": True},
                "geo": {
                    "region": geo_result["region"],
                    "latitude": geo_result.get("latitude"),
                    "longitude": geo_result.get("longitude"),
                    "geo_verified": geo_result["geo_verified"],
                },
                "verification": {
                    "confidence": confidence,
                    "is_verified": is_verified,
                    "breakdown": verification_details["breakdown"],
                    "routing": routing,
                    "is_duplicate": is_duplicate,
                    "duplicate_similarity": similarity,
                    "llm_enhanced": verification_details.get("enhanced", False),
                    "llm_summary": verification_details.get("llm_summary"),
                    "llm_priority": llm_priority,
                    "llm_context": verification_details.get("llm_context"),
                },
            }

            self.processed_complaints.append(processed_output)

            logger.info("✓ Processing complete!")
            logger.info("-" * 60)
            return processed_output

        except Exception as e:
            logger.error(f"Error processing complaint: {e}", exc_info=True)
            return {"error": str(e)}

    def batch_process(self, complaints_list):
        """
        Process multiple complaints in batch.

        Args:
            complaints_list (list): List of complaint dictionaries

        Returns:
            list: Processed results
        """
        logger.info(f"Starting batch processing of {len(complaints_list)} complaints...")
        results = []

        for idx, complaint in enumerate(complaints_list, 1):
            logger.info(f"[{idx}/{len(complaints_list)}]")
            results.append(self.process_complaint(complaint))

        logger.info(f"✓ Batch processing complete! Processed {len(results)} complaints")
        return results

    def get_processed_complaints(self):
        """Return all successfully stored complaints."""
        return self.processed_complaints

    def get_verified_complaints(self):
        """Return only verified complaints."""
        return [
            complaint
            for complaint in self.processed_complaints
            if complaint.get("verification", {}).get("is_verified", False)
        ]

    def export_results(self, filepath):
        """Export processed complaints to JSON."""
        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(self.processed_complaints, f, indent=2, ensure_ascii=False)
            logger.info(f"✓ Results exported to {filepath}")
        except Exception as e:
            logger.error(f"Error exporting results: {e}")

    def clear_history(self):
        """Clear in-memory complaint history."""
        self.processed_complaints = []
        logger.info("Processing history cleared")


if __name__ == "__main__":
    agent = CivicSenseAIAgent(device="cpu")

    print("\n" + "=" * 60)
    print("EXAMPLE 1: Single Complaint Processing")
    print("=" * 60)

    complaint_1 = {
        "text": "Severe water flooding near Delhi Gate. The streets are completely submerged.",
        "image_url": None,
        "user_location": "Delhi",
        "source": "twitter",
    }

    result_1 = agent.process_complaint(complaint_1)
    print("\nResult:")
    print(json.dumps(result_1, indent=2, ensure_ascii=False))

    print("\n" + "=" * 60)
    print("EXAMPLE 2: Another Complaint")
    print("=" * 60)

    complaint_2 = {
        "text": "Garbage pile up in the park affecting residents' health.",
        "user_location": "Mumbai",
        "source": "user",
    }

    result_2 = agent.process_complaint(complaint_2)
    print("\nResult:")
    print(json.dumps(result_2, indent=2, ensure_ascii=False))

    print("\n" + "=" * 60)
    print("EXAMPLE 3: Processing Statistics")
    print("=" * 60)

    all_complaints = agent.get_processed_complaints()
    verified = agent.get_verified_complaints()

    print(f"Total processed: {len(all_complaints)}")
    print(f"Verified complaints: {len(verified)}")
    verification_rate = (len(verified) / len(all_complaints) * 100) if all_complaints else 0.0
    print(f"Verification Rate: {verification_rate:.2f}%")

    print("\n" + "=" * 60)
    print("EXAMPLE 4: Exporting Results")
    print("=" * 60)

    agent.export_results("complaints_output.json")
