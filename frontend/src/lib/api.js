const DEFAULT_API_BASE_URL = import.meta.env.DEV ? 'http://localhost:8000/api' : '/api'
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '')
let csrfToken = ''

async function requestApi(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/${path.replace(/^\/+/, '')}`, {
    ...options,
    credentials: 'include',
    headers: { Accept: 'application/json', ...options.headers },
  })
  if (response.status === 204) return null
  let result
  try {
    result = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('The server returned an invalid response. Please try again.')
    throw error
  }

  if (!response.ok) {
    const errorPayload = result && typeof result === 'object' ? result : {}
    const message = Object.values(errorPayload)
      .flatMap((value) => Array.isArray(value) ? value : [value])
      .filter((value) => typeof value === 'string')
      .join(' ')
    throw new Error(message || `Request failed (${response.status}). Please try again.`)
  }

  return result
}

export function fetchFromApi(path, signal) {
  return requestApi(path, { method: 'GET', signal })
}

async function getCsrfToken() {
  if (!csrfToken) {
    const response = await requestApi('/auth/csrf/')
    csrfToken = response.csrfToken
  }
  return csrfToken
}

export function postToApi(path, payload) {
  return sendJson(path, 'POST', payload)
}

export function patchToApi(path, payload) {
  return sendJson(path, 'PATCH', payload)
}

export function deleteFromApi(path) {
  return sendJson(path, 'DELETE')
}

async function sendJson(path, method, payload) {
  const token = await getCsrfToken()
  const result = await requestApi(path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
    ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
  })
  if (result?.csrfToken) csrfToken = result.csrfToken
  if (method === 'POST' && path.includes('/auth/logout/')) csrfToken = ''
  return result
}
