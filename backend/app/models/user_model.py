from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Rol(Base):
    __tablename__ = "roles"

    id_rol = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True, nullable=False)
    descripcion = Column(String(255))
    fecha_creacion = Column(DateTime, server_default=func.now())

    usuarios = relationship("Usuario", back_populates="rol")


class Organizacion(Base):
    __tablename__ = "organizaciones"

    id_organizacion = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(150), nullable=False)
    descripcion = Column(String)
    correo_contacto = Column(String(150))
    telefono = Column(String(30))
    estado = Column(Enum("ACTIVA", "INACTIVA"), default="ACTIVA")
    fecha_creacion = Column(DateTime, server_default=func.now())

    usuarios = relationship("Usuario", back_populates="organizacion")


class Usuario(Base):
    __tablename__ = "usuarios"

    id_usuario = Column(Integer, primary_key=True, index=True)
    id_organizacion = Column(Integer, ForeignKey("organizaciones.id_organizacion"), nullable=False)
    id_rol = Column(Integer, ForeignKey("roles.id_rol"), nullable=False)

    nombres = Column(String(100), nullable=False)
    apellidos = Column(String(100), nullable=False)
    correo = Column(String(150), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    telefono = Column(String(30))
    estado = Column(Enum("ACTIVO", "INACTIVO", "BLOQUEADO", "DADO_BAJA"), default="ACTIVO")
    ultimo_login = Column(DateTime, nullable=True)
    fecha_creacion = Column(DateTime, server_default=func.now())
    fecha_actualizacion = Column(DateTime, server_default=func.now(), onupdate=func.now())

    rol = relationship("Rol", back_populates="usuarios")
    organizacion = relationship("Organizacion", back_populates="usuarios")

class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id_token = Column(Integer, primary_key=True, index=True)
    id_usuario = Column(Integer, ForeignKey("usuarios.id_usuario"), nullable=False)
    token = Column(String(255), unique=True, nullable=False)
    usado = Column(Integer, default=0)
    fecha_creacion = Column(DateTime, server_default=func.now())
    fecha_expiracion = Column(DateTime, nullable=False)

    usuario = relationship("Usuario")