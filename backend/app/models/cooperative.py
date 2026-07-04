from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.database import Base

class Cooperative(Base):
    __tablename__ = "cooperatives"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, unique=True, index=True, nullable=False)
    nit = Column(String, unique=True, index=True, nullable=False)
    contacto = Column(String, nullable=True)

    users = relationship("User", back_populates="cooperative")
    farms = relationship("Farm", back_populates="cooperative")
