from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, UserUpdate
from app.security import get_current_user, RoleChecker, get_password_hash
from app.utils import write_audit_log

router = APIRouter(prefix="/users", tags=["users"])

# Only ADMIN_COOPERATIVA can manage users globally
admin_required = RoleChecker(["ADMIN_COOPERATIVA"])

@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    # Check if email exists
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El correo ya está registrado"
        )
    
    hashed_pw = get_password_hash(user_in.password)
    db_user = User(
        email=user_in.email,
        hashed_password=hashed_pw,
        nombre=user_in.nombre,
        rol=user_in.rol,
        cooperative_id=user_in.cooperative_id,
        farm_id=user_in.farm_id,
        activo=user_in.activo
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    write_audit_log(
        db=db,
        user_id=current_user.id,
        accion="CREATE_USER",
        entidad="User",
        entidad_id=db_user.id,
        valores_nuevos={"email": db_user.email, "nombre": db_user.nombre, "rol": db_user.rol}
    )
    
    return db_user

@router.get("", response_model=List[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # ADMIN_COOPERATIVA can see all users in their cooperative or globally
    if current_user.rol == "ADMIN_COOPERATIVA":
        query = db.query(User)
        if current_user.cooperative_id:
            query = query.filter(User.cooperative_id == current_user.cooperative_id)
        return query.all()
    # PRODUCTOR can only see users (like OPERARIOS) that are assigned to their farms
    elif current_user.rol == "PRODUCTOR":
        from app.models.farm import Farm
        producer_farms = db.query(Farm.id).filter(Farm.productor_id == current_user.id).all()
        farm_ids = [f[0] for f in producer_farms]
        return db.query(User).filter(User.farm_id.in_(farm_ids)).all()
    
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="No tiene permisos para ver esta lista"
    )

@router.patch("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    valores_anteriores = {"nombre": db_user.nombre, "rol": db_user.rol, "activo": db_user.activo}
    
    update_data = user_in.model_dump(exclude_unset=True)
    if "password" in update_data and update_data["password"]:
        db_user.hashed_password = get_password_hash(update_data.pop("password"))
        
    for key, value in update_data.items():
        setattr(db_user, key, value)
        
    db.commit()
    db.refresh(db_user)
    
    valores_nuevos = {"nombre": db_user.nombre, "rol": db_user.rol, "activo": db_user.activo}
    write_audit_log(
        db=db,
        user_id=current_user.id,
        accion="UPDATE_USER",
        entidad="User",
        entidad_id=db_user.id,
        valores_anteriores=valores_anteriores,
        valores_nuevos=valores_nuevos
    )
    
    return db_user
