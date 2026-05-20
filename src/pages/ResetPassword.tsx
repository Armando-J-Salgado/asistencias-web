import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/http';

export function ResetPassword() {
  const [params] = useSearchParams();
  const tokenInitial = useMemo(() => params.get('token') ?? '', [params]);
  const [token, setToken] = useState(tokenInitial);
  const [password, setPassword] = useState('');
  const nav = useNavigate();
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      nav('/login', { replace: true });
    } catch {
      setErr('Token inválido o caducado.');
    }
  };

  return (
    <div className="card" style={{ maxWidth: 460 }}>
      <h2>Nueva contraseña</h2>
      <form onSubmit={onSubmit}>
        <div className="field">
          <label>Token (viene en el correo)</label>
          <input value={token} onChange={(e) => setToken(e.target.value)} required />
        </div>
        <div className="field">
          <label>Nueva contraseña</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        </div>
        {err && <p className="pill bad">{err}</p>}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" type="submit">
            Guardar
          </button>
          <Link to="/login">Ingresar</Link>
        </div>
      </form>
    </div>
  );
}
