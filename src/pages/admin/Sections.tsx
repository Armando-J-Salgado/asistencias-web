import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import type { SectionCard } from '../../types';
import { SectionsGallery } from '../../components/SectionsGallery';
import { api } from '../../lib/http';

export function AdminSections() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [sectionNumber, setSectionNumber] = useState(1);

  const q = useQuery({
    queryKey: ['sections'],
    queryFn: async () => (await api.get<SectionCard[]>('/sections')).data,
  });

  const createMut = useMutation({
    mutationFn: async (num: number) => api.post('/sections', { sectionNumber: num }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sections'] });
      qc.invalidateQueries({ queryKey: ['assistant-sections'] });
      setModalOpen(false);
    },
  });

  const deactivateMut = useMutation({
    mutationFn: async (sectionId: string) => api.patch(`/sections/${sectionId}/deactivate`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sections'] });
      qc.invalidateQueries({ queryKey: ['assistant-sections'] });
    },
  });

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (sectionNumber < 1) return;
    try {
      await createMut.mutateAsync(sectionNumber);
      setSectionNumber((n) => n + 1);
    } catch {
      alert('No se pudo crear la sección (¿número duplicado?)');
    }
  };

  const onDeactivate = (sectionId: string, num: number) => {
    if (!confirm(`¿Desactivar la sección ${num}?`)) return;
    deactivateMut.mutate(sectionId);
  };

  if (q.isLoading) return <p className="muted">Cargando…</p>;

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 className="page-title" style={{ margin: 0 }}>
          Secciones
        </h2>
        <button type="button" className="btn" onClick={() => setModalOpen(true)}>
          Nueva sección
        </button>
      </div>

      <SectionsGallery
        sections={q.data ?? []}
        onDeactivate={onDeactivate}
      />

      {modalOpen && (
        <div
          className="card"
          style={{
            position: 'fixed',
            inset: 0,
            margin: 'auto',
            maxWidth: 420,
            maxHeight: 280,
            zIndex: 50,
            alignSelf: 'center',
            boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-section-title"
        >
          <h3 id="new-section-title">Nueva sección</h3>
          <form onSubmit={onCreate}>
            <div className="field">
              <label>Número de sección</label>
              <input
                type="number"
                min={1}
                value={sectionNumber}
                onChange={(e) => setSectionNumber(Number(e.target.value))}
                required
                autoFocus
              />
            </div>
            <div className="row">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </button>
              <button className="btn" type="submit" disabled={createMut.isPending}>
                Crear
              </button>
            </div>
          </form>
        </div>
      )}
      {modalOpen && (
        <button
          type="button"
          aria-label="Cerrar"
          onClick={() => setModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.4)',
            border: 'none',
            zIndex: 40,
            cursor: 'pointer',
          }}
        />
      )}
    </div>
  );
}
