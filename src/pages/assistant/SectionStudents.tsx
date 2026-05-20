import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/http';
import { FaSpinner, FaArrowLeft, FaUser } from 'react-icons/fa';

type Row = {
  studentId: string;
  userId: string;
  name: string;
  lastname: string;
  email: string;
  idCard: string;
  imageUrl: string | null;
  groupId: string | null;
  groupName: string | null;
  groupNumber: number | null;
};

export function AssistantSectionStudents() {
  const { sectionId = '' } = useParams();

  const q = useQuery({
    queryKey: ['section-roster', sectionId],
    enabled: Boolean(sectionId),
    queryFn: async () => (await api.get<Row[]>(`/sections/${sectionId}/students`)).data,
  });

  if (q.isLoading) {
    return (
      <div className='flex flex-col w-full h-full gap-6'>
        <p className="muted mt-5 text-1xl">Cargando estudiantes… </p>
        <FaSpinner className='w-8 h-8 animate-spin'/>
      </div>
    )
  }

  return (
    <div>
      <Link
        to="/assistant/sections"
        className="flex flex-row items-center gap-1 my-2"
      >
        <FaArrowLeft className="w-4 h-4" />
        Secciones
      </Link>
      <h2 className='font-semibold text-xl my-5'>Estudiantes inscritos</h2>
      <div className="card-grid">
        {(q.data ?? []).map((r) => (
          <div key={r.studentId} className="card flex flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center gap-3">
              {r.imageUrl ? (
                <img src={r.imageUrl} alt="" className="avatar w-32 h-32" />
              ) : (
                <div className=" avatar flex rounded-lg p-3 bg-gray-200 h-32 w-32 items-center justify-center">
                  <FaUser className='h-24 w-24' />
                </div>
              )}
              <div className='flex flex-col items-center justify-center gap-1 w-full '>
                <strong>
                  {r.name} {r.lastname}
                </strong>
                <div className="muted">{r.email}</div>
                <div className="muted">Carnet: {r.idCard}</div>
                <div className="muted">
                  Grupo:{" "}
                  {r.groupName
                    ? `${r.groupNumber} · ${r.groupName}`
                    : "Sin grupo"}
                </div>
              </div>
            </div>
          </div>
        ))}
        {!q.data?.length && (
          <p className="muted">No hay estudiantes asignados a esta sección.</p>
        )}
      </div>
    </div>
  );

}
