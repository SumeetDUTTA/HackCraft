"""
Advanced Examples for CivicSense AI Agent
Demonstrates various use cases and integration patterns.
"""

import json
import logging
from main import CivicSenseAIAgent

logging.basicConfig(level=logging.INFO)


# ============================================================================
# EXAMPLE 1: Processing Twitter-like Complaints
# ============================================================================

def example_twitter_complaints():
    """Process complaints from social media."""
    print("\n" + "="*70)
    print("EXAMPLE 1: Processing Twitter-like Complaints")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    twitter_complaints = [
        {
            "text": "URGENT: Massive water leakage near Connaught Place. Water supply disrupted for 2 days. @DelhiWater plz help",
            "user_location": "New Delhi, Connaught Place",
            "source": "twitter"
        },
        {
            "text": "Garbage piling up in park. Residents suffering. Health hazard! This is disgusting @MunicipalCorp",
            "user_location": "Mumbai",
            "source": "twitter"
        },
        {
            "text": "Small pothole on MG Road but dangerous for bikes #hazard #infrastructure",
            "user_location": "Bangalore",
            "source": "twitter"
        }
    ]
    
    results = agent.batch_process(twitter_complaints)
    
    print("\nSummary:")
    print(f"Total processed: {len(results)}")
    verified = sum(1 for r in results if r.get("verification", {}).get("is_verified"))
    print(f"Verified: {verified}/{len(results)}")
    
    return results


# ============================================================================
# EXAMPLE 2: Processing Complaints with Images
# ============================================================================

def example_with_images():
    """Process complaints that include images."""
    print("\n" + "="*70)
    print("EXAMPLE 2: Processing Complaints with Images")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    complaints_with_images = [
        {
            "text": "Flooding on Main Street during heavy rain",
            "image_url": "https://example.com/flood1.jpg",
            "user_location": "Downtown",
            "source": "user"
        },
        {
            "text": "Fire garbage dump near residential area",
            "image_url": "https://example.com/fire_garbage.jpg",
            "user_location": "Outskirts",
            "source": "news_api"
        }
    ]
    
    for complaint in complaints_with_images:
        print(f"\nProcessing: {complaint['text'][:50]}...")
        result = agent.process_complaint(complaint)
        
        if "cv" in result and "image_label" in result["cv"]:
            print(f"  Scene detected: {result['cv']['image_label']}")
            print(f"  Match score: {result['cv']['image_match_score']:.2%}")


# ============================================================================
# EXAMPLE 3: Filtering and Statistics
# ============================================================================

def example_filtering_statistics():
    """Filter and analyze processed complaints."""
    print("\n" + "="*70)
    print("EXAMPLE 3: Filtering and Statistics")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    # Process various complaints
    complaints = [
        {"text": "Flood in area", "user_location": "City A", "source": "twitter"},
        {"text": "Fire hazard found", "user_location": "City B", "source": "user"},
        {"text": "Garbage everywhere", "user_location": "City C", "source": "news_api"},
        {"text": "Water leaking", "user_location": "City A", "source": "twitter"},
        {"text": "Pothole danger", "user_location": "City B", "source": "user"},
    ]
    
    results = agent.batch_process(complaints)
    
    # Filter by verification status
    verified = agent.get_verified_complaints()
    unverified = [c for c in agent.get_processed_complaints() 
                  if not c.get("verification", {}).get("is_verified")]
    
    print(f"\nTotal: {len(results)}")
    print(f"Verified: {len(verified)}")
    print(f"Unverified: {len(unverified)}")
    
    # Filter by sentiment
    negative = [c for c in results if c.get("nlp", {}).get("sentiment") == "NEGATIVE"]
    print(f"Negative sentiment: {len(negative)}")
    
    # Filter by topic
    water_issues = [c for c in results if c.get("nlp", {}).get("topic") == "water"]
    print(f"Water-related issues: {len(water_issues)}")
    
    # Group by location
    by_location = {}
    for complaint in results:
        region = complaint.get("geo", {}).get("region", "Unknown")
        if region not in by_location:
            by_location[region] = []
        by_location[region].append(complaint)
    
    print(f"\nComplaints by location:")
    for location, complaints_at_location in by_location.items():
        print(f"  {location}: {len(complaints_at_location)} complaints")
    
    # Confidence distribution
    print(f"\nConfidence distribution:")
    high_confidence = sum(1 for c in results if c.get("verification", {}).get("confidence", 0) > 0.8)
    medium_confidence = sum(1 for c in results if 0.5 < c.get("verification", {}).get("confidence", 0) <= 0.8)
    low_confidence = sum(1 for c in results if c.get("verification", {}).get("confidence", 0) <= 0.5)
    
    print(f"  High (>0.8): {high_confidence}")
    print(f"  Medium (0.5-0.8): {medium_confidence}")
    print(f"  Low (≤0.5): {low_confidence}")


