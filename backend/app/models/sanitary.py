from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Treatment(Base):
    __tablename__ = "treatments"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batches.id"), nullable=True)  # target batch
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=True)  # target animal
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)  # medicine / vaccine
    dosis = Column(String, nullable=False)
    fecha_inicio = Column(Date, nullable=False)
    periodo_retiro_dias = Column(Integer, default=0)
    fecha_vencimiento_retiro = Column(Date, nullable=False)
    veterinario_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    estado = Column(String, default="ACTIVO")  # ACTIVO, COMPLETADO, RECHAZADO
    observaciones = Column(String, nullable=True)

class BiosecurityCheck(Base):
    __tablename__ = "biosecurity_checks"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    fecha = Column(DateTime(timezone=True), server_default=func.now())
    responsable_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    aprobado = Column(Boolean, default=False)
    observaciones = Column(String, nullable=True)
    evidencia_doc_url = Column(String, nullable=True)

class VeterinaryVisit(Base):
    __tablename__ = "veterinary_visits"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    fecha = Column(Date, nullable=False)
    veterinario_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    diagnostico = Column(String, nullable=False)
    recomendaciones = Column(String, nullable=True)
    acta_firmada_url = Column(String, nullable=True)
