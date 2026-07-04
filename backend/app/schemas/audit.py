from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Any

class AuditLogBase(BaseModel):
    user_id: Optional[int]
    accion: str
    entidad: str
    entidad_id: Optional[int]
    valores_anteriores: Optional[Any] = None
    valores_nuevos: Optional[Any] = None

class AuditLogResponse(AuditLogBase):
    id: int
    fecha_hora: datetime

    class Config:
        from_attributes = True
