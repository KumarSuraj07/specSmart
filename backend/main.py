from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
import uvicorn
import os
import requests
from openai import OpenAI
from dotenv import load_dotenv
from image_service import image_service

# Load environment variables
load_dotenv()

app = FastAPI(title="SpecSmart API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class DeviceQuery(BaseModel):
    device_type: str
    budget_min: int
    budget_max: int
    specifications: Optional[Dict[str, Any]] = {}
    natural_query: Optional[str] = None

class DeviceResponse(BaseModel):
    id: str
    name: str
    brand: str
    price: int
    specs: Dict[str, Any]
    pros: List[str]
    cons: List[str]
    match_score: float
    recommendation_reason: str
    image: str

class ChatQuery(BaseModel):
    message: str
    device_type: str

# Global variables
devices_data = {}
client = None

def load_devices():
    """Load device data from JSON file"""
    global devices_data
    try:
        with open("data/devices.json", "r") as f:
            devices_data = json.load(f)
        print(f"Loaded {len(devices_data.get('phones', []))} phones and {len(devices_data.get('laptops', []))} laptops")
    except Exception as e:
        print(f"Error loading devices: {e}")
        devices_data = {"phones": [], "laptops": []}

def initialize_llm():
    """Initialize LLM client"""
    global client
    try:
        # Try Hugging Face first (free)
        hf_token = os.getenv('HF_TOKEN')
        if hf_token and hf_token != 'your_huggingface_token_here':
            client = OpenAI(
                base_url="https://router.huggingface.co/v1/",
                api_key=hf_token
            )
            print("Hugging Face client initialized")
            return
        
        # Fallback to OpenAI
        openai_key = os.getenv('OPENAI_API_KEY')
        if openai_key and openai_key != 'your_openai_api_key_here':
            client = OpenAI(api_key=openai_key)
            print("OpenAI client initialized")
            return
            
        print("No API keys found, using fallback recommendations")
        client = None
    except Exception as e:
        print(f"Error initializing LLM: {e}")
        client = None

def get_llm_recommendation(device: Dict, query: DeviceQuery) -> str:
    """Generate AI recommendation using LLM"""
    if client is None:
        return generate_fallback_reason(device, query)
    
    try:
        user_req = f"Budget: ₹{query.budget_min}-₹{query.budget_max}"
        if query.specifications:
            user_req += f", Specs: {query.specifications}"
        if query.natural_query:
            user_req += f", Query: {query.natural_query}"
        
        prompt = f"""
You are a tech expert. Explain in 1-2 sentences why this device is recommended.

User Requirements: {user_req}
Device: {device['name']} by {device['brand']}
Price: ₹{device['price']}
Key Specs: {', '.join([f"{k}: {v}" for k, v in list(device['specs'].items())[:3]])}

Recommendation (max 50 words):
        """
        
        # Try different models based on available API
        models_to_try = [
            "Qwen/Qwen2.5-Coder-32B-Instruct",
            "meta-llama/Llama-3.2-3B-Instruct",
            "microsoft/Phi-3.5-mini-instruct"
        ]
        
        for model in models_to_try:
            try:
                response = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=100,
                    temperature=0.7
                )
                return response.choices[0].message.content.strip()
            except Exception as model_error:
                print(f"Model {model} failed: {model_error}")
                continue
        
        return generate_fallback_reason(device, query)
        
    except Exception as e:
        print(f"LLM error: {e}")
        return generate_fallback_reason(device, query)

def generate_fallback_reason(device: Dict, query: DeviceQuery) -> str:
    """Generate recommendation reason without LLM"""
    reasons = []
    if query.budget_min <= device["price"] <= query.budget_max:
        reasons.append("fits your budget perfectly")
    
    if query.specifications:
        for spec, value in query.specifications.items():
            if spec in device["specs"]:
                reasons.append(f"matches your {spec} requirement")
    
    if not reasons:
        reasons.append("offers great value in your price range")
    
    return f"Recommended because it {', '.join(reasons[:2])}."

def calculate_match_score(device: Dict, query: DeviceQuery) -> float:
    """Calculate how well a device matches the user's requirements"""
    score = 0.0
    
    # Budget match (60% weight)
    if query.budget_min <= device["price"] <= query.budget_max:
        score += 0.6
    elif device["price"] < query.budget_min:
        score += 0.4
    else:
        score += max(0, 0.2 - (device["price"] - query.budget_max) / query.budget_max)
    
    # Specification matches (40% weight)
    if query.specifications:
        spec_matches = 0
        total_specs = len(query.specifications)
        
        for spec_key, spec_value in query.specifications.items():
            if spec_key in device["specs"]:
                device_spec = str(device["specs"][spec_key]).lower()
                query_spec = str(spec_value).lower()
                
                # Enhanced matching logic for different spec types
                if spec_key == "ram":
                    # Extract RAM numbers for comparison
                    device_ram = int(''.join(filter(str.isdigit, device_spec)))
                    query_ram = int(''.join(filter(str.isdigit, query_spec)))
                    if device_ram >= query_ram:
                        spec_matches += 1
                elif spec_key == "storage":
                    # Match storage capacity
                    if query_spec.replace(" ", "") in device_spec.replace(" ", ""):
                        spec_matches += 1
                elif spec_key == "brand":
                    # Exact brand match
                    if query_spec == device["brand"].lower():
                        spec_matches += 1
                elif spec_key == "os":
                    # OS matching
                    if query_spec in device_spec or device_spec in query_spec:
                        spec_matches += 1
                elif spec_key == "camera":
                    # Camera quality matching
                    if "basic" in query_spec and "mp" in device_spec:
                        camera_mp = int(''.join(filter(str.isdigit, device_spec)))
                        if camera_mp <= 12:
                            spec_matches += 1
                    elif "good" in query_spec and "mp" in device_spec:
                        camera_mp = int(''.join(filter(str.isdigit, device_spec)))
                        if 13 <= camera_mp <= 48:
                            spec_matches += 1
                    elif "excellent" in query_spec and "mp" in device_spec:
                        camera_mp = int(''.join(filter(str.isdigit, device_spec)))
                        if camera_mp >= 48:
                            spec_matches += 1
                elif spec_key == "processor":
                    # Processor matching
                    if any(proc in device_spec for proc in query_spec.split()):
                        spec_matches += 1
                else:
                    # Default string matching for other specs
                    if query_spec in device_spec or device_spec in query_spec:
                        spec_matches += 1
        
        score += 0.4 * (spec_matches / total_specs)
    else:
        score += 0.4
    
    return min(score, 1.0)

@app.on_event("startup")
async def startup_event():
    load_devices()
    initialize_llm()

@app.get("/")
async def root():
    return {"message": "SpecSmart API is running!", "llm_enabled": client is not None}

