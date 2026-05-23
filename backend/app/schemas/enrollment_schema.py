from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class InscripcionCreate(BaseModel):
    id_usuario: int
    id_curso: int


class InscripcionResponse(BaseModel):
    id_inscripcion: int
    id_usuario: int
    estudiante: str
    id_curso: int
    curso: str
    estado: str
    progreso_porcentaje: float
    fecha_inscripcion: Optional[datetime] = None
    fecha_finalizacion: Optional[datetime] = None

    class Config:
        from_attributes = True


class ProgresoLeccionResponse(BaseModel):
    id_progreso: int
    id_usuario: int
    estudiante: str
    id_leccion: int
    leccion: str
    curso: str
    completado: bool
    fecha_completado: Optional[datetime] = None

    class Config:
        from_attributes = True


class ResumenProgresoResponse(BaseModel):
    id_usuario: int
    estudiante: str
    id_curso: int
    curso: str
    total_lecciones: int
    lecciones_completadas: int
    progreso_porcentaje: float