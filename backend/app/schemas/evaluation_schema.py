from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class EvaluacionCreate(BaseModel):
    id_curso: int
    titulo: str
    descripcion: Optional[str] = None
    nota_minima: float = 61.00
    tiempo_limite_minutos: int = 30


class EvaluacionUpdate(BaseModel):
    titulo: Optional[str] = None
    descripcion: Optional[str] = None
    nota_minima: Optional[float] = None
    tiempo_limite_minutos: Optional[int] = None
    estado: Optional[str] = None


class EvaluacionResponse(BaseModel):
    id_evaluacion: int
    id_curso: int
    curso: str
    titulo: str
    descripcion: Optional[str] = None
    nota_minima: float
    tiempo_limite_minutos: int
    estado: str
    fecha_creacion: Optional[datetime] = None

    class Config:
        from_attributes = True


class PreguntaCreate(BaseModel):
    id_evaluacion: int
    texto_pregunta: str
    tipo: str = "OPCION_MULTIPLE"
    puntos: float = 1.00
    orden: int = 1


class PreguntaUpdate(BaseModel):
    texto_pregunta: Optional[str] = None
    tipo: Optional[str] = None
    puntos: Optional[float] = None
    orden: Optional[int] = None
    estado: Optional[str] = None


class PreguntaResponse(BaseModel):
    id_pregunta: int
    id_evaluacion: int
    evaluacion: str
    texto_pregunta: str
    tipo: str
    puntos: float
    orden: int
    estado: str

    class Config:
        from_attributes = True


class OpcionCreate(BaseModel):
    id_pregunta: int
    texto_opcion: str
    es_correcta: bool = False


class OpcionResponse(BaseModel):
    id_opcion: int
    id_pregunta: int
    texto_opcion: str
    es_correcta: bool

    class Config:
        from_attributes = True


class RespuestaIntentoCreate(BaseModel):
    id_pregunta: int
    id_opcion: int


class FinalizarIntentoRequest(BaseModel):
    respuestas: List[RespuestaIntentoCreate]


class IntentoResponse(BaseModel):
    id_intento: int
    id_evaluacion: int
    evaluacion: str
    id_usuario: int
    estudiante: str
    nota_obtenida: float
    estado: str
    aprobado: bool
    fecha_inicio: Optional[datetime] = None
    fecha_fin: Optional[datetime] = None

    class Config:
        from_attributes = True