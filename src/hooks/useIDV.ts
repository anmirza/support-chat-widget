import { useEffect, useMemo, useState } from 'react'
import { useAppDispatch } from '../store/hooks'
import {
  setSession,
  setUserId,
  setAppType,
  setGeoLocation,
  setError,
  setConsentId,
  setLangCode,
  setBrandLogoUrl,
  setSupportUser,
} from '../store/slices/idvSlice'
import incode, { isLocal } from '../services/incode.service'
import { getBranding, getVerificationLink as fetchLink } from '../services/api'
import { resolveObjectUrl } from '../utils/objectUrl'

export const useIDV = () => {
  const dispatch = useAppDispatch()
  const [linkData, setLinkData] = useState<Awaited<ReturnType<typeof fetchLink>> | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  const queryParams = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    return {
      userID: params.get('userID'),
      appType: params.get('appType'),
      token: params.get('token'),
    }
  }, [])

  const isParamsMissing = !queryParams.userID || !queryParams.token

  // TOGGLE THIS FOR TESTING: Set to false to force mobile view on desktop
  const isDesktop = isLocal ? false : incode.isDesktop()
  // const isDesktop = false;

  useEffect(() => {
    let cancelled = false
    let currentObjectUrl: string | null = null

    ;(async () => {
      try {
        const branding = await getBranding()
        const data = branding?.data as { logoSource?: string; logoUrl?: string; customLogoUrl?: string }
        const signedUrl = data?.logoSource === 'custom' ? (data.logoUrl ?? data.customLogoUrl ?? null) : null
        const objectUrl = signedUrl ? await resolveObjectUrl(signedUrl) : null

        if (cancelled && objectUrl) {
          URL.revokeObjectURL(objectUrl)
          return
        }

        currentObjectUrl = objectUrl
        if (!cancelled) {
          dispatch(setBrandLogoUrl(objectUrl))
        }
      } catch (error) {
        console.error('Failed to resolve brand logo URL:', error)
        if (!cancelled) {
          dispatch(setBrandLogoUrl(null))
        }
      }
    })()

    return () => {
      cancelled = true
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl)
      }
    }
  }, [dispatch])

  useEffect(() => {
    if (isInitialized) return

    if (isParamsMissing) {
      dispatch(setError('This verification link is invalid or incomplete. Please use the link from your invitation.'))
      setLinkData({ status: false, message: 'Invalid verification link' })
      setIsInitialized(true)
      return
    }

    const { userID, appType } = queryParams

    if (userID) dispatch(setUserId(userID))
    if (appType) dispatch(setAppType(appType))

    const initializeFlow = async () => {
      if (!userID) return

      const data = await fetchLink(userID, appType)
      setLinkData(data)
      dispatch(setConsentId(data.data?.consent?.consentId ?? null))
      dispatch(setLangCode(data.data?.consent?.defaultLanguageCode ?? null))
      if (data.status) {
        // The support chat uses the user details returned by get-link, so they are verified by the link.
        const { userId, name, email, baseUrl } = data.data ?? {}
        if (userId && name && email) dispatch(setSupportUser({ userId: String(userId), name, email, baseUrl }))

        if (!isDesktop) {
          try {
            const session = data.data?.session
            if (session) {
              await incode.warmup()
              dispatch(setSession(session))
            } else {
              dispatch(setError('Failed to initialize Incode session from server'))
            }

            navigator.geolocation.getCurrentPosition(
              pos =>
                dispatch(
                  setGeoLocation({
                    latitude: pos.coords.latitude,
                    longitude: pos.coords.longitude,
                  })
                ),
              err => console.log('Location error:', err)
            )
          } catch (sessionErr: any) {
            dispatch(setError(sessionErr.message || 'Failed to initialize Incode session'))
          }
        }
        setIsInitialized(true)
      } else {
        dispatch(setError(data.message))
      }
    }

    initializeFlow()
  }, [queryParams, dispatch, isInitialized, isParamsMissing, isDesktop])

  return {
    linkData,
    queryParams,
    isDesktop,
  }
}
