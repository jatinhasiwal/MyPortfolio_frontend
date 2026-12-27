import { apiRequest, clearStoredToken, setStoredToken } from './apiClient'
import type { AdminUser } from '../types/admin'

export interface LoginCredentials {
  email: string
  password: string
}

export async function loginAdmin(credentials: LoginCredentials): Promise<AdminUser> {
  const res = await apiRequest<{ token?: string; admin: AdminUser }>('/auth/login', {
    method: 'POST',
    body: {
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    },
    skipAuthEvent: true,
  })
  if (res.token) {
    setStoredToken(res.token)
  }
  return res.admin
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
      skipAuthEvent: true,
    })
  } finally {
    clearStoredToken()
  }
}

export async function fetchCurrentAdmin(): Promise<AdminUser> {
  const res = await apiRequest<{ admin: AdminUser }>('/auth/me', {
    skipAuthEvent: true,
  })
  return res.admin
}
