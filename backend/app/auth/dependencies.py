from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.user_model import Usuario


security = HTTPBearer()


def obtener_usuario_actual(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    credenciales_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudieron validar las credenciales.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        token = credentials.credentials

        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        id_usuario: str = payload.get("sub")

        if id_usuario is None:
            raise credenciales_exception

    except JWTError:
        raise credenciales_exception

    usuario = db.query(Usuario).filter(
        Usuario.id_usuario == int(id_usuario)
    ).first()

    if usuario is None:
        raise credenciales_exception

    return usuario


def requerir_admin(usuario_actual: Usuario = Depends(obtener_usuario_actual)):
    if usuario_actual.rol.nombre != "ADMINISTRADOR":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos de administrador."
        )

    return usuario_actual