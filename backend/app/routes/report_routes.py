from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.user_model import Usuario, Rol
from app.models.course_model import Curso
from app.models.content_model import Modulo, Leccion
from app.models.enrollment_model import Inscripcion
from app.models.evaluation_model import Evaluacion, IntentoEvaluacion
from app.schemas.report_schema import (
    DashboardResponse,
    ReporteUsuarioResponse,
    ReporteCursoResponse,
    ReporteProgresoResponse,
    ReporteEvaluacionResponse
)
from app.auth.dependencies import obtener_usuario_actual


router = APIRouter(
    prefix="/reportes",
    tags=["Reportes"]
)


def puede_ver_reportes(usuario_actual: Usuario):
    return usuario_actual.rol.nombre in ["ADMINISTRADOR", "INSTRUCTOR", "SUPERVISOR"]


def validar_permiso_reportes(usuario_actual: Usuario):
    if not puede_ver_reportes(usuario_actual):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar reportes."
        )


@router.get("/dashboard", response_model=DashboardResponse)
def dashboard_general(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    validar_permiso_reportes(usuario_actual)

    if usuario_actual.rol.nombre == "INSTRUCTOR":
        total_cursos = db.query(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).count()

        cursos_publicados = db.query(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario,
            Curso.estado == "PUBLICADO"
        ).count()

        total_inscripciones = db.query(Inscripcion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).count()

        total_evaluaciones = db.query(Evaluacion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).count()

        evaluaciones_finalizadas = db.query(IntentoEvaluacion).join(Evaluacion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario,
            IntentoEvaluacion.estado == "FINALIZADO"
        ).count()

        promedio = db.query(func.avg(IntentoEvaluacion.nota_obtenida)).join(Evaluacion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario,
            IntentoEvaluacion.estado == "FINALIZADO"
        ).scalar()

    else:
        total_cursos = db.query(Curso).count()

        cursos_publicados = db.query(Curso).filter(
            Curso.estado == "PUBLICADO"
        ).count()

        total_inscripciones = db.query(Inscripcion).count()

        total_evaluaciones = db.query(Evaluacion).count()

        evaluaciones_finalizadas = db.query(IntentoEvaluacion).filter(
            IntentoEvaluacion.estado == "FINALIZADO"
        ).count()

        promedio = db.query(func.avg(IntentoEvaluacion.nota_obtenida)).filter(
            IntentoEvaluacion.estado == "FINALIZADO"
        ).scalar()

    total_usuarios = db.query(Usuario).count()

    total_estudiantes = db.query(Usuario).join(Rol).filter(
        Rol.nombre == "ESTUDIANTE"
    ).count()

    total_instructores = db.query(Usuario).join(Rol).filter(
        Rol.nombre == "INSTRUCTOR"
    ).count()

    return {
        "total_usuarios": total_usuarios,
        "total_estudiantes": total_estudiantes,
        "total_instructores": total_instructores,
        "total_cursos": total_cursos,
        "cursos_publicados": cursos_publicados,
        "total_inscripciones": total_inscripciones,
        "total_evaluaciones": total_evaluaciones,
        "evaluaciones_finalizadas": evaluaciones_finalizadas,
        "promedio_general_notas": round(float(promedio), 2) if promedio else 0.00
    }


@router.get("/usuarios", response_model=list[ReporteUsuarioResponse])
def reporte_usuarios(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre not in ["ADMINISTRADOR", "SUPERVISOR"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo administradores o supervisores pueden ver este reporte."
        )

    usuarios = db.query(Usuario).order_by(Usuario.id_usuario.desc()).all()

    resultado = []

    for usuario in usuarios:
        total_cursos = db.query(Inscripcion).filter(
            Inscripcion.id_usuario == usuario.id_usuario
        ).count()

        resultado.append({
            "id_usuario": usuario.id_usuario,
            "nombre_completo": f"{usuario.nombres} {usuario.apellidos}",
            "correo": usuario.correo,
            "rol": usuario.rol.nombre,
            "estado": usuario.estado,
            "total_cursos_inscritos": total_cursos
        })

    return resultado


@router.get("/cursos", response_model=list[ReporteCursoResponse])
def reporte_cursos(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    validar_permiso_reportes(usuario_actual)

    if usuario_actual.rol.nombre == "INSTRUCTOR":
        cursos = db.query(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).order_by(Curso.id_curso.desc()).all()
    else:
        cursos = db.query(Curso).order_by(Curso.id_curso.desc()).all()

    resultado = []

    for curso in cursos:
        total_modulos = db.query(Modulo).filter(
            Modulo.id_curso == curso.id_curso
        ).count()

        total_lecciones = db.query(Leccion).join(Modulo).filter(
            Modulo.id_curso == curso.id_curso
        ).count()

        total_estudiantes = db.query(Inscripcion).filter(
            Inscripcion.id_curso == curso.id_curso
        ).count()

        total_evaluaciones = db.query(Evaluacion).filter(
            Evaluacion.id_curso == curso.id_curso
        ).count()

        resultado.append({
            "id_curso": curso.id_curso,
            "titulo": curso.titulo,
            "instructor": f"{curso.instructor.nombres} {curso.instructor.apellidos}",
            "estado": curso.estado,
            "total_modulos": total_modulos,
            "total_lecciones": total_lecciones,
            "total_estudiantes": total_estudiantes,
            "total_evaluaciones": total_evaluaciones
        })

    return resultado


@router.get("/progreso", response_model=list[ReporteProgresoResponse])
def reporte_progreso(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    validar_permiso_reportes(usuario_actual)

    if usuario_actual.rol.nombre == "INSTRUCTOR":
        inscripciones = db.query(Inscripcion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).order_by(Inscripcion.id_inscripcion.desc()).all()
    else:
        inscripciones = db.query(Inscripcion).order_by(
            Inscripcion.id_inscripcion.desc()
        ).all()

    resultado = []

    for inscripcion in inscripciones:
        resultado.append({
            "id_usuario": inscripcion.id_usuario,
            "estudiante": f"{inscripcion.usuario.nombres} {inscripcion.usuario.apellidos}",
            "id_curso": inscripcion.id_curso,
            "curso": inscripcion.curso.titulo,
            "progreso_porcentaje": float(inscripcion.progreso_porcentaje),
            "estado_inscripcion": inscripcion.estado
        })

    return resultado


@router.get("/evaluaciones", response_model=list[ReporteEvaluacionResponse])
def reporte_evaluaciones(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    validar_permiso_reportes(usuario_actual)

    if usuario_actual.rol.nombre == "INSTRUCTOR":
        intentos = db.query(IntentoEvaluacion).join(Evaluacion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).order_by(IntentoEvaluacion.id_intento.desc()).all()
    else:
        intentos = db.query(IntentoEvaluacion).order_by(
            IntentoEvaluacion.id_intento.desc()
        ).all()

    resultado = []

    for intento in intentos:
        resultado.append({
            "id_intento": intento.id_intento,
            "estudiante": f"{intento.usuario.nombres} {intento.usuario.apellidos}",
            "curso": intento.evaluacion.curso.titulo,
            "evaluacion": intento.evaluacion.titulo,
            "nota_obtenida": float(intento.nota_obtenida),
            "aprobado": intento.aprobado,
            "estado": intento.estado
        })

    return resultado