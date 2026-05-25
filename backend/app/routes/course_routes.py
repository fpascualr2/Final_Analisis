from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import Usuario, Organizacion
from app.models.course_model import Curso
from app.schemas.course_schema import CursoCreate, CursoUpdate, CursoResponse
from app.auth.dependencies import obtener_usuario_actual


router = APIRouter(
    prefix="/cursos",
    tags=["Cursos"]
)


def curso_a_response(curso: Curso):
    return {
        "id_curso": curso.id_curso,
        "id_instructor": curso.id_instructor,
        "id_organizacion": curso.id_organizacion,
        "organizacion": curso.organizacion.nombre,
        "instructor": f"{curso.instructor.nombres} {curso.instructor.apellidos}",
        "titulo": curso.titulo,
        "descripcion": curso.descripcion,
        "categoria": curso.categoria,
        "nivel": curso.nivel,
        "estado": curso.estado,
        "fecha_publicacion": curso.fecha_publicacion,
        "fecha_creacion": curso.fecha_creacion
    }


def validar_nivel(nivel: str):
    niveles_validos = ["BASICO", "INTERMEDIO", "AVANZADO"]

    if nivel not in niveles_validos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Nivel inválido. Usa BASICO, INTERMEDIO o AVANZADO."
        )


def validar_estado(estado: str):
    estados_validos = ["BORRADOR", "PUBLICADO", "INACTIVO", "DADO_BAJA"]

    if estado not in estados_validos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Estado inválido. Usa BORRADOR, PUBLICADO, INACTIVO o DADO_BAJA."
        )


def validar_instructor(db: Session, id_instructor: int):
    instructor = db.query(Usuario).filter(
        Usuario.id_usuario == id_instructor
    ).first()

    if not instructor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Instructor no encontrado."
        )

    if instructor.estado != "ACTIVO":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El instructor asignado debe estar activo."
        )

    if instructor.rol.nombre not in ["INSTRUCTOR", "ADMINISTRADOR"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El usuario asignado debe tener rol INSTRUCTOR o ADMINISTRADOR."
        )

    return instructor


def puede_gestionar_curso(usuario_actual: Usuario, curso: Curso):
    if usuario_actual.rol.nombre == "ADMINISTRADOR":
        return True

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor == usuario_actual.id_usuario:
        return True

    return False


@router.get("/", response_model=list[CursoResponse])
def listar_cursos(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre == "ADMINISTRADOR":
        cursos = db.query(Curso).order_by(Curso.id_curso.desc()).all()

    elif usuario_actual.rol.nombre == "INSTRUCTOR":
        cursos = db.query(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).order_by(Curso.id_curso.desc()).all()

    else:
        cursos = db.query(Curso).filter(
            Curso.estado == "PUBLICADO"
        ).order_by(Curso.id_curso.desc()).all()

    return [curso_a_response(curso) for curso in cursos]


@router.get("/{id_curso}", response_model=CursoResponse)
def obtener_curso(
    id_curso: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(
        Curso.id_curso == id_curso
    ).first()

    if not curso:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado."
        )

    if curso.estado == "DADO_BAJA" and usuario_actual.rol.nombre not in ["ADMINISTRADOR", "INSTRUCTOR"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar este curso."
        )

    if usuario_actual.rol.nombre == "ESTUDIANTE" and curso.estado != "PUBLICADO":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar este curso."
        )

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor != usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar este curso."
        )

    return curso_a_response(curso)


@router.post("/", response_model=CursoResponse, status_code=status.HTTP_201_CREATED)
def crear_curso(
    datos: CursoCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre not in ["ADMINISTRADOR", "INSTRUCTOR"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para crear cursos."
        )

    validar_nivel(datos.nivel)

    organizacion = db.query(Organizacion).filter(
        Organizacion.id_organizacion == datos.id_organizacion
    ).first()

    if not organizacion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="La organización indicada no existe."
        )

    validar_instructor(db, datos.id_instructor)

    if usuario_actual.rol.nombre == "INSTRUCTOR" and datos.id_instructor != usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Un instructor solo puede crear cursos asignados a su propio usuario."
        )

    nuevo_curso = Curso(
        id_organizacion=datos.id_organizacion,
        id_instructor=datos.id_instructor,
        titulo=datos.titulo,
        descripcion=datos.descripcion,
        categoria=datos.categoria,
        nivel=datos.nivel,
        estado="BORRADOR"
    )

    db.add(nuevo_curso)
    db.commit()
    db.refresh(nuevo_curso)

    return curso_a_response(nuevo_curso)


