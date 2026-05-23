from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ModuloCreate(BaseModel):
    id_curso: int
    titulo: str
    descripcion: Optional[str] = None
    orden: int = 1


class ModuloUpdate(BaseModel):
    titulo: Optional[str] = None
    descripcion: Optional[str] = None
    orden: Optional[int] = None
    estado: Optional[str] = None


class ModuloResponse(BaseModel):
    id_modulo: int
    id_curso: int
    curso: str
    titulo: str
    descripcion: Optional[str] = None
    orden: int
    estado: str
    fecha_creacion: Optional[datetime] = None

    class Config:
        from_attributes = True


class LeccionCreate(BaseModel):
    id_modulo: int
    titulo: str
    descripcion: Optional[str] = None
    tipo_contenido: str = "TEXTO"
    contenido: Optional[str] = None
    url_recurso: Optional[str] = None
    orden: int = 1
    duracion_minutos: int = 0


class LeccionUpdate(BaseModel):
    titulo: Optional[str] = None
    descripcion: Optional[str] = None
    tipo_contenido: Optional[str] = None
    contenido: Optional[str] = None
    url_recurso: Optional[str] = None
    orden: Optional[int] = None
    duracion_minutos: Optional[int] = None
    estado: Optional[str] = None


class LeccionResponse(BaseModel):
    id_leccion: int
    id_modulo: int
    modulo: str
    titulo: str
    descripcion: Optional[str] = None
    tipo_contenido: str
    contenido: Optional[str] = None
    url_recurso: Optional[str] = None
    orden: int
    duracion_minutos: int
    estado: str
    fecha_creacion: Optional[datetime] = None

    class Config:
        from_attributes = True