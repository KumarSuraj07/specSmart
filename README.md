# SpecSmart - AI-Powered Device Recommendations

A Framer-inspired web app that recommends phones and laptops using AI based on budget and specifications.

## Features

- 🤖 AI-powered recommendations using LangChain + Open-source LLM
- 💰 Budget-based filtering with interactive slider
- 📱 Phone and laptop recommendations
- 🔄 Side-by-side device comparison
- 💬 Chat-style interface for natural queries
- 🎨 Framer-inspired UI with smooth animations
- 🌙 Dark/light theme toggle
- 📱 Responsive design

## Tech Stack

**Backend:**
- Python + FastAPI
- LangChain for LLM orchestration
- Hugging Face Transformers (Mistral-7B)
- Pydantic for data validation

**Frontend:**
- Next.js 14 + TypeScript
- Framer Motion for animations
- Tailwind CSS for styling
- Lucide React for icons

**Database:**
- JSON files (development)
- Ready for DynamoDB/S3 migration

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## AWS Deployment

The app is designed for easy AWS deployment:
- **EC2**: For GPU-accelerated LLM inference
- **Lambda**: For serverless API with Hugging Face API
- **S3**: For device datasets and static assets
- **DynamoDB**: For user preferences and analytics

## Dataset Updates

Device data is stored in `backend/data/devices.json`. Add new devices following the existing schema.