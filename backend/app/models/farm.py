from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Farm(Base):
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    rspp = Column(String, unique=True, index=True, nullable=False)  # Registro Sanitario de Predio Pecuario
    ubicacion = Column(String, nullable=True)
    
    cooperative_id = Column(Integer, ForeignKey("cooperatives.id"), nullable=True)
    productor_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    cooperative = relationship("Cooperative", back_populates="farms")
    productor = relationship("User", foreign_keys=[productor_id], back_populates="farms")
    corrales = relationship("Corral", back_populates="farm", cascade="all, delete-orphan")
