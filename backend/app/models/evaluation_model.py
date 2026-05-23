from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum, Text, DECIMAL, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Evaluacion(Base):
    __tablename__ = "evaluaciones"

    id_evaluacion = Column(Integer, primary_key=True, index=True)
    id_curso = Column(Integer, ForeignKey("cursos.id_curso"), nullable=False)

    titulo = Column(String(150), nullable=False)
    descripcion = Column(Text)
    nota_minima = Column(DECIMAL(5, 2), default=61.00)
    tiempo_limite_minutos = Column(Integer, default=30)
    estado = Column(Enum("BORRADOR", "PUBLICADA", "INACTIVA"), default="BORRADOR")

    fecha_creacion = Column(DateTime, server_default=func.now())
    fecha_actualizacion = Column(DateTime, server_default=func.now(), onupdate=func.now())

    curso = relationship("Curso")
    preguntas = relationship("Pregunta", back_populates="evaluacion", cascade="all, delete")


class Pregunta(Base):
    __tablename__ = "preguntas"

    id_pregunta = Column(Integer, primary_key=True, index=True)
    id_evaluacion = Column(Integer, ForeignKey("evaluaciones.id_evaluacion"), nullable=False)

    texto_pregunta = Column(Text, nullable=False)
    tipo = Column(Enum("OPCION_MULTIPLE", "VERDADERO_FALSO"), default="OPCION_MULTIPLE")
    puntos = Column(DECIMAL(5, 2), default=1.00)
    orden = Column(Integer, default=1)
    estado = Column(Enum("ACTIVA", "INACTIVA"), default="ACTIVA")

    evaluacion = relationship("Evaluacion", back_populates="preguntas")
    opciones = relationship("OpcionRespuesta", back_populates="pregunta", cascade="all, delete")


class OpcionRespuesta(Base):
    __tablename__ = "opciones_respuesta"

    id_opcion = Column(Integer, primary_key=True, index=True)
    id_pregunta = Column(Integer, ForeignKey("preguntas.id_pregunta"), nullable=False)

    texto_opcion = Column(Text, nullable=False)
    es_correcta = Column(Boolean, default=False)

    pregunta = relationship("Pregunta", back_populates="opciones")


class IntentoEvaluacion(Base):
    __tablename__ = "intentos_evaluacion"

    id_intento = Column(Integer, primary_key=True, index=True)
    id_evaluacion = Column(Integer, ForeignKey("evaluaciones.id_evaluacion"), nullable=False)
    id_usuario = Column(Integer, ForeignKey("usuarios.id_usuario"), nullable=False)

    fecha_inicio = Column(DateTime, server_default=func.now())
    fecha_fin = Column(DateTime, nullable=True)
    nota_obtenida = Column(DECIMAL(5, 2), default=0.00)
    estado = Column(Enum("EN_PROCESO", "FINALIZADO"), default="EN_PROCESO")
    aprobado = Column(Boolean, default=False)

    evaluacion = relationship("Evaluacion")
    usuario = relationship("Usuario")
    respuestas = relationship("RespuestaEstudiante", back_populates="intento", cascade="all, delete")


class RespuestaEstudiante(Base):
    __tablename__ = "respuestas_estudiante"

    id_respuesta = Column(Integer, primary_key=True, index=True)
    id_intento = Column(Integer, ForeignKey("intentos_evaluacion.id_intento"), nullable=False)
    id_pregunta = Column(Integer, ForeignKey("preguntas.id_pregunta"), nullable=False)
    id_opcion = Column(Integer, ForeignKey("opciones_respuesta.id_opcion"), nullable=False)

    es_correcta = Column(Boolean, default=False)
    puntos_obtenidos = Column(DECIMAL(5, 2), default=0.00)

    intento = relationship("IntentoEvaluacion", back_populates="respuestas")
    pregunta = relationship("Pregunta")
    opcion = relationship("OpcionRespuesta")