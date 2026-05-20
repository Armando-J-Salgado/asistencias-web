import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import type { AttendanceRow } from '../../types';
import { api } from '../../lib/http';

export function StudentAttendances() {
  const q = useQuery({
    queryKey: ['student-attendance-checks'],
    queryFn: async () => {
      const { data } = await api.get<AttendanceRow[]>('/students/me/attendance-checks');
      return data;
    },
  });

  if (q.isLoading) return <p className="muted">Cargando tarjetas…</p>;

  const rows = q.data ?? [];

  return (
    <div>
      <h2 className='page-title my-5'>Mis asistencias</h2>
      <div className="card-grid">
        {rows.map((row) => {
          const d = row.assistantship.date.slice(0, 10);
          return (
            <Link key={row.id} to={`/student/attendance/${row.id}`} style={{ textDecoration: 'none' }}>
              <div className="card">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <strong>Ayudantía</strong>
                  <span className={row.hasAttended ? 'pill ok' : 'pill bad'}>
                    {row.hasAttended ? 'Verificada' : 'Pendiente'}
                  </span>
                </div>
                <p className="muted">
                  Fecha {d} · {row.assistantship.startTime}–{row.assistantship.endTime}
                </p>
              </div>
            </Link>
          );
        })}
        {!rows.length && <p className="muted">Aún no hay registros.</p>}
      </div>
    </div>
  );
}
