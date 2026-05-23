from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import Usuario
from app.models.course_model import Curso
from app.models.enrollment_model import Inscripcion
from app.models.evaluation_model import (
    Evaluacion,
    Pregunta,
    OpcionRespuesta,
    IntentoEvaluacion,
    RespuestaEstudiante
)
from app.schemas.evaluation_schema import (
    EvaluacionCreate,
    EvaluacionUpdate,
    EvaluacionResponse,
    PreguntaCreate,
    PreguntaUpdate,
    PreguntaResponse,
    OpcionCreate,
    OpcionResponse,
    FinalizarIntentoRequest,
    IntentoResponse
)
from app.auth.dependencies import obtener_usuario_actual


router = APIRouter(
    tags=["Evaluaciones"]
)


def puede_gestionar_evaluacion(usuario_actual: Usuario, curso: Curso):
    if usuario_actual.rol.nombre == "ADMINISTRADOR":
        return True

    if usuario_actual.rol.nombre == "INSTRUCTOR" and curso.id_instructor == usuario_actual.id_usuario:
        return True

    return False


def validar_tipo_pregunta(tipo: str):
    if tipo not in ["OPCION_MULTIPLE", "VERDADERO_FALSO"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tipo inválido. Usa OPCION_MULTIPLE o VERDADERO_FALSO."
        )


def validar_estado_evaluacion(estado: str):
    if estado not in ["BORRADOR", "PUBLICADA", "INACTIVA"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Estado inválido. Usa BORRADOR, PUBLICADA o INACTIVA."
        )


def evaluacion_a_response(evaluacion: Evaluacion):
    return {
        "id_evaluacion": evaluacion.id_evaluacion,
        "id_curso": evaluacion.id_curso,
        "curso": evaluacion.curso.titulo,
        "titulo": evaluacion.titulo,
        "descripcion": evaluacion.descripcion,
        "nota_minima": float(evaluacion.nota_minima),
        "tiempo_limite_minutos": evaluacion.tiempo_limite_minutos,
        "estado": evaluacion.estado,
        "fecha_creacion": evaluacion.fecha_creacion
    }


def pregunta_a_response(pregunta: Pregunta):
    return {
        "id_pregunta": pregunta.id_pregunta,
        "id_evaluacion": pregunta.id_evaluacion,
        "evaluacion": pregunta.evaluacion.titulo,
        "texto_pregunta": pregunta.texto_pregunta,
        "tipo": pregunta.tipo,
        "puntos": float(pregunta.puntos),
        "orden": pregunta.orden,
        "estado": pregunta.estado
    }


def opcion_a_response(opcion: OpcionRespuesta):
    return {
        "id_opcion": opcion.id_opcion,
        "id_pregunta": opcion.id_pregunta,
        "texto_opcion": opcion.texto_opcion,
        "es_correcta": opcion.es_correcta
    }


def intento_a_response(intento: IntentoEvaluacion):
    return {
        "id_intento": intento.id_intento,
        "id_evaluacion": intento.id_evaluacion,
        "evaluacion": intento.evaluacion.titulo,
        "id_usuario": intento.id_usuario,
        "estudiante": f"{intento.usuario.nombres} {intento.usuario.apellidos}",
        "nota_obtenida": float(intento.nota_obtenida),
        "estado": intento.estado,
        "aprobado": intento.aprobado,
        "fecha_inicio": intento.fecha_inicio,
        "fecha_fin": intento.fecha_fin
    }


# =========================================================
# EVALUACIONES
# =========================================================

