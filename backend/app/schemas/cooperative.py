from pydantic import BaseModel
from typing import Optional

class CooperativeBase(BaseModel):
    nombre: str
    nit: str
    contacto: Optional[str] = None

class CooperativeCreate(CooperativeBase):
    pass

class CooperativeResponse(CooperativeBase):
    id: int

    class Config:
        from_attributes = True
