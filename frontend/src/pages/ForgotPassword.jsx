import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { KeyRound, ArrowLeft } from "lucide-react";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [correo, setCorreo] = useState("");
  const [token, setToken] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  const solicitarToken = async (e) => {
    e.preventDefault();
    setMensaje("");
    setToken("");
    setLoading(true);

    try {
      const response = await api.post("/auth/forgot-password", {
        correo,
      });

      setMensaje(response.data.mensaje);
      setToken(response.data.token_recuperacion);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo generar el token.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <form className="forgot-card" onSubmit={solicitarToken}>
        <div className="forgot-icon">
          <KeyRound size={34} />
        </div>

        <h2>Recuperar contraseña</h2>
        <p>
          Ingresa tu correo institucional para generar un token de recuperación.
        </p>

        {mensaje && <div className="message-box">{mensaje}</div>}

        <label>Correo electrónico</label>
        <input
          className="input"
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          required
        />

        <button className="btn-primary forgot-button" type="submit" disabled={loading}>
          {loading ? "Generando..." : "Generar token"}
        </button>

        {token && (
          <div className="token-box">
            <span>Token generado para simulación:</span>
            <strong>{token}</strong>
            <p>
              En un ambiente real, este token se enviaría al correo del usuario.
            </p>

            <Link className="reset-link" to={`/reset-password?token=${token}`}>
              Clic aqui para ingresar nueva contraseña
            </Link>
          </div>
        )}

        <Link className="back-login" to="/">
          <ArrowLeft size={16} />
          Volver al login
        </Link>
      </form>
    </div>
  );
}

export default ForgotPassword;