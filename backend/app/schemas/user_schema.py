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
    correo: Optional[EmailStr] = None
    telefono: Optional[str] = None
    estado: Optional[str] = None

class UsuarioCambiarPassword(BaseModel):
    nueva_password: str

class PerfilUpdate(BaseModel):
    nombres: Optional[str] = None
    apellidos: Optional[str] = None
    telefono: Optional[str] = None

class CambiarPasswordPerfil(BaseModel):
    password_actual: str
    nueva_password: str

class ForgotPasswordRequest(BaseModel):
    correo: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    nueva_password: str