import { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode, type CameraDevice } from 'html5-qrcode';

type Props = {
  paused?: boolean;
  onDecode: (text: string) => void;
};

function pickCamera(devices: CameraDevice[]): CameraDevice {
  if (devices.length === 1) return devices[0];
  const back = devices.find((d) => /back|rear|environment|trasera/i.test(d.label));
  return back ?? devices[0];
}

type SurfaceProps = {
  regionId: string;
  onDecode: (text: string) => void;
  onError: (message: string) => void;
};

/**
 * Camera surface that must not re-render after html5-qrcode injects the video element.
 */
const ScannerSurface = memo(function ScannerSurface({ regionId, onDecode, onError }: SurfaceProps) {
  const onDecodeRef = useRef(onDecode);
  const onErrorRef = useRef(onError);
  onDecodeRef.current = onDecode;
  onErrorRef.current = onError;

  useEffect(() => {
    let cancelled = false;
    let started = false;
    const scanner = new Html5Qrcode(regionId);

    const safeStop = async () => {
      try {
        if (started && scanner.isScanning) {
          await scanner.stop();
        }
      } catch {
        // Already stopped (e.g. React StrictMode remount).
      }
      try {
        scanner.clear();
      } catch {
        // View may already be cleared.
      }
    };

    const start = async () => {
      if (cancelled || !document.getElementById(regionId)) return;

      try {
        const devices = await Html5Qrcode.getCameras();
        if (cancelled) return;

        if (devices.length === 0) {
          onErrorRef.current('No hay cámaras disponibles en este dispositivo.');
          return;
        }

        await scanner.start(
          pickCamera(devices).id,
          {
            fps: 10,
            qrbox: (w, h) => {
              const edge = Math.floor(Math.min(w, h) * 0.7);
              return { width: Math.max(edge, 200), height: Math.max(edge, 200) };
            },
          },
          (decoded) => {
            if (!cancelled) onDecodeRef.current(decoded);
          },
          () => undefined,
        );

        started = true;
      } catch {
        if (!cancelled) {
          onErrorRef.current('No se pudo iniciar la cámara. Verifique los permisos del navegador.');
        }
      }
    };

    const timer = window.setTimeout(() => void start(), 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      void safeStop();
    };
  }, [regionId]);

  return <div id={regionId} className="qr-scanner" />;
});

export function QrCameraScanner({ paused = false, onDecode }: Props) {
  const regionId = useId().replace(/:/g, '');
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const handleError = useCallback((message: string) => {
    setError(message);
  }, []);

  const handleRetry = useCallback(() => {
    setError(null);
    setRetryKey((k) => k + 1);
  }, []);

  if (paused) return null;

  return (
    <div>
      {!error ? (
        <ScannerSurface
          key={retryKey}
          regionId={regionId}
          onDecode={onDecode}
          onError={handleError}
        />
      ) : null}
      {!error ? (
        <p className="muted text-center" style={{ marginTop: 12 }}>
          Apunte la cámara al código QR del estudiante.
        </p>
      ) : (
        <div style={{ marginTop: 12 }}>
          <p className="pill bad">{error}</p>
          <button type="button" className="btn secondary" style={{ marginTop: 8 }} onClick={handleRetry}>
            Reintentar
          </button>
        </div>
      )}
    </div>
  );
}
