from pydantic import BaseModel

class CorralBase(BaseModel):
    codigo: str
    capacidad: int
    farm_id: int

class CorralCreate(CorralBase):
    pass

class CorralResponse(CorralBase):
    id: int

    class Config:
        from_attributes = True
