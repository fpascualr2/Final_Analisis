from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import Usuario, Rol, Organizacion
from app.schemas.user_schema import (
    UsuarioCreate,
    UsuarioUpdate,
    UsuarioResponse,
    UsuarioCambiarPassword,
    PerfilUpdate,
    CambiarPasswordPerfil
)
from app.auth.security import generar_password_hash, verificar_password
from app.auth.dependencies import obtener_usuario_actual, requerir_admin


router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"]
)


def usuario_a_response(usuario: Usuario):
    return {
        "id_usuario": usuario.id_usuario,
        "nombres": usuario.nombres,
        "apellidos": usuario.apellidos,
        "correo": usuario.correo,
        "telefono": usuario.telefono,
        "estado": usuario.estado,
        "rol": usuario.rol.nombre,
        "organizacion": usuario.organizacion.nombre
    }


@router.get("/", response_model=list[UsuarioResponse])
def listar_usuarios(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(requerir_admin)
):
    usuarios = db.query(Usuario).order_by(Usuario.id_usuario.desc()).all()

    return [usuario_a_response(usuario) for usuario in usuarios]

@router.get("/estudiantes/lista", response_model=list[UsuarioResponse])
def listar_estudiantes(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre not in ["ADMINISTRADOR", "INSTRUCTOR"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar estudiantes."
        )

    estudiantes = db.query(Usuario).join(Rol).filter(
        Rol.nombre == "ESTUDIANTE",
        Usuario.estado == "ACTIVO"
    ).order_by(Usuario.nombres.asc()).all()

    return [usuario_a_response(usuario) for usuario in estudiantes]

@router.get("/perfil/me", response_model=UsuarioResponse)
def obtener_perfil(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    return usuario_a_response(usuario_actual)


@router.put("/perfil/me", response_model=UsuarioResponse)
def actualizar_perfil(
    datos: PerfilUpdate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if datos.nombres is not None:
        usuario_actual.nombres = datos.nombres

    if datos.apellidos is not None:
        usuario_actual.apellidos = datos.apellidos

    if datos.telefono is not None:
        usuario_actual.telefono = datos.telefono

    db.commit()
    db.refresh(usuario_actual)

    return usuario_a_response(usuario_actual)


@router.patch("/perfil/password")
def cambiar_password_perfil(
    datos: CambiarPasswordPerfil,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if not verificar_password(datos.password_actual, usuario_actual.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña actual no es correcta."
        )

    usuario_actual.password_hash = generar_password_hash(datos.nueva_password)

    db.commit()

    return {
        "mensaje": "Contraseña actualizada correctamente."
    }

@router.get("/{id_usuario}", response_model=UsuarioResponse)
def obtener_usuario(
    id_usuario: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    usuario = db.query(Usuario).filter(
        Usuario.id_usuario == id_usuario
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    if usuario_actual.rol.nombre != "ADMINISTRADOR" and usuario_actual.id_usuario != id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar este usuario."
        )

    return usuario_a_response(usuario)


@router.post("/", response_model=UsuarioResponse, status_code=status.HTTP_201_CREATED)
def crear_usuario(
    datos: UsuarioCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(requerir_admin)
):
    correo_existente = db.query(Usuario).filter(
        Usuario.correo == datos.correo
    ).first()

    if correo_existente:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un usuario registrado con este correo."
        )

    rol = db.query(Rol).filter(
        Rol.id_rol == datos.id_rol
    ).first()

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol indicado no existe."
        )

    organizacion = db.query(Organizacion).filter(
        Organizacion.id_organizacion == datos.id_organizacion
    ).first()

    if not organizacion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="La organización indicada no existe."
        )

    nuevo_usuario = Usuario(
        id_organizacion=datos.id_organizacion,
        id_rol=datos.id_rol,
        nombres=datos.nombres,
        apellidos=datos.apellidos,
        correo=datos.correo,
        password_hash=generar_password_hash(datos.password),
        telefono=datos.telefono,
        estado="ACTIVO"
    )

    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)

    return usuario_a_response(nuevo_usuario)


@router.put("/{id_usuario}", response_model=UsuarioResponse)
def actualizar_usuario(
    id_usuario: int,
    datos: UsuarioUpdate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(requerir_admin)
):
    usuario = db.query(Usuario).filter(
        Usuario.id_usuario == id_usuario
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    # Validar y actualizar correo
    if datos.correo is not None:
        correo_existente = db.query(Usuario).filter(
            Usuario.correo == datos.correo,
            Usuario.id_usuario != id_usuario
        ).first()

        if correo_existente:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe otro usuario registrado con este correo."
            )

        usuario.correo = datos.correo

    if datos.id_rol is not None:
        rol = db.query(Rol).filter(Rol.id_rol == datos.id_rol).first()

        if not rol:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El rol indicado no existe."
            )

        usuario.id_rol = datos.id_rol

    if datos.nombres is not None:
        usuario.nombres = datos.nombres

    if datos.apellidos is not None:
        usuario.apellidos = datos.apellidos

    if datos.telefono is not None:
        usuario.telefono = datos.telefono

    if datos.estado is not None:
        estados_validos = ["ACTIVO", "INACTIVO", "BLOQUEADO", "DADO_BAJA"]

        if datos.estado not in estados_validos:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Estado inválido. Usa ACTIVO, INACTIVO, BLOQUEADO o DADO_BAJA."
            )

        usuario.estado = datos.estado

    db.commit()
    db.refresh(usuario)

    return usuario_a_response(usuario)

