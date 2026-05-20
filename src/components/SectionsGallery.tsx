import { Link } from 'react-router-dom';
import type { SectionCard } from '../types';

type Props = {
  sections: SectionCard[];
  detailBasePath?: string;
  onDeactivate?: (sectionId: string, sectionNumber: number) => void;
};

export function SectionsGallery({
  sections,
  detailBasePath = '/assistant/sections',
  onDeactivate,
}: Props) {
  if (!sections.length) {
    return <p className="muted">No hay secciones activas.</p>;
  }

  return (
    <div className="card-grid">
      {sections.map((s) => (
        <div key={s.id} className="card">
          <h3 className='font-bold'>Sección {s.sectionNumber}</h3>
          <p className="muted">
            Grupos: {s._countGroups} | Estudiantes: {s._countStudents}
          </p>
          <div className="flex flex-col flex-wrap mt-2 w-full gap-2">
            <Link className={`btn card h-4`} to={`${detailBasePath}/${s.id}/students`}>
              Estudiantes
            </Link>
            <Link className={`btn card h-4`} to={`${detailBasePath}/${s.id}/groups`}>
              Grupos
            </Link>
            <Link className={`btn card h-4`} to={`${detailBasePath}/${s.id}/assistantships`}>
              Ayudantías
            </Link>
            {onDeactivate && (
              <button
                type="button"
                className="btn secondary"
                onClick={() => onDeactivate(s.id, s.sectionNumber)}
              >
                Desactivar
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
