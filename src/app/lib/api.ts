import { projectId, publicAnonKey } from '/utils/supabase/info';

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-eae7f265`;
const ADMIN_PASSWORD = "KnightAdmin2024";

async function request(path: string, options: RequestInit = {}, admin = false) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${publicAnonKey}`,
    ...(options.headers as Record<string, string> || {})
  };
  if (admin) headers['x-admin-password'] = ADMIN_PASSWORD;
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export async function seedData() {
  return request('/seed', { method: 'POST' });
}

export async function adminLogin(password: string) {
  const res = await fetch(`${BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${publicAnonKey}` },
    body: JSON.stringify({ password })
  });
  return res.json();
}

// Portfolio
export const portfolio = {
  list: () => request('/portfolio'),
  create: (data: any) => request('/portfolio', { method: 'POST', body: JSON.stringify(data) }, true),
  update: (id: string, data: any) => request(`/portfolio/${id}`, { method: 'PUT', body: JSON.stringify(data) }, true),
  delete: (id: string) => request(`/portfolio/${id}`, { method: 'DELETE' }, true),
};

// Reviews
export const reviews = {
  list: () => request('/reviews'),
  create: (data: any) => request('/reviews', { method: 'POST', body: JSON.stringify(data) }, true),
  update: (id: string, data: any) => request(`/reviews/${id}`, { method: 'PUT', body: JSON.stringify(data) }, true),
  delete: (id: string) => request(`/reviews/${id}`, { method: 'DELETE' }, true),
};

// Services
export const services = {
  list: () => request('/services'),
  create: (data: any) => request('/services', { method: 'POST', body: JSON.stringify(data) }, true),
  update: (id: string, data: any) => request(`/services/${id}`, { method: 'PUT', body: JSON.stringify(data) }, true),
  delete: (id: string) => request(`/services/${id}`, { method: 'DELETE' }, true),
};

// Contact
export const contact = {
  submit: (data: any) => request('/contact', { method: 'POST', body: JSON.stringify(data) }),
  list: () => request('/contact', {}, true),
  update: (id: string, data: any) => request(`/contact/${id}`, { method: 'PUT', body: JSON.stringify(data) }, true),
  delete: (id: string) => request(`/contact/${id}`, { method: 'DELETE' }, true),
};

// Stats
export const stats = {
  get: () => request('/stats'),
  update: (data: any) => request('/stats', { method: 'PUT', body: JSON.stringify(data) }, true),
};
