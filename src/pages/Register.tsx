import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Register() {
  const { registerStudent, registerAssistant, me } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<'student' | 'assistant'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [lastname, setLastname] = useState('');
  const [idCard, setIdCard] = useState('');
  const [role, setRole] = useState<'AYUDANTE' | 'TUTOR'>('AYUDANTE');
  const [err, setErr] = useState<string | null>(null);

  if (me) return <Navigate to="/" replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      if (mode === 'student') {
        await registerStudent({ email, password, name, lastname, idCard });
      } else {
        await registerAssistant({ email, password, name, lastname, role });
      }
      nav('/', { replace: true });
    } catch {
      setErr('No se pudo registrar (correo duplicado o datos inválidos).');
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="card">
      <h2 className="page-title">Crear cuenta</h2>
      <div className="row">
        <button
          type="button"
          className={mode === 'student' ? 'btn' : 'btn secondary'}
          onClick={() => setMode('student')}
        >
          Estudiante
        </button>
        <button
          type="button"
          className={mode === 'assistant' ? 'btn' : 'btn secondary'}
          onClick={() => setMode('assistant')}
        >
          Ayudante / Tutor
        </button>
      </div>
      <form onSubmit={onSubmit} style={{ marginTop: 14 }}>
        <div className="field">
          <label>Correo</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </div>
        <div className="field">
          <label>Contraseña (mín. 8 chars, incluir letras y números)</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        </div>
        <div className="field">
          <label>Nombre</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field">
          <label>Apellido</label>
          <input value={lastname} onChange={(e) => setLastname(e.target.value)} required />
        </div>
        {mode === 'student' ? (
          <div className="field">
            <label>Carnet</label>
            <input value={idCard} onChange={(e) => setIdCard(e.target.value)} required />
          </div>
        ) : (
          <div className="field">
            <label>Rol</label>
            <select value={role} onChange={(e) => setRole(e.target.value as 'AYUDANTE' | 'TUTOR')}>
              <option value="AYUDANTE">Ayudante</option>
              <option value="TUTOR">Tutor</option>
            </select>
          </div>
        )}
        {err && <p className="pill bad">{err}</p>}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" type="submit">
            Registrar
          </button>
          <Link to="/login" className="muted">
            Ya tengo cuenta
          </Link>
        </div>
      </form>
      </div>
    </div>
  );
}
