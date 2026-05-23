from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.user_model import Usuario
from app.models.course_model import Curso
from app.models.content_model import Modulo, Leccion
from app.models.enrollment_model import Inscripcion, ProgresoLeccion
from app.schemas.enrollment_schema import (
    InscripcionCreate,
    InscripcionResponse,
    ProgresoLeccionResponse,
    ResumenProgresoResponse
)
from app.auth.dependencies import obtener_usuario_actual


router = APIRouter(
    tags=["Inscripciones y Progreso"]
)


def inscripcion_a_response(inscripcion: Inscripcion):
    return {
        "id_inscripcion": inscripcion.id_inscripcion,
        "id_usuario": inscripcion.id_usuario,
        "estudiante": f"{inscripcion.usuario.nombres} {inscripcion.usuario.apellidos}",
        "id_curso": inscripcion.id_curso,
        "curso": inscripcion.curso.titulo,
        "estado": inscripcion.estado,
        "progreso_porcentaje": float(inscripcion.progreso_porcentaje),
        "fecha_inscripcion": inscripcion.fecha_inscripcion,
        "fecha_finalizacion": inscripcion.fecha_finalizacion
    }


def progreso_a_response(progreso: ProgresoLeccion):
    curso = progreso.leccion.modulo.curso

    return {
        "id_progreso": progreso.id_progreso,
        "id_usuario": progreso.id_usuario,
        "estudiante": f"{progreso.usuario.nombres} {progreso.usuario.apellidos}",
        "id_leccion": progreso.id_leccion,
        "leccion": progreso.leccion.titulo,
        "curso": curso.titulo,
        "completado": progreso.completado,
        "fecha_completado": progreso.fecha_completado
    }


def validar_estudiante(usuario: Usuario):
    if usuario.rol.nombre != "ESTUDIANTE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Solo usuarios con rol ESTUDIANTE pueden inscribirse a cursos."
        )


def puede_gestionar_inscripciones(usuario_actual: Usuario):
    return usuario_actual.rol.nombre in ["ADMINISTRADOR", "INSTRUCTOR"]


def puede_ver_inscripcion(usuario_actual: Usuario, inscripcion: Inscripcion):
    if usuario_actual.rol.nombre == "ADMINISTRADOR":
        return True

    if usuario_actual.rol.nombre == "INSTRUCTOR" and inscripcion.curso.id_instructor == usuario_actual.id_usuario:
        return True

    if usuario_actual.rol.nombre == "ESTUDIANTE" and inscripcion.id_usuario == usuario_actual.id_usuario:
        return True

    return False


def calcular_progreso(db: Session, id_usuario: int, id_curso: int):
    total_lecciones = db.query(Leccion).join(Modulo).filter(
        Modulo.id_curso == id_curso,
        Modulo.estado == "ACTIVO",
        Leccion.estado == "ACTIVA"
    ).count()

    completadas = db.query(ProgresoLeccion).join(Leccion).join(Modulo).filter(
        ProgresoLeccion.id_usuario == id_usuario,
        ProgresoLeccion.completado == True,
        Modulo.id_curso == id_curso
    ).count()

    if total_lecciones == 0:
        return 0.00, total_lecciones, completadas

    porcentaje = round((completadas / total_lecciones) * 100, 2)

    return porcentaje, total_lecciones, completadas


@router.post("/inscripciones", response_model=InscripcionResponse, status_code=status.HTTP_201_CREATED)
def inscribir_estudiante(
    datos: InscripcionCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if not puede_gestionar_inscripciones(usuario_actual):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para inscribir estudiantes."
        )

    estudiante = db.query(Usuario).filter(
        Usuario.id_usuario == datos.id_usuario
    ).first()

    if not estudiante:
        raise HTTPException(status_code=404, detail="Estudiante no encontrado.")

    validar_estudiante(estudiante)

    curso = db.query(Curso).filter(
        Curso.id_curso == datos.id_curso
    ).first()

    if not curso:
        raise HTTPException(status_code=404, detail="Curso no encontrado.")

    if curso.estado != "PUBLICADO":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Solo se puede inscribir estudiantes a cursos publicados."
        )

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor != usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo puedes inscribir estudiantes en tus propios cursos."
        )

    inscripcion_existente = db.query(Inscripcion).filter(
        Inscripcion.id_usuario == datos.id_usuario,
        Inscripcion.id_curso == datos.id_curso
    ).first()

    if inscripcion_existente:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El estudiante ya está inscrito en este curso."
        )

    nueva_inscripcion = Inscripcion(
        id_usuario=datos.id_usuario,
        id_curso=datos.id_curso,
        estado="ACTIVA",
        progreso_porcentaje=0.00
    )

    db.add(nueva_inscripcion)
    db.commit()
    db.refresh(nueva_inscripcion)

    return inscripcion_a_response(nueva_inscripcion)


