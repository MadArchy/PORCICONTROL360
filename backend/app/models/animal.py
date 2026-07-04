from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Animal(Base):
    __tablename__ = "animals"

    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String, unique=True, index=True, nullable=False)  # Tatuaje / Chapeta
    lote_id = Column(Integer, ForeignKey("batches.id"), nullable=True)
    granja_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    sexo = Column(String, nullable=False)  # MACHO, HEMBRA
    raza = Column(String, nullable=True)
    es_reproductor = Column(Boolean, default=True)
    estado = Column(String, default="ACTIVO")  # ACTIVO, DEBAJA, VENDIDO
    fecha_ingreso = Column(DateTime(timezone=True), server_default=func.now())

    batch = relationship("Batch", back_populates="animals")
    movements = relationship("AnimalMovement", back_populates="animal", cascade="all, delete-orphan")

class AnimalMovement(Base):
    __tablename__ = "animal_movements"

    id = Column(Integer, primary_key=True, index=True)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=False)
    tipo = Column(String, nullable=False)  # INGRESO, TRASLADO_CORRAL, TRASLADO_LOTE, BAJA
    corral_origen_id = Column(Integer, ForeignKey("corrals.id"), nullable=True)
    corral_destino_id = Column(Integer, ForeignKey("corrals.id"), nullable=True)
    lote_origen_id = Column(Integer, ForeignKey("batches.id"), nullable=True)
    lote_destino_id = Column(Integer, ForeignKey("batches.id"), nullable=True)
    fecha = Column(DateTime(timezone=True), server_default=func.now())
    motivo = Column(String, nullable=True)
    observaciones = Column(String, nullable=True)

    animal = relationship("Animal", back_populates="movements")
