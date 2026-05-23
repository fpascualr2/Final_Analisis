from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CursoCreate(BaseModel):
    id_organizacion: int = 1
    id_instructor: int
    titulo: str
    descripcion: Optional[str] = None
    categoria: Optional[str] = None
    nivel: str = "BASICO"


class CursoUpdate(BaseModel):
    id_instructor: Optional[int] = None
    titulo: Optional[str] = None
    descripcion: Optional[str] = None
    categoria: Optional[str] = None
    nivel: Optional[str] = None
    estado: Optional[str] = None


class CursoResponse(BaseModel):
    id_curso: int
    organizacion: str
    instructor: str
    titulo: str
    descripcion: Optional[str] = None
    categoria: Optional[str] = None
    nivel: str
    estado: str
    fecha_publicacion: Optional[datetime] = None
    fecha_creacion: Optional[datetime] = None

    class Config:
        from_attributes = True