@router.post("/evaluaciones", response_model=EvaluacionResponse, status_code=status.HTTP_201_CREATED)
def crear_evaluacion(
    datos: EvaluacionCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(Curso.id_curso == datos.id_curso).first()

    if not curso:
        raise HTTPException(status_code=404, detail="Curso no encontrado.")

    if not puede_gestionar_evaluacion(usuario_actual, curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para crear evaluaciones en este curso.")

    nueva_evaluacion = Evaluacion(
        id_curso=datos.id_curso,
        titulo=datos.titulo,
        descripcion=datos.descripcion,
        nota_minima=datos.nota_minima,
        tiempo_limite_minutos=datos.tiempo_limite_minutos,
        estado="BORRADOR"
    )

    db.add(nueva_evaluacion)
    db.commit()
    db.refresh(nueva_evaluacion)

    return evaluacion_a_response(nueva_evaluacion)


@router.get("/cursos/{id_curso}/evaluaciones", response_model=list[EvaluacionResponse])
def listar_evaluaciones_por_curso(
    id_curso: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    curso = db.query(Curso).filter(Curso.id_curso == id_curso).first()

    if not curso:
        raise HTTPException(status_code=404, detail="Curso no encontrado.")

    query = db.query(Evaluacion).filter(Evaluacion.id_curso == id_curso)

    if usuario_actual.rol.nombre == "ESTUDIANTE":
        query = query.filter(Evaluacion.estado == "PUBLICADA")

    evaluaciones = query.order_by(Evaluacion.id_evaluacion.desc()).all()

    return [evaluacion_a_response(evaluacion) for evaluacion in evaluaciones]


@router.get("/evaluaciones/{id_evaluacion}", response_model=EvaluacionResponse)
def obtener_evaluacion(
    id_evaluacion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    evaluacion = db.query(Evaluacion).filter(
        Evaluacion.id_evaluacion == id_evaluacion
    ).first()

    if not evaluacion:
        raise HTTPException(status_code=404, detail="Evaluación no encontrada.")

    if usuario_actual.rol.nombre == "ESTUDIANTE" and evaluacion.estado != "PUBLICADA":
        raise HTTPException(status_code=403, detail="No tienes permiso para ver esta evaluación.")

    return evaluacion_a_response(evaluacion)


@router.put("/evaluaciones/{id_evaluacion}", response_model=EvaluacionResponse)
def actualizar_evaluacion(
    id_evaluacion: int,
    datos: EvaluacionUpdate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    evaluacion = db.query(Evaluacion).filter(
        Evaluacion.id_evaluacion == id_evaluacion
    ).first()

    if not evaluacion:
        raise HTTPException(status_code=404, detail="Evaluación no encontrada.")

    if not puede_gestionar_evaluacion(usuario_actual, evaluacion.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para editar esta evaluación.")

    if datos.titulo is not None:
        evaluacion.titulo = datos.titulo

    if datos.descripcion is not None:
        evaluacion.descripcion = datos.descripcion

    if datos.nota_minima is not None:
        evaluacion.nota_minima = datos.nota_minima

    if datos.tiempo_limite_minutos is not None:
        evaluacion.tiempo_limite_minutos = datos.tiempo_limite_minutos

    if datos.estado is not None:
        validar_estado_evaluacion(datos.estado)
        evaluacion.estado = datos.estado

    db.commit()
    db.refresh(evaluacion)

    return evaluacion_a_response(evaluacion)


@router.patch("/evaluaciones/{id_evaluacion}/publicar", response_model=EvaluacionResponse)
def publicar_evaluacion(
    id_evaluacion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    evaluacion = db.query(Evaluacion).filter(
        Evaluacion.id_evaluacion == id_evaluacion
    ).first()

    if not evaluacion:
        raise HTTPException(status_code=404, detail="Evaluación no encontrada.")

    if not puede_gestionar_evaluacion(usuario_actual, evaluacion.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para publicar esta evaluación.")

    total_preguntas = db.query(Pregunta).filter(
        Pregunta.id_evaluacion == id_evaluacion,
        Pregunta.estado == "ACTIVA"
    ).count()

    if total_preguntas == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede publicar una evaluación sin preguntas activas."
        )

    evaluacion.estado = "PUBLICADA"
    db.commit()
    db.refresh(evaluacion)

    return evaluacion_a_response(evaluacion)


# =========================================================
# PREGUNTAS Y OPCIONES
# =========================================================

@router.post("/preguntas", response_model=PreguntaResponse, status_code=status.HTTP_201_CREATED)
def crear_pregunta(
    datos: PreguntaCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    evaluacion = db.query(Evaluacion).filter(
        Evaluacion.id_evaluacion == datos.id_evaluacion
    ).first()

    if not evaluacion:
        raise HTTPException(status_code=404, detail="Evaluación no encontrada.")

    if not puede_gestionar_evaluacion(usuario_actual, evaluacion.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para crear preguntas.")

    validar_tipo_pregunta(datos.tipo)

    nueva_pregunta = Pregunta(
        id_evaluacion=datos.id_evaluacion,
        texto_pregunta=datos.texto_pregunta,
        tipo=datos.tipo,
        puntos=datos.puntos,
        orden=datos.orden,
        estado="ACTIVA"
    )

    db.add(nueva_pregunta)
    db.commit()
    db.refresh(nueva_pregunta)

    return pregunta_a_response(nueva_pregunta)


@router.get("/evaluaciones/{id_evaluacion}/preguntas", response_model=list[PreguntaResponse])
def listar_preguntas(
    id_evaluacion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    evaluacion = db.query(Evaluacion).filter(
        Evaluacion.id_evaluacion == id_evaluacion
    ).first()

    if not evaluacion:
        raise HTTPException(status_code=404, detail="Evaluación no encontrada.")

    preguntas = db.query(Pregunta).filter(
        Pregunta.id_evaluacion == id_evaluacion
    ).order_by(Pregunta.orden.asc()).all()

    return [pregunta_a_response(pregunta) for pregunta in preguntas]


@router.put("/preguntas/{id_pregunta}", response_model=PreguntaResponse)
def actualizar_pregunta(
    id_pregunta: int,
    datos: PreguntaUpdate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    pregunta = db.query(Pregunta).filter(Pregunta.id_pregunta == id_pregunta).first()

    if not pregunta:
        raise HTTPException(status_code=404, detail="Pregunta no encontrada.")

    if not puede_gestionar_evaluacion(usuario_actual, pregunta.evaluacion.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para editar esta pregunta.")

    if datos.texto_pregunta is not None:
        pregunta.texto_pregunta = datos.texto_pregunta

    if datos.tipo is not None:
        validar_tipo_pregunta(datos.tipo)
        pregunta.tipo = datos.tipo

    if datos.puntos is not None:
        pregunta.puntos = datos.puntos

    if datos.orden is not None:
        pregunta.orden = datos.orden

    if datos.estado is not None:
        if datos.estado not in ["ACTIVA", "INACTIVA"]:
            raise HTTPException(status_code=400, detail="Estado inválido. Usa ACTIVA o INACTIVA.")
        pregunta.estado = datos.estado

    db.commit()
    db.refresh(pregunta)

    return pregunta_a_response(pregunta)


@router.post("/opciones", response_model=OpcionResponse, status_code=status.HTTP_201_CREATED)
def crear_opcion(
    datos: OpcionCreate,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    pregunta = db.query(Pregunta).filter(
        Pregunta.id_pregunta == datos.id_pregunta
    ).first()

    if not pregunta:
        raise HTTPException(status_code=404, detail="Pregunta no encontrada.")

    if not puede_gestionar_evaluacion(usuario_actual, pregunta.evaluacion.curso):
        raise HTTPException(status_code=403, detail="No tienes permiso para crear opciones.")

    if datos.es_correcta:
        correcta_existente = db.query(OpcionRespuesta).filter(
            OpcionRespuesta.id_pregunta == datos.id_pregunta,
            OpcionRespuesta.es_correcta == True
        ).first()

        if correcta_existente:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Esta pregunta ya tiene una respuesta correcta."
            )

    nueva_opcion = OpcionRespuesta(
        id_pregunta=datos.id_pregunta,
        texto_opcion=datos.texto_opcion,
        es_correcta=datos.es_correcta
    )

    db.add(nueva_opcion)
    db.commit()
    db.refresh(nueva_opcion)

    return opcion_a_response(nueva_opcion)


@router.get("/preguntas/{id_pregunta}/opciones", response_model=list[OpcionResponse])
def listar_opciones(
    id_pregunta: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    opciones = db.query(OpcionRespuesta).filter(
        OpcionRespuesta.id_pregunta == id_pregunta
    ).all()

    return [opcion_a_response(opcion) for opcion in opciones]


# =========================================================
# INTENTOS Y CALIFICACIÓN
# =========================================================

@router.post("/evaluaciones/{id_evaluacion}/iniciar", response_model=IntentoResponse)
def iniciar_intento(
    id_evaluacion: int,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre != "ESTUDIANTE":
        raise HTTPException(status_code=403, detail="Solo los estudiantes pueden iniciar evaluaciones.")

    evaluacion = db.query(Evaluacion).filter(
        Evaluacion.id_evaluacion == id_evaluacion
    ).first()

    if not evaluacion:
        raise HTTPException(status_code=404, detail="Evaluación no encontrada.")

    if evaluacion.estado != "PUBLICADA":
        raise HTTPException(status_code=400, detail="La evaluación no está publicada.")

    inscripcion = db.query(Inscripcion).filter(
        Inscripcion.id_usuario == usuario_actual.id_usuario,
        Inscripcion.id_curso == evaluacion.id_curso,
        Inscripcion.estado.in_(["ACTIVA", "FINALIZADA"])
    ).first()

    if not inscripcion:
        raise HTTPException(
            status_code=403,
            detail="No estás inscrito en el curso de esta evaluación."
        )

    intento_en_proceso = db.query(IntentoEvaluacion).filter(
        IntentoEvaluacion.id_usuario == usuario_actual.id_usuario,
        IntentoEvaluacion.id_evaluacion == id_evaluacion,
        IntentoEvaluacion.estado == "EN_PROCESO"
    ).first()

    if intento_en_proceso:
        return intento_a_response(intento_en_proceso)

    nuevo_intento = IntentoEvaluacion(
        id_evaluacion=id_evaluacion,
        id_usuario=usuario_actual.id_usuario,
        estado="EN_PROCESO",
        nota_obtenida=0.00,
        aprobado=False
    )

    db.add(nuevo_intento)
    db.commit()
    db.refresh(nuevo_intento)

    return intento_a_response(nuevo_intento)


@router.post("/intentos/{id_intento}/finalizar", response_model=IntentoResponse)
def finalizar_intento(
    id_intento: int,
    datos: FinalizarIntentoRequest,
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    intento = db.query(IntentoEvaluacion).filter(
        IntentoEvaluacion.id_intento == id_intento
    ).first()

    if not intento:
        raise HTTPException(status_code=404, detail="Intento no encontrado.")

    if intento.id_usuario != usuario_actual.id_usuario:
        raise HTTPException(status_code=403, detail="No puedes finalizar un intento de otro estudiante.")

    if intento.estado == "FINALIZADO":
        raise HTTPException(status_code=400, detail="Este intento ya fue finalizado.")

    total_puntos = 0.00
    puntos_obtenidos = 0.00

    for respuesta in datos.respuestas:
        pregunta = db.query(Pregunta).filter(
            Pregunta.id_pregunta == respuesta.id_pregunta,
            Pregunta.id_evaluacion == intento.id_evaluacion,
            Pregunta.estado == "ACTIVA"
        ).first()

        if not pregunta:
            raise HTTPException(
                status_code=404,
                detail=f"La pregunta {respuesta.id_pregunta} no pertenece a esta evaluación o no está activa."
            )

        opcion = db.query(OpcionRespuesta).filter(
            OpcionRespuesta.id_opcion == respuesta.id_opcion,
            OpcionRespuesta.id_pregunta == respuesta.id_pregunta
        ).first()

        if not opcion:
            raise HTTPException(
                status_code=404,
                detail=f"La opción {respuesta.id_opcion} no pertenece a la pregunta indicada."
            )

        es_correcta = opcion.es_correcta
        puntos = float(pregunta.puntos)
        puntos_ganados = puntos if es_correcta else 0.00

        total_puntos += puntos
        puntos_obtenidos += puntos_ganados

        nueva_respuesta = RespuestaEstudiante(
            id_intento=id_intento,
            id_pregunta=respuesta.id_pregunta,
            id_opcion=respuesta.id_opcion,
            es_correcta=es_correcta,
            puntos_obtenidos=puntos_ganados
        )

        db.add(nueva_respuesta)

    if total_puntos == 0:
        nota = 0.00
    else:
        nota = round((puntos_obtenidos / total_puntos) * 100, 2)

    intento.nota_obtenida = nota
    intento.aprobado = nota >= float(intento.evaluacion.nota_minima)
    intento.estado = "FINALIZADO"
    intento.fecha_fin = datetime.now()

    db.commit()
    db.refresh(intento)

    return intento_a_response(intento)


@router.get("/intentos", response_model=list[IntentoResponse])
def listar_intentos(
    db: Session = Depends(get_db),
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
):
    if usuario_actual.rol.nombre == "ADMINISTRADOR":
        intentos = db.query(IntentoEvaluacion).order_by(
            IntentoEvaluacion.id_intento.desc()
        ).all()

    elif usuario_actual.rol.nombre == "INSTRUCTOR":
        intentos = db.query(IntentoEvaluacion).join(Evaluacion).join(Curso).filter(
            Curso.id_instructor == usuario_actual.id_usuario
        ).order_by(IntentoEvaluacion.id_intento.desc()).all()

    else:
        intentos = db.query(IntentoEvaluacion).filter(
            IntentoEvaluacion.id_usuario == usuario_actual.id_usuario
        ).order_by(IntentoEvaluacion.id_intento.desc()).all()

    return [intento_a_response(intento) for intento in intentos]