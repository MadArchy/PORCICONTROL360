from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.cooperative import Cooperative
from app.schemas.cooperative import CooperativeCreate, CooperativeResponse
from app.security import get_current_user, RoleChecker
from app.utils import write_audit_log

router = APIRouter(prefix="/cooperatives", tags=["cooperatives"])

admin_required = RoleChecker(["ADMIN_COOPERATIVA"])

@router.post("", response_model=CooperativeResponse, status_code=status.HTTP_201_CREATED)
def create_cooperative(
    coop_in: CooperativeCreate,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    existing = db.query(Cooperative).filter(Cooperative.nit == coop_in.nit).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La cooperativa con este NIT ya existe"
        )
    
    db_coop = Cooperative(
        nombre=coop_in.nombre,
        nit=coop_in.nit,
        contacto=coop_in.contacto
    )
    db.add(db_coop)
    db.commit()
    db.refresh(db_coop)
    
    write_audit_log(
        db=db,
        user_id=current_user.id,
        accion="CREATE_COOP",
        entidad="Cooperative",
        entidad_id=db_coop.id,
        valores_nuevos={"nombre": db_coop.nombre, "nit": db_coop.nit}
    )
    
    return db_coop

@router.get("", response_model=List[CooperativeResponse])
def list_cooperatives(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return db.query(Cooperative).all()