# ============================================================================
# EXAMPLE 4: Custom Weight Configuration
# ============================================================================

def example_custom_weights():
    """Use custom verification weights."""
    print("\n" + "="*70)
    print("EXAMPLE 4: Custom Verification Weights")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    # Emphasize NLP and Geo for location-critical issues
    custom_weights = {
        "source": 0.10,
        "nlp": 0.35,        # Increased from 0.25
        "image": 0.15,      # Decreased from 0.25
        "geo": 0.30,        # Increased from 0.20
        "cross_source": 0.10
    }
    
    agent.verification.set_weights(custom_weights)
    
    complaint = {
        "text": "Severe flooding affecting central business district",
        "user_location": "Central Delhi",
        "source": "twitter"
    }
    
    result = agent.process_complaint(complaint)
    
    print("\nCustom weights applied:")
    print(json.dumps(custom_weights, indent=2))
    print(f"\nConfidence with custom weights: {result['verification']['confidence']:.2f}")
    print(f"Verified: {result['verification']['is_verified']}")


# ============================================================================
# EXAMPLE 5: Source Credibility Management
# ============================================================================

def example_source_credibility():
    """Adjust source credibility scores."""
    print("\n" + "="*70)
    print("EXAMPLE 5: Source Credibility Management")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    # Assume official sources are most credible
    agent.verification.set_source_credibility("official", 0.95)
    agent.verification.set_source_credibility("news_api", 0.85)
    agent.verification.set_source_credibility("twitter", 0.60)  # Lower for social media
    agent.verification.set_source_credibility("reddit", 0.50)
    agent.verification.set_source_credibility("user", 0.40)     # Lowest for unverified users
    
    print("Source Credibility Scores Set:")
    for source, score in agent.verification.source_scores.items():
        print(f"  {source}: {score}")
    
    # Process same complaint from different sources
    base_complaint = {
        "text": "Major infrastructure failure affecting city"
    }
    
    sources = ["official", "news_api", "twitter", "user"]
    
    print("\nProcessing same complaint from different sources:")
    for source in sources:
        complaint = {**base_complaint, "source": source}
        result = agent.process_complaint(complaint)
        confidence = result.get("verification", {}).get("confidence", 0)
        print(f"  {source:12} -> Confidence: {confidence:.2f}")


# ============================================================================
# EXAMPLE 6: Duplicate Detection
# ============================================================================

def example_duplicate_detection():
    """Detect similar/duplicate complaints."""
    print("\n" + "="*70)
    print("EXAMPLE 6: Duplicate Detection")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    complaints = [
        {"text": "Severe flooding in downtown area affecting residents", "source": "user"},
        {"text": "Downtown area flooded, water level rising", "source": "twitter"},
        {"text": "Pothole on main street is dangerous", "source": "user"},
    ]
    
    # Process first complaint
    result1 = agent.process_complaint(complaints[0])
    print(f"Processed: {complaints[0]['text']}")
    print(f"  Duplicate: {result1['verification']['is_duplicate']}")
    
    # Process second complaint (similar to first)
    result2 = agent.process_complaint(complaints[1])
    print(f"\nProcessed: {complaints[1]['text']}")
    print(f"  Duplicate: {result2['verification']['is_duplicate']}")
    print(f"  Similarity: {result2['verification']['duplicate_similarity']:.2%}")
    
    # Process third complaint (different)
    result3 = agent.process_complaint(complaints[2])
    print(f"\nProcessed: {complaints[2]['text']}")
    print(f"  Duplicate: {result3['verification']['is_duplicate']}")


# ============================================================================
# EXAMPLE 7: Batch Processing with Export
# ============================================================================

def example_batch_export():
    """Process batch and export results."""
    print("\n" + "="*70)
    print("EXAMPLE 7: Batch Processing with Export")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    # Large batch of complaints
    complaints = [
        {"text": f"Issue #{i}: Street condition complaint", 
         "user_location": f"Zone {i%5}",
         "source": "user"}
        for i in range(1, 6)
    ]
    
    print(f"Processing {len(complaints)} complaints...")
    results = agent.batch_process(complaints)
    
    # Export to file
    agent.export_results("batch_results.json")
    print(f"✓ Results exported to batch_results.json")
    
    # Generate report
    verified_count = len(agent.get_verified_complaints())
    print(f"\nBatch Report:")
    print(f"  Total: {len(results)}")
    print(f"  Verified: {verified_count}")
    print(f"  Success rate: {verified_count/len(results)*100:.1f}%")


