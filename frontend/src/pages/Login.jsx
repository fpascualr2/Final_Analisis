import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { GraduationCap } from "lucide-react";
import "./Login.css";
import { Link } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const iniciarSesion = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        correo,
        password,
      });

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("usuario", JSON.stringify(response.data));

      const rol = response.data.rol;

      if (rol === "ESTUDIANTE") {
        navigate("/mis-cursos");
      } else if (rol === "SUPERVISOR") {
        navigate("/reportes");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError("Correo o contraseña incorrectos.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="brand-box">
          <div className="brand-icon">
            <GraduationCap size={42} />
          </div>
          <h1>EDUCA+</h1>
          <p>Plataforma de aprendizaje digital para gestión de cursos, evaluaciones y progreso académico.</p>
        </div>
      </div>

      <div className="login-right">
        <form className="login-card" onSubmit={iniciarSesion}>
          <h2>Iniciar sesión</h2>
          <p className="login-subtitle">Accede al panel principal de EDUCA+</p>

          {error && <div className="error-box">{error}</div>}

          <label>Correo electrónico</label>
          <input
            className="input"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <label>Contraseña</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Link className="forgot-password-link" to="/forgot-password">
            ¿Olvidaste tu contraseña?
          </Link>
          
          <button className="btn-primary login-button" type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;