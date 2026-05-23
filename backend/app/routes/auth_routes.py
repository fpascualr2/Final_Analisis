from datetime import timedelta, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import Usuario
from app.schemas.user_schema import LoginRequest, TokenResponse, UsuarioResponse
from app.auth.security import verificar_password, crear_access_token
from app.auth.dependencies import obtener_usuario_actual
from app.config import settings


router = APIRouter(
    prefix="/auth",
    tags=["Autenticación"]
)


@router.post("/login", response_model=TokenResponse)
def login(datos: LoginRequest, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(
        Usuario.correo == datos.correo
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contraseña incorrectos."
        )

    if usuario.estado != "ACTIVO":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El usuario no se encuentra activo."
        )

    if not verificar_password(datos.password, usuario.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contraseña incorrectos."
        )

    access_token_expires = timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    access_token = crear_access_token(
        data={
            "sub": str(usuario.id_usuario),
            "correo": usuario.correo,
            "rol": usuario.rol.nombre
        },
        expires_delta=access_token_expires
    )

    usuario.ultimo_login = datetime.now()
    db.commit()

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "id_usuario": usuario.id_usuario,
        "nombre_completo": f"{usuario.nombres} {usuario.apellidos}",
        "correo": usuario.correo,
        "rol": usuario.rol.nombre
    }


@router.get("/me", response_model=UsuarioResponse)
def obtener_mi_usuario(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    return {
        "id_usuario": usuario_actual.id_usuario,
        "nombres": usuario_actual.nombres,
        "apellidos": usuario_actual.apellidos,
        "correo": usuario_actual.correo,
        "telefono": usuario_actual.telefono,
        "estado": usuario_actual.estado,
        "rol": usuario_actual.rol.nombre,
        "organizacion": usuario_actual.organizacion.nombre
    }

from pydantic import BaseModel, EmailStr
from typing import Optional


class LoginRequest(BaseModel):
    correo: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    id_usuario: int
    nombre_completo: str
    correo: EmailStr
    rol: str


class UsuarioResponse(BaseModel):
    id_usuario: int
    nombres: str
    apellidos: str
    correo: EmailStr
    telefono: Optional[str] = None
    estado: str
    rol: str
    organizacion: str

    class Config:
        from_attributes = True


class UsuarioCreate(BaseModel):
    id_organizacion: int = 1
    id_rol: int
    nombres: str
    apellidos: str
    correo: EmailStr
    password: str
    telefono: Optional[str] = None


class UsuarioUpdate(BaseModel):
    id_rol: Optional[int] = None
    nombres: Optional[str] = None
    apellidos: Optional[str] = None
    telefono: Optional[str] = None
    estado: Optional[str] = None


class UsuarioCambiarPassword(BaseModel):
    nueva_password: str