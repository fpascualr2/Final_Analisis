import { useEffect, useState } from "react";
import api from "../api/api";
import {
  BarChart3,
  Users,
  BookOpen,
  ClipboardList,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import "./Reports.css";

function Reports() {
  const usuarioActual = JSON.parse(localStorage.getItem("usuario") || "{}");
  const rol = usuarioActual.rol;

  const [dashboard, setDashboard] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [progreso, setProgreso] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarReportes();
  }, []);

  const cargarReportes = async () => {
    setLoading(true);
    setMensaje("");

    try {
      const [dashboardRes, cursosRes, progresoRes, evaluacionesRes] =
        await Promise.all([
          api.get("/reportes/dashboard"),
          api.get("/reportes/cursos"),
          api.get("/reportes/progreso"),
          api.get("/reportes/evaluaciones"),
        ]);

      setDashboard(dashboardRes.data);
      setCursos(cursosRes.data);
      setProgreso(progresoRes.data);
      setEvaluaciones(evaluacionesRes.data);

      if (rol === "ADMINISTRADOR" || rol === "SUPERVISOR") {
        const usuariosRes = await api.get("/reportes/usuarios");
        setUsuarios(usuariosRes.data);
      } else {
        setUsuarios([]);
      }
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudieron cargar los reportes.");
    } finally {
      setLoading(false);
    }
  };

  const badgeAprobado = (aprobado) => {
    return aprobado ? "badge badge-green" : "badge badge-red";
  };

  const badgeEstado = (estado) => {
    if (estado === "PUBLICADO" || estado === "ACTIVA" || estado === "FINALIZADO") {
      return "badge badge-green";
    }

    if (estado === "BORRADOR" || estado === "EN_PROCESO") {
      return "badge badge-yellow";
    }

    return "badge badge-red";
  };

  if (loading && !dashboard) {
    return <p>Cargando reportes...</p>;
  }

  return (
    <section className="reports-page">
      <div className="page-header">
        <div>
          <h2>Reportes</h2>
          <p>Consulta métricas generales de usuarios, cursos, progreso y evaluaciones.</p>
        </div>

        <button className="btn-primary" onClick={cargarReportes}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      {dashboard && (
        <div className="report-stats-grid">
          <div className="report-stat-card">
            <div className="report-icon">
              <Users size={26} />
            </div>
            <div>
              <span>Total usuarios</span>
              <strong>{dashboard.total_usuarios}</strong>
            </div>
          </div>

          <div className="report-stat-card">
            <div className="report-icon">
              <BookOpen size={26} />
            </div>
            <div>
              <span>Total cursos</span>
              <strong>{dashboard.total_cursos}</strong>
            </div>
          </div>

          <div className="report-stat-card">
            <div className="report-icon">
              <ClipboardList size={26} />
            </div>
            <div>
              <span>Evaluaciones</span>
              <strong>{dashboard.total_evaluaciones}</strong>
            </div>
          </div>

          <div className="report-stat-card">
            <div className="report-icon">
              <TrendingUp size={26} />
            </div>
            <div>
              <span>Promedio notas</span>
              <strong>{dashboard.promedio_general_notas}</strong>
            </div>
          </div>
        </div>
      )}

      <div className="reports-grid">
        <div className="card report-card-large">
          <div className="table-header">
            <h3>Reporte de cursos</h3>
            <span>{cursos.length} cursos</span>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Curso</th>
                  <th>Instructor</th>
                  <th>Estado</th>
                  <th>Módulos</th>
                  <th>Lecciones</th>
                  <th>Estudiantes</th>
                  <th>Evaluaciones</th>
                </tr>
              </thead>

              <tbody>
                {cursos.map((curso) => (
                  <tr key={curso.id_curso}>
                    <td>{curso.titulo}</td>
                    <td>{curso.instructor}</td>
                    <td>
                      <span className={badgeEstado(curso.estado)}>
                        {curso.estado}
                      </span>
                    </td>
                    <td>{curso.total_modulos}</td>
                    <td>{curso.total_lecciones}</td>
                    <td>{curso.total_estudiantes}</td>
                    <td>{curso.total_evaluaciones}</td>
                  </tr>
                ))}

                {cursos.length === 0 && (
                  <tr>
                    <td colSpan="7">No hay datos de cursos.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {(rol === "ADMINISTRADOR" || rol === "SUPERVISOR") && (
          <div className="card report-card">
            <div className="table-header">
              <h3>Usuarios</h3>
              <span>{usuarios.length}</span>
            </div>

            <div className="compact-list">
              {usuarios.map((usuario) => (
                <div className="compact-item" key={usuario.id_usuario}>
                  <div>
                    <strong>{usuario.nombre_completo}</strong>
                    <p>{usuario.correo}</p>
                  </div>
                  <span className="badge badge-blue">{usuario.rol}</span>
                </div>
              ))}

              {usuarios.length === 0 && <p>No hay usuarios para mostrar.</p>}
            </div>
          </div>
        )}

        <div className="card report-card-large">
          <div className="table-header">
            <h3>Progreso académico</h3>
            <span>{progreso.length} registros</span>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Curso</th>
                  <th>Estado</th>
                  <th>Progreso</th>
                </tr>
              </thead>

              <tbody>
                {progreso.map((item, index) => (
                  <tr key={`${item.id_usuario}-${item.id_curso}-${index}`}>
                    <td>{item.estudiante}</td>
                    <td>{item.curso}</td>
                    <td>
                      <span className={badgeEstado(item.estado_inscripcion)}>
                        {item.estado_inscripcion}
                      </span>
                    </td>
                    <td>
                      <div className="progress-cell">
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${item.progreso_porcentaje}%` }}
                          ></div>
                        </div>
                        <span>{item.progreso_porcentaje}%</span>
                      </div>
                    </td>
                  </tr>
                ))}

                {progreso.length === 0 && (
                  <tr>
                    <td colSpan="4">No hay progreso registrado.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card report-card-large">
          <div className="table-header">
            <h3>Resultados de evaluaciones</h3>
            <span>{evaluaciones.length} intentos</span>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Curso</th>
                  <th>Evaluación</th>
                  <th>Nota</th>
                  <th>Resultado</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {evaluaciones.map((item) => (
                  <tr key={item.id_intento}>
                    <td>{item.estudiante}</td>
                    <td>{item.curso}</td>
                    <td>{item.evaluacion}</td>
                    <td>{item.nota_obtenida}</td>
                    <td>
                      <span className={badgeAprobado(item.aprobado)}>
                        {item.aprobado ? "Aprobado" : "No aprobado"}
                      </span>
                    </td>
                    <td>
                      <span className={badgeEstado(item.estado)}>
                        {item.estado}
                      </span>
                    </td>
                  </tr>
                ))}

                {evaluaciones.length === 0 && (
                  <tr>
                    <td colSpan="6">No hay resultados de evaluaciones.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Reports;