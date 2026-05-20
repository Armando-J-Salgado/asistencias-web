import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import QRCode from 'react-qr-code';
import type { AttendanceRow } from '../../types';
import { buildStudentAttendanceQrValue } from '../../lib/attendance-scan';
import { api } from '../../lib/http';
import { FaArrowLeft } from 'react-icons/fa';

export function StudentAttendanceDetail() {
  const { checkId = '' } = useParams();

  const detail = useQuery({
    queryKey: ['student-check', checkId],
    enabled: Boolean(checkId),
    queryFn: async () =>
      (await api.get<AttendanceRow & { assistantship: AttendanceRow['assistantship'] }>(
        `/students/me/attendance-checks/${checkId}`,
      )).data,
  });

  const tokenQ = useQuery({
    queryKey: ['student-qr', checkId],
    enabled: Boolean(checkId),
    queryFn: async () =>
      (await api.get<{ token: string }>(`/students/me/attendance-checks/${checkId}/qr-token`))
        .data,
  });

  if (detail.isLoading) return <p className="muted">Cargando…</p>;

  if (!detail.data) return <p>No encontrado</p>;

  const row = detail.data;

  return (
    <div>
      <Link
        to="/student/attendance"
        className="flex flex-row items-center gap-1 my-2"
      >
        <FaArrowLeft className="w-4 h-4" />
        Volver
      </Link>
      <h2 className="page-title mb-5">Detalle de asistencia</h2>
      <div className="card flex flex-col md:max-w-[40vw] lg:max-w-[20vw] gap-4">
        <p className="muted">
          Fecha: {row.assistantship.date.slice(0, 10)} |{" "}
          {row.assistantship.startTime} - {row.assistantship.endTime}
        </p>
        <p>
          Estado:{" "}
          <span className={row.hasAttended ? "pill ok" : "pill bad"}>
            {row.hasAttended ? "Verificada" : "Falta verificar"}
          </span>
        </p>

        <h3 className="font-semibold text-center">QR para el ayudante</h3>
        {tokenQ.isLoading ? (
          <p className="muted">Generando…</p>
        ) : tokenQ.data?.token ? (
          <>
            <div className="flex flex-row w-full justify-center items-center bg-white rounded-2xl border border-solid-[1px] border-gray-300 p-3">
              <QRCode
                value={buildStudentAttendanceQrValue(tokenQ.data.token)}
                size={220}
              />
            </div>
            <p
              className="muted"
              style={{ fontSize: 12, wordBreak: "break-all" }}
            >
              Muestra este código al ayudante/tutor. Al escanearlo se abre la
              página de verificación de asistencia.
            </p>
          </>
        ) : (
          <p className="muted">No se pudo generar el código.</p>
        )}
      </div>
    </div>
  );
}
