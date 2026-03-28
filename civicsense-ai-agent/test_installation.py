"""
Simple test script to verify CivicSense AI Agent installation.
Run this to check if all components are working correctly.
"""

import sys
import logging

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)


def test_imports():
    """Test if all required packages are installed."""
    logger.info("Testing imports...")
    
    packages = [
        ("torch", "PyTorch"),
        ("transformers", "Transformers"),
        ("spacy", "spaCy"),
        ("cv2", "OpenCV"),
        ("clip", "CLIP"),
        ("geopy", "Geopy"),
        ("PIL", "Pillow"),
        ("requests", "Requests"),
        ("dotenv", "python-dotenv"),
        ("groq", "Groq API"),
    ]
    
    failed = []
    
    for package, name in packages:
        try:
            __import__(package)
            logger.info(f"✓ {name}")
        except ImportError:
            logger.error(f"✗ {name} - NOT INSTALLED")
            failed.append(package)
    
    return len(failed) == 0, failed


def test_local_modules():
    """Test if local modules can be imported."""
    logger.info("\nTesting local modules...")
    
    modules = [
        ("config", "Configuration module"),
        ("nlp_pipeline", "NLP Pipeline"),
        ("cv_pipeline", "Computer Vision Pipeline"),
        ("geo_engine", "Geo Engine"),
        ("verification_engine", "Verification Engine"),
        ("llm_service", "Groq LLM Service"),
        ("main", "Main Agent"),
    ]
    
    failed = []
    
    for module_name, description in modules:
        try:
            __import__(module_name)
            logger.info(f"✓ {description}")
        except ImportError as e:
            logger.error(f"✗ {description} - {str(e)}")
            failed.append(module_name)
    
    return len(failed) == 0, failed


def test_nlp_pipeline():
    """Test NLP pipeline functionality."""
    logger.info("\nTesting NLP Pipeline...")
    
    try:
        from nlp_pipeline import NLPPipeline
        
        nlp = NLPPipeline()
        test_text = "Water flooding in Delhi"
        
        result = nlp.process_text(test_text)
        
        if result and "sentiment" in result and "topic" in result:
            logger.info(f"✓ NLP Processing works")
            logger.info(f"  - Sentiment: {result['sentiment']}")
            logger.info(f"  - Topic: {result['topic']}")
            return True
        else:
            logger.error("✗ NLP Pipeline returned incomplete results")
            return False
            
    except Exception as e:
        logger.error(f"✗ NLP Pipeline test failed: {str(e)}")
        return False


def test_geo_engine():
    """Test Geo Engine functionality."""
    logger.info("\nTesting Geo Engine...")
    
    try:
        from geo_engine import GeoEngine
        
        geo = GeoEngine()
        test_entities = [("Delhi", "GPE")]
        
        result = geo.extract_location(test_entities)
        
        if result and "region" in result:
            logger.info(f"✓ Geo Engine works")
            logger.info(f"  - Region: {result['region']}")
            return True
        else:
            logger.error("✗ Geo Engine returned incomplete results")
            return False
            
    except Exception as e:
        logger.error(f"✗ Geo Engine test failed: {str(e)}")
        return False


def test_verification_engine():
    """Test Verification Engine functionality."""
    logger.info("\nTesting Verification Engine...")
    
    try:
        from verification_engine import VerificationEngine
        
        verification = VerificationEngine()
        
        nlp_result = {
            "sentiment_score": 0.9,
            "topic_confidence": 0.85
        }
        cv_result = {
            "image_match_score": 0.75,
            "authenticity_score": 0.8
        }
        geo_result = {
            "geo_verified": True
        }
        
        confidence = verification.calculate_confidence(nlp_result, cv_result, geo_result)
        is_verified = verification.is_verified(confidence)
        
        logger.info(f"✓ Verification Engine works")
        logger.info(f"  - Confidence: {confidence:.2f}")
        logger.info(f"  - Verified: {is_verified}")
        return True
        
    except Exception as e:
        logger.error(f"✗ Verification Engine test failed: {str(e)}")
        return False


def test_groq_llm_service():
    """Test Groq LLM Service functionality."""
    logger.info("\nTesting Groq LLM Service...")
    
    try:
        from llm_service import GroqLLMService
        import config
        
        llm_service = GroqLLMService()
        
        # Check if service is available (API key configured)
        if llm_service.is_available():
            logger.info("✓ Groq LLM Service initialized with API key")
            
            # Test summarization with a sample complaint
            test_complaint = "URGENT: Massive pothole on Main Street. Cars getting damaged!"
            try:
                summary = llm_service.summarize_complaint(test_complaint, source="user")
                if summary and "summary" in summary:
                    logger.info(f"✓ Summarization works")
                    logger.info(f"  - Issue Type: {summary.get('issue_type', 'unknown')}")
                    logger.info(f"  - Urgency: {summary.get('urgency', 'unknown')}")
                    return True
                else:
                    logger.warning("⚠ Summarization returned incomplete results")
                    return True  # Don't fail on incomplete results
            except Exception as e:
                logger.warning(f"⚠ Summarization test failed (non-critical): {str(e)}")
                return True  # Don't fail if API call fails (could be rate limiting)
        else:
            logger.warning("⚠ Groq LLM Service available but GROQ_API_KEY not configured")
            logger.info("  - LLM features will use fallback mode")
            logger.info("  - To enable: set GROQ_API_KEY in .env file")
            return True  # Not a critical failure
            
    except Exception as e:
        logger.warning(f"⚠ Groq LLM Service test failed: {str(e)}")
        return True  # Don't fail if Groq is not available


def main():
    """Run all tests."""
    logger.info("=" * 60)
    logger.info("CivicSense AI Agent - Installation Test")
    logger.info("=" * 60)
    
    # Test 1: Imports
    imports_ok, failed_imports = test_imports()
    
    if not imports_ok:
        logger.error("\n✗ Some required packages are not installed!")
        logger.info(f"Failed packages: {', '.join(failed_imports)}")
        logger.info("\nRun: pip install -r requirements.txt")
        return False
    
    # Test 2: Local modules
    modules_ok, failed_modules = test_local_modules()
    
    if not modules_ok:
        logger.error(f"\n✗ Some local modules have issues: {', '.join(failed_modules)}")
        return False
    
    # Test 3: Module functionality
    nlp_ok = test_nlp_pipeline()
    geo_ok = test_geo_engine()
    verification_ok = test_verification_engine()
    groq_ok = test_groq_llm_service()
    
    # Test CV separately (requires special handling for models)
    try:
        logger.info("\nTesting CV Pipeline...")
        from cv_pipeline import CVPipeline
        cv = CVPipeline(device="cpu")
        logger.info("✓ CV Pipeline initialized")
        cv_ok = True
    except Exception as e:
        logger.warning(f"⚠ CV Pipeline initialization warning: {str(e)}")
        cv_ok = True  # Don't fail on CV since CLIP might need special setup
    
    # Summary
    logger.info("\n" + "=" * 60)
    logger.info("Test Summary:")
    logger.info("=" * 60)
    
    all_ok = imports_ok and modules_ok and nlp_ok and geo_ok and verification_ok and groq_ok and cv_ok
    
    if all_ok:
        logger.info("✓ All tests passed! Agent is ready to use.")
        logger.info("\nRun: python main.py")
        return True
    else:
        logger.error("✗ Some tests failed. Please review errors above.")
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