@router.put("/{id_curso}", response_model=CursoResponse)
def actualizar_curso(
    id_curso: int,
    datos: CursoUpdate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(
        Curso.id_curso == id_curso
    ).first()

    if not curso:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado."
        )

    if not puede_gestionar_curso(usuario_actual, curso):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para editar este curso."
        )

    if curso.estado == "DADO_BAJA":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes editar un curso dado de baja. Primero debes reactivarlo."
        )

    if datos.id_instructor is not None:
        if usuario_actual.rol.nombre != "ADMINISTRADOR":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Solo un administrador puede cambiar el instructor del curso."
            )

        validar_instructor(db, datos.id_instructor)
        curso.id_instructor = datos.id_instructor

    if datos.titulo is not None:
        curso.titulo = datos.titulo

    if datos.descripcion is not None:
        curso.descripcion = datos.descripcion

    if datos.categoria is not None:
        curso.categoria = datos.categoria

    if datos.nivel is not None:
        validar_nivel(datos.nivel)
        curso.nivel = datos.nivel

    if datos.estado is not None:
        validar_estado(datos.estado)

        if datos.estado == "DADO_BAJA":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No puedes dar de baja desde edición. Usa la opción Dar de baja."
            )

        curso.estado = datos.estado

        if datos.estado == "PUBLICADO":
            curso.fecha_publicacion = datetime.now()

    db.commit()
    db.refresh(curso)

    return curso_a_response(curso)


@router.patch("/{id_curso}/publicar", response_model=CursoResponse)
def publicar_curso(
    id_curso: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(
        Curso.id_curso == id_curso
    ).first()

    if not curso:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado."
        )

    if not puede_gestionar_curso(usuario_actual, curso):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para publicar este curso."
        )

    if curso.estado == "DADO_BAJA":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes publicar un curso dado de baja. Primero debes reactivarlo."
        )

    curso.estado = "PUBLICADO"
    curso.fecha_publicacion = datetime.now()

    db.commit()
    db.refresh(curso)

    return curso_a_response(curso)


@router.patch("/{id_curso}/desactivar", response_model=CursoResponse)
def desactivar_curso(
    id_curso: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(
        Curso.id_curso == id_curso
    ).first()

    if not curso:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado."
        )

    if not puede_gestionar_curso(usuario_actual, curso):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para desactivar este curso."
        )

    if curso.estado == "DADO_BAJA":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El curso ya está dado de baja."
        )

    curso.estado = "INACTIVO"

    db.commit()
    db.refresh(curso)

    return curso_a_response(curso)


@router.delete("/{id_curso}")
def eliminar_curso(
    id_curso: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(
        Curso.id_curso == id_curso
    ).first()

    if not curso:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado."
        )

    if usuario_actual.rol.nombre not in ["ADMINISTRADOR", "INSTRUCTOR"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para eliminar cursos."
        )

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor != usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes eliminar cursos de otro instructor."
        )

    if curso.estado == "DADO_BAJA":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El curso ya se encuentra dado de baja."
        )

    from app.models.content_model import Modulo, Leccion
    from app.models.enrollment_model import Inscripcion
    from app.models.evaluation_model import Evaluacion

    total_modulos = db.query(Modulo).filter(
        Modulo.id_curso == id_curso
    ).count()

    total_lecciones = db.query(Leccion).join(Modulo).filter(
        Modulo.id_curso == id_curso
    ).count()

    total_inscripciones = db.query(Inscripcion).filter(
        Inscripcion.id_curso == id_curso
    ).count()

    total_evaluaciones = db.query(Evaluacion).filter(
        Evaluacion.id_curso == id_curso
    ).count()

    tiene_relaciones = (
        total_modulos > 0 or
        total_lecciones > 0 or
        total_inscripciones > 0 or
        total_evaluaciones > 0
    )

    if tiene_relaciones:
        curso.estado = "DADO_BAJA"
        db.commit()

        return {
            "mensaje": "El curso tiene historial relacionado. Se aplicó baja lógica."
        }

    db.delete(curso)
    db.commit()

    return {
        "mensaje": "Curso eliminado físicamente porque no tenía historial relacionado."
    }


@router.patch("/{id_curso}/reactivar", response_model=CursoResponse)
def reactivar_curso(
    id_curso: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(
        Curso.id_curso == id_curso
    ).first()

    if not curso:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado."
        )

    if usuario_actual.rol.nombre not in ["ADMINISTRADOR", "INSTRUCTOR"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para reactivar cursos."
        )

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor != usuario_actual.id_usuario:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes reactivar cursos de otro instructor."
        )

    if curso.estado != "DADO_BAJA":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Solo se pueden reactivar cursos dados de baja."
        )

    curso.estado = "BORRADOR"

    db.commit()
    db.refresh(curso)

    return curso_a_response(curso)