import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AppNav() {
  const { me, logout } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <header className="topbar p-4 shadow-sm rounded-lg">
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-bold text-slate-900 no-underline hover:text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-sm font-bold text-white">
            A
          </span>
          Asistencia
        </Link>
        {me && (
          <span className="muted hidden sm:inline">
            {me.name} {me.lastname} | {me.personas.join(', ') === 'ASSISTANT' ? 'Ayudante' : me.personas.join(', ') === 'STUDENT' ? 'Estudiante' : 'Administrador'}
          </span>
        )}
      </div>
      <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-600">
        {!me && (
          <>
            <Link to="/login" className={`${ currentPath === '/login' ? "btn py-2" : "no-underline hover:text-orange-500"}`}>
              Iniciar sesión
            </Link>
            <Link to="/register" className={`${ currentPath === '/register' ? "btn py-2" : "no-underline hover:text-orange-500"}`}>
              Registro
            </Link>
          </>
        )}
        {me && (
          <>
            <Link to="/profile" className="no-underline hover:text-orange-500">
              Perfil
            </Link>
            {me.personas.includes('STUDENT') && (
              <>
                <Link to="/student/attendance" className="no-underline hover:text-orange-500">
                  Mis asistencias
                </Link>
                <Link to="/student/groups" className="no-underline hover:text-orange-500">
                  Grupos
                </Link>
              </>
            )}
            {me.personas.includes('ASSISTANT') && !me.personas.includes('ADMIN') && (
              <Link to="/assistant/sections" className="no-underline hover:text-orange-500">
                Secciones
              </Link>
            )}
            {(me.personas.includes('ASSISTANT') || me.personas.includes('ADMIN')) && (
              <Link to="/assistant/scan" className="no-underline hover:text-orange-500">
                Escanear QR
              </Link>
            )}
            {me.personas.includes('ADMIN') && (
              <>
                <Link to="/admin/users" className="no-underline hover:text-orange-500">
                  Usuarios
                </Link>
                <Link to="/admin/sections" className="no-underline hover:text-orange-500">
                  Secciones
                </Link>
              </>
            )}
            <button type="button" className="btn secondary py-2" onClick={logout}>
              Salir
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
