import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/http';

type Section = { id: string; sectionNumber: number };

type GroupRow = {
  id: string;
  name: string;
  number: number;
};

type Member = {
  studentId: string;
  userId: string;
  name: string;
  lastname: string;
  idCard: string;
  imageUrl: string | null;
};

export function StudentGroups() {
  const { me } = useAuth();
  const sid = me?.student?.sectionId;
  const gid = me?.student?.groupId;

  const sectionsQ = useQuery({
    queryKey: ['sections'],
    queryFn: async () => (await api.get<Section[]>('/sections')).data,
  });

  const groupsQ = useQuery({
    queryKey: ['section-groups', sid],
    enabled: Boolean(sid),
    queryFn: async () => (await api.get<GroupRow[]>(`/sections/${sid}/groups`)).data,
  });

  const membersQ = useQuery({
    queryKey: ['my-group-members', sid, gid],
    enabled: Boolean(sid && gid),
    queryFn: async () =>
      (await api.get<Member[]>(`/sections/${sid}/groups/${gid}/members`)).data,
  });

  const enrolledLabel = useMemo(() => {
    const s = sectionsQ.data?.find((x) => x.id === sid);
    return s ? `Sección ${s.sectionNumber}` : 'Sin sección asignada';
  }, [sectionsQ.data, sid]);

  const myGroup = useMemo(() => {
    return (groupsQ.data ?? []).find((g) => g.id === gid) ?? null;
  }, [groupsQ.data, gid]);

  if (!me?.student) return <p>Perfil estudiante incompleto.</p>;

  return (
    <div>
      <h2 className='page-title'>Grupos</h2>
      <p className="muted my-3">{enrolledLabel}</p>

      {!sid ? (
        <div className="card" style={{ maxWidth: 520 }}>
          <p className="muted">
            Tu sección y grupo serán asignados por un administrador. Cuando estén listos,
            podrás ver el nombre de tu grupo y sus integrantes aquí.
          </p>
        </div>
      ) : !gid ? (
        <div className="card" style={{ maxWidth: 520 }}>
          <p className="muted">
            Estás inscrito en {enrolledLabel}, pero aún no tienes un grupo asignado.
            Contacta a un administrador si crees que es un error.
          </p>
        </div>
      ) : (
        <div className="card" style={{ maxWidth: 640 }}>
          <h3>
            Grupo {myGroup?.number ?? ''} · {myGroup?.name ?? '—'}
          </h3>
          <p className="muted" style={{ marginBottom: 12 }}>
            Solo lectura. Para cambios de grupo o sección, contacta a un administrador.
          </p>
          {membersQ.isLoading ? (
            <p className="muted">Cargando integrantes…</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Carnet</th>
                </tr>
              </thead>
              <tbody>
                {(membersQ.data ?? []).map((mb) => (
                  <tr key={mb.studentId}>
                    <td>
                      <div className="row">
                        {mb.imageUrl && (
                          <img className="avatar" src={mb.imageUrl} alt="" />
                        )}
                        <div>
                          {mb.name} {mb.lastname}
                        </div>
                      </div>
                    </td>
                    <td>{mb.idCard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
