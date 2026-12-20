// src/routes/privateRoute.tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logoutUser } from "../firebase/auth";

interface Props {
  children: React.ReactNode;
}

/** Só contas da equipe (users/{uid} com user: "admin") entram no painel */
export function PrivateRoute({ children }: Props) {
  const { user, isAdmin, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display text-3xl italic">Acesso restrito</h1>
        <p className="text-sm text-neutral">
          Esta conta não tem permissão para acessar o painel. Peça a um administrador
          para liberar seu acesso em Equipe.
        </p>
        <button
          type="button"
          onClick={() => logoutUser()}
          className="cursor-pointer bg-primary px-6 py-3 text-xs font-bold uppercase tracking-[2px] text-white"
        >
          Sair
        </button>
      </section>
    );
  }

  return children;
}
