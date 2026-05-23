import { useEffect, useState } from "react";
import api from "../api/api";
import { UserCheck, Plus, RefreshCw } from "lucide-react";
import "./Enrollments.css";

function Enrollments() {
  const [usuarios, setUsuarios] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    id_usuario: "",
    id_curso: "",
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    setMensaje("");

    try {
        const [usuariosRes, cursosRes, inscripcionesRes] = await Promise.all([
        api.get("/usuarios/estudiantes/lista"),
        api.get("/cursos/"),
        api.get("/inscripciones"),
      ]);

      setUsuarios(usuariosRes.data);
      setCursos(cursosRes.data);
      setInscripciones(inscripcionesRes.data);
    } catch (error) {
      setMensaje("No se pudieron cargar los datos.");
    } finally {
      setLoading(false);
    }
  };

  const estudiantes = usuarios.filter((usuario) => usuario.rol === "ESTUDIANTE");
  const cursosPublicados = cursos.filter((curso) => curso.estado === "PUBLICADO");

  const inscribirEstudiante = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!form.id_usuario || !form.id_curso) {
      setMensaje("Debes seleccionar un estudiante y un curso.");
      return;
    }

    try {
      await api.post("/inscripciones", {
        id_usuario: Number(form.id_usuario),
        id_curso: Number(form.id_curso),
      });

      setMensaje("Estudiante inscrito correctamente.");

      setForm({
        id_usuario: "",
        id_curso: "",
      });

      cargarDatos();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo realizar la inscripción.");
    }
  };

  const cancelarInscripcion = async (idInscripcion) => {
    const confirmar = confirm("¿Deseas cancelar esta inscripción?");
    if (!confirmar) return;

    try {
      await api.patch(`/inscripciones/${idInscripcion}/cancelar`);
      setMensaje("Inscripción cancelada correctamente.");
      cargarDatos();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo cancelar la inscripción.");
    }
  };

  const badgeEstado = (estado) => {
    if (estado === "ACTIVA") return "badge badge-green";
    if (estado === "FINALIZADA") return "badge badge-blue";
    return "badge badge-red";
  };

  return (
    <section className="enrollments-page">
      <div className="page-header">
        <div>
          <h2>Inscripciones</h2>
          <p>Asigna estudiantes a cursos publicados y revisa su avance.</p>
        </div>

        <button className="btn-primary" onClick={cargarDatos}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      <div className="enrollments-grid">
        <form className="card enrollment-form" onSubmit={inscribirEstudiante}>
          <div className="form-title">
            <UserCheck size={22} />
            <h3>Nueva inscripción</h3>
          </div>

          <label>Estudiante</label>
          <select
            className="input"
            value={form.id_usuario}
            onChange={(e) => setForm({ ...form, id_usuario: e.target.value })}
            required
          >
            <option value="">Seleccionar estudiante</option>
            {estudiantes.map((usuario) => (
              <option key={usuario.id_usuario} value={usuario.id_usuario}>
                {usuario.nombres} {usuario.apellidos} - {usuario.correo}
              </option>
            ))}
          </select>

          <label>Curso publicado</label>
          <select
            className="input"
            value={form.id_curso}
            onChange={(e) => setForm({ ...form, id_curso: e.target.value })}
            required
          >
            <option value="">Seleccionar curso</option>
            {cursosPublicados.map((curso) => (
              <option key={curso.id_curso} value={curso.id_curso}>
                {curso.titulo}
              </option>
            ))}
          </select>

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Inscribir estudiante
          </button>
        </form>

        <div className="card enrollments-table-card">
          <div className="table-header">
            <h3>Inscripciones registradas</h3>
            <span>{inscripciones.length} registros</span>
          </div>

          {loading ? (
            <p>Cargando inscripciones...</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Estudiante</th>
                    <th>Curso</th>
                    <th>Estado</th>
                    <th>Progreso</th>
                    <th>Acción</th>
                  </tr>
                </thead>

                <tbody>
                  {inscripciones.map((item) => (
                    <tr key={item.id_inscripcion}>
                      <td>{item.estudiante}</td>
                      <td>{item.curso}</td>
                      <td>
                        <span className={badgeEstado(item.estado)}>
                          {item.estado}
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
                      <td>
                        <button
                          className="btn-danger-small"
                          onClick={() => cancelarInscripcion(item.id_inscripcion)}
                          disabled={item.estado !== "ACTIVA"}
                        >
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  ))}

                  {inscripciones.length === 0 && (
                    <tr>
                      <td colSpan="5">No hay inscripciones registradas.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Enrollments;