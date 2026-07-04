from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Corral(Base):
    __tablename__ = "corrals"

    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String, nullable=False)
    capacidad = Column(Integer, nullable=False)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)

    farm = relationship("Farm", back_populates="corrales")
