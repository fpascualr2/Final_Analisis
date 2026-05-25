from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Curso(Base):
    __tablename__ = "cursos"

    id_curso = Column(Integer, primary_key=True, index=True)
    id_organizacion = Column(Integer, ForeignKey("organizaciones.id_organizacion"), nullable=False)
    id_instructor = Column(Integer, ForeignKey("usuarios.id_usuario"), nullable=False)

    titulo = Column(String(150), nullable=False)
    descripcion = Column(Text)
    categoria = Column(String(100))
    nivel = Column(Enum("BASICO", "INTERMEDIO", "AVANZADO"), default="BASICO")
    estado = Column(Enum("BORRADOR", "PUBLICADO", "INACTIVO", "DADO_BAJA"),default="BORRADOR"
)

    fecha_publicacion = Column(DateTime, nullable=True)
    fecha_creacion = Column(DateTime, server_default=func.now())
    fecha_actualizacion = Column(DateTime, server_default=func.now(), onupdate=func.now())

    instructor = relationship("Usuario")
    organizacion = relationship("Organizacion")