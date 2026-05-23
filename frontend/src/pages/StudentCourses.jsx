import { useEffect, useState } from "react";
import api from "../api/api";
import { BookOpen, CheckCircle, RefreshCw } from "lucide-react";
import "./StudentCourses.css";

function StudentCourses() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const [inscripciones, setInscripciones] = useState([]);
  const [modulos, setModulos] = useState([]);
  const [lecciones, setLecciones] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);
  const [moduloSeleccionado, setModuloSeleccionado] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarMisCursos();
  }, []);

  useEffect(() => {
    if (cursoSeleccionado) {
      cargarModulos(cursoSeleccionado.id_curso);
      setModuloSeleccionado("");
      setLecciones([]);
    }
  }, [cursoSeleccionado]);

  useEffect(() => {
    if (moduloSeleccionado) {
      cargarLecciones(moduloSeleccionado);
    }
  }, [moduloSeleccionado]);

  const cargarMisCursos = async () => {
    setLoading(true);
    setMensaje("");

    try {
      const response = await api.get("/inscripciones");
      setInscripciones(response.data);
    } catch (error) {
      setMensaje("No se pudieron cargar tus cursos.");
    } finally {
      setLoading(false);
    }
  };

  const cargarModulos = async (idCurso) => {
    try {
      const response = await api.get(`/cursos/${idCurso}/modulos`);
      setModulos(response.data);
    } catch (error) {
      setMensaje("No se pudieron cargar los módulos del curso.");
    }
  };

  const cargarLecciones = async (idModulo) => {
    try {
      const response = await api.get(`/modulos/${idModulo}/lecciones`);
      setLecciones(response.data);
    } catch (error) {
      setMensaje("No se pudieron cargar las lecciones.");
    }
  };

  const completarLeccion = async (idLeccion) => {
    try {
      await api.patch(`/lecciones/${idLeccion}/completar`);
      setMensaje("Lección marcada como completada.");

      if (moduloSeleccionado) {
        cargarLecciones(moduloSeleccionado);
      }

      cargarMisCursos();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo completar la lección.");
    }
  };

  return (
    <section className="student-courses-page">
      <div className="page-header">
        <div>
          <h2>Mis cursos</h2>
          <p>Consulta tus cursos inscritos, revisa el contenido y actualiza tu progreso.</p>
        </div>

        <button className="btn-primary" onClick={cargarMisCursos}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      <div className="student-grid">
        <div className="card">
          <div className="table-header">
            <h3>Cursos inscritos</h3>
            <span>{inscripciones.length}</span>
          </div>

          {loading ? (
            <p>Cargando cursos...</p>
          ) : (
            <div className="student-course-list">
              {inscripciones.map((item) => (
                <div
                  key={item.id_inscripcion}
                  className={
                    cursoSeleccionado?.id_curso === item.id_curso
                      ? "student-course-card active"
                      : "student-course-card"
                  }
                  onClick={() => setCursoSeleccionado(item)}
                >
                  <div className="student-course-icon">
                    <BookOpen size={22} />
                  </div>

                  <div className="student-course-info">
                    <strong>{item.curso}</strong>
                    <span>{item.estado}</span>

                    <div className="progress-cell">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${item.progreso_porcentaje}%` }}
                        ></div>
                      </div>
                      <small>{item.progreso_porcentaje}%</small>
                    </div>
                  </div>
                </div>
              ))}

              {inscripciones.length === 0 && (
                <p>No tienes cursos inscritos actualmente.</p>
              )}
            </div>
          )}
        </div>

        <div className="card">
          <div className="table-header">
            <h3>Módulos</h3>
            <span>{modulos.length}</span>
          </div>

          {!cursoSeleccionado ? (
            <p>Selecciona un curso para ver sus módulos.</p>
          ) : (
            <div className="student-module-list">
              {modulos.map((modulo) => (
                <div
                  key={modulo.id_modulo}
                  className={
                    moduloSeleccionado == modulo.id_modulo
                      ? "student-module-item active"
                      : "student-module-item"
                  }
                  onClick={() => setModuloSeleccionado(modulo.id_modulo)}
                >
                  <strong>{modulo.orden}. {modulo.titulo}</strong>
                  <p>{modulo.descripcion || "Sin descripción"}</p>
                </div>
              ))}

              {modulos.length === 0 && <p>Este curso aún no tiene módulos.</p>}
            </div>
          )}
        </div>
      </div>

      <div className="card lessons-section">
        <div className="table-header">
          <h3>Lecciones</h3>
          <span>{lecciones.length}</span>
        </div>

        {!moduloSeleccionado ? (
          <p>Selecciona un módulo para ver sus lecciones.</p>
        ) : (
          <div className="student-lesson-list">
            {lecciones.map((leccion) => (
              <div className="student-lesson-item" key={leccion.id_leccion}>
                <div>
                  <strong>{leccion.orden}. {leccion.titulo}</strong>
                  <p>{leccion.descripcion || "Sin descripción"}</p>

                  {leccion.contenido && (
                    <div className="lesson-content-box">
                      {leccion.contenido}
                    </div>
                  )}

                  {leccion.url_recurso && (
                    <a
                      className="lesson-link"
                      href={leccion.url_recurso}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Abrir recurso
                    </a>
                  )}

                  <div className="lesson-meta">
                    <span>{leccion.tipo_contenido}</span>
                    <span>{leccion.duracion_minutos} min</span>
                  </div>
                </div>

                <button
                  className="btn-success-small"
                  onClick={() => completarLeccion(leccion.id_leccion)}
                >
                  <CheckCircle size={16} />
                  Completar
                </button>
              </div>
            ))}

            {lecciones.length === 0 && <p>No hay lecciones registradas.</p>}
          </div>
        )}
      </div>
    </section>
  );
}

export default StudentCourses;