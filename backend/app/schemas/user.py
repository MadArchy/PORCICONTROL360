from pydantic import BaseModel, EmailStr
from typing import Optional

class UserBase(BaseModel):
    email: EmailStr
    nombre: str
    rol: str
    cooperative_id: Optional[int] = None
    farm_id: Optional[int] = None
    activo: Optional[bool] = True

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    nombre: Optional[str] = None
    rol: Optional[str] = None
    cooperative_id: Optional[int] = None
    farm_id: Optional[int] = None
    activo: Optional[bool] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
