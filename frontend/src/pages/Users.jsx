import { useEffect, useState } from "react";
import api from "../api/api";
import { Plus, RefreshCw, UserPlus } from "lucide-react";
import "./Users.css";

function Users() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [form, setForm] = useState({
    id_organizacion: 1,
    id_rol: 3,
    nombres: "",
    apellidos: "",
    correo: "",
    password: "",
    telefono: "",
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    setLoading(true);
    setMensaje("");

    try {
      const response = await api.get("/usuarios/");
      setUsuarios(response.data);
    } catch (error) {
      setMensaje("No se pudieron cargar los usuarios.");
    } finally {
      setLoading(false);
    }
  };

  const crearUsuario = async (e) => {
    e.preventDefault();
    setMensaje("");

    try {
      await api.post("/usuarios/", {
        ...form,
        id_organizacion: Number(form.id_organizacion),
        id_rol: Number(form.id_rol),
      });

      setMensaje("Usuario creado correctamente.");

      setForm({
        id_organizacion: 1,
        id_rol: 3,
        nombres: "",
        apellidos: "",
        correo: "",
        password: "",
        telefono: "",
      });

      cargarUsuarios();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo crear el usuario.");
    }
  };

  const desactivarUsuario = async (idUsuario) => {
    const confirmar = confirm("¿Deseas desactivar este usuario?");

    if (!confirmar) return;

    try {
      await api.patch(`/usuarios/${idUsuario}/desactivar`);
      setMensaje("Usuario desactivado correctamente.");
      cargarUsuarios();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo desactivar el usuario.");
    }
  };

  const rolNombre = (rol) => {
    if (rol === "ADMINISTRADOR") return "Administrador";
    if (rol === "INSTRUCTOR") return "Instructor";
    if (rol === "ESTUDIANTE") return "Estudiante";
    if (rol === "SUPERVISOR") return "Supervisor";
    return rol;
  };

  return (
    <section className="users-page">
      <div className="page-header">
        <div>
          <h2>Gestión de usuarios</h2>
          <p>Administra estudiantes, instructores, supervisores y administradores.</p>
        </div>

        <button className="btn-primary" onClick={cargarUsuarios}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      <div className="users-grid">
        <form className="card user-form" onSubmit={crearUsuario}>
          <div className="form-title">
            <UserPlus size={22} />
            <h3>Nuevo usuario</h3>
          </div>

          <label>Rol</label>
          <select
            className="input"
            value={form.id_rol}
            onChange={(e) => setForm({ ...form, id_rol: e.target.value })}
          >
            <option value="1">Administrador</option>
            <option value="2">Instructor</option>
            <option value="3">Estudiante</option>
            <option value="4">Supervisor</option>
          </select>

          <label>Nombres</label>
          <input
            className="input"
            value={form.nombres}
            onChange={(e) => setForm({ ...form, nombres: e.target.value })}
            required
          />

          <label>Apellidos</label>
          <input
            className="input"
            value={form.apellidos}
            onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
            required
          />

          <label>Correo</label>
          <input
            className="input"
            type="email"
            value={form.correo}
            onChange={(e) => setForm({ ...form, correo: e.target.value })}
            required
          />

          <label>Contraseña</label>
          <input
            className="input"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <label>Teléfono</label>
          <input
            className="input"
            value={form.telefono}
            onChange={(e) => setForm({ ...form, telefono: e.target.value })}
          />

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Crear usuario
          </button>
        </form>

        <div className="card users-table-card">
          <div className="table-header">
            <h3>Usuarios registrados</h3>
            <span>{usuarios.length} usuarios</span>
          </div>

          {loading ? (
            <p>Cargando usuarios...</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Teléfono</th>
                    <th>Acción</th>
                  </tr>
                </thead>

                <tbody>
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id_usuario}>
                      <td>{usuario.nombres} {usuario.apellidos}</td>
                      <td>{usuario.correo}</td>
                      <td>
                        <span className="badge badge-blue">{rolNombre(usuario.rol)}</span>
                      </td>
                      <td>
                        <span className={usuario.estado === "ACTIVO" ? "badge badge-green" : "badge badge-red"}>
                          {usuario.estado}
                        </span>
                      </td>
                      <td>{usuario.telefono || "Sin teléfono"}</td>
                      <td>
                        <button
                          className="btn-danger-small"
                          onClick={() => desactivarUsuario(usuario.id_usuario)}
                          disabled={usuario.estado !== "ACTIVO"}
                        >
                          Desactivar
                        </button>
                      </td>
                    </tr>
                  ))}

                  {usuarios.length === 0 && (
                    <tr>
                      <td colSpan="6">No hay usuarios registrados.</td>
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

export default Users;