/**
 * Rider's Peak API client.
 * Configure VITE_API_BASE_URL to point at your backend.
 * Example: VITE_API_BASE_URL=https://api.riderspeak.example.com/v1
 */
import { localAuthRequest } from './authLocal'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

/**
 * True when no backend has been configured. In that case /auth/* requests are
 * answered locally so the app stays usable instead of failing on every call.
 */
export const usingLocalAuth = !BASE_URL

let accessToken = ''

export function setAccessToken(token) {
  accessToken = token || ''
}

export function clearAccessToken() {
  accessToken = ''
}

async function request(input, init = {}) {
  // No backend configured → answer auth calls locally (see authLocal.js).
  if (usingLocalAuth && input.startsWith('/auth/')) {
    return localAuthRequest(input, init)
  }

  const url = input.startsWith('http') ? input : `${BASE_URL}${input}`
  const headers = {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(init.headers || {}),
  }

  const response = await fetch(url, { ...init, headers })

  // Let callers handle 401/403 explicitly via response.status
  return response
}

export const api = {
  get(path, init = {}) {
    return request(path, { ...init, method: 'GET' })
  },
  post(path, body, init = {}) {
    return request(path, {
      ...init,
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
      headers: body instanceof FormData ? {} : { 'Content-Type': 'application/json' },
    })
  },
  put(path, body, init = {}) {
    return request(path, {
      ...init,
      method: 'PUT',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    })
  },
  patch(path, body, init = {}) {
    return request(path, {
      ...init,
      method: 'PATCH',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    })
  },
  delete(path, init = {}) {
    return request(path, { ...init, method: 'DELETE' })
  },
}

export default api
