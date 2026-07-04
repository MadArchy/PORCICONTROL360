from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    nombre = Column(String, nullable=False)
    rol = Column(String, nullable=False)  # ADMIN_COOPERATIVA, PRODUCTOR, OPERARIO, VETERINARIO, BODEGA
    activo = Column(Boolean, default=True)
    
    cooperative_id = Column(Integer, ForeignKey("cooperatives.id"), nullable=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=True)  # Assigned farm (for OPERARIO / VETERINARIO / etc.)

    cooperative = relationship("Cooperative", back_populates="users")
    assigned_farm = relationship("Farm", foreign_keys=[farm_id])
    farms = relationship("Farm", foreign_keys="[Farm.productor_id]", back_populates="productor")
