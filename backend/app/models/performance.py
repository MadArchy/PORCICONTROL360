from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class WeighingLog(Base):
    __tablename__ = "weighing_logs"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batches.id"), nullable=True)  # target batch
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=True)  # target animal
    fecha = Column(Date, nullable=False)
    peso_promedio = Column(Float, nullable=False)
    cantidad_pesada = Column(Integer, default=1)
    observaciones = Column(String, nullable=True)

class OverheadCost(Base):
    __tablename__ = "overhead_costs"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    concepto = Column(String, nullable=False)  # SERVICIOS, ARRIENDO, MANO_DE_OBRA, OTROS
    monto = Column(Float, nullable=False)
    tipo = Column(String, default="MENSUAL")  # MENSUAL, UNICO
    fecha = Column(Date, nullable=False)
    observaciones = Column(String, nullable=True)
