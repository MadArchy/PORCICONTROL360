from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.database import Base

class QRReadLog(Base):
    __tablename__ = "qr_read_logs"

    id = Column(Integer, primary_key=True, index=True)
    token_leido = Column(String, nullable=False)
    tipo_entidad = Column(String, nullable=False)  # LOTE, CORRAL
    fecha_hora = Column(DateTime(timezone=True), server_default=func.now())
    usuario_id = Column(Integer, ForeignKey("users.id"), nullable=False)
