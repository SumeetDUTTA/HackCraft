import base64
import cv2
import torch
import clip
from PIL import Image
import requests
from io import BytesIO
import numpy as np
import warnings

warnings.filterwarnings("ignore")


class CVPipeline:
    def __init__(self, device="cpu"):
        """Initialize computer vision models."""
        self.device = device if torch.cuda.is_available() else "cpu"
        
        try:
            self.model, self.preprocess = clip.load("ViT-B/32", device=self.device)
        except Exception as e:
            print(f"Error loading CLIP model: {e}")
            self.model = None
            self.preprocess = None
        
        self.scenes = ["flood", "garbage", "fire", "pothole", "landslide", "accident", "clean", "other"]
    
    def process_image(self, image_url, text_description=""):
        """
        Process image through CV pipeline.
        
        Args:
            image_url (str): URL of image to process
            text_description (str): Text description for CLIP matching
            
        Returns:
            dict: CV processing results
        """
        try:
            # Download image
            image = self._download_image(image_url)
            if image is None:
                return {"error": "Failed to download image"}
            
            # Image authenticity check (basic)
            authenticity_score = self._check_authenticity(image)
            
            # CLIP: image-text matching
            match_score = 0.0
            if self.model and text_description:
                match_score = self._clip_matching(image, text_description)
            
            # Scene detection
            scene_label = self._detect_scene(image)
            
            return {
                "image_label": scene_label,
                "image_match_score": match_score,
                "image_verified": match_score >= 0.6,
                "authenticity_score": authenticity_score,
                "image_url": image_url
            }
            
        except Exception as e:
            return {"error": f"Image processing failed: {str(e)}"}
    
    def _download_image(self, url):
        """Download image from URL."""
        try:
            if isinstance(url, str) and url.startswith("data:image/"):
                _, encoded = url.split(",", 1)
                image_bytes = base64.b64decode(encoded)
                return Image.open(BytesIO(image_bytes)).convert("RGB")

            response = requests.get(url, timeout=10)
            response.raise_for_status()
            return Image.open(BytesIO(response.content)).convert("RGB")
        except Exception as e:
            print(f"Error downloading image: {e}")
            return None
    
    def _clip_matching(self, image, text):
        """Calculate image-text similarity using CLIP."""
        if not self.model or not text:
            return 0.0
        
        try:
            with torch.no_grad():
                image_input = self.preprocess(image).unsqueeze(0).to(self.device)
                text_input = clip.tokenize([text]).to(self.device)
                
                image_features = self.model.encode_image(image_input)
                text_features = self.model.encode_text(text_input)
                
                # Normalize features
                image_features /= image_features.norm(dim=-1, keepdim=True)
                text_features /= text_features.norm(dim=-1, keepdim=True)
                
                # Calculate similarity
                similarity = torch.matmul(image_features, text_features.T).item()

                source = (similarity + 1.0) / 2.0  # Convert from [-1, 1] to [0, 1]
                
                return float(max(0.0, min(source, 1.0)))  # Ensure within [0, 1]

        except Exception as e:
            print(f"Error in CLIP matching: {e}")
            return 0.0
    
    def _check_authenticity(self, image):
        """
        Check image authenticity (basic check).
        Advanced techniques would include splicing detection, etc.
        """
        try:
            # Convert to numpy array
            img_array = np.array(image)
            
            # Check for uniform regions (potential manipulation indicators)
            if len(img_array.shape) == 3:
                # Calculate entropy as a simple measure of image complexity
                gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
                hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
                hist = hist.flatten() / hist.sum()
                entropy = -np.sum(hist * np.log2(hist + 1e-10))
                
                # Higher entropy generally means more natural
                authenticity = min(entropy / 8.0, 1.0)
                return float(authenticity)
            
            return 0.85
        except Exception as e:
            print(f"Error in authenticity check: {e}")
            return 0.85
    
    def _detect_scene(self, image):
        """
        Detect scene type from image.
        Uses CLIP to match with predefined scene labels.
        """
        if not self.model:
            return "unknown"
        
        try:
            with torch.no_grad():
                image_input = self.preprocess(image).unsqueeze(0).to(self.device)
                scene_tokens = clip.tokenize(self.scenes).to(self.device)
                
                image_features = self.model.encode_image(image_input)
                text_features = self.model.encode_text(scene_tokens)
                
                # Normalize
                image_features /= image_features.norm(dim=-1, keepdim=True)
                text_features /= text_features.norm(dim=-1, keepdim=True)
                
                # Get probabilities
                logits_per_image = (image_features @ text_features.T) * 100
                probs = logits_per_image.softmax(dim=-1)
            
            best_idx = probs.argmax(dim=-1).item()
            confidence = float(probs[0, best_idx])
            
            return self.scenes[best_idx] if confidence > 0.2 else "other"
            
        except Exception as e:
            print(f"Error in scene detection: {e}")
            return "unknown"
    
    def batch_process_images(self, image_urls, text_descriptions=None):
        """Process multiple images in batch."""
        results = []
        
        for idx, url in enumerate(image_urls):
            desc = text_descriptions[idx] if text_descriptions and idx < len(text_descriptions) else ""
            result = self.process_image(url, desc)
            results.append(result)
        
        return results
