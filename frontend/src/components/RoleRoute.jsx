import { Navigate } from "react-router-dom";

function RoleRoute({ rolesPermitidos, children }) {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const rol = usuario.rol;

  if (!rol) {
    return <Navigate to="/" replace />;
  }

  if (!rolesPermitidos.includes(rol)) {
    if (rol === "ESTUDIANTE") {
      return <Navigate to="/mis-cursos" replace />;
    }

    if (rol === "INSTRUCTOR") {
      return <Navigate to="/dashboard" replace />;
    }

    if (rol === "SUPERVISOR") {
      return <Navigate to="/reportes" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default RoleRoute;