# ============================================================================
# EXAMPLE 8: Error Handling
# ============================================================================

def example_error_handling():
    """Handle errors gracefully."""
    print("\n" + "="*70)
    print("EXAMPLE 8: Error Handling")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    test_cases = [
        {"text": "Normal complaint", "label": "Valid"},
        {"label": "Invalid - No text"},  # Missing text
        {"text": "", "label": "Empty text"},
        {"text": "Valid complaint"},  # No location/source (should still work)
    ]
    
    for test_case in test_cases:
        label = test_case.pop("label")
        print(f"\nTest: {label}")
        
        try:
            result = agent.process_complaint(test_case)
            
            if "error" in result:
                print(f"  ✗ Error: {result['error']}")
            else:
                print(f"  ✓ Success")
                print(f"    Confidence: {result['verification']['confidence']:.2f}")
        except Exception as e:
            print(f"  ✗ Exception: {str(e)}")


# ============================================================================
# EXAMPLE 9: Real-time Processing Simulation
# ============================================================================

def example_realtime_processing():
    """Simulate real-time complaint processing."""
    print("\n" + "="*70)
    print("EXAMPLE 9: Real-time Processing Simulation")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    # Simulate stream of complaints
    incoming_complaints = [
        {"text": "Flooding in zone 1", "user_location": "Zone 1", "source": "twitter"},
        {"text": "Fire risk zone 2", "user_location": "Zone 2", "source": "user"},
        {"text": "Infrastructure zone 3", "user_location": "Zone 3", "source": "news_api"},
    ]
    
    alerts = []
    
    for idx, complaint in enumerate(incoming_complaints, 1):
        print(f"\n[Event {idx}] Incoming complaint: {complaint['text'][:40]}...")
        
        result = agent.process_complaint(complaint)
        
        if result.get("verification", {}).get("is_verified"):
            alert = {
                "priority": "HIGH" if result['verification']['confidence'] > 0.85 else "MEDIUM",
                "region": result['geo']['region'],
                "issue": result['nlp']['topic'],
                "confidence": result['verification']['confidence']
            }
            alerts.append(alert)
            print(f"  🚨 ALERT: Priority={alert['priority']}, Region={alert['region']}")
    
    print(f"\n\nTotal alerts generated: {len(alerts)}")


# ============================================================================
# EXAMPLE 10: Integration Template
# ============================================================================

def example_integration_template():
    """Template for integrating with external systems."""
    print("\n" + "="*70)
    print("EXAMPLE 10: Integration Template")
    print("="*70)
    
    agent = CivicSenseAIAgent(device="cpu")
    
    def send_to_database(result):
        """Save result to database."""
        # This would connect to MongoDB, PostgreSQL, etc.
        print(f"    → Saved to database")
    
    def send_alert_to_officials(alert_data):
        """Send alert to officials."""
        # This would send email, SMS, notification
        print(f"    → Alert sent to officials")
    
    def log_to_analytics(analytics_data):
        """Log to analytics service."""
        # This would send to analytics platform
        print(f"    → Logged to analytics")
    
    complaint = {
        "text": "Critical infrastructure failure in downtown",
        "user_location": "Downtown",
        "source": "official"
    }
    
    print("Processing complaint through integration pipeline:")
    print(f"  1. Processing complaint...")
    result = agent.process_complaint(complaint)
    
    print(f"  2. Saving to database...")
    send_to_database(result)
    
    if result['verification']['is_verified']:
        print(f"  3. Sending alert...")
        send_alert_to_officials({
            "severity": "HIGH",
            "location": result['geo']['region'],
            "description": result['text']
        })
    
    print(f"  4. Logging analytics...")
    log_to_analytics({
        "processed_at": result['timestamp'],
        "verification_score": result['verification']['confidence']
    })
    
    print(f"  ✓ Integration pipeline complete")


# ============================================================================
# EXAMPLE 11: Groq LLM-Enhanced Verification
# ============================================================================