@router.patch("/{id_usuario}/desactivar", response_model=UsuarioResponse)
def desactivar_usuario(
    id_usuario: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(requerir_admin)
):
    usuario = db.query(Usuario).filter(
        Usuario.id_usuario == id_usuario
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    if usuario.id_usuario == usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar tu propio usuario administrador."
        )

    usuario.estado = "INACTIVO"

    db.commit()
    db.refresh(usuario)

    return usuario_a_response(usuario)


@router.patch("/{id_usuario}/password")
def cambiar_password_usuario(
    id_usuario: int,
    datos: UsuarioCambiarPassword,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(requerir_admin)
):
    usuario = db.query(Usuario).filter(
        Usuario.id_usuario == id_usuario
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    usuario.password_hash = generar_password_hash(datos.nueva_password)

    db.commit()

    return {
        "mensaje": "Contraseña actualizada correctamente."
    }


@router.delete("/{id_usuario}")
def eliminar_usuario(
    id_usuario: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(requerir_admin)
):
    usuario = db.query(Usuario).filter(
        Usuario.id_usuario == id_usuario
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    if usuario.id_usuario == usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar o dar de baja tu propio usuario administrador."
        )

    tiene_relaciones = False

    from app.models.course_model import Curso
    from app.models.enrollment_model import Inscripcion, ProgresoLeccion
    from app.models.evaluation_model import IntentoEvaluacion, RespuestaEstudiante

    total_cursos = db.query(Curso).filter(
        Curso.id_instructor == id_usuario
    ).count()

    total_inscripciones = db.query(Inscripcion).filter(
        Inscripcion.id_usuario == id_usuario
    ).count()

    total_progreso = db.query(ProgresoLeccion).filter(
        ProgresoLeccion.id_usuario == id_usuario
    ).count()

    total_intentos = db.query(IntentoEvaluacion).filter(
        IntentoEvaluacion.id_usuario == id_usuario
    ).count()

    total_respuestas = db.query(RespuestaEstudiante).join(IntentoEvaluacion).filter(
        IntentoEvaluacion.id_usuario == id_usuario
    ).count()

    if (
        total_cursos > 0 or
        total_inscripciones > 0 or
        total_progreso > 0 or
        total_intentos > 0 or
        total_respuestas > 0
    ):
        tiene_relaciones = True

    if tiene_relaciones:
        usuario.estado = "DADO_BAJA"
        db.commit()

        return {
            "mensaje": "El usuario tiene historial en el sistema. Se aplicó baja lógica."
        }

    db.delete(usuario)
    db.commit()

    return {
        "mensaje": "Usuario eliminado físicamente porque no tenía historial relacionado."
    }

@router.patch("/{id_usuario}/reactivar", response_model=UsuarioResponse)
def reactivar_usuario(
    id_usuario: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(requerir_admin)
):
    usuario = db.query(Usuario).filter(
        Usuario.id_usuario == id_usuario
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    if usuario.estado == "ACTIVO":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El usuario ya se encuentra activo."
        )

    usuario.estado = "ACTIVO"

    db.commit()
    db.refresh(usuario)

    return usuario_a_response(usuario)