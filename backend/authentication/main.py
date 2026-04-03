from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from authentication.database import base, engine
from authentication.routes import router as auth_router
from upload.upload import router as upload_router
from generate.generate import router as generate_router

# 👇 IMPORT MODELS (CRITICAL)
from authentication.models import Admin
# from generate.models import EmailCampaign

app = FastAPI(title="ViljeTech Email Agent API")

# ✅ ADD THIS BLOCK
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ CREATE TABLES ON STARTUP
base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(upload_router)
app.include_router(generate_router)

@app.get("/")
def root():
    return {"message": "Backend is running"}
