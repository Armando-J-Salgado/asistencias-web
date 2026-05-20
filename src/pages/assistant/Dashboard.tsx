import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/http';
import { FaUser, FaArrowLeft } from 'react-icons/fa';

type Dashboard = {
  totalStudents: number;
  checkedStudents: number;
  completeGroups: number;
  missingGroups: number;
  groups: Array<{
    groupId: string | null;
    label: string;
    students: Array<{
      checkId: string;
      studentId: string;
      userId: string;
      name: string;
      lastname: string;
      idCard: string;
      imageUrl: string | null;
      attended: boolean;
    }>;
  }>;
};

export function AssistantshipDashboard() {
  const { assistantshipId = '' } = useParams();

  const q = useQuery({
    queryKey: ['ash-dashboard', assistantshipId],
    enabled: Boolean(assistantshipId),
    queryFn: async () =>
      (await api.get<Dashboard>(`/assistantships/${assistantshipId}/dashboard`)).data,
  });

  if (q.isLoading) return <p className="muted">Cargando tablero…</p>;

  const d = q.data;

  if (!d) return <p>No hay datos</p>;

  return (
    <div>
      <Link 
        to="/assistant/sections"
        className="flex flex-row items-center gap-1 my-2"
      >
        <FaArrowLeft className="w-4 h-4" />
        Secciones
      </Link>
      <h2 className='page-title my-5'>Panel de asistencia</h2>

      <div className="stats gap-[1%] items-center justify-center">
        <div className="stat w-[24%]">
          <div className="muted mb-1">Estudiantes de la sección</div>
          <strong className='text-3xl'>{d.totalStudents}</strong>
        </div>
        <div className="stat w-[24%]">
          <div className="muted mb-1">Estudiantes presentes</div>
          <strong className='text-3xl text-green-700'>{d.checkedStudents}</strong>
        </div>
        <div className="stat w-[24%]">
          <div className="muted mb-1">Grupos completos</div>
          <strong className='text-3xl text-green-700'>{d.completeGroups}</strong>
        </div>
        <div className="stat w-[24%]">
          <div className="muted mb-1">Grupos con faltantes</div>
          <strong className='text-3xl text-red-700'>{d.missingGroups}</strong>
        </div>
      </div>

      {d.groups.map((g) => (
        <div key={g.label} className="card" style={{ marginBottom: 12 }}>
          <h3 className='font-semibold'>{g.label}</h3>
          <table>
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Carnet</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {g.students.map((s) => (
                <tr key={s.checkId}>
                  <td>
                    <div className="row">
                      {s.imageUrl ? (
                        <img src={s.imageUrl} className="avatar" alt="" />
                      ) : (
                        <div className="avatar flex h-16 w-16 items-center justify-center rounded-lg bg-gray-200 p-3">
                          <FaUser className="h-12 w-12" />
                        </div>
                      )}
                      <div>
                        {s.name} {s.lastname}
                      </div>
                    </div>
                  </td>
                  <td>{s.idCard}</td>
                  <td>
                    {s.attended ? (
                      <span className="pill ok">Listo</span>
                    ) : (
                      <span className="pill bad">Falta</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
