import type { CloudAccount, CloudSession, LearnerSnapshot } from '../types'

export class CloudApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'CloudApiError'
    this.status = status
  }
}

export interface SignUpCloudInput {
  tenantSlug: string
  tenantName?: string
  email: string
  password: string
  displayName?: string
}

export interface LoginCloudInput {
  tenantSlug: string
  email: string
  password: string
}

export interface CloudStateResponse {
  state: unknown
  updatedAt: string | null
}

export interface CloudApi {
  signUp: (input: SignUpCloudInput) => Promise<CloudSession>
  login: (input: LoginCloudInput) => Promise<CloudSession>
  account: (token: string) => Promise<CloudAccount>
  fetchState: (token: string) => Promise<CloudStateResponse>
  saveState: (token: string, snapshot: LearnerSnapshot) => Promise<{ updatedAt: string }>
  logout: (token: string) => Promise<void>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function createCloudApi(baseUrl = ''): CloudApi {
  async function request<T>(
    path: string,
    options: { method?: string; token?: string; body?: unknown } = {},
  ): Promise<T> {
    const headers: Record<string, string> = {}
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json'
    }
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`
    }

    let response: Response
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method: options.method ?? 'GET',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      })
    } catch {
      throw new CloudApiError(
        0,
        'Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.',
      )
    }

    if (response.status === 204) {
      return undefined as T
    }

    const data = await response.json().catch(() => null)
    if (!response.ok) {
      const message =
        isRecord(data) && typeof data.error === 'string'
          ? data.error
          : `Erro ${response.status} ao falar com o servidor.`
      throw new CloudApiError(response.status, message)
    }
    return data as T
  }

  return {
    signUp: (input) =>
      request<CloudSession>('/api/v1/auth/signup', { method: 'POST', body: input }),
    login: (input) => request<CloudSession>('/api/v1/auth/login', { method: 'POST', body: input }),
    account: (token) => request<CloudAccount>('/api/v1/auth/me', { token }),
    fetchState: (token) => request<CloudStateResponse>('/api/v1/me/state', { token }),
    saveState: (token, snapshot) =>
      request<{ updatedAt: string }>('/api/v1/me/state', {
        method: 'PUT',
        token,
        body: snapshot,
      }),
    logout: async (token) => {
      await request<void>('/api/v1/auth/logout', { method: 'POST', token })
    },
  }
}

export const cloudApi = createCloudApi()
