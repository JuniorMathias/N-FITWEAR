import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface Props {
  children: React.ReactNode;
}

export function PublicOnlyRoute({ children }: Props) {
  const { isAdmin, loading } = useAuth();

  if (loading) return null;

  if (isAdmin) {
    return <Navigate to="/admin/produtos" replace />;
  }

  return children;
}