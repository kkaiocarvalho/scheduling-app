const API_URL = 'http://localhost:3001';

export function getToken() {
  return localStorage.getItem('token');
}

export function setToken(token: string) {
  localStorage.setItem('token', token);
}

export function clearToken() {
  localStorage.removeItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Erro na requisição');
  }
  return data;
}

export const api = {
  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: { id: number; name: string; email: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  register: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: { id: number; name: string; email: string } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  listProfessionals: () => request<Array<any>>('/professionals'),
  publicServices: () => request<Array<any>>('/services'),
  createProfessional: (payload: any) => request('/professionals', { method: 'POST', body: JSON.stringify(payload) }),
  createService: (payload: any) => request('/services', { method: 'POST', body: JSON.stringify(payload) }),
  getAvailability: (professionalId: number, date: string, serviceId?: number) =>
    request<Array<{ startTime: string; endTime: string }>>(
      `/appointments/availability?professionalId=${professionalId}&date=${date}${serviceId ? `&serviceId=${serviceId}` : ''}`
    ),
  createAppointment: (payload: any) => request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  listAppointments: () => request<Array<any>>('/appointments'),
  cancelAppointment: (id: number) => request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  dashboard: () => request<any>('/appointments/dashboard')
};
