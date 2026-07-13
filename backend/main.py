from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
from database import engine
from routers import auth, profile, tracker, dashboard, insights, restrooms

# Initialize SQLite database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="GoDiva Menstrual Wellness Companion API",
    description="Backend API powering the GoDiva companion. Built with FastAPI, SQLite, and SQLAlchemy.",
    version="1.0.0"
)

# Configure CORS so our React frontend (running on another port like 5173) can query this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Modular Routers
app.include_router(auth.router, prefix="/api")
app.include_router(profile.router, prefix="/api")
app.include_router(tracker.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(insights.router, prefix="/api")
app.include_router(restrooms.router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the GoDiva API. Access /docs for interactive Swagger documentation.",
        "status": "online"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
