// Put your live Render backend URL here (with /api at the end, no trailing slash).
// For local testing, switch it to: 'http://localhost:5000/api'
export const API_BASE_URL = 'https://myportfolio-backend-j7v0.onrender.com/api'
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

const TOKEN_STORAGE_KEY = 'portfolio_admin_jwt'

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearStoredToken(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export function resolveAssetUrl(url: string | null | undefined): string {
  if (!url) return ''
  if (url.startsWith('/uploads/')) return `${API_ORIGIN}${url}`
  return url
}

export const AUTH_EXPIRED_EVENT = 'portfolio:auth-expired'

export class ApiError extends Error {
  status: number
  details?: Array<{ path: string; message: string }>

  constructor(
    status: number,
    message: string,
    details?: Array<{ path: string; message: string }>
  ) {
    super(message)
    this.status = status
    this.details = details
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  skipAuthEvent?: boolean
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, skipAuthEvent = false, ...rest } = options
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const isFormData = body instanceof FormData
  const token = getStoredToken()

  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...rest,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  })

  const contentType = response.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await response.json() : null

  if (!response.ok) {
    if (response.status === 401) {
      if (normalizedPath !== '/auth/login') {
        clearStoredToken()
      }
      if (
        !skipAuthEvent &&
        normalizedPath !== '/auth/login' &&
        normalizedPath !== '/auth/me' &&
        typeof window !== 'undefined'
      ) {
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
      }
    }

    const message =
      payload?.error ||
      (response.status === 500 || response.status === 502 || response.status === 503
        ? 'MongoDB API server is unreachable or not connected yet.'
        : `Request failed with status ${response.status}.`)
    throw new ApiError(response.status, message, payload?.details)
  }

  return payload as T
}
