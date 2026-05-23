from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import Usuario
from app.models.course_model import Curso
from app.models.content_model import Modulo, Leccion
from app.schemas.content_schema import (
    ModuloCreate,
    ModuloUpdate,
    ModuloResponse,
    LeccionCreate,
    LeccionUpdate,
    LeccionResponse
)
from app.auth.dependencies import obtener_usuario_actual


router = APIRouter(
    tags=["Módulos y Lecciones"]
)


def puede_gestionar_contenido(usuario_actual: Usuario, curso: Curso):
    if usuario_actual.rol.nombre == "ADMINISTRADOR":
        return True

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor == usuario_actual.id_usuario:
        return True

    return False


def validar_estado_modulo(estado: str):
    if estado not in ["ACTIVO", "INACTIVO"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Estado inválido. Usa ACTIVO o INACTIVO."
        )


def validar_estado_leccion(estado: str):
    if estado not in ["ACTIVA", "INACTIVA"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Estado inválido. Usa ACTIVA o INACTIVA."
        )


def validar_tipo_contenido(tipo: str):
    if tipo not in ["TEXTO", "VIDEO", "PDF", "ENLACE"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tipo de contenido inválido. Usa TEXTO, VIDEO, PDF o ENLACE."
        )


def modulo_a_response(modulo: Modulo):
    return {
        "id_modulo": modulo.id_modulo,
        "id_curso": modulo.id_curso,
        "curso": modulo.curso.titulo,
        "titulo": modulo.titulo,
        "descripcion": modulo.descripcion,
        "orden": modulo.orden,
        "estado": modulo.estado,
        "fecha_creacion": modulo.fecha_creacion
    }


def leccion_a_response(leccion: Leccion):
    return {
        "id_leccion": leccion.id_leccion,
        "id_modulo": leccion.id_modulo,
        "modulo": leccion.modulo.titulo,
        "titulo": leccion.titulo,
        "descripcion": leccion.descripcion,
        "tipo_contenido": leccion.tipo_contenido,
        "contenido": leccion.contenido,
        "url_recurso": leccion.url_recurso,
        "orden": leccion.orden,
        "duracion_minutos": leccion.duracion_minutos,
        "estado": leccion.estado,
        "fecha_creacion": leccion.fecha_creacion
    }


# =========================================================
# MÓDULOS
# =========================================================

@router.get("/cursos/{id_curso}/modulos", response_model=list[ModuloResponse])
def listar_modulos_por_curso(
    id_curso: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(Curso.id_curso == id_curso).first()

    if not curso:
        raise HTTPException(status_code=404, detail="Curso no encontrado.")

    if usuario_actual.rol.nombre == "ESTUDIANTE" and curso.estado != "PUBLICADO":
        raise HTTPException(status_code=403, detail="No tienes permiso para ver este curso.")

    modulos = db.query(Modulo).filter(
        Modulo.id_curso == id_curso
    ).order_by(Modulo.orden.asc()).all()

    return [modulo_a_response(modulo) for modulo in modulos]


@router.post("/modulos", response_model=ModuloResponse, status_code=status.HTTP_201_CREATED)
def crear_modulo(
    datos: ModuloCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(Curso.id_curso == datos.id_curso).first()

    if not curso:
        raise HTTPException(status_code=404, detail="Curso no encontrado.")

    if not puede_gestionar_contenido(usuario_actual, curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para crear módulos en este curso.")

    nuevo_modulo = Modulo(
        id_curso=datos.id_curso,
        titulo=datos.titulo,
        descripcion=datos.descripcion,
        orden=datos.orden,
        estado="ACTIVO"
    )

    db.add(nuevo_modulo)
    db.commit()
    db.refresh(nuevo_modulo)

    return modulo_a_response(nuevo_modulo)


@router.get("/modulos/{id_modulo}", response_model=ModuloResponse)
def obtener_modulo(
    id_modulo: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    modulo = db.query(Modulo).filter(Modulo.id_modulo == id_modulo).first()

    if not modulo:
        raise HTTPException(status_code=404, detail="Módulo no encontrado.")

    return modulo_a_response(modulo)


@router.put("/modulos/{id_modulo}", response_model=ModuloResponse)
def actualizar_modulo(
    id_modulo: int,
    datos: ModuloUpdate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    modulo = db.query(Modulo).filter(Modulo.id_modulo == id_modulo).first()

    if not modulo:
        raise HTTPException(status_code=404, detail="Módulo no encontrado.")

    if not puede_gestionar_contenido(usuario_actual, modulo.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para editar este módulo.")

    if datos.titulo is not None:
        modulo.titulo = datos.titulo

    if datos.descripcion is not None:
        modulo.descripcion = datos.descripcion

    if datos.orden is not None:
        modulo.orden = datos.orden

    if datos.estado is not None:
        validar_estado_modulo(datos.estado)
        modulo.estado = datos.estado

    db.commit()
    db.refresh(modulo)

    return modulo_a_response(modulo)


@router.delete("/modulos/{id_modulo}")
def eliminar_modulo(
    id_modulo: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    modulo = db.query(Modulo).filter(Modulo.id_modulo == id_modulo).first()

    if not modulo:
        raise HTTPException(status_code=404, detail="Módulo no encontrado.")

    if not puede_gestionar_contenido(usuario_actual, modulo.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para eliminar este módulo.")

    db.delete(modulo)
    db.commit()

    return {"mensaje": "Módulo eliminado correctamente."}


# =========================================================
# LECCIONES
# =========================================================

@router.get("/modulos/{id_modulo}/lecciones", response_model=list[LeccionResponse])
def listar_lecciones_por_modulo(
    id_modulo: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    modulo = db.query(Modulo).filter(Modulo.id_modulo == id_modulo).first()

    if not modulo:
        raise HTTPException(status_code=404, detail="Módulo no encontrado.")

    lecciones = db.query(Leccion).filter(
        Leccion.id_modulo == id_modulo
    ).order_by(Leccion.orden.asc()).all()

    return [leccion_a_response(leccion) for leccion in lecciones]


@router.post("/lecciones", response_model=LeccionResponse, status_code=status.HTTP_201_CREATED)
def crear_leccion(
    datos: LeccionCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    modulo = db.query(Modulo).filter(Modulo.id_modulo == datos.id_modulo).first()

    if not modulo:
        raise HTTPException(status_code=404, detail="Módulo no encontrado.")

    if not puede_gestionar_contenido(usuario_actual, modulo.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para crear lecciones en este módulo.")

    validar_tipo_contenido(datos.tipo_contenido)

    nueva_leccion = Leccion(
        id_modulo=datos.id_modulo,
        titulo=datos.titulo,
        descripcion=datos.descripcion,
        tipo_contenido=datos.tipo_contenido,
        contenido=datos.contenido,
        url_recurso=datos.url_recurso,
        orden=datos.orden,
        duracion_minutos=datos.duracion_minutos,
        estado="ACTIVA"
    )

    db.add(nueva_leccion)
    db.commit()
    db.refresh(nueva_leccion)

    return leccion_a_response(nueva_leccion)


@router.get("/lecciones/{id_leccion}", response_model=LeccionResponse)
def obtener_leccion(
    id_leccion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    leccion = db.query(Leccion).filter(Leccion.id_leccion == id_leccion).first()

    if not leccion:
        raise HTTPException(status_code=404, detail="Lección no encontrada.")

    return leccion_a_response(leccion)


@router.put("/lecciones/{id_leccion}", response_model=LeccionResponse)
def actualizar_leccion(
    id_leccion: int,
    datos: LeccionUpdate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    leccion = db.query(Leccion).filter(Leccion.id_leccion == id_leccion).first()

    if not leccion:
        raise HTTPException(status_code=404, detail="Lección no encontrada.")

    if not puede_gestionar_contenido(usuario_actual, leccion.modulo.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para editar esta lección.")

    if datos.titulo is not None:
        leccion.titulo = datos.titulo

    if datos.descripcion is not None:
        leccion.descripcion = datos.descripcion

    if datos.tipo_contenido is not None:
        validar_tipo_contenido(datos.tipo_contenido)
        leccion.tipo_contenido = datos.tipo_contenido

    if datos.contenido is not None:
        leccion.contenido = datos.contenido

    if datos.url_recurso is not None:
        leccion.url_recurso = datos.url_recurso

    if datos.orden is not None:
        leccion.orden = datos.orden

    if datos.duracion_minutos is not None:
        leccion.duracion_minutos = datos.duracion_minutos

    if datos.estado is not None:
        validar_estado_leccion(datos.estado)
        leccion.estado = datos.estado

    db.commit()
    db.refresh(leccion)

    return leccion_a_response(leccion)


@router.delete("/lecciones/{id_leccion}")
def eliminar_leccion(
    id_leccion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    leccion = db.query(Leccion).filter(Leccion.id_leccion == id_leccion).first()

    if not leccion:
        raise HTTPException(status_code=404, detail="Lección no encontrada.")

    if not puede_gestionar_contenido(usuario_actual, leccion.modulo.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para eliminar esta lección.")

    db.delete(leccion)
    db.commit()

    return {"mensaje": "Lección eliminada correctamente."}