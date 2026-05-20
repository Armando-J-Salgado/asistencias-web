import { useQuery } from '@tanstack/react-query';
import type { SectionCard } from '../../types';
import { SectionsGallery } from '../../components/SectionsGallery';
import { api } from '../../lib/http';

export function AssistantSections() {
  const q = useQuery({
    queryKey: ['sections'],
    queryFn: async () => (await api.get<SectionCard[]>('/sections')).data,
  });

  if (q.isLoading) return <p className="muted">Cargando secciones…</p>;

  return (
    <div>
      <h2 className="page-title mb-6">Secciones</h2>
      <SectionsGallery sections={q.data ?? []} />
    </div>
  );
}
