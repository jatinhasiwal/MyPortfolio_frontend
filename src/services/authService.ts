import { apiRequest } from './apiClient'
import type { AdminUser } from '../types/admin'

export interface LoginCredentials {
  email: string
  password: string
}

export async function loginAdmin(credentials: LoginCredentials): Promise<AdminUser> {
  const res = await apiRequest<{ admin: AdminUser }>('/auth/login', {
    method: 'POST',
    body: {
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    },
    skipAuthEvent: true,
  })
  return res.admin
}

export async function logoutAdmin(): Promise<void> {
  await apiRequest('/auth/logout', {
    method: 'POST',
    skipAuthEvent: true,
  })
}

export async function fetchCurrentAdmin(): Promise<AdminUser> {
  const res = await apiRequest<{ admin: AdminUser }>('/auth/me', {
    skipAuthEvent: true,
  })
  return res.admin
}
