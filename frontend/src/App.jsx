import { BrowserRouter, Routes, Route } from "react-router-dom";
import RoleRoute from "./components/RoleRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Users from "./pages/Users";
import Courses from "./pages/Courses";
import ModulesLessons from "./pages/ModulesLessons";
import Enrollments from "./pages/Enrollments";
import Evaluations from "./pages/Evaluations";
import Reports from "./pages/Reports";
import StudentCourses from "./pages/StudentCourses";
import StudentEvaluations from "./pages/StudentEvaluations";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <RoleRoute rolesPermitidos={["ADMINISTRADOR", "INSTRUCTOR", "SUPERVISOR"]}>
                <Dashboard />
              </RoleRoute>
            }
          />
          <Route path="/perfil" element={<Profile />} />
          <Route
            path="/usuarios"
            element={
              <RoleRoute rolesPermitidos={["ADMINISTRADOR"]}>
                <Users />
              </RoleRoute>
            }
          />

          <Route
            path="/cursos"
            element={
              <RoleRoute rolesPermitidos={["ADMINISTRADOR", "INSTRUCTOR"]}>
                <Courses />
              </RoleRoute>
            }
          />

          <Route
            path="/contenido"
            element={
              <RoleRoute rolesPermitidos={["ADMINISTRADOR", "INSTRUCTOR"]}>
                <ModulesLessons />
              </RoleRoute>
            }
          />

          <Route
            path="/inscripciones"
            element={
              <RoleRoute rolesPermitidos={["ADMINISTRADOR", "INSTRUCTOR"]}>
                <Enrollments />
              </RoleRoute>
            }
          />

          <Route
            path="/evaluaciones"
            element={
              <RoleRoute rolesPermitidos={["ADMINISTRADOR", "INSTRUCTOR"]}>
                <Evaluations />
              </RoleRoute>
            }
          />

          <Route
            path="/reportes"
            element={
              <RoleRoute rolesPermitidos={["ADMINISTRADOR", "INSTRUCTOR", "SUPERVISOR"]}>
                <Reports />
              </RoleRoute>
            }
          />

          <Route
            path="/mis-cursos"
            element={
              <RoleRoute rolesPermitidos={["ESTUDIANTE"]}>
                <StudentCourses />
              </RoleRoute>
            }
          />
          <Route
            path="/mis-evaluaciones"
            element={
              <RoleRoute rolesPermitidos={["ESTUDIANTE"]}>
                <StudentEvaluations />
              </RoleRoute>
          }
        />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;