@router.get("/inscripciones", response_model=list[InscripcionResponse])
def listar_inscripciones(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre == "ADMINISTRADOR":
        inscripciones = db.query(Inscripcion).order_by(
            Inscripcion.id_inscripcion.desc()
        ).all()

    elif usuario_actual.rol.nombre == "INSTRUCTOR":
        inscripciones = db.query(Inscripcion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).order_by(Inscripcion.id_inscripcion.desc()).all()

    else:
        inscripciones = db.query(Inscripcion).filter(
            Inscripcion.id_usuario == usuario_actual.id_usuario
        ).order_by(Inscripcion.id_inscripcion.desc()).all()

    return [inscripcion_a_response(inscripcion) for inscripcion in inscripciones]


@router.get("/inscripciones/{id_inscripcion}", response_model=InscripcionResponse)
def obtener_inscripcion(
    id_inscripcion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    inscripcion = db.query(Inscripcion).filter(
        Inscripcion.id_inscripcion == id_inscripcion
    ).first()

    if not inscripcion:
        raise HTTPException(status_code=404, detail="Inscripción no encontrada.")

    if not puede_ver_inscripcion(usuario_actual, inscripcion):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para ver esta inscripción."
        )

    return inscripcion_a_response(inscripcion)


@router.patch("/inscripciones/{id_inscripcion}/cancelar", response_model=InscripcionResponse)
def cancelar_inscripcion(
    id_inscripcion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    inscripcion = db.query(Inscripcion).filter(
        Inscripcion.id_inscripcion == id_inscripcion
    ).first()

    if not inscripcion:
        raise HTTPException(status_code=404, detail="Inscripción no encontrada.")

    if not puede_gestionar_inscripciones(usuario_actual):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para cancelar inscripciones."
        )

    if usuario_actual.rol.nombre == "INSTRUCTOR" and inscripcion.curso.id_instructor != usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo puedes cancelar inscripciones de tus propios cursos."
        )

    inscripcion.estado = "CANCELADA"
    db.commit()
    db.refresh(inscripcion)

    return inscripcion_a_response(inscripcion)


@router.patch("/lecciones/{id_leccion}/completar", response_model=ProgresoLeccionResponse)
def completar_leccion(
    id_leccion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre != "ESTUDIANTE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los estudiantes pueden marcar lecciones como completadas."
        )

    leccion = db.query(Leccion).filter(
        Leccion.id_leccion == id_leccion
    ).first()

    if not leccion:
        raise HTTPException(status_code=404, detail="Lección no encontrada.")

    id_curso = leccion.modulo.id_curso

    inscripcion = db.query(Inscripcion).filter(
        Inscripcion.id_usuario == usuario_actual.id_usuario,
        Inscripcion.id_curso == id_curso,
        Inscripcion.estado == "ACTIVA"
    ).first()

    if not inscripcion:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No estás inscrito activamente en este curso."
        )

    progreso = db.query(ProgresoLeccion).filter(
        ProgresoLeccion.id_usuario == usuario_actual.id_usuario,
        ProgresoLeccion.id_leccion == id_leccion
    ).first()

    if not progreso:
        progreso = ProgresoLeccion(
            id_usuario=usuario_actual.id_usuario,
            id_leccion=id_leccion,
            completado=True,
            fecha_completado=datetime.now()
        )
        db.add(progreso)
    else:
        progreso.completado = True
        progreso.fecha_completado = datetime.now()

    db.commit()
    db.refresh(progreso)

    porcentaje, total, completadas = calcular_progreso(
        db,
        usuario_actual.id_usuario,
        id_curso
    )

    inscripcion.progreso_porcentaje = porcentaje

    if porcentaje >= 100:
        inscripcion.estado = "FINALIZADA"
        inscripcion.fecha_finalizacion = datetime.now()

    db.commit()
    db.refresh(progreso)

    return progreso_a_response(progreso)


@router.get("/cursos/{id_curso}/progreso/{id_usuario}", response_model=ResumenProgresoResponse)
def obtener_resumen_progreso(
    id_curso: int,
    id_usuario: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(Curso.id_curso == id_curso).first()

    if not curso:
        raise HTTPException(status_code=404, detail="Curso no encontrado.")

    estudiante = db.query(Usuario).filter(Usuario.id_usuario == id_usuario).first()

    if not estudiante:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    if usuario_actual.rol.nombre == "ESTUDIANTE" and usuario_actual.id_usuario != id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes ver el progreso de otro estudiante."
        )

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor != usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes ver progreso de cursos que no son tuyos."
        )

    porcentaje, total, completadas = calcular_progreso(db, id_usuario, id_curso)

    return {
        "id_usuario": id_usuario,
        "estudiante": f"{estudiante.nombres} {estudiante.apellidos}",
        "id_curso": id_curso,
        "curso": curso.titulo,
        "total_lecciones": total,
        "lecciones_completadas": completadas,
        "progreso_porcentaje": porcentaje
    }