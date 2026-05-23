import { useEffect, useState } from "react";
import api from "../api/api";
import { Users, BookOpen, ClipboardList, TrendingUp } from "lucide-react";
import "./Dashboard.css";

function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    cargarDashboard();
  }, []);

  const cargarDashboard = async () => {
    const response = await api.get("/reportes/dashboard");
    setData(response.data);
  };

  if (!data) {
    return <p>Cargando dashboard...</p>;
  }

  const cards = [
    {
      title: "Usuarios",
      value: data.total_usuarios,
      icon: <Users size={26} />,
    },
    {
      title: "Cursos",
      value: data.total_cursos,
      icon: <BookOpen size={26} />,
    },
    {
      title: "Evaluaciones",
      value: data.total_evaluaciones,
      icon: <ClipboardList size={26} />,
    },
    {
      title: "Promedio notas",
      value: data.promedio_general_notas,
      icon: <TrendingUp size={26} />,
    },
  ];

  return (
    <section>
      <div className="stats-grid">
        {cards.map((card) => (
          <div className="stat-card" key={card.title}>
            <div className="stat-icon">{card.icon}</div>
            <div>
              <p>{card.title}</p>
              <h3>{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-section card">
        <h2>Resumen general</h2>
        <div className="summary-grid">
          <div>
            <span>Estudiantes</span>
            <strong>{data.total_estudiantes}</strong>
          </div>
          <div>
            <span>Instructores</span>
            <strong>{data.total_instructores}</strong>
          </div>
          <div>
            <span>Cursos publicados</span>
            <strong>{data.cursos_publicados}</strong>
          </div>
          <div>
            <span>Inscripciones</span>
            <strong>{data.total_inscripciones}</strong>
          </div>
          <div>
            <span>Evaluaciones finalizadas</span>
            <strong>{data.evaluaciones_finalizadas}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;