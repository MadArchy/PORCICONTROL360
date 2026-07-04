from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.models.user import User
from app.security import get_password_hash
from app.routers import auth, user, cooperative, farm, corral, audit

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PorciControl 360 API",
    description="API para la gestión productiva y trazabilidad porcina",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(user.router, prefix="/api/v1")
app.include_router(cooperative.router, prefix="/api/v1")
app.include_router(farm.router, prefix="/api/v1")
app.include_router(corral.router, prefix="/api/v1")
app.include_router(audit.router, prefix="/api/v1")

@app.on_event("startup")
def startup_event():
    # Seed default admin user if none exists
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.email == "admin@porcicontrol.com").first()
        if not admin_user:
            hashed_pw = get_password_hash("admin123")
            default_admin = User(
                email="admin@porcicontrol.com",
                hashed_password=hashed_pw,
                nombre="Administrador General",
                rol="ADMIN_COOPERATIVA",
                activo=True
            )
            db.add(default_admin)
            db.commit()
            print("Default admin created successfully (admin@porcicontrol.com / admin123)")
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Bienvenido a PorciControl 360 API"}
