import requests
import os
from typing import Optional, Dict, List
import json

class PexelsImageService:
    def __init__(self):
        self.api_key = os.getenv('PEXELS_API_KEY')
        self.base_url = "https://api.pexels.com/v1/search"
        self.headers = {
            "Authorization": self.api_key
        }
    
    def search_image(self, query: str) -> Optional[str]:
        """Search for images on Pexels"""
        if not self.api_key:
            return None
            
        try:
            params = {
                "query": query,
                "per_page": 5,
                "orientation": "square"
            }
            
            response = requests.get(self.base_url, headers=self.headers, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("photos"):
                    # Return medium size image URL
                    return data["photos"][0]["src"]["medium"]
            
            return None
                
        except Exception as e:
            print(f"Error searching Pexels: {e}")
            return None
    
    def get_device_image(self, device_name: str, brand: str) -> Optional[str]:
        """Get device image URL from Pexels"""
        try:
            # Create search query
            search_query = f"{brand} {device_name} smartphone"
            
            # Search for the image
            image_url = self.search_image(search_query)
            
            if not image_url:
                # Fallback to generic search
                image_url = self.search_image(f"{brand} phone")
            
            return image_url
            
        except Exception as e:
            print(f"Error getting device image: {e}")
            return None
    
    def update_device_images(self, devices: List[Dict]) -> List[Dict]:
        """Update device images using Pexels API"""
        for device in devices:
            try:
                pexels_image = self.get_device_image(device["name"], device["brand"])
                
                if pexels_image:
                    device["image"] = pexels_image
                    device["image_source"] = "pexels"
                else:
                    device["image_source"] = "fallback"
                    
            except Exception as e:
                print(f"Error updating image for {device['name']}: {e}")
                device["image_source"] = "fallback"
        
        return devices

# Global instance
image_service = PexelsImageService()