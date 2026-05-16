import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContexts.tsx";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import ActivityType from "./pages/ActivityType";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import { ReactNode } from "react";

function PrivateRoute({ children }: { children: ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) return null;
  return !token ? <>{children}</> : <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/cadastro" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/"         element={<PrivateRoute><Home /></PrivateRoute>} />
      <Route path="/atividades/:typeId" element={<PrivateRoute><ActivityType /></PrivateRoute>} />
      <Route path="/perfil"   element={<PrivateRoute><Profile /></PrivateRoute>} />
      <Route path="/perfil/editar" element={<PrivateRoute><EditProfile /></PrivateRoute>} />
      <Route path="*"         element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}