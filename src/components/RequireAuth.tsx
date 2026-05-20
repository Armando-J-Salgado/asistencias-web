import { Navigate, useLocation } from 'react-router-dom';
import type { Persona } from '../types';
import { useAuth } from '../context/AuthContext';

export function RequireAuth({
  children,
  anyOf,
}: {
  children: JSX.Element;
  anyOf?: Persona[];
}) {
  const { me, loading } = useAuth();
  const loc = useLocation();

  if (loading) return <div className="shell muted">Cargando…</div>;
  if (!me) return <Navigate to="/login" replace state={{ from: loc }} />;

  if (anyOf?.length) {
    const ok = anyOf.some((p) => me.personas.includes(p));
    if (!ok) return <Navigate to="/" replace />;
  }

  return children;
}
