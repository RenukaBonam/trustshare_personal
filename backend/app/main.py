from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routes import auth_routes, file_routes, admin_routes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TrustShare API",
    description="Secure File Sharing and Digital Collaboration Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(file_routes.router)
app.include_router(admin_routes.router)


@app.get("/")
def root():
    return {"message": "TrustShare API is running 🚀"}


@app.get("/health")
def health():
    return {"status": "healthy"}