from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, style_profile, content, generation, assets, brand_documents, calendar

app = FastAPI(title="RepurposeAI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(style_profile.router)
app.include_router(content.router)
app.include_router(generation.router)
app.include_router(assets.router)
app.include_router(brand_documents.router)
app.include_router(calendar.router)


@app.get("/")
def root():
    return {"status": "RepurposeAI backend is running"}