import { useEffect, useState } from "react";
import api from "../api/api";
import { Save, KeyRound, RefreshCw, UserCircle } from "lucide-react";
import "./Profile.css";

function Profile() {
  const [perfil, setPerfil] = useState({
    nombres: "",
    apellidos: "",
    correo: "",
    telefono: "",
    rol: "",
    organizacion: "",
    estado: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    password_actual: "",
    nueva_password: "",
    confirmar_password: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarPerfil();
  }, []);

  const cargarPerfil = async () => {
    setLoading(true);
    setMensaje("");

    try {
      const response = await api.get("/usuarios/perfil/me");
      setPerfil(response.data);
    } catch {
      setMensaje("No se pudo cargar el perfil.");
    } finally {
      setLoading(false);
    }
  };

  const actualizarPerfil = async (e) => {
    e.preventDefault();
    setMensaje("");

    try {
      const response = await api.put("/usuarios/perfil/me", {
        nombres: perfil.nombres,
        apellidos: perfil.apellidos,
        telefono: perfil.telefono,
      });

      setPerfil(response.data);

      const usuarioGuardado = JSON.parse(localStorage.getItem("usuario") || "{}");

      localStorage.setItem(
        "usuario",
        JSON.stringify({
          ...usuarioGuardado,
          nombre_completo: `${response.data.nombres} ${response.data.apellidos}`,
          correo: response.data.correo,
        })
      );

      setMensaje("Perfil actualizado correctamente.");
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo actualizar el perfil.");
    }
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (passwordForm.nueva_password !== passwordForm.confirmar_password) {
      setMensaje("La nueva contraseña y la confirmación no coinciden.");
      return;
    }

    try {
      await api.patch("/usuarios/perfil/password", {
        password_actual: passwordForm.password_actual,
        nueva_password: passwordForm.nueva_password,
      });

      setPasswordForm({
        password_actual: "",
        nueva_password: "",
        confirmar_password: "",
      });

      setMensaje("Contraseña actualizada correctamente.");
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo cambiar la contraseña.");
    }
  };

  if (loading) {
    return <p>Cargando perfil...</p>;
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <div>
          <h2>Mi perfil</h2>
          <p>Consulta tus datos personales y actualiza la información permitida.</p>
        </div>

        <button className="btn-primary" onClick={cargarPerfil}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      <div className="profile-grid">
        <form className="card profile-card" onSubmit={actualizarPerfil}>
          <div className="form-title">
            <UserCircle size={22} />
            <h3>Datos personales</h3>
          </div>

          <label>Nombres</label>
          <input
            className="input"
            value={perfil.nombres || ""}
            onChange={(e) => setPerfil({ ...perfil, nombres: e.target.value })}
            required
          />

          <label>Apellidos</label>
          <input
            className="input"
            value={perfil.apellidos || ""}
            onChange={(e) => setPerfil({ ...perfil, apellidos: e.target.value })}
            required
          />

          <label>Correo institucional</label>
          <input
            className="input"
            type="email"
            value={perfil.correo || ""}
            disabled
          />

          <label>Teléfono</label>
          <input
            className="input"
            value={perfil.telefono || ""}
            onChange={(e) => setPerfil({ ...perfil, telefono: e.target.value })}
          />

          <div className="profile-readonly">
            <div>
              <span>Rol</span>
              <strong>{perfil.rol}</strong>
            </div>

            <div>
              <span>Organización</span>
              <strong>{perfil.organizacion}</strong>
            </div>

            <div>
              <span>Estado</span>
              <strong>{perfil.estado}</strong>
            </div>
          </div>

          <button className="btn-primary form-button" type="submit">
            <Save size={18} />
            Guardar cambios
          </button>
        </form>

        <form className="card profile-card" onSubmit={cambiarPassword}>
          <div className="form-title">
            <KeyRound size={22} />
            <h3>Cambiar contraseña</h3>
          </div>

          <label>Contraseña actual</label>
          <input
            className="input"
            type="password"
            value={passwordForm.password_actual}
            onChange={(e) =>
              setPasswordForm({
                ...passwordForm,
                password_actual: e.target.value,
              })
            }
            required
          />

          <label>Nueva contraseña</label>
          <input
            className="input"
            type="password"
            value={passwordForm.nueva_password}
            onChange={(e) =>
              setPasswordForm({
                ...passwordForm,
                nueva_password: e.target.value,
              })
            }
            required
          />

          <label>Confirmar nueva contraseña</label>
          <input
            className="input"
            type="password"
            value={passwordForm.confirmar_password}
            onChange={(e) =>
              setPasswordForm({
                ...passwordForm,
                confirmar_password: e.target.value,
              })
            }
            required
          />

          <button className="btn-primary form-button" type="submit">
            <KeyRound size={18} />
            Cambiar contraseña
          </button>
        </form>
      </div>
    </section>
  );
}

export default Profile;