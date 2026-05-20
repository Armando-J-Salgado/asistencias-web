import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { FaCheck, FaSearch, FaUser } from 'react-icons/fa';
import { api } from '../../lib/http';

type GroupRow = {
  id: string;
  name: string;
  number: number;
};

type SectionStudentRow = {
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

type GroupMemberRow = {
  studentId: string;
  userId: string;
  name: string;
  lastname: string;
  idCard: string;
  imageUrl: string | null;
};

type Props = {
  sectionId: string;
  group: GroupRow | null;
  onClose: () => void;
};

export function SectionGroupModal({ sectionId, group, onClose }: Props) {
  const qc = useQueryClient();
  const isEdit = Boolean(group);

  const [name, setName] = useState(group?.name ?? '');
  const [number, setNumber] = useState(group ? String(group.number) : '');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const rosterQ = useQuery({
    queryKey: ['asst-section-roster', sectionId],
    enabled: Boolean(sectionId),
    queryFn: async () =>
      (await api.get<SectionStudentRow[]>(`/sections/${sectionId}/students`)).data,
  });

  const membersQ = useQuery({
    queryKey: ['asst-group-members', sectionId, group?.id ?? 'create'],
    enabled: Boolean(sectionId && group?.id),
    queryFn: async () =>
      (await api.get<GroupMemberRow[]>(`/sections/${sectionId}/groups/${group?.id}/members`)).data,
  });

  useEffect(() => {
    setName(group?.name ?? '');
    setNumber(group ? String(group.number) : '');
    setSearch('');
    setSelectedIds([]);
  }, [group?.id, group?.name, group?.number]);

  useEffect(() => {
    if (!group?.id) return;
    setSelectedIds((membersQ.data ?? []).map((member) => member.studentId));
  }, [group?.id, membersQ.data]);

  const roster = rosterQ.data ?? [];

  const visibleStudents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return [...roster]
      .filter((student) => {
        if (!term) return true;
        return [student.name, student.lastname, student.idCard, student.email]
          .join(' ')
          .toLowerCase()
          .includes(term);
      })
      .sort((a, b) => {
        const aSelected = selectedIds.includes(a.studentId) ? 1 : 0;
        const bSelected = selectedIds.includes(b.studentId) ? 1 : 0;
        if (aSelected !== bSelected) return bSelected - aSelected;
        return `${a.lastname} ${a.name}`.localeCompare(`${b.lastname} ${b.name}`);
      });
  }, [roster, search, selectedIds]);

  const memberLabels = useMemo(() => {
    const selected = new Map(roster.map((student) => [student.studentId, student]));
    return selectedIds
      .map((studentId) => selected.get(studentId))
      .filter(Boolean)
      .slice(0, 4)
      .map((student) => `${student!.name} ${student!.lastname}`);
  }, [roster, selectedIds]);

  const saveMut = useMutation({
    mutationFn: async (payload: { name: string; number: number; studentIds: string[] }) => {
      if (!group) {
        const created = await api.post<GroupRow>(`/sections/${sectionId}/groups`, {
          name: payload.name,
          number: payload.number,
        });

        if (payload.studentIds.length) {
          await api.patch(`/sections/${sectionId}/groups/${created.data.id}/members`, {
            studentIds: payload.studentIds,
          });
        }

        return;
      }

      await api.patch(`/sections/${sectionId}/groups/${group.id}`, {
        name: payload.name,
        number: payload.number,
      });

      await api.patch(`/sections/${sectionId}/groups/${group.id}/members`, {
        studentIds: payload.studentIds,
      });
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['asst-groups', sectionId] }),
        qc.invalidateQueries({ queryKey: ['asst-section-roster', sectionId] }),
        group
          ? qc.invalidateQueries({ queryKey: ['asst-group-members', sectionId, group.id] })
          : Promise.resolve(),
      ]);
      onClose();
    },
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    await saveMut
      .mutateAsync({
        name: name.trim(),
        number: Number(number),
        studentIds: selectedIds,
      })
      .catch(() => {
        alert(isEdit ? 'No se pudo actualizar el grupo' : 'No se pudo crear el grupo');
      });
  };

  const toggleStudent = (studentId: string) => {
    setSelectedIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId],
    );
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal max-w-4xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">
              {isEdit ? 'Editar grupo' : 'Nuevo grupo'}
            </h3>
            <p className="muted mt-1">
              {isEdit
                ? 'Ajusta los datos del grupo y su lista de miembros.'
                : 'Crea el grupo y selecciona a los estudiantes que lo integran.'}
            </p>
          </div>

          <button type="button" className="btn secondary" onClick={onClose}>
            Cerrar
          </button>
        </div>

        <form onSubmit={submit} className="mt-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="field">
              <label>Nombre del grupo</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Equipo Alfa"
                required
              />
            </div>

            <div className="field">
              <label>Número</label>
              <input
                type="number"
                min={1}
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="1"
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Miembros seleccionados</label>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              {selectedIds.length ? (
                <div className="flex flex-wrap gap-2">
                  {memberLabels.map((label) => (
                    <span key={label} className="pill">
                      {label}
                    </span>
                  ))}
                  {selectedIds.length > memberLabels.length && (
                    <span className="pill">+{selectedIds.length - memberLabels.length}</span>
                  )}
                </div>
              ) : (
                <p className="muted m-0">Todavía no hay miembros seleccionados.</p>
              )}
            </div>
          </div>

          <div className="field">
            <div className="row justify-between">
              <label className="mb-0">Estudiantes de la sección</label>
              <div className="relative w-full max-w-sm">
                <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre o carnet"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="mt-3 max-h-90 overflow-auto rounded-2xl border border-slate-200">
              {rosterQ.isLoading ? (
                <div className="p-4 text-sm text-slate-500">Cargando estudiantes…</div>
              ) : visibleStudents.length ? (
                <div className="divide-y divide-slate-100">
                  {visibleStudents.map((student) => {
                    const checked = selectedIds.includes(student.studentId);
                    const currentGroupLabel = student.groupId
                      ? `${student.groupNumber ?? ''}${student.groupName ? ` · ${student.groupName}` : ''}`.trim()
                      : 'Sin grupo';

                    return (
                      <label
                        key={student.studentId}
                        className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition ${
                          checked ? 'bg-orange-50/70' : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4"
                          checked={checked}
                          onChange={() => toggleStudent(student.studentId)}
                        />

                        {student.imageUrl ? (
                          <img src={student.imageUrl} alt="" className="avatar h-12 w-12" />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <FaUser />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-slate-900">
                            {student.name} {student.lastname}
                          </div>
                          <div className="muted">Carnet: {student.idCard}</div>
                          <div className="muted">Grupo actual: {currentGroupLabel}</div>
                        </div>

                        {checked && <FaCheck className="text-orange-500" />}
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 text-sm text-slate-500">No hay estudiantes que coincidan con la búsqueda.</div>
              )}
            </div>
          </div>

          <div className="row justify-end pt-2">
            <button type="button" className="btn secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn" disabled={saveMut.isPending}>
              {saveMut.isPending ? 'Guardando…' : isEdit ? 'Actualizar grupo' : 'Crear grupo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}