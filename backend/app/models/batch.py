from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Batch(Base):
    __tablename__ = "batches"

    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String, unique=True, index=True, nullable=False)
    granja_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    corral_id = Column(Integer, ForeignKey("corrals.id"), nullable=False)
    fase_actual = Column(String, nullable=False)  # LECHONES, PRECEBO, LEVANTE, CEBA, REPRODUCTORES, GESTACION, MATERNIDAD
    fecha_inicio = Column(DateTime(timezone=True), server_default=func.now())
    peso_inicial = Column(Float, nullable=True)
    estado = Column(String, default="ACTIVO")  # ACTIVO, CERRADO, ANULADO

    movements = relationship("LotMovement", back_populates="batch", cascade="all, delete-orphan")
    animals = relationship("Animal", back_populates="batch")

class LotMovement(Base):
    __tablename__ = "lot_movements"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batches.id"), nullable=False)
    tipo = Column(String, nullable=False)  # INGRESO, TRASLADO, SALIDA, BAJA
    cantidad = Column(Integer, nullable=False)
    peso_promedio = Column(Float, nullable=True)
    corral_origen_id = Column(Integer, ForeignKey("corrals.id"), nullable=True)
    corral_destino_id = Column(Integer, ForeignKey("corrals.id"), nullable=True)
    motivo = Column(String, nullable=True)  # ej. Muerte, Venta, Enfermedad
    fecha = Column(DateTime(timezone=True), server_default=func.now())
    usuario_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    observaciones = Column(String, nullable=True)

    batch = relationship("Batch", back_populates="movements")
