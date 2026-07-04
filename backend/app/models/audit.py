from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from app.database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    accion = Column(String, nullable=False)  # CREATE_FARM, UPDATE_FARM, etc.
    entidad = Column(String, nullable=False)  # Farm, User, etc.
    entidad_id = Column(Integer, nullable=True)
    valores_anteriores = Column(JSON, nullable=True)
    valores_nuevos = Column(JSON, nullable=True)
    fecha_hora = Column(DateTime(timezone=True), server_default=func.now())
