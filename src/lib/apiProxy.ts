export type ProxyEndpointKey =
  | 'site-data'
  | 'donations'
  | 'volunteers'
  | 'chat'
  | 'admin/auth/status'
  | 'admin/auth/setup'
  | 'admin/auth/login'
  | 'admin/auth/logout'
  | 'admin/dashboard'
  | 'admin/campaigns/create'
  | 'admin/campaigns/update'
  | 'admin/campaigns/delete'
  | 'admin/donations/create'
  | 'admin/donations/update'
  | 'admin/volunteers/update'
  | 'admin/volunteers/delete'
  | 'admin/alert/update'
  | 'admin/security/overview'
  | 'admin/security/audit'
  | 'admin/security/acknowledge'
  | 'admin/security/unblock-ip'
  | 'admin/partners/create'
  | 'admin/partners/update'
  | 'admin/partners/delete';

const PROXY_GATEWAY_PATH = '/api/proxy';

export class ProxyApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function callSecureProxy<T = any>(
  endpoint: ProxyEndpointKey,
  options?: {
    payload?: Record<string, unknown>;
    id?: string | number;
    authToken?: string | null;
  }
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (options?.authToken) {
    headers['Authorization'] = `Bearer ${options.authToken}`;
  }

  const response = await fetch(PROXY_GATEWAY_PATH, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      endpoint,
      id: options?.id,
      payload: options?.payload ?? {},
    }),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ProxyApiError(response.status || 503, 'Service backend indisponible.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new ProxyApiError(response.status, data?.error || `Erreur serveur (${response.status})`);
  }

  return data as T;
}
