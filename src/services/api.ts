import axiosInstance from './axiosInstance'

/** Soft copy for end users — never surface raw API/validation text. */
export const FRIENDLY_ERROR_MESSAGE = 'We could not complete this step right now. Please try again later or contact support.'

type ApiError = {
  response?: {
    status?: number
    data?: {
      message?: string
      detail?: string
      title?: string
      errors?: Array<{ message?: string }>
    }
  }
  message?: string
}

type ApiResult = {
  status?: boolean
  message?: string
  data?: unknown
  [key: string]: unknown
}

const getErrorMessage = (err: unknown, defaultMessage: string) => {
  const error = err as ApiError
  const data = error.response?.data
  return data?.detail || data?.message || data?.title || error.message || defaultMessage
}

/** Prefer friendly copy for end-user flows; keep technical message only for logging. */
const getFriendlyErrorMessage = (err: unknown, defaultMessage: string) => {
  const technical = getErrorMessage(err, defaultMessage)
  if (typeof console !== 'undefined') {
    console.warn('[api]', technical, err)
  }
  return FRIENDLY_ERROR_MESSAGE
}

/** If API returns a non-success body on 2xx, still hide technical copy from the user. */
const softFail = (data: ApiResult, technicalFallback: string): ApiResult => {
  if (data && data.status !== true) {
    if (typeof console !== 'undefined') {
      console.warn('[api]', data.message || technicalFallback, data)
    }
    return { ...data, status: false, message: FRIENDLY_ERROR_MESSAGE }
  }
  return data
}

export const getBranding = async () => {
  try {
    const { data } = await axiosInstance.get('/api/branding')
    return softFail(data, 'Failed to fetch branding')
  } catch (err: unknown) {
    return {
      status: false,
      data: null,
      message: getFriendlyErrorMessage(err, 'Failed to fetch branding'),
    }
  }
}

export const getVerificationLink = async (userId: string, appType?: string | null) => {
  const USE_MOCK_LINK = true
  try {
    if (USE_MOCK_LINK) {
      return {
        status: true,
        message: 'Get form link successfully',
        data: {
          link: { userId, appType, isExpired: false },
          consent: null,
          session: { token: 'mock-session-token' },
          gpsRequired: false,
          desktopEnabled: true,
          userId,
          name: 'Ali Khameni',
          email: 'ali@gmail.com',
          baseUrl: window.location.origin,
        },
      }
    }
    const { data } = await axiosInstance.post('/api/get-link', { userId, appType })
    return { baseUrl: window.location.origin, ...data }
  } catch (err: unknown) {
    const error = err as ApiError
    const detail = error.response?.data?.detail || error.response?.data?.message
    return {
      status: false,
      message: detail || getFriendlyErrorMessage(err, 'Failed to fetch verification link'),
    }
  }
}

export const completeVerification = async (verificationBody: Record<string, unknown>, sessionToken?: string, type?: string | null) => {
  try {
    const { data } = await axiosInstance.post(
      type !== 'AUTHENTICATION' ? '/api/idv-completed' : '/api/authentication-completed',
      verificationBody,
      {
        headers: sessionToken ? { 'x-session-token': sessionToken } : undefined,
      }
    )

    return softFail(data, 'Data verification failed')
  } catch (err: unknown) {
    return {
      status: false,
      message: getFriendlyErrorMessage(err, 'Data verification failed'),
    }
  }
}

export default axiosInstance
