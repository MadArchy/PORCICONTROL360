from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False, index=True)
    categoria = Column(String, nullable=False)  # CONCENTRADO, MATERIA_PRIMA, MEDICAMENTO, VACUNA, DESINFECTANTE, BIOSEGURIDAD, EMPAQUE, OTRO
    unidad_medida = Column(String, nullable=False)  # kg, g, ml, unidad
    stock_minimo = Column(Float, default=0.0)

    inventory_batches = relationship("InventoryBatch", back_populates="product", cascade="all, delete-orphan")

class Provider(Base):
    __tablename__ = "providers"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False, index=True)
    nit = Column(String, unique=True, index=True, nullable=False)
    telefono = Column(String, nullable=True)
    email = Column(String, nullable=True)

    inventory_batches = relationship("InventoryBatch", back_populates="provider")

class InventoryBatch(Base):
    __tablename__ = "inventory_batches"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    provider_id = Column(Integer, ForeignKey("providers.id"), nullable=False)
    numero_lote = Column(String, nullable=False, index=True)
    cantidad_inicial = Column(Float, nullable=False)
    cantidad_actual = Column(Float, nullable=False)
    costo_unitario = Column(Float, nullable=False)
    fecha_vencimiento = Column(Date, nullable=False)
    fecha_ingreso = Column(DateTime(timezone=True), server_default=func.now())

    product = relationship("Product", back_populates="inventory_batches")
    provider = relationship("Provider", back_populates="inventory_batches")
    feedings = relationship("FeedDelivery", back_populates="inventory_batch")

class FeedDelivery(Base):
    __tablename__ = "feed_deliveries"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batches.id"), nullable=False)  # target animal lot
    inventory_batch_id = Column(Integer, ForeignKey("inventory_batches.id"), nullable=False)
    cantidad = Column(Float, nullable=False)
    costo_total = Column(Float, nullable=False)
    fecha = Column(DateTime(timezone=True), server_default=func.now())
    usuario_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    observaciones = Column(String, nullable=True)

    inventory_batch = relationship("InventoryBatch", back_populates="feedings")
