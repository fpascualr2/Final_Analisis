import { useEffect, useState } from "react";
import api from "../api/api";
import { ClipboardList, PlayCircle, CheckCircle, RefreshCw } from "lucide-react";
import "./StudentEvaluations.css";

function StudentEvaluations() {
  const [inscripciones, setInscripciones] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [preguntas, setPreguntas] = useState([]);
  const [opcionesPorPregunta, setOpcionesPorPregunta] = useState({});
  const [respuestas, setRespuestas] = useState({});
  const [intentos, setIntentos] = useState([]);

  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [evaluacionSeleccionada, setEvaluacionSeleccionada] = useState(null);
  const [intentoActual, setIntentoActual] = useState(null);
  const [resultado, setResultado] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  useEffect(() => {
    if (cursoSeleccionado) {
      cargarEvaluaciones(cursoSeleccionado);
      limpiarEvaluacion();
    }
  }, [cursoSeleccionado]);

  const cargarDatosIniciales = async () => {
    setLoading(true);
    setMensaje("");

    try {
      const [inscripcionesRes, intentosRes] = await Promise.all([
        api.get("/inscripciones"),
        api.get("/intentos"),
      ]);

      setInscripciones(inscripcionesRes.data);
      setIntentos(intentosRes.data);
    } catch (error) {
      setMensaje("No se pudieron cargar tus datos.");
    } finally {
      setLoading(false);
    }
  };

  const cargarEvaluaciones = async (idCurso) => {
    try {
      const response = await api.get(`/cursos/${idCurso}/evaluaciones`);
      setEvaluaciones(response.data);
    } catch (error) {
      setMensaje("No se pudieron cargar las evaluaciones.");
    }
  };

  const limpiarEvaluacion = () => {
    setEvaluacionSeleccionada(null);
    setPreguntas([]);
    setOpcionesPorPregunta({});
    setRespuestas({});
    setIntentoActual(null);
    setResultado(null);
  };

  const cargarPreguntasYOpciones = async (evaluacion) => {
    setMensaje("");
    setResultado(null);
    setEvaluacionSeleccionada(evaluacion);

    try {
      const preguntasRes = await api.get(`/evaluaciones/${evaluacion.id_evaluacion}/preguntas`);
      const preguntasData = preguntasRes.data;

      setPreguntas(preguntasData);

      const opcionesTemp = {};

      for (const pregunta of preguntasData) {
        const opcionesRes = await api.get(`/preguntas/${pregunta.id_pregunta}/opciones`);
        opcionesTemp[pregunta.id_pregunta] = opcionesRes.data;
      }

      setOpcionesPorPregunta(opcionesTemp);
    } catch (error) {
      setMensaje("No se pudieron cargar las preguntas de la evaluación.");
    }
  };

  const iniciarEvaluacion = async () => {
    if (!evaluacionSeleccionada) {
      setMensaje("Debes seleccionar una evaluación.");
      return;
    }

    try {
      const response = await api.post(
        `/evaluaciones/${evaluacionSeleccionada.id_evaluacion}/iniciar`
      );

      setIntentoActual(response.data);
      setMensaje("Evaluación iniciada. Responde las preguntas y finaliza el intento.");
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo iniciar la evaluación.");
    }
  };

  const seleccionarRespuesta = (idPregunta, idOpcion) => {
    setRespuestas({
      ...respuestas,
      [idPregunta]: idOpcion,
    });
  };

  const finalizarEvaluacion = async () => {
    if (!intentoActual) {
      setMensaje("Primero debes iniciar la evaluación.");
      return;
    }

    if (preguntas.length === 0) {
      setMensaje("La evaluación no tiene preguntas.");
      return;
    }

    const faltantes = preguntas.filter((pregunta) => !respuestas[pregunta.id_pregunta]);

    if (faltantes.length > 0) {
      setMensaje("Debes responder todas las preguntas antes de finalizar.");
      return;
    }

    const respuestasFinales = preguntas.map((pregunta) => ({
      id_pregunta: pregunta.id_pregunta,
      id_opcion: Number(respuestas[pregunta.id_pregunta]),
    }));

    try {
      const response = await api.post(`/intentos/${intentoActual.id_intento}/finalizar`, {
        respuestas: respuestasFinales,
      });

      setResultado(response.data);
      setIntentoActual(null);
      setMensaje("Evaluación finalizada correctamente.");
      cargarDatosIniciales();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo finalizar la evaluación.");
    }
  };

  const yaRespondida = (idEvaluacion) => {
    return intentos.find(
      (intento) =>
        intento.id_evaluacion === idEvaluacion && intento.estado === "FINALIZADO"
    );
  };

  return (
    <section className="student-evaluations-page">
      <div className="page-header">
        <div>
          <h2>Mis evaluaciones</h2>
          <p>Responde las evaluaciones publicadas de tus cursos inscritos.</p>
        </div>

        <button className="btn-primary" onClick={cargarDatosIniciales}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      <div className="student-evaluation-grid">
        <div className="card">
          <div className="table-header">
            <h3>Mis cursos</h3>
            <span>{inscripciones.length}</span>
          </div>

          {loading ? (
            <p>Cargando cursos...</p>
          ) : (
            <div className="student-evaluation-list">
              {inscripciones.map((item) => (
                <div
                  key={item.id_inscripcion}
                  className={
                    Number(cursoSeleccionado) === item.id_curso
                      ? "student-evaluation-course active"
                      : "student-evaluation-course"
                  }
                  onClick={() => setCursoSeleccionado(item.id_curso)}
                >
                  <ClipboardList size={20} />
                  <div>
                    <strong>{item.curso}</strong>
                    <p>{item.estado} - Progreso {item.progreso_porcentaje}%</p>
                  </div>
                </div>
              ))}

              {inscripciones.length === 0 && <p>No tienes cursos inscritos.</p>}
            </div>
          )}
        </div>

        <div className="card">
          <div className="table-header">
            <h3>Evaluaciones disponibles</h3>
            <span>{evaluaciones.length}</span>
          </div>

          {!cursoSeleccionado ? (
            <p>Selecciona un curso para ver sus evaluaciones.</p>
          ) : (
            <div className="student-evaluation-list">
              {evaluaciones.map((evaluacion) => {
                const intentoFinalizado = yaRespondida(evaluacion.id_evaluacion);

                return (
                  <div
                    key={evaluacion.id_evaluacion}
                    className={
                      evaluacionSeleccionada?.id_evaluacion === evaluacion.id_evaluacion
                        ? "student-evaluation-item active"
                        : "student-evaluation-item"
                    }
                    onClick={() => cargarPreguntasYOpciones(evaluacion)}
                  >
                    <div>
                      <strong>{evaluacion.titulo}</strong>
                      <p>{evaluacion.descripcion || "Sin descripción"}</p>
                      <span className="badge badge-blue">
                        Nota mínima: {evaluacion.nota_minima}
                      </span>
                    </div>

                    {intentoFinalizado ? (
                      <span className={intentoFinalizado.aprobado ? "badge badge-green" : "badge badge-red"}>
                        {intentoFinalizado.nota_obtenida} pts
                      </span>
                    ) : (
                      <span className="badge badge-yellow">Pendiente</span>
                    )}
                  </div>
                );
              })}

              {evaluaciones.length === 0 && <p>No hay evaluaciones publicadas para este curso.</p>}
            </div>
          )}
        </div>
      </div>

      <div className="card evaluation-answer-card">
        <div className="table-header">
          <h3>
            {evaluacionSeleccionada
              ? evaluacionSeleccionada.titulo
              : "Evaluación seleccionada"}
          </h3>

          {evaluacionSeleccionada && !intentoActual && !resultado && (
            <button className="btn-primary" onClick={iniciarEvaluacion}>
              <PlayCircle size={18} />
              Iniciar
            </button>
          )}
        </div>

        {!evaluacionSeleccionada ? (
          <p>Selecciona una evaluación para ver sus preguntas.</p>
        ) : (
          <>
            {resultado && (
              <div className={resultado.aprobado ? "result-box approved" : "result-box failed"}>
                <h3>{resultado.aprobado ? "Evaluación aprobada" : "Evaluación no aprobada"}</h3>
                <p>Nota obtenida: {resultado.nota_obtenida}</p>
              </div>
            )}

            {preguntas.map((pregunta) => (
              <div className="question-answer-box" key={pregunta.id_pregunta}>
                <h4>{pregunta.orden}. {pregunta.texto_pregunta}</h4>
                <p>{pregunta.tipo} - {pregunta.puntos} puntos</p>

                <div className="options-answer-list">
                  {(opcionesPorPregunta[pregunta.id_pregunta] || []).map((opcion) => (
                    <label className="option-answer-item" key={opcion.id_opcion}>
                      <input
                        type="radio"
                        name={`pregunta-${pregunta.id_pregunta}`}
                        value={opcion.id_opcion}
                        checked={Number(respuestas[pregunta.id_pregunta]) === opcion.id_opcion}
                        onChange={() =>
                          seleccionarRespuesta(pregunta.id_pregunta, opcion.id_opcion)
                        }
                        disabled={!intentoActual}
                      />
                      {opcion.texto_opcion}
                    </label>
                  ))}
                </div>
              </div>
            ))}

            {preguntas.length > 0 && intentoActual && (
              <button className="btn-primary finish-button" onClick={finalizarEvaluacion}>
                <CheckCircle size={18} />
                Finalizar evaluación
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default StudentEvaluations;