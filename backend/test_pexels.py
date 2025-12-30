#!/usr/bin/env python3
"""
Test script for Pexels API integration
Run this to test the Pexels service before using it in the main app
"""

import os
import sys
from dotenv import load_dotenv

# Add the backend directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from image_service import PexelsImageService

def test_pexels_service():
    """Test the Pexels service with sample data"""
    load_dotenv()
    
    service = PexelsImageService()
    
    # Check if credentials are configured
    if not service.api_key:
        print("❌ Pexels API key not configured in .env file")
        print("Please add PEXELS_API_KEY to .env")
        return False
    
    print("✅ Pexels API key found")
    
    # Test with sample devices
    test_devices = [
        {"name": "iPhone 15", "brand": "Apple"},
        {"name": "Galaxy S24", "brand": "Samsung"},
        {"name": "Pixel 8", "brand": "Google"}
    ]
    
    print("\n🔍 Testing image search...")
    
    for device in test_devices:
        print(f"\nSearching for: {device['brand']} {device['name']}")
        image_url = service.get_device_image(device['name'], device['brand'])
        
        if image_url:
            print(f"✅ Found image: {image_url[:80]}...")
        else:
            print("❌ No image found")
    
    return True

if __name__ == "__main__":
    print("🧪 Testing Pexels API Integration")
    print("=" * 50)
    
    success = test_pexels_service()
    
    if success:
        print("\n✅ Test completed! Check the results above.")
    else:
        print("\n❌ Test failed. Please configure your Pexels API key.")
    
    print("\n📝 Next steps:")
    print("1. Get Pexels API key from: https://www.pexels.com/api/")
    print("2. Add PEXELS_API_KEY to your .env file")
    print("3. Run the backend server: python main.py")
    print("4. Test the API endpoint: POST /update-images/phones")