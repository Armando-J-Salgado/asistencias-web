import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/http';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await api.post('/auth/forgot-password', { email });
    setMsg('Si el correo existe, enviamos instrucciones.');
  };

  return (
    <div className="card" style={{ maxWidth: 460 }}>
      <h2>Recuperar contraseña</h2>
      <form onSubmit={onSubmit}>
        <div className="field">
          <label>Correo</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </div>
        {msg && <p className="pill ok">{msg}</p>}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" type="submit">
            Enviar
          </button>
          <Link to="/login">Volver</Link>
        </div>
      </form>
    </div>
  );
}
