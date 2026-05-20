import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaSpinner } from 'react-icons/fa';

export function Login() {
  const { login, me } = useAuth();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: { pathname: string } } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (me)
    return <Navigate to={loc.state?.from?.pathname ?? '/'} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErr(null);
    try {
      await login(email, password);
      setIsLoading(false);
      nav(loc.state?.from?.pathname ?? '/', { replace: true });
    } catch {
      setErr('Credenciales inválidas');
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
      <h2 className="page-title">Ingresar</h2>
      <form onSubmit={onSubmit}>
        <div className="field">
          <label>Correo</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </div>
        <div className="field">
          <label>Contraseña</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
          />
        </div>
        {err && <p className="pill bad">{err}</p>}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn disabled:bg-amber-800" disabled={isLoading} type="submit">
            <span className='pr-2'> Ingresar </span>
            <FaSpinner className={`${isLoading ? 'w-6 h-6 animate-spin' : 'hidden'}`}/>
          </button>
          <Link className="muted" to="/forgot-password">
            Olvidé mi contraseña
          </Link>
        </div>
      </form>
      </div>
    </div>
  );
}
