import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Layers,
  ClipboardList,
  BarChart3,
  LogOut,
  UserCheck,
  UserCircle,
} from "lucide-react";
import "./DashboardLayout.css";

function DashboardLayout() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const rol = usuario.rol;

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/");
  };

  const menuPorRol = {
    ADMINISTRADOR: [
      {
        path: "/dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard size={20} />,
      },
      {
        path: "/usuarios",
        label: "Usuarios",
        icon: <Users size={20} />,
      },
      {
        path: "/cursos",
        label: "Cursos",
        icon: <BookOpen size={20} />,
      },
      {
        path: "/contenido",
        label: "Módulos y lecciones",
        icon: <Layers size={20} />,
      },
      {
        path: "/inscripciones",
        label: "Inscripciones",
        icon: <UserCheck size={20} />,
      },
      {
        path: "/evaluaciones",
        label: "Evaluaciones",
        icon: <ClipboardList size={20} />,
      },
      {
        path: "/reportes",
        label: "Reportes",
        icon: <BarChart3 size={20} />,
      },
      //{
        //path: "/perfil",
        //label: "Mi perfil",
        //icon: <UserCircle size={20} />,
      //},
    ],

    INSTRUCTOR: [
      {
        path: "/dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard size={20} />,
      },
      {
        path: "/cursos",
        label: "Mis cursos",
        icon: <BookOpen size={20} />,
      },
      {
        path: "/contenido",
        label: "Módulos y lecciones",
        icon: <Layers size={20} />,
      },
      {
        path: "/inscripciones",
        label: "Inscripciones",
        icon: <UserCheck size={20} />,
      },
      {
        path: "/evaluaciones",
        label: "Evaluaciones",
        icon: <ClipboardList size={20} />,
      },
      {
        path: "/reportes",
        label: "Reportes",
        icon: <BarChart3 size={20} />,
      },
      {
        path: "/perfil",
        label: "Mi perfil",
        icon: <UserCircle size={20} />,
      },
    ],

    ESTUDIANTE: [
      {
        path: "/mis-cursos",
        label: "Mis cursos",
        icon: <BookOpen size={20} />,
      },
      {
        path: "/mis-evaluaciones",
        label: "Mis evaluaciones",
        icon: <ClipboardList size={20} />,
      },
      {
        path: "/perfil",
        label: "Mi perfil",
        icon: <UserCircle size={20} />,
      },
    ],

    SUPERVISOR: [
      {
        path: "/dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard size={20} />,
      },
      {
        path: "/reportes",
        label: "Reportes",
        icon: <BarChart3 size={20} />,
      },
    ],
  };

  const menu = menuPorRol[rol] || [];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">E+</div>
          <div>
            <h2>EDUCA+</h2>
            <span>{rol || "Usuario"}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menu.map((item) => (
            <NavLink key={item.path} to={item.path}>
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button className="logout-button" onClick={cerrarSesion}>
          <LogOut size={19} />
          Cerrar sesión
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Panel principal</h1>
            <p>Bienvenido, {usuario.nombre_completo}</p>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;