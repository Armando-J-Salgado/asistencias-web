import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QrCameraScanner } from '../../components/QrCameraScanner';
import { api } from '../../lib/http';
import { parseAttendanceScanPayload } from '../../lib/attendance-scan';
import { FaArrowLeft, FaUser } from 'react-icons/fa';

type Preview = {
  id: string;
  hasAttended: boolean;
  student: {
    studentId: string;
    userId: string;
    name: string;
    lastname: string;
    idCard: string;
    imageUrl: string | null;
  };
};

export function AssistantScan() {
  const handledRef = useRef(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const [preview, setPreview] = useState<Preview | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [resolvingLink, setResolvingLink] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const resolvePayload = useCallback(
    async (raw: string) => {
      const token = parseAttendanceScanPayload(raw);
      if (!token) {
        handledRef.current = false;
        setErr('Código QR no reconocido.');
        return;
      }

      setErr(null);
      try {
        const { data } = await api.post<Preview>('/attendance/scan/resolve', { token });
        setPreview(data);
        if (searchParams.get('token')) {
          setSearchParams({}, { replace: true });
        }
      } catch {
        handledRef.current = false;
        setErr('No se pudo validar el token escaneado.');
      } finally {
        setResolvingLink(false);
      }
    },
    [searchParams, setSearchParams],
  );

  const onDecode = useCallback(
    (raw: string) => {
      if (handledRef.current || preview) return;
      handledRef.current = true;
      void resolvePayload(raw);
    },
    [preview, resolvePayload],
  );

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    if (!tokenFromUrl || preview || handledRef.current) return;
    handledRef.current = true;
    setResolvingLink(true);
    void resolvePayload(tokenFromUrl);
  }, [searchParams, preview, resolvePayload]);

  const decide = async (approve: boolean) => {
    if (!preview) return;
    setIsLoading(true);
    try {
      await api.post(`/attendance/checks/${preview.id}/decision`, { approve });
      handledRef.current = false;
      setPreview(null);
      setIsLoading(false);
    } catch {
      setErr('No se pudo registrar la decisión.');
      setIsLoading(false)
    }
  };

  const resetScan = () => {
    handledRef.current = false;
    setPreview(null);
    setErr(null);
    setResolvingLink(false);
  };

  const showCamera = !preview && !resolvingLink;

  return (
    <div className='flex flex-col items-center w-full'>
      <Link 
        to="/assistant/sections"
        className='align-super flex flex-row items-center gap-1 my-2'
      >
        <FaArrowLeft className='w-4 h-4'/>
        Volver
      </Link>
      <h2 className='page-title mb-5 text-center'>Escanear QR de estudiante</h2>
      <p className="muted text-center" style={{ fontSize: 14 }}>
        El código debe contener un enlace a esta página de verificación.
      </p>
      {err ? <p className="pill bad">{err}</p> : null}

      {resolvingLink ? <p className="muted">Validando enlace…</p> : null}

      {showCamera ? <QrCameraScanner paused={false} onDecode={onDecode} /> : null}

      {preview ? (
        <div className="card flex flex-col justify-center items-center mt-4 w-fit">
          <div className="flex flex-col items-center justify-center w-full gap-4">
            {preview.student.imageUrl ? (
              <img className="avatar w-32 h-32" src={preview.student.imageUrl} alt="" />
            ) : (
              <div className="avatar w-32 h-32" style={{ background: '#e2e8f0' }}> 
                <FaUser className='w-28 h-28'/>
              </div>
            )}
            <div className='flex flex-col w-full gap-2 text-center'>
              <strong>
                {preview.student.name} {preview.student.lastname}
              </strong>
              <div className="muted">Carnet: {preview.student.idCard}</div>
              <div className="muted">
                Asistencia previa: {preview.hasAttended ? 'Ya marcada' : 'Pendiente'}
              </div>
              <div className="flex flex-row mt-2 w-full gap-3 items-center justify-center">
                <button type="button" className={isLoading ? "btn bg-gray-400 text-gray-700" : "btn"} disabled={isLoading} onClick={() => void decide(true)}>
                  Aceptar
                </button>
                <button type="button" className={isLoading ? "btn bg-gray-400 text-gray-700" : "btn secondary"} disabled={isLoading} onClick={() => void decide(false)}>
                  Rechazar
                </button>
                <button type="button" className={isLoading ? "btn bg-gray-400 text-gray-700" : "btn secondary"} disabled={isLoading} onClick={resetScan}>
                  Escanear otro
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
