from pydantic import BaseModel
from typing import Optional

class FarmBase(BaseModel):
    nombre: str
    rspp: str
    ubicacion: Optional[str] = None
    cooperative_id: Optional[int] = None
    productor_id: int

class FarmCreate(FarmBase):
    pass

class FarmUpdate(BaseModel):
    nombre: Optional[str] = None
    rspp: Optional[str] = None
    ubicacion: Optional[str] = None
    cooperative_id: Optional[int] = None
    productor_id: Optional[int] = None

class FarmResponse(FarmBase):
    id: int

    class Config:
        from_attributes = True
