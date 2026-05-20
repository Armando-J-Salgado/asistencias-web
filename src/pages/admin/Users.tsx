import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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

type ImportResult = {
  total: number;
  created: number;
  updated: number;
  skipped: number;
  errors: number;
  rows: Array<{
    row: number;
    email: string;
    status: string;
    message?: string;
  }>;
};

export function AdminUsers() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const q = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get<Brief[]>('/users/admin')).data,
  });

  const patch = useMutation({
    mutationFn: async (payload: { userId: string; isAdmin?: boolean; isActive?: boolean }) =>
      api.patch(`/users/admin/${payload.userId}`, {
        isAdmin: payload.isAdmin,
        isActive: payload.isActive,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const importCsv = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return (
        await api.post<ImportResult>('/users/admin/import-students', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      ).data;
    },
    onSuccess: (data) => {
      setImportResult(data);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      if (fileRef.current) fileRef.current.value = '';
    },
  });

  const onImport = () => {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      alert('Selecciona un archivo CSV');
      return;
    }
    importCsv.mutate(file, {
      onError: () => alert('No se pudo importar el CSV'),
    });
  };

  if (q.isLoading) return <p className="muted">Cargando…</p>;

  return (
    <div>
      <h2 className='page-title my-5'>Administración de usuarios</h2>

      <div className="card" style={{ marginBottom: 20, maxWidth: 720 }}>
        <h3 className='font-semibold mb-3'>Importar estudiantes (CSV)</h3>
        <p className="muted" style={{ marginBottom: 10 }}>
          Columnas: <code>email</code>, <code>name</code>, <code>lastname</code>,{' '}
          <code>idCard</code>, <code>sectionNumber</code> (opcional), <code>groupNumber</code>{' '}
          (opcional, requiere sección), <code>password</code> (opcional; si falta, se usa el
          carnet o la variable de entorno del servidor).
        </p>
        <p className="muted" style={{ marginBottom: 10 }}>
          Ejemplo:{' '}
          <code>
            email,name,lastname,idCard,sectionNumber,groupNumber,password
          </code>
        </p>
        <div className="flex flex-col gap-4 w-full mt-3">
          <input ref={fileRef} type="file" accept=".csv,text/csv" />
          <button
            type="button"
            className="btn"
            disabled={importCsv.isPending}
            onClick={onImport}
          >
            {importCsv.isPending ? 'Importando…' : 'Subir CSV'}
          </button>
        </div>
        {importResult && (
          <div style={{ marginTop: 12 }}>
            <p>
              Total: {importResult.total} · Creados: {importResult.created} · Actualizados:{' '}
              {importResult.updated} · Omitidos: {importResult.skipped} · Errores:{' '}
              {importResult.errors}
            </p>
            {importResult.rows.some((r) => r.status === 'error') && (
              <ul className="muted" style={{ marginTop: 8 }}>
                {importResult.rows
                  .filter((r) => r.status === 'error')
                  .slice(0, 10)
                  .map((r) => (
                    <li key={r.row}>
                      Fila {r.row} ({r.email || '—'}): {r.message}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        )}
      </div>
      
      <h3 className='font-semibold my-6 text-2xl'> Usuarios registrados </h3>
      <div className="card-grid">
        {(q.data ?? []).map((u) => (
          <div key={u.userId} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <strong>
                {u.name} {u.lastname}
              </strong>
              <span className="pill">{u.isActive ? 'Activo' : 'Inactivo'}</span>
            </div>
            <div className="muted">{u.email}</div>
            <div className="muted">
              Perfiles: estudiante ({u.studentId ? 'sí' : 'no'}), ayudante (
              {u.assistantRole ?? '—'})
              {u.sectionNumber != null ? ` · Sección ${u.sectionNumber}` : ''}
            </div>
            <div className="row" style={{ marginTop: 8 }}>
              <Link className="btn secondary" to={`/admin/users/${u.userId}`}>
                Ver detalle
              </Link>
              <button
                type="button"
                className="btn secondary"
                onClick={() => patch.mutate({ userId: u.userId, isAdmin: !u.isAdmin })}
              >
                Toggle admin
              </button>
              <button
                type="button"
                className="btn secondary"
                onClick={() => patch.mutate({ userId: u.userId, isActive: !u.isActive })}
              >
                Toggle activo
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
