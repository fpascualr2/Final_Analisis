from pydantic import BaseModel
from typing import Optional


class DashboardResponse(BaseModel):
    total_usuarios: int
    total_estudiantes: int
    total_instructores: int
    total_cursos: int
    cursos_publicados: int
    total_inscripciones: int
    total_evaluaciones: int
    evaluaciones_finalizadas: int
    promedio_general_notas: float


class ReporteUsuarioResponse(BaseModel):
    id_usuario: int
    nombre_completo: str
    correo: str
    rol: str
    estado: str
    total_cursos_inscritos: int


class ReporteCursoResponse(BaseModel):
    id_curso: int
    titulo: str
    instructor: str
    estado: str
    total_modulos: int
    total_lecciones: int
    total_estudiantes: int
    total_evaluaciones: int


class ReporteProgresoResponse(BaseModel):
    id_usuario: int
    estudiante: str
    id_curso: int
    curso: str
    progreso_porcentaje: float
    estado_inscripcion: str


class ReporteEvaluacionResponse(BaseModel):
    id_intento: int
    estudiante: str
    curso: str
    evaluacion: str
    nota_obtenida: float
    aprobado: bool
    estado: str