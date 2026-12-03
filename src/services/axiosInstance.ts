import axios from 'axios'

const apiURL = import.meta.env.VITE_API_URL || 'https://api.example.com'

const IDEMPOTENCY_METHODS = new Set(['POST', 'PATCH', 'PUT'])
const IDEMPOTENCY_KEY_TTL_MS = 30_000
const recentIdempotencyKeys = new Map<string, { key: string; expiresAt: number }>()

const createIdempotencyKey = (): string => crypto.randomUUID()

const serializeRequestData = (data: unknown): string => {
  if (data == null) return ''
  if (typeof data === 'string') return data
  try {
    return JSON.stringify(data)
  } catch {
    return ''
  }
}

const getOrCreateIdempotencyKey = (method: string, url: string, data: unknown): string => {
  const fingerprint = `${method}:${url}:${serializeRequestData(data)}`
  const now = Date.now()
  const cached = recentIdempotencyKeys.get(fingerprint)
  if (cached && cached.expiresAt > now) {
    return cached.key
  }

  const key = createIdempotencyKey()
  recentIdempotencyKeys.set(fingerprint, { key, expiresAt: now + IDEMPOTENCY_KEY_TTL_MS })
  return key
}

const axiosInstance = axios.create({
  baseURL: apiURL,
})

// Request Interceptor
axiosInstance.interceptors.request.use(
  axiosConfig => {
    axiosConfig.headers['Content-Type'] = 'application/json'

    const linkToken = new URLSearchParams(window.location.search).get('token')
    if (linkToken) {
      axiosConfig.headers['x-link-token'] = linkToken
    }

    const method = (axiosConfig.method || 'get').toUpperCase()
    if (IDEMPOTENCY_METHODS.has(method) && !axiosConfig.headers['Idempotency-Key']) {
      axiosConfig.headers['Idempotency-Key'] = getOrCreateIdempotencyKey(method, axiosConfig.url || '', axiosConfig.data)
    }

    return axiosConfig
  },
  error => {
    return Promise.reject(error)
  }
)

/*
  Response Interceptor
  Responsibilities:
  1- If api sends 401 token then send user to login page
*/
axiosInstance.interceptors.response.use(
  response => {
    return response
  },
  function (error) {
    // if auth
    // if (get(error, "response.status", "") === 401) {
    //   // reload will take user to Login page.
    //   setSession(null, null);
    //   window.location.reload();
    // } else {
    return Promise.reject(error)
    // }
  }
)

export default axiosInstance
