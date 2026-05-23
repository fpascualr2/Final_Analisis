import { useEffect, useState } from "react";
import api from "../api/api";
import { BookOpen, Plus, RefreshCw, Send } from "lucide-react";
import "./Courses.css";

function Courses() {
  const [cursos, setCursos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);
  const usuarioActual = JSON.parse(localStorage.getItem("usuario") || "{}");
  const esInstructor = usuarioActual.rol === "INSTRUCTOR";
  const esAdmin = usuarioActual.rol === "ADMINISTRADOR";

  const [form, setForm] = useState({
    id_organizacion: 1,
    id_instructor: "",
    titulo: "",
    descripcion: "",
    categoria: "",
    nivel: "BASICO",
  });

  useEffect(() => {
      cargarCursos();

      if (esAdmin) {
        cargarUsuarios();
      }
    }, []);

  const cargarCursos = async () => {
    setLoading(true);
    setMensaje("");

    try {
      const response = await api.get("/cursos/");
      setCursos(response.data);
    } catch (error) {
      setMensaje("No se pudieron cargar los cursos.");
    } finally {
      setLoading(false);
    }
  };

  const cargarUsuarios = async () => {
    try {
      const response = await api.get("/usuarios/");
      setUsuarios(response.data);
    } catch (error) {
      console.log("No se pudieron cargar instructores", error);
    }
  };

  const instructores = usuarios.filter(
    (usuario) => usuario.rol === "INSTRUCTOR" || usuario.rol === "ADMINISTRADOR"
  );

  const crearCurso = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (esAdmin && !form.id_instructor) {
      setMensaje("Debes seleccionar un instructor.");
      return;
    }

    try {
      await api.post("/cursos/", {
        ...form,
        id_organizacion: Number(form.id_organizacion),
        id_instructor: esInstructor
          ? Number(usuarioActual.id_usuario)
          : Number(form.id_instructor),
      });

      setMensaje("Curso creado correctamente.");

      setForm({
        id_organizacion: 1,
        id_instructor: "",
        titulo: "",
        descripcion: "",
        categoria: "",
        nivel: "BASICO",
      });

      cargarCursos();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo crear el curso.");
    }
  };

  const publicarCurso = async (idCurso) => {
    try {
      await api.patch(`/cursos/${idCurso}/publicar`);
      setMensaje("Curso publicado correctamente.");
      cargarCursos();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo publicar el curso.");
    }
  };

  const desactivarCurso = async (idCurso) => {
    const confirmar = confirm("¿Deseas desactivar este curso?");
    if (!confirmar) return;

    try {
      await api.patch(`/cursos/${idCurso}/desactivar`);
      setMensaje("Curso desactivado correctamente.");
      cargarCursos();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo desactivar el curso.");
    }
  };

  const badgeEstado = (estado) => {
    if (estado === "PUBLICADO") return "badge badge-green";
    if (estado === "BORRADOR") return "badge badge-yellow";
    return "badge badge-red";
  };

  return (
    <section className="courses-page">
      <div className="page-header">
        <div>
          <h2>Gestión de cursos</h2>
          <p>Crea, publica y administra los cursos de la plataforma EDUCA+.</p>
        </div>

        <button className="btn-primary" onClick={cargarCursos}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      <div className="courses-grid">
        <form className="card course-form" onSubmit={crearCurso}>
          <div className="form-title">
            <BookOpen size={22} />
            <h3>Nuevo curso</h3>
          </div>

            {esAdmin && (
              <>
              <label>Instructor</label>
              <select
                className="input"
                value={form.id_instructor}
                onChange={(e) => setForm({ ...form, id_instructor: e.target.value })}
                required
              >
                <option value="">Seleccionar instructor</option>
                {instructores.map((usuario) => (
                  <option key={usuario.id_usuario} value={usuario.id_usuario}>
                    {usuario.nombres} {usuario.apellidos} - {usuario.rol}
                  </option>
                ))}
              </select>
            </>
          )}

          {esInstructor && (
            <div className="info-box">
              Este curso será asignado automáticamente a tu usuario instructor.
            </div>
          )}

          <label>Título</label>
          <input
            className="input"
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            required
          />

          <label>Descripción</label>
          <textarea
            className="input textarea"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          />

          <label>Categoría</label>
          <input
            className="input"
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            placeholder="Programación, Matemática, Redes..."
          />

          <label>Nivel</label>
          <select
            className="input"
            value={form.nivel}
            onChange={(e) => setForm({ ...form, nivel: e.target.value })}
          >
            <option value="BASICO">Básico</option>
            <option value="INTERMEDIO">Intermedio</option>
            <option value="AVANZADO">Avanzado</option>
          </select>

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Crear curso
          </button>
        </form>

        <div className="courses-list">
          {loading ? (
            <p>Cargando cursos...</p>
          ) : cursos.length === 0 ? (
            <div className="card empty-card">
              <h3>No hay cursos registrados</h3>
              <p>Crea el primer curso desde el formulario.</p>
            </div>
          ) : (
            cursos.map((curso) => (
              <div className="card course-card" key={curso.id_curso}>
                <div className="course-card-header">
                  <div>
                    <h3>{curso.titulo}</h3>
                    <p>{curso.descripcion || "Sin descripción"}</p>
                  </div>

                  <span className={badgeEstado(curso.estado)}>{curso.estado}</span>
                </div>

                <div className="course-meta">
                  <div>
                    <span>Instructor</span>
                    <strong>{curso.instructor}</strong>
                  </div>

                  <div>
                    <span>Categoría</span>
                    <strong>{curso.categoria || "General"}</strong>
                  </div>

                  <div>
                    <span>Nivel</span>
                    <strong>{curso.nivel}</strong>
                  </div>
                </div>

                <div className="course-actions">
                  {curso.estado !== "PUBLICADO" && (
                    <button className="btn-success-small" onClick={() => publicarCurso(curso.id_curso)}>
                      <Send size={16} />
                      Publicar
                    </button>
                  )}

                  {curso.estado !== "INACTIVO" && (
                    <button className="btn-danger-small" onClick={() => desactivarCurso(curso.id_curso)}>
                      Desactivar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default Courses;