import { AuthResponse, SearchFilters, Vehicle, VehicleFormData } from './types';

const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${url}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data as T;
}

export async function register(
  email: string,
  password: string,
  role?: 'user' | 'admin'
): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, role }),
  });
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getVehicles(): Promise<Vehicle[]> {
  return request<Vehicle[]>('/vehicles');
}

export async function searchVehicles(filters: SearchFilters): Promise<Vehicle[]> {
  const params = new URLSearchParams();
  if (filters.make) params.set('make', filters.make);
  if (filters.model) params.set('model', filters.model);
  if (filters.category) params.set('category', filters.category);
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);

  const query = params.toString();
  return request<Vehicle[]>(`/vehicles/search${query ? `?${query}` : ''}`);
}

export async function createVehicle(data: VehicleFormData): Promise<Vehicle> {
  return request<Vehicle>('/vehicles', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateVehicle(id: number, data: Partial<VehicleFormData>): Promise<Vehicle> {
  return request<Vehicle>(`/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteVehicle(id: number): Promise<void> {
  const token = getToken();
  const response = await fetch(`${API_BASE}/vehicles/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Delete failed');
  }
}

export async function purchaseVehicle(id: number): Promise<Vehicle> {
  return request<Vehicle>(`/vehicles/${id}/purchase`, { method: 'POST' });
}

export async function restockVehicle(id: number, amount: number): Promise<Vehicle> {
  return request<Vehicle>(`/vehicles/${id}/restock`, {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });
}
