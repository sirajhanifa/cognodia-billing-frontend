// Backend address from .env
export const API_URL = import.meta.env.VITE_API_URL

// Calls the backend and adds the login token
export async function api<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const token = localStorage.getItem('token')
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })

  // Token expired: go back to login
  if (response.status === 401 && path !== '/auth/login') {
    localStorage.removeItem('token')
    window.location.assign('/login')
  }

  if (response.status === 204) return undefined as T

  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? 'Something went wrong')
  return data as T
}
