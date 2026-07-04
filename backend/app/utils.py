from sqlalchemy.orm import Session
from app.models.audit import AuditLog
from typing import Any

def write_audit_log(
    db: Session,
    user_id: int,
    accion: str,
    entidad: str,
    entidad_id: int,
    valores_anteriores: Any = None,
    valores_nuevos: Any = None
):
    log_entry = AuditLog(
        user_id=user_id,
        accion=accion,
        entidad=entidad,
        entidad_id=entidad_id,
        valores_anteriores=valores_anteriores,
        valores_nuevos=valores_nuevos
    )
    db.add(log_entry)
    db.commit()
