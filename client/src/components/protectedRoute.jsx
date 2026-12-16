import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

export default function ProtectedRoute({ children }) {
  const { pengguna, loading } = useAuth();
  if (loading) return <p>Memuat…</p>;
  if (!pengguna) return <Navigate to="/login" replace />;
  return children;
}