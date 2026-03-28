from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut
import warnings

warnings.filterwarnings("ignore")


class GeoEngine:
    def __init__(self):
        """Initialize geocoding engine."""
        self.geolocator = Nominatim(user_agent="civicsense_ai_agent")
        self.cached_locations = {}
    
    def extract_location(self, entities, user_location=None):
        """
        Extract and validate location from entities and user input.
        
        Args:
            entities (list): List of (text, label) tuples from NER
            user_location (str): Optional user-provided location
            
        Returns:
            dict: Location data with verification status
        """
        location_labels = {"GPE", "LOC", "FAC"}

        locations = []
        if user_location and user_location.strip():
            locations.append(user_location.strip())

        for ent_text, ent_label in entities:
            if ent_label in location_labels and ent_text not in locations:
                locations.append(ent_text)
        
        if not locations:
            return {
                "region": None,
                "latitude": None,
                "longitude": None,
                "geo_verified": False
            }
        
        # Use first location found
        primary_location = locations[0]
        
        # Check cache first
        if primary_location in self.cached_locations:
            cached = self.cached_locations[primary_location]
            return {
                "region": primary_location,
                "latitude": cached["lat"],
                "longitude": cached["lon"],
                "geo_verified": True,
                "cached": True
            }
        
        # Try to geocode
        try:
            location = self.geolocator.geocode(primary_location, timeout=10)
            
            if location:
                # Cache the result
                self.cached_locations[primary_location] = {
                    "lat": location.latitude,
                    "lon": location.longitude
                }
                
                return {
                    "region": primary_location,
                    "latitude": location.latitude,
                    "longitude": location.longitude,
                    "geo_verified": True,
                    "cached": False
                }
            else:
                return {
                    "region": primary_location,
                    "latitude": None,
                    "longitude": None,
                    "geo_verified": False
                }
                
        except GeocoderTimedOut:
            return {
                "region": primary_location,
                "latitude": None,
                "longitude": None,
                "geo_verified": False,
                "error": "Geocoder timeout"
            }
        except Exception as e:
            return {
                "region": primary_location,
                "latitude": None,
                "longitude": None,
                "geo_verified": False,
                "error": str(e)
            }
    
    def get_all_locations(self, entities):
        """Extract all locations from entities."""
        location_labels = {"GPE", "LOC", "FAC"}
        locations = [ent[0] for ent in entities if ent[1] in location_labels]
        return locations
    
    def validate_coordinates(self, latitude, longitude):
        """Validate if coordinates are valid."""
        try:
            lat = float(latitude)
            lon = float(longitude)
            
            if -90 <= lat <= 90 and -180 <= lon <= 180:
                return True
            return False
        except (ValueError, TypeError):
            return False
    
    def clear_cache(self):
        """Clear location cache."""
        self.cached_locations.clear()
