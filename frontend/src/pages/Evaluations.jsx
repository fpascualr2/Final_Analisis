import { useEffect, useState } from "react";
import api from "../api/api";
import { ClipboardList, Plus, RefreshCw, Send } from "lucide-react";
import "./Evaluations.css";

function Evaluations() {
  const [cursos, setCursos] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [preguntas, setPreguntas] = useState([]);
  const [opciones, setOpciones] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [evaluacionSeleccionada, setEvaluacionSeleccionada] = useState("");
  const [preguntaSeleccionada, setPreguntaSeleccionada] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [formEvaluacion, setFormEvaluacion] = useState({
    titulo: "",
    descripcion: "",
    nota_minima: 61,
    tiempo_limite_minutos: 30,
  });

  const [formPregunta, setFormPregunta] = useState({
    texto_pregunta: "",
    tipo: "OPCION_MULTIPLE",
    puntos: 1,
    orden: 1,
  });

  const [formOpcion, setFormOpcion] = useState({
    texto_opcion: "",
    es_correcta: false,
  });

  useEffect(() => {
    cargarCursos();
  }, []);

  useEffect(() => {
    if (cursoSeleccionado) {
      cargarEvaluaciones(cursoSeleccionado);
      setEvaluacionSeleccionada("");
      setPreguntas([]);
      setPreguntaSeleccionada("");
      setOpciones([]);
    }
  }, [cursoSeleccionado]);

  useEffect(() => {
    if (evaluacionSeleccionada) {
      cargarPreguntas(evaluacionSeleccionada);
      setPreguntaSeleccionada("");
      setOpciones([]);
    }
  }, [evaluacionSeleccionada]);

  useEffect(() => {
    if (preguntaSeleccionada) {
      cargarOpciones(preguntaSeleccionada);
    }
  }, [preguntaSeleccionada]);

  const cargarCursos = async () => {
    try {
      const response = await api.get("/cursos/");
      setCursos(response.data);
    } catch {
      setMensaje("No se pudieron cargar los cursos.");
    }
  };

  const cargarEvaluaciones = async (idCurso) => {
    try {
      const response = await api.get(`/cursos/${idCurso}/evaluaciones`);
      setEvaluaciones(response.data);
    } catch {
      setMensaje("No se pudieron cargar las evaluaciones.");
    }
  };

  const cargarPreguntas = async (idEvaluacion) => {
    try {
      const response = await api.get(`/evaluaciones/${idEvaluacion}/preguntas`);
      setPreguntas(response.data);
    } catch {
      setMensaje("No se pudieron cargar las preguntas.");
    }
  };

  const cargarOpciones = async (idPregunta) => {
    try {
      const response = await api.get(`/preguntas/${idPregunta}/opciones`);
      setOpciones(response.data);
    } catch {
      setMensaje("No se pudieron cargar las opciones.");
    }
  };

  const crearEvaluacion = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!cursoSeleccionado) {
      setMensaje("Debes seleccionar un curso.");
      return;
    }

    try {
      await api.post("/evaluaciones", {
        id_curso: Number(cursoSeleccionado),
        titulo: formEvaluacion.titulo,
        descripcion: formEvaluacion.descripcion,
        nota_minima: Number(formEvaluacion.nota_minima),
        tiempo_limite_minutos: Number(formEvaluacion.tiempo_limite_minutos),
      });

      setMensaje("Evaluación creada correctamente.");

      setFormEvaluacion({
        titulo: "",
        descripcion: "",
        nota_minima: 61,
        tiempo_limite_minutos: 30,
      });

      cargarEvaluaciones(cursoSeleccionado);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo crear la evaluación.");
    }
  };

  const crearPregunta = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!evaluacionSeleccionada) {
      setMensaje("Debes seleccionar una evaluación.");
      return;
    }

    try {
      await api.post("/preguntas", {
        id_evaluacion: Number(evaluacionSeleccionada),
        texto_pregunta: formPregunta.texto_pregunta,
        tipo: formPregunta.tipo,
        puntos: Number(formPregunta.puntos),
        orden: Number(formPregunta.orden),
      });

      setMensaje("Pregunta creada correctamente.");

      setFormPregunta({
        texto_pregunta: "",
        tipo: "OPCION_MULTIPLE",
        puntos: 1,
        orden: 1,
      });

      cargarPreguntas(evaluacionSeleccionada);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo crear la pregunta.");
    }
  };

  const crearOpcion = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!preguntaSeleccionada) {
      setMensaje("Debes seleccionar una pregunta.");
      return;
    }

    try {
      await api.post("/opciones", {
        id_pregunta: Number(preguntaSeleccionada),
        texto_opcion: formOpcion.texto_opcion,
        es_correcta: formOpcion.es_correcta,
      });

      setMensaje("Opción creada correctamente.");

      setFormOpcion({
        texto_opcion: "",
        es_correcta: false,
      });

      cargarOpciones(preguntaSeleccionada);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo crear la opción.");
    }
  };

  const publicarEvaluacion = async (idEvaluacion) => {
    try {
      await api.patch(`/evaluaciones/${idEvaluacion}/publicar`);
      setMensaje("Evaluación publicada correctamente.");
      cargarEvaluaciones(cursoSeleccionado);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo publicar la evaluación.");
    }
  };

  const badgeEstado = (estado) => {
    if (estado === "PUBLICADA") return "badge badge-green";
    if (estado === "BORRADOR") return "badge badge-yellow";
    return "badge badge-red";
  };

  return (
    <section className="evaluations-page">
      <div className="page-header">
        <div>
          <h2>Evaluaciones</h2>
          <p>Crea evaluaciones, preguntas y opciones de respuesta.</p>
        </div>

        <button className="btn-primary" onClick={cargarCursos}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      <div className="selector-card card">
        <label>Seleccionar curso</label>
        <select
          className="input"
          value={cursoSeleccionado}
          onChange={(e) => setCursoSeleccionado(e.target.value)}
        >
          <option value="">Selecciona un curso</option>
          {cursos.map((curso) => (
            <option key={curso.id_curso} value={curso.id_curso}>
              {curso.titulo} - {curso.estado}
            </option>
          ))}
        </select>
      </div>

      <div className="evaluations-grid">
        <form className="card evaluation-form" onSubmit={crearEvaluacion}>
          <div className="form-title">
            <ClipboardList size={22} />
            <h3>Nueva evaluación</h3>
          </div>

          <label>Título</label>
          <input
            className="input"
            value={formEvaluacion.titulo}
            onChange={(e) =>
              setFormEvaluacion({ ...formEvaluacion, titulo: e.target.value })
            }
            required
          />

          <label>Descripción</label>
          <textarea
            className="input textarea"
            value={formEvaluacion.descripcion}
            onChange={(e) =>
              setFormEvaluacion({ ...formEvaluacion, descripcion: e.target.value })
            }
          />

          <label>Nota mínima</label>
          <input
            className="input"
            type="number"
            value={formEvaluacion.nota_minima}
            onChange={(e) =>
              setFormEvaluacion({ ...formEvaluacion, nota_minima: e.target.value })
            }
          />

          <label>Tiempo límite en minutos</label>
          <input
            className="input"
            type="number"
            value={formEvaluacion.tiempo_limite_minutos}
            onChange={(e) =>
              setFormEvaluacion({
                ...formEvaluacion,
                tiempo_limite_minutos: e.target.value,
              })
            }
          />

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Crear evaluación
          </button>
        </form>

        <form className="card question-form" onSubmit={crearPregunta}>
          <h3>Nueva pregunta</h3>

          <label>Evaluación</label>
          <select
            className="input"
            value={evaluacionSeleccionada}
            onChange={(e) => setEvaluacionSeleccionada(e.target.value)}
          >
            <option value="">Selecciona una evaluación</option>
            {evaluaciones.map((evaluacion) => (
              <option key={evaluacion.id_evaluacion} value={evaluacion.id_evaluacion}>
                {evaluacion.titulo}
              </option>
            ))}
          </select>

          <label>Pregunta</label>
          <textarea
            className="input textarea"
            value={formPregunta.texto_pregunta}
            onChange={(e) =>
              setFormPregunta({ ...formPregunta, texto_pregunta: e.target.value })
            }
            required
          />

          <label>Tipo</label>
          <select
            className="input"
            value={formPregunta.tipo}
            onChange={(e) => setFormPregunta({ ...formPregunta, tipo: e.target.value })}
          >
            <option value="OPCION_MULTIPLE">Opción múltiple</option>
            <option value="VERDADERO_FALSO">Verdadero/Falso</option>
          </select>

          <div className="two-columns">
            <div>
              <label>Puntos</label>
              <input
                className="input"
                type="number"
                value={formPregunta.puntos}
                onChange={(e) =>
                  setFormPregunta({ ...formPregunta, puntos: e.target.value })
                }
              />
            </div>

            <div>
              <label>Orden</label>
              <input
                className="input"
                type="number"
                value={formPregunta.orden}
                onChange={(e) =>
                  setFormPregunta({ ...formPregunta, orden: e.target.value })
                }
              />
            </div>
          </div>

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Crear pregunta
          </button>
        </form>

        <form className="card option-form" onSubmit={crearOpcion}>
          <h3>Nueva opción</h3>

          <label>Pregunta</label>
          <select
            className="input"
            value={preguntaSeleccionada}
            onChange={(e) => setPreguntaSeleccionada(e.target.value)}
          >
            <option value="">Selecciona una pregunta</option>
            {preguntas.map((pregunta) => (
              <option key={pregunta.id_pregunta} value={pregunta.id_pregunta}>
                {pregunta.orden}. {pregunta.texto_pregunta}
              </option>
            ))}
          </select>

          <label>Texto de opción</label>
          <input
            className="input"
            value={formOpcion.texto_opcion}
            onChange={(e) =>
              setFormOpcion({ ...formOpcion, texto_opcion: e.target.value })
            }
            required
          />

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={formOpcion.es_correcta}
              onChange={(e) =>
                setFormOpcion({ ...formOpcion, es_correcta: e.target.checked })
              }
            />
            Es respuesta correcta
          </label>

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Crear opción
          </button>
        </form>
      </div>

      <div className="evaluation-lists">
        <div className="card">
          <div className="table-header">
            <h3>Evaluaciones</h3>
            <span>{evaluaciones.length} registros</span>
          </div>

          <div className="evaluation-list">
            {evaluaciones.map((evaluacion) => (
              <div
                key={evaluacion.id_evaluacion}
                className={
                  evaluacionSeleccionada == evaluacion.id_evaluacion
                    ? "evaluation-item active"
                    : "evaluation-item"
                }
                onClick={() => setEvaluacionSeleccionada(evaluacion.id_evaluacion)}
              >
                <div>
                  <strong>{evaluacion.titulo}</strong>
                  <p>{evaluacion.descripcion || "Sin descripción"}</p>
                  <span className={badgeEstado(evaluacion.estado)}>
                    {evaluacion.estado}
                  </span>
                </div>

                {evaluacion.estado !== "PUBLICADA" && (
                  <button
                    className="btn-success-small"
                    onClick={(e) => {
                      e.stopPropagation();
                      publicarEvaluacion(evaluacion.id_evaluacion);
                    }}
                  >
                    <Send size={16} />
                    Publicar
                  </button>
                )}
              </div>
            ))}

            {evaluaciones.length === 0 && <p>No hay evaluaciones para este curso.</p>}
          </div>
        </div>

        <div className="card">
          <div className="table-header">
            <h3>Preguntas</h3>
            <span>{preguntas.length} preguntas</span>
          </div>

          <div className="question-list">
            {preguntas.map((pregunta) => (
              <div
                key={pregunta.id_pregunta}
                className={
                  preguntaSeleccionada == pregunta.id_pregunta
                    ? "question-item active"
                    : "question-item"
                }
                onClick={() => setPreguntaSeleccionada(pregunta.id_pregunta)}
              >
                <strong>{pregunta.orden}. {pregunta.texto_pregunta}</strong>
                <p>{pregunta.tipo} - {pregunta.puntos} puntos</p>
              </div>
            ))}

            {preguntas.length === 0 && <p>No hay preguntas registradas.</p>}
          </div>
        </div>

        <div className="card">
          <div className="table-header">
            <h3>Opciones</h3>
            <span>{opciones.length} opciones</span>
          </div>

          <div className="option-list">
            {opciones.map((opcion) => (
              <div key={opcion.id_opcion} className="option-item">
                <span>{opcion.texto_opcion}</span>
                <strong className={opcion.es_correcta ? "correct-text" : "muted-text"}>
                  {opcion.es_correcta ? "Correcta" : "Incorrecta"}
                </strong>
              </div>
            ))}

            {opciones.length === 0 && <p>No hay opciones registradas.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Evaluations;