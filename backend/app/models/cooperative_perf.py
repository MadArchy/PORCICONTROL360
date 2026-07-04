from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Date, Boolean
from sqlalchemy.sql import func
from app.database import Base

class CooperativeOrder(Base):
    __tablename__ = "cooperative_orders"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    cantidad_total = Column(Float, default=0.0)
    estado = Column(String, default="SOLICITANDO")  # SOLICITANDO, CONSOLIDADO, COMPRADO, ENTREGADO
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())

class ProductRequest(Base):
    __tablename__ = "product_requests"

    id = Column(Integer, primary_key=True, index=True)
    cooperative_order_id = Column(Integer, ForeignKey("cooperative_orders.id"), nullable=False)
    productor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    cantidad = Column(Float, nullable=False)
    estado = Column(String, default="PENDIENTE")  # PENDIENTE, APROBADO, RECHAZADO

class EquipmentReservation(Base):
    __tablename__ = "equipment_reservations"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    herramienta = Column(String, nullable=False)  # ECOGRAFO, TERMO_INSEMINACION, BASCULA_MOVIL, REMOLQUE
    fecha_inicio = Column(Date, nullable=False)
    fecha_fin = Column(Date, nullable=False)
    estado = Column(String, default="RESERVADO")  # RESERVADO, COMPLETADO, CANCELADO

class ConsolidatedShipment(Base):
    __tablename__ = "consolidated_shipments"

    id = Column(Integer, primary_key=True, index=True)
    fecha_despacho = Column(Date, nullable=False)
    cantidad_animales = Column(Integer, nullable=False)
    planta_beneficio = Column(String, nullable=False)
    camiones_requeridos = Column(Integer, default=1)
    estado = Column(String, default="PLANIFICADO")  # PLANIFICADO, EN_TRANSITO, COMPLETADO
