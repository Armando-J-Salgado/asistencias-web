/** Public web origin used inside student QR codes (defaults to current origin). */
export function getAppBaseUrl(): string {
  const configured = import.meta.env.VITE_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

/** URL assistants (or phone cameras) should open to verify attendance. */
export function buildStudentAttendanceQrValue(token: string): string {
  const base = getAppBaseUrl();
  const url = new URL('/assistant/scan', base || 'http://localhost');
  url.searchParams.set('token', token);
  return url.toString();
}

/**
 * Normalizes a scanned payload to the JWT scan token expected by the API.
 * Accepts full URLs (`/assistant/scan?token=…`) or a raw token string.
 */
export function parseAttendanceScanPayload(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const fromQuery =
      url.searchParams.get('token') ??
      url.searchParams.get('t') ??
      url.searchParams.get('scan');
    if (fromQuery) return fromQuery;
  } catch {
    // Not an absolute URL — try app-relative paths.
  }

  if (trimmed.startsWith('/')) {
    try {
      const base = getAppBaseUrl() || 'http://localhost';
      const url = new URL(trimmed, base);
      const fromQuery =
        url.searchParams.get('token') ??
        url.searchParams.get('t') ??
        url.searchParams.get('scan');
      if (fromQuery) return fromQuery;
    } catch {
      // fall through
    }
  }

  return trimmed;
}
