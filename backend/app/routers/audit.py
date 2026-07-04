from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.audit import AuditLog
from app.schemas.audit import AuditLogResponse
from app.security import RoleChecker

router = APIRouter(prefix="/audit", tags=["audit"])

admin_required = RoleChecker(["ADMIN_COOPERATIVA"])

@router.get("", response_model=List[AuditLogResponse])
def get_audit_logs(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    return db.query(AuditLog).order_by(AuditLog.fecha_hora.desc()).all()
