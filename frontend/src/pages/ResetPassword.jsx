import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/api";
import { KeyRound, ArrowLeft } from "lucide-react";
import "./ForgotPassword.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get("token") || "");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  const restablecerPassword = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (nuevaPassword !== confirmarPassword) {
      setMensaje("La nueva contraseña y la confirmación no coinciden.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/reset-password", {
        token,
        nueva_password: nuevaPassword,
      });

      setMensaje("Contraseña restablecida correctamente. Redirigiendo al login...");

      setTimeout(() => {
        navigate("/");
      }, 1800);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo restablecer la contraseña.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <form className="forgot-card" onSubmit={restablecerPassword}>
        <div className="forgot-icon">
          <KeyRound size={34} />
        </div>

        <h2>Restablecer contraseña</h2>
        <p>
          Ingresa el token generado y define una nueva contraseña.
        </p>

        {mensaje && <div className="message-box">{mensaje}</div>}

        <label>Token de recuperación</label>
        <textarea
          className="input reset-token-area"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          required
        />

        <label>Nueva contraseña</label>
        <input
          className="input"
          type="password"
          value={nuevaPassword}
          onChange={(e) => setNuevaPassword(e.target.value)}
          required
        />

        <label>Confirmar nueva contraseña</label>
        <input
          className="input"
          type="password"
          value={confirmarPassword}
          onChange={(e) => setConfirmarPassword(e.target.value)}
          required
        />

        <button className="btn-primary forgot-button" type="submit" disabled={loading}>
          {loading ? "Restableciendo..." : "Restablecer contraseña"}
        </button>

        <Link className="back-login" to="/">
          <ArrowLeft size={16} />
          Volver al login
        </Link>
      </form>
    </div>
  );
}

export default ResetPassword;