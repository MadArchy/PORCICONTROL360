from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.corral import Corral
from app.models.farm import Farm
from app.models.user import User
from app.schemas.corral import CorralCreate, CorralResponse
from app.security import get_current_user, RoleChecker
from app.utils import write_audit_log

router = APIRouter(prefix="/corrals", tags=["corrals"])

def check_farm_access(db: Session, user: User, farm_id: int):
    farm = db.query(Farm).filter(Farm.id == farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Granja no encontrada"
        )
    if user.rol == "ADMIN_COOPERATIVA":
        if user.cooperative_id and farm.cooperative_id != user.cooperative_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No autorizado")
    elif user.rol == "PRODUCTOR":
        if farm.productor_id != user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No autorizado")
    elif user.rol in ["OPERARIO", "VETERINARIO", "BODEGA"]:
        if farm.id != user.farm_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No autorizado")
    return farm

@router.post("", response_model=CorralResponse, status_code=status.HTTP_201_CREATED)
def create_corral(
    corral_in: CorralCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN_COOPERATIVA", "PRODUCTOR"]))
):
    check_farm_access(db, current_user, corral_in.farm_id)
    
    db_corral = Corral(
        codigo=corral_in.codigo,
        capacidad=corral_in.capacidad,
        farm_id=corral_in.farm_id
    )
    db.add(db_corral)
    db.commit()
    db.refresh(db_corral)
    
    write_audit_log(
        db=db,
        user_id=current_user.id,
        accion="CREATE_CORRAL",
        entidad="Corral",
        entidad_id=db_corral.id,
        valores_nuevos={"codigo": db_corral.codigo, "capacidad": db_corral.capacidad}
    )
    
    return db_corral

@router.get("", response_model=List[CorralResponse])
def list_corrals(
    farm_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_farm_access(db, current_user, farm_id)
    return db.query(Corral).filter(Corral.farm_id == farm_id).all()
