import { useEffect, useState } from "react";
import api from "../api/api";
import { Plus, RefreshCw, UserPlus, Pencil, Trash2, X } from "lucide-react";
import "./Users.css";

function Users() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [usuarioPassword, setUsuarioPassword] = useState(null);
  const [nuevaPassword, setNuevaPassword] = useState("");

  const [form, setForm] = useState({
    id_organizacion: 1,
    id_rol: 3,
    nombres: "",
    apellidos: "",
    correo: "",
    password: "",
    telefono: "",
  });

  const [formEdit, setFormEdit] = useState({
    id_rol: 3,
    nombres: "",
    apellidos: "",
    correo: "",
    telefono: "",
    estado: "ACTIVO",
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
    } catch {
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

  const abrirEditar = (usuario) => {
    setUsuarioEditando(usuario);

    const rolId =
      usuario.rol === "ADMINISTRADOR"
        ? 1
        : usuario.rol === "INSTRUCTOR"
        ? 2
        : usuario.rol === "ESTUDIANTE"
        ? 3
        : 4;

    setFormEdit({
      id_rol: rolId,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      correo: usuario.correo,
      telefono: usuario.telefono || "",
      estado: usuario.estado,
    });
  };

  const cancelarEdicion = () => {
    setUsuarioEditando(null);
    setMensaje("");
  };

  const actualizarUsuario = async (e) => {
    e.preventDefault();
    setMensaje("");

    try {
      await api.put(`/usuarios/${usuarioEditando.id_usuario}`, {
        id_rol: Number(formEdit.id_rol),
        nombres: formEdit.nombres,
        apellidos: formEdit.apellidos,
        correo: formEdit.correo,
        telefono: formEdit.telefono,
        estado: formEdit.estado,
      });

      setMensaje("Usuario actualizado correctamente.");
      setUsuarioEditando(null);
      cargarUsuarios();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo actualizar el usuario.");
    }
  };

    const abrirCambiarPassword = (usuario) => {
      setUsuarioPassword(usuario);
      setNuevaPassword("");
      setMensaje("");
    };

    const cerrarCambiarPassword = () => {
      setUsuarioPassword(null);
      setNuevaPassword("");
    };

    const cambiarPasswordUsuario = async (e) => {
      e.preventDefault();
      setMensaje("");

      if (!nuevaPassword.trim()) {
        setMensaje("Debes ingresar una nueva contraseña.");
        return;
      }

      try {
        await api.patch(`/usuarios/${usuarioPassword.id_usuario}/password`, {
          nueva_password: nuevaPassword,
        });

        setMensaje("Contraseña actualizada correctamente.");
        cerrarCambiarPassword();
      } catch (error) {
        setMensaje(error.response?.data?.detail || "No se pudo cambiar la contraseña.");
      }
    };

  const cambiarEstadoUsuario = async (usuario, nuevoEstado) => {
    const confirmar = confirm(`¿Deseas cambiar el estado del usuario a ${nuevoEstado}?`);
    if (!confirmar) return;

    try {
      await api.put(`/usuarios/${usuario.id_usuario}`, {
        id_rol:
          usuario.rol === "ADMINISTRADOR"
            ? 1
            : usuario.rol === "INSTRUCTOR"
            ? 2
            : usuario.rol === "ESTUDIANTE"
            ? 3
            : 4,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        telefono: usuario.telefono,
        estado: nuevoEstado,
      });

      setMensaje(`Usuario cambiado a estado ${nuevoEstado}.`);
      cargarUsuarios();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo cambiar el estado.");
    }
  };

  const eliminarUsuario = async (idUsuario) => {
    const confirmar = confirm("¿Seguro que deseas dar de baja este usuario?");
    if (!confirmar) return;

    try {
      await api.delete(`/usuarios/${idUsuario}`);
      setMensaje("Proceso realizado correctamente.");
      cargarUsuarios();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo dar de baja el usuario.");
    }
  };

  const reactivarUsuario = async (idUsuario) => {
  const confirmar = confirm("¿Deseas reactivar este usuario?");
    if (!confirmar) return;

    try {
      await api.patch(`/usuarios/${idUsuario}/reactivar`);
      setMensaje("Usuario reactivado correctamente.");
      cargarUsuarios();
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo reactivar el usuario.");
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

      {usuarioEditando && (
        <div className="modal-overlay">
          <form className="card edit-modal" onSubmit={actualizarUsuario}>
            <div className="modal-header">
              <h3>Editar usuario</h3>
              <button type="button" className="icon-button" onClick={cancelarEdicion}>
                <X size={20} />
              </button>
            </div>

            <label>Rol</label>
            <select
              className="input"
              value={formEdit.id_rol}
              onChange={(e) => setFormEdit({ ...formEdit, id_rol: e.target.value })}
            >
              <option value="1">Administrador</option>
              <option value="2">Instructor</option>
              <option value="3">Estudiante</option>
              <option value="4">Supervisor</option>
            </select>

            <label>Nombres</label>
            <input
              className="input"
              value={formEdit.nombres}
              onChange={(e) => setFormEdit({ ...formEdit, nombres: e.target.value })}
              required
            />

            <label>Apellidos</label>
            <input
              className="input"
              value={formEdit.apellidos}
              onChange={(e) => setFormEdit({ ...formEdit, apellidos: e.target.value })}
              required
            />

            <label>Correo</label>
            <input
              className="input"
              type="email"
              value={formEdit.correo}
              onChange={(e) => setFormEdit({ ...formEdit, correo: e.target.value })}
              required
            />

            <label>Teléfono</label>
            <input
              className="input"
              value={formEdit.telefono}
              onChange={(e) => setFormEdit({ ...formEdit, telefono: e.target.value })}
            />

            <label>Estado</label>
            <select
              className="input"
              value={formEdit.estado}
              onChange={(e) => setFormEdit({ ...formEdit, estado: e.target.value })}
            >
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
              <option value="BLOQUEADO">Bloqueado</option>
            </select>

            <button className="btn-primary form-button" type="submit">
              Guardar cambios
            </button>
          </form>
        </div>
      )}
      {usuarioPassword && (
        <div className="modal-overlay">
          <form className="card edit-modal" onSubmit={cambiarPasswordUsuario}>
            <div className="modal-header">
              <h3>Cambiar contraseña</h3>
              <button type="button" className="icon-button" onClick={cerrarCambiarPassword}>
                <X size={20} />
              </button>
            </div>

            <p className="modal-description">
              Usuario: <strong>{usuarioPassword.nombres} {usuarioPassword.apellidos}</strong>
            </p>

            <label>Nueva contraseña</label>
            <input
              className="input"
              type="password"
              value={nuevaPassword}
              onChange={(e) => setNuevaPassword(e.target.value)}
              required
            />

            <button className="btn-primary form-button" type="submit">
              Guardar contraseña
            </button>
          </form>
        </div>
      )}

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
                    <th>Acciones</th>
                  </tr>
                </thead>

              <tbody>
                {usuarios.map((usuario) => (
                  <tr
                    key={usuario.id_usuario}
                    className={usuario.estado === "DADO_BAJA" ? "row-disabled" : ""}
                  >
                    <td>{usuario.nombres} {usuario.apellidos}</td>
                    <td>{usuario.correo}</td>
                    <td>
                      <span className="badge badge-blue">{rolNombre(usuario.rol)}</span>
                    </td>
                    <td>
                      <span
                        className={
                          usuario.estado === "ACTIVO"
                            ? "badge badge-green"
                            : usuario.estado === "DADO_BAJA"
                            ? "badge badge-gray"
                            : "badge badge-red"
                        }
                      >
                        {usuario.estado}
                      </span>
                    </td>
                    <td>{usuario.telefono || "Sin teléfono"}</td>
                    <td>
                        {usuario.estado === "DADO_BAJA" ? (
                          <div className="actions-cell">
                            <button
                              className="btn-success-small"
                              onClick={() => reactivarUsuario(usuario.id_usuario)}
                            >
                              Activar nuevamente
                            </button>
                          </div>
                        ) : (
                          <div className="actions-cell">
                            <button
                              className="btn-edit-small"
                              onClick={() => abrirEditar(usuario)}
                            >
                              <Pencil size={15} />
                              Editar
                            </button>
                            <button
                                className="btn-edit-small"
                                onClick={() => abrirCambiarPassword(usuario)}
                              >
                                Cambiar contraseña
                            </button>
                            {usuario.estado === "ACTIVO" ? (
                              <button
                                className="btn-warning-small"
                                onClick={() => cambiarEstadoUsuario(usuario, "INACTIVO")}
                              >
                                Desactivar
                              </button>
                            ) : (
                              <button
                                className="btn-success-small"
                                onClick={() => cambiarEstadoUsuario(usuario, "ACTIVO")}
                              >
                                Activar
                              </button>
                            )}

                            <button
                              className="btn-danger-small"
                              onClick={() => eliminarUsuario(usuario.id_usuario)}
                            >
                              <Trash2 size={15} />
                              Dar de baja
                            </button>
                          </div>
                        )}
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