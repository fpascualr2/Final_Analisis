from sqlalchemy import Column, Integer, DateTime, ForeignKey, Enum, DECIMAL, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Inscripcion(Base):
    __tablename__ = "inscripciones"

    id_inscripcion = Column(Integer, primary_key=True, index=True)
    id_usuario = Column(Integer, ForeignKey("usuarios.id_usuario"), nullable=False)
    id_curso = Column(Integer, ForeignKey("cursos.id_curso"), nullable=False)

    estado = Column(Enum("ACTIVA", "FINALIZADA", "CANCELADA"), default="ACTIVA")
    progreso_porcentaje = Column(DECIMAL(5, 2), default=0.00)
    fecha_inscripcion = Column(DateTime, server_default=func.now())
    fecha_finalizacion = Column(DateTime, nullable=True)

    usuario = relationship("Usuario")
    curso = relationship("Curso")


class ProgresoLeccion(Base):
    __tablename__ = "progreso_lecciones"

    id_progreso = Column(Integer, primary_key=True, index=True)
    id_usuario = Column(Integer, ForeignKey("usuarios.id_usuario"), nullable=False)
    id_leccion = Column(Integer, ForeignKey("lecciones.id_leccion"), nullable=False)

    completado = Column(Boolean, default=False)
    fecha_completado = Column(DateTime, nullable=True)

    usuario = relationship("Usuario")
    leccion = relationship("Leccion")