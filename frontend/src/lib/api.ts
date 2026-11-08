export class ApiError extends Error {
  constructor(
    public status: number,
    public data: any,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Reusable fetch wrapper for our API endpoints.
 * Assumes `/api/v1` is handled by the Next.js rewrite (or standard absolute paths).
 */
export async function apiFetch<T>(endpoint: string, options: RequestInit = {}, isFormData: boolean = false): Promise<T> {
  const isServer = typeof window === 'undefined';
  const isProd = process.env.NODE_ENV === 'production';
  const defaultBackend = isProd ? "https://device-spud-zodiac.ngrok-free.dev" : "http://localhost:4000";
  const baseUrl = isServer 
    ? `${process.env.BACKEND_URL || defaultBackend}/api/v1`
    : '/api/v1';
  
  const headers = new Headers(options.headers);
  headers.set('ngrok-skip-browser-warning', '1');
  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Include credentials for cookies
  const config: RequestInit = {
    ...options,
    headers,
    credentials: options.credentials || 'include',
  };

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${endpoint}`, config);
  } catch (err: any) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('backend-offline'));
    }
    throw err;
  }

  // Safely read body text once
  let text = '';
  try {
    text = await response.text();
  } catch {
    text = '';
  }

  let data: any;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    // Check for offline gateway / maintenance indicators
    if (
      response.status === 502 ||
      response.status === 503 ||
      response.status === 504 ||
      (typeof data === 'string' && (data.includes('ERR_NGROK_') || (data.includes('endpoint') && data.includes('offline'))))
    ) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('backend-offline'));
      }
    }

    console.error(`[API ERROR] ${response.status} ${response.statusText} for URL: ${baseUrl}${endpoint}`, data);
    const message = data?.error?.message || data?.message || response.statusText || "An API error occurred";
    throw new ApiError(response.status, data, message);
  }

  // Handle 204 No Content or empty body
  if (response.status === 204 || data === null) {
    return (data || {}) as T;
  }

  if (data && typeof data === 'object' && data.success === true && 'data' in data) {
    return data.data as T;
  }
  
  return data as T;
}
