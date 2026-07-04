from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.farm import Farm
from app.models.user import User
from app.schemas.farm import FarmCreate, FarmResponse, FarmUpdate
from app.security import get_current_user, RoleChecker
from app.utils import write_audit_log

router = APIRouter(prefix="/farms", tags=["farms"])

@router.post("", response_model=FarmResponse, status_code=status.HTTP_201_CREATED)
def create_farm(
    farm_in: FarmCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN_COOPERATIVA", "PRODUCTOR"]))
):
    # If role is PRODUCTOR, they can only create farms for themselves
    if current_user.rol == "PRODUCTOR" and farm_in.productor_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Un productor solo puede registrar granjas para sí mismo"
        )
        
    existing = db.query(Farm).filter(Farm.rspp == farm_in.rspp).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El RSPP ya se encuentra registrado"
        )
        
    db_farm = Farm(
        nombre=farm_in.nombre,
        rspp=farm_in.rspp,
        ubicacion=farm_in.ubicacion,
        cooperative_id=farm_in.cooperative_id,
        productor_id=farm_in.productor_id
    )
    db.add(db_farm)
    db.commit()
    db.refresh(db_farm)
    
    write_audit_log(
        db=db,
        user_id=current_user.id,
        accion="CREATE_FARM",
        entidad="Farm",
        entidad_id=db_farm.id,
        valores_nuevos={"nombre": db_farm.nombre, "rspp": db_farm.rspp}
    )
    
    return db_farm

@router.get("", response_model=List[FarmResponse])
def list_farms(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.rol == "ADMIN_COOPERATIVA":
        query = db.query(Farm)
        if current_user.cooperative_id:
            query = query.filter(Farm.cooperative_id == current_user.cooperative_id)
        return query.all()
        
    elif current_user.rol == "PRODUCTOR":
        return db.query(Farm).filter(Farm.productor_id == current_user.id).all()
        
    elif current_user.rol in ["OPERARIO", "VETERINARIO", "BODEGA"]:
        if not current_user.farm_id:
            return []
        return db.query(Farm).filter(Farm.id == current_user.farm_id).all()
        
    return []

@router.get("/{farm_id}", response_model=FarmResponse)
def get_farm(
    farm_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    farm = db.query(Farm).filter(Farm.id == farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Granja no encontrada"
        )
        
    # Isolation validation
    if current_user.rol == "ADMIN_COOPERATIVA":
        if current_user.cooperative_id and farm.cooperative_id != current_user.cooperative_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No autorizado")
    elif current_user.rol == "PRODUCTOR":
        if farm.productor_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No autorizado")
    elif current_user.rol in ["OPERARIO", "VETERINARIO", "BODEGA"]:
        if farm.id != current_user.farm_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No autorizado")
            
    return farm

@router.patch("/{farm_id}", response_model=FarmResponse)
def update_farm(
    farm_id: int,
    farm_in: FarmUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN_COOPERATIVA", "PRODUCTOR"]))
):
    farm = db.query(Farm).filter(Farm.id == farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Granja no encontrada"
        )
        
    # Isolation check
    if current_user.rol == "PRODUCTOR" and farm.productor_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No autorizado")
        
    valores_anteriores = {"nombre": farm.nombre, "rspp": farm.rspp, "ubicacion": farm.ubicacion}
    
    update_data = farm_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(farm, key, value)
        
    db.commit()
    db.refresh(farm)
    
    valores_nuevos = {"nombre": farm.nombre, "rspp": farm.rspp, "ubicacion": farm.ubicacion}
    write_audit_log(
        db=db,
        user_id=current_user.id,
        accion="UPDATE_FARM",
        entidad="Farm",
        entidad_id=farm.id,
        valores_anteriores=valores_anteriores,
        valores_nuevos=valores_nuevos
    )
    
    return farm