@app.post("/recommend", response_model=List[DeviceResponse])
async def get_recommendations(query: DeviceQuery):
    """Get device recommendations based on user query"""
    try:
        device_type = query.device_type.lower()
        if device_type not in ["phone", "laptop"]:
            raise HTTPException(status_code=400, detail="Device type must be 'phone' or 'laptop'")
        
        device_key = "phones" if device_type == "phone" else "laptops"
        devices = devices_data.get(device_key, [])
        
        if not devices:
            raise HTTPException(status_code=404, detail=f"No {device_type}s found")
        
        # Update phone images with Pexels API if available
        if device_type == "phone":
            devices = image_service.update_device_images(devices.copy())
        
        recommendations = []
        for device in devices:
            match_score = calculate_match_score(device, query)
            
            if match_score > 0.2:
                recommendation_reason = get_llm_recommendation(device, query)
                
                recommendations.append(DeviceResponse(
                    id=device["id"],
                    name=device["name"],
                    brand=device["brand"],
                    price=device["price"],
                    specs=device["specs"],
                    pros=device["pros"],
                    cons=device["cons"],
                    match_score=match_score,
                    recommendation_reason=recommendation_reason,
                    image=device.get("image", "")
                ))
        
        recommendations.sort(key=lambda x: x.match_score, reverse=True)
        return recommendations[:8]  # Return more recommendations
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.post("/chat")
async def chat_with_ai(query: ChatQuery):
    """Chat with AI about devices"""
    try:
        if client is None:
            return {"response": "AI chat is not available. Please configure HF_TOKEN or OPENAI_API_KEY in .env file."}
        
        # Get relevant devices
        device_key = "phones" if query.device_type == "phone" else "laptops"
        devices = devices_data.get(device_key, [])
        
        # Create context about available devices
        device_context = "\n".join([
            f"- {d['name']} by {d['brand']}: ₹{d['price']} ({', '.join([f"{k}: {v}" for k, v in list(d['specs'].items())[:3]])})"
            for d in devices[:5]
        ])
        
        prompt = f"""
You are a helpful tech assistant for SpecSmart. Answer questions about device recommendations.

Available {query.device_type}s:
{device_context}

User: {query.message}

Assistant:
        """
        
        # Try different models for chat
        chat_models = [
            "Qwen/Qwen2.5-Coder-32B-Instruct",
            "meta-llama/Llama-3.2-3B-Instruct",
            "microsoft/Phi-3.5-mini-instruct"
        ]
        
        for model in chat_models:
            try:
                response = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=200,
                    temperature=0.7
                )
                
                ai_response = response.choices[0].message.content.strip()
                
                # Clean up response
                if ai_response.startswith("Assistant:"):
                    ai_response = ai_response.replace("Assistant:", "").strip()
                
                return {"response": ai_response}
                
            except Exception as model_error:
                print(f"Chat model {model} failed: {model_error}")
                continue
        
        # Fallback response
        return {"response": f"I can help you find {query.device_type}s! Try asking about specific requirements like budget, brand, or features."}
        
    except Exception as e:
        print(f"Chat error: {e}")
        return {"response": f"Sorry, I encountered an error. Please try asking about {query.device_type} recommendations."}

@app.get("/devices/{device_type}")
async def get_all_devices(device_type: str):
    """Get all devices of a specific type"""
    device_type = device_type.lower()
    if device_type not in ["phones", "laptops"]:
        raise HTTPException(status_code=400, detail="Device type must be 'phones' or 'laptops'")
    
    devices = devices_data.get(device_type, [])
    
    # Update phone images with Pexels API if available
    if device_type == "phones":
        devices = image_service.update_device_images(devices.copy())
    
    return devices

@app.post("/update-images/{device_type}")
async def update_device_images_endpoint(device_type: str):
    """Manually update device images from Pexels API"""
    try:
        device_type = device_type.lower()
        if device_type not in ["phones", "laptops"]:
            raise HTTPException(status_code=400, detail="Device type must be 'phones' or 'laptops'")
        
        if device_type != "phones":
            return {"message": "Image updates only available for phones currently"}
        
        devices = devices_data.get(device_type, [])
        if not devices:
            raise HTTPException(status_code=404, detail=f"No {device_type} found")
        
        # Update images
        updated_devices = image_service.update_device_images(devices.copy())
        
        # Count successful updates
        updated_count = sum(1 for device in updated_devices if device.get("image_source") == "pexels")
        
        # Save back to global data
        devices_data[device_type] = updated_devices
        
        try:
            with open("data/devices.json", "w") as f:
                json.dump(devices_data, f, indent=2)
        except Exception as e:
            print(f"Warning: Could not save updated images to file: {e}")
        
        return {
            "message": f"Updated images for {updated_count} out of {len(devices)} devices",
            "updated_devices": updated_count,
            "total_devices": len(devices)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating images: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)