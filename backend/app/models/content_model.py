from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Modulo(Base):
    __tablename__ = "modulos"

    id_modulo = Column(Integer, primary_key=True, index=True)
    id_curso = Column(Integer, ForeignKey("cursos.id_curso"), nullable=False)

    titulo = Column(String(150), nullable=False)
    descripcion = Column(Text)
    orden = Column(Integer, default=1)
    estado = Column(Enum("ACTIVO", "INACTIVO"), default="ACTIVO")

    fecha_creacion = Column(DateTime, server_default=func.now())
    fecha_actualizacion = Column(DateTime, server_default=func.now(), onupdate=func.now())

    curso = relationship("Curso")
    lecciones = relationship("Leccion", back_populates="modulo", cascade="all, delete")


class Leccion(Base):
    __tablename__ = "lecciones"

    id_leccion = Column(Integer, primary_key=True, index=True)
    id_modulo = Column(Integer, ForeignKey("modulos.id_modulo"), nullable=False)

    titulo = Column(String(150), nullable=False)
    descripcion = Column(Text)
    tipo_contenido = Column(Enum("TEXTO", "VIDEO", "PDF", "ENLACE"), default="TEXTO")
    contenido = Column(Text)
    url_recurso = Column(String(500))
    orden = Column(Integer, default=1)
    duracion_minutos = Column(Integer, default=0)
    estado = Column(Enum("ACTIVA", "INACTIVA"), default="ACTIVA")

    fecha_creacion = Column(DateTime, server_default=func.now())
    fecha_actualizacion = Column(DateTime, server_default=func.now(), onupdate=func.now())

    modulo = relationship("Modulo", back_populates="lecciones")