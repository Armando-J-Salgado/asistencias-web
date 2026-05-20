import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/http';

type Brief = {
  userId: string;
  email: string;
  name: string;
  lastname: string;
  isActive: boolean;
  isAdmin: boolean;
  studentId: string | null;
  sectionId: string | null;
  sectionNumber: number | null;
  assistantId: string | null;
  assistantRole: string | null;
};

type Section = { id: string; sectionNumber: number };

export function AdminUserDetail() {
  const { userId = '' } = useParams();
  const qc = useQueryClient();
  const [sectionId, setSectionId] = useState('');

  const q = useQuery({
    queryKey: ['admin-user', userId],
    enabled: Boolean(userId),
    queryFn: async () => (await api.get<Brief>(`/users/admin/${userId}`)).data,
  });

  const sectionsQ = useQuery({
    queryKey: ['sections'],
    queryFn: async () => (await api.get<Section[]>('/sections')).data,
  });

  const assignMut = useMutation({
    mutationFn: async (sid: string) =>
      api.patch(`/users/admin/${userId}/student-section`, { sectionId: sid }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-user', userId] }),
  });

  useEffect(() => {
    if (q.data?.sectionId) setSectionId(q.data.sectionId);
  }, [q.data?.sectionId]);

  const onAssignSection = async (e: FormEvent) => {
    e.preventDefault();
    if (!sectionId) return;
    try {
      await assignMut.mutateAsync(sectionId);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
          ?.message;
      const text = Array.isArray(msg) ? msg.join(', ') : msg;
      alert(text ?? 'No se pudo asignar la sección');
    }
  };

  if (q.isLoading) return <p className="muted">Cargando…</p>;

  const u = q.data;

  if (!u) return <p>No encontrado</p>;

  return (
    <div>
      <Link to="/admin/users">← Usuarios</Link>
      <h2>
        {u.name} {u.lastname}
      </h2>
      <div className="card" style={{ maxWidth: 520 }}>
        <p className="muted">{u.email}</p>
        <p>
          Estado:{' '}
          <span className={u.isActive ? 'pill ok' : 'pill bad'}>
            {u.isActive ? 'Activo' : 'Inactivo'}
          </span>
        </p>
        <p>
          Administrador:{' '}
          <span className={u.isAdmin ? 'pill ok' : 'pill'}>{u.isAdmin ? 'Sí' : 'No'}</span>
        </p>
        <p className="muted">Estudiante ID: {u.studentId ?? '—'}</p>
        <p className="muted">Ayudante ID: {u.assistantId ?? '—'}</p>
        <p className="muted">Rol ayudante: {u.assistantRole ?? '—'}</p>
      </div>

      {u.studentId && (
        <div className="card" style={{ maxWidth: 520, marginTop: 14 }}>
          <h3>Sección del estudiante</h3>
          <p className="muted">
            Actual:{' '}
            {u.sectionNumber != null ? `Sección ${u.sectionNumber}` : 'Sin sección asignada'}
          </p>
          <form onSubmit={onAssignSection} className="row">
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              style={{ flex: 1 }}
              required
            >
              <option value="">— Elige sección —</option>
              {(sectionsQ.data ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  Sección {s.sectionNumber}
                </option>
              ))}
            </select>
            <button className="btn" type="submit">
              Asignar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
