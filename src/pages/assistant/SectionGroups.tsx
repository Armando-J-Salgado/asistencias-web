import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { api } from "../../lib/http";
import { FaArrowLeft, FaTrash } from 'react-icons/fa';
import { SectionGroupModal } from './SectionGroupModal.tsx';
import { useAuth } from '../../context/AuthContext';

type GroupRow = {
  id: string;
  name: string;
  number: number;
};

export function AssistantSectionGroups() {
  const qc = useQueryClient();
  const { sectionId = "" } = useParams();
  const { me } = useAuth();
  const isAdmin = me?.personas.includes('ADMIN') ?? false;

  const [createOpen, setCreateOpen] = useState(false);
  const [editGroup, setEditGroup] = useState<GroupRow | null>(null);

  const groupsQ = useQuery({
    queryKey: ["asst-groups", sectionId],
    enabled: Boolean(sectionId),
    queryFn: async () =>
      (await api.get<GroupRow[]>(`/sections/${sectionId}/groups`)).data,
  });

  const deleteMut = useMutation({
    mutationFn: async (groupId: string) =>
      api.delete(`/sections/${sectionId}/groups/${groupId}`),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['asst-groups', sectionId] }),
        qc.invalidateQueries({ queryKey: ['asst-section-roster', sectionId] }),
      ]);
    },
  });

  const deleteGroup = (group: GroupRow) => {
    if (!isAdmin) return;
    const confirmed = confirm(
      `¿Eliminar el grupo ${group.number} (${group.name})? Los estudiantes quedarán sin grupo.`,
    );
    if (!confirmed) return;

    deleteMut.mutate(group.id, {
      onError: () => {
        alert('No se pudo eliminar el grupo');
      },
    });
  };

  return (
    <div>
      <Link
        to="/assistant/sections"
        className="flex flex-row items-center gap-1 my-2"
      >
        <FaArrowLeft className="w-4 h-4" />
        Secciones
      </Link>

      <div className="topbar">
        <div>
          <h2 className="page-title">Grupos</h2>
          <p className="muted">Crea grupos y administra sus miembros desde un solo lugar.</p>
        </div>

        <button type="button" className="btn" onClick={() => setCreateOpen(true)}>
          Nuevo grupo
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Número</th>

            <th>Nombre</th>

            <th />
          </tr>
        </thead>

        <tbody>
          {(groupsQ.data ?? []).map((g) => (
            <tr key={g.id}>
              <td>{g.number}</td>

              <td>{g.name}</td>

              <td>
                <div className="row">
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => setEditGroup(g)}
                  >
                    Editar miembros
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => deleteGroup(g)}
                      disabled={deleteMut.isPending}
                      aria-label={`Eliminar grupo ${g.number}`}
                      title="Eliminar grupo"
                    >
                      <FaTrash className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {createOpen && (
        <SectionGroupModal
          sectionId={sectionId}
          group={null}
          onClose={() => setCreateOpen(false)}
        />
      )}

      {editGroup && (
        <SectionGroupModal
          sectionId={sectionId}
          group={editGroup}
          onClose={() => setEditGroup(null)}
        />
      )}
    </div>
  );
}