def example_groq_llm_enhanced():
    """Demonstrate Groq LLM-enhanced complaint analysis."""
    print("\n" + "="*70)
    print("EXAMPLE 11: Groq LLM-Enhanced Verification")
    print("="*70)
    
    from llm_service import GroqLLMService
    
    agent = CivicSenseAIAgent(device="cpu")
    llm_service = GroqLLMService()
    
    if not llm_service.is_available():
        print("\n⚠ Groq API not configured. Set GROQ_API_KEY in .env to enable LLM features.")
        print("  Falling back to deterministic verification...")
    
    # Sample complaints for LLM analysis
    complaints = [
        {
            "text": "URGENT: Massive water leakage near Central Park. Water supply disrupted for 3 days. Infrastructure failing!",
            "user_location": "Central Park",
            "source": "twitter"
        },
        {
            "text": "Garbage piling up in residential area. Health hazard for children. Not cleaned for weeks.",
            "user_location": "Residential Zone A",
            "source": "user"
        },
        {
            "text": "Dangerous pothole on Main Street. My car got damaged. Very poor road condition.",
            "user_location": "Main Street",
            "source": "reddit"
        }
    ]
    
    print("\nProcessing complaints with LLM-enhanced analysis:\n")
    
    for idx, complaint in enumerate(complaints, 1):
        print(f"Complaint {idx}: {complaint['text'][:60]}...")
        
        # Process complaint (uses LLM-enhanced verification internally)
        result = agent.process_complaint(complaint)
        
        # Display results
        verification = result.get("verification", {})
        
        print(f"  Source: {result['source']}")
        print(f"  Confidence: {verification['confidence']:.2f}")
        print(f"  Verified: {verification['is_verified']}")
        
        # Show LLM insights if available
        if verification.get("llm_enhanced"):
            summary = verification.get("llm_summary", {})
            priority = verification.get("llm_priority", {})
            
            print(f"  LLM Analysis:")
            print(f"    - Issue Type: {summary.get('issue_type', 'unknown')}")
            print(f"    - Urgency: {summary.get('urgency', 'unknown')}")
            print(f"    - Severity: {summary.get('estimated_severity', 0):.2f}/1.0")
            print(f"    - Priority Action: {priority.get('recommendation', 'unknown')}")
            print(f"    - Key Phrases: {', '.join(summary.get('key_phrases', [])[:3])}")
        
        print()
    
    # Summary with LLM analysis
    print("\nSummary:")
    print(f"  Total processed: {len(complaints)}")
    
    llm_enhanced_count = sum(
        1 for c in agent.get_processed_complaints()
        if c.get("verification", {}).get("llm_enhanced", False)
    )
    print(f"  LLM-enhanced: {llm_enhanced_count}/{len(complaints)}")
    
    verified_count = len(agent.get_verified_complaints())
    print(f"  Verified: {verified_count}/{len(complaints)}")
    
    if llm_service.is_available():
        print("\n✓ Groq LLM analysis provides:")
        print("  • Automated complaint summarization")
        print("  • Issue type classification")
        print("  • Priority and urgency assessment")
        print("  • Enhanced verification confidence scoring")


# ============================================================================
# Main Execution
# ============================================================================

def main():
    """Run all examples."""
    examples = [
        ("Twitter Complaints", example_twitter_complaints),
        ("Complaints with Images", example_with_images),
        ("Filtering & Statistics", example_filtering_statistics),
        ("Custom Weights", example_custom_weights),
        ("Source Credibility", example_source_credibility),
        ("Duplicate Detection", example_duplicate_detection),
        ("Batch Export", example_batch_export),
        ("Error Handling", example_error_handling),
        ("Real-time Simulation", example_realtime_processing),
        ("Integration Template", example_integration_template),
        ("Groq LLM-Enhanced Analysis", example_groq_llm_enhanced),
    ]
    
    print("\n" + "="*70)
    print("CivicSense AI Agent - Advanced Examples")
    print("="*70)
    print("\nChoose an example to run:")
    
    for idx, (name, _) in enumerate(examples, 1):
        print(f"  {idx}. {name}")
    
    print(f"  0. Run all examples")
    print(f" -1. Exit")
    
    choice = input("\nEnter your choice (0-11): ").strip()
    
    try:
        choice = int(choice)
        
        if choice == 0:
            for name, func in examples:
                try:
                    func()
                except Exception as e:
                    print(f"\nError in {name}: {e}")
        
        elif 1 <= choice <= len(examples):
            name, func = examples[choice - 1]
            func()
        
        elif choice == -1:
            print("Exiting...")
        
        else:
            print("Invalid choice!")
    
    except ValueError:
        print("Invalid input!")


if __name__ == "__main__":
    main()
