// App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import PainelProfessor from "./pages/PainelProfessor";
import PainelAdminFinanceiro from "./pages/PainelAdminFinanceiro";
import PainelDirecao from "./pages/PainelDirecao";
import PainelAdmin from "./pages/PainelAdmin";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/painel-professor"
            element={
              <PrivateRoute allowedRoles={["professor"]}>
                <PainelProfessor />
              </PrivateRoute>
            }
          />

          <Route
            path="/painel-admin-financeiro/*"
            element={
              <PrivateRoute allowedRoles={["administrativo_financeiro"]}>
                <PainelAdminFinanceiro />
              </PrivateRoute>
            }
          />

          <Route
            path="/painel-direcao"
            element={
              <PrivateRoute allowedRoles={["direcao"]}>
                <PainelDirecao />
              </PrivateRoute>
            }
          />

          <Route
            path="/painel-admin/*"
            element={
              <PrivateRoute allowedRoles={["admin_sistema"]}>
                <PainelAdmin />
              </PrivateRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
