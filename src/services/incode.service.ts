import { create } from '@incodetech/welcome'
import { store } from '../store'
const apiURL = import.meta.env.VITE_INCODE_API_URL
const clientId = import.meta.env.VITE_INCODE_CLIENT_ID
export const adminEmail = import.meta.env.VITE_PANEL_ADMINISTRATOR
export const isLocal = import.meta.env.VITE_IS_LOCAL === 'true'
export const appName = import.meta.env.VITE_APP_NAME
let currentLangCode = store.getState().idv.langCode || 'en'

const createIncode = (lang: string) => {
  return create({
    apiKey: clientId,
    apiURL: apiURL,
    lang: lang,
    theme: {
      // main: "",
      // mainButton: {
      //   borderRadius: "",
      //   color: "",
      //   border: "",
      // },
    },
  })
}

// Initial instance creation
let incodeInstance = createIncode(currentLangCode)

// Recreate the instance whenever the language in the store changes
store.subscribe(() => {
  const newLangCode = store.getState().idv.langCode
  if (newLangCode && newLangCode !== currentLangCode) {
    currentLangCode = newLangCode
    incodeInstance = createIncode(newLangCode)
  }
})

// Export a proxy so that consumers always use the most up-to-date instance
const incode = new Proxy({} as any, {
  get: (_, prop) => {
    const value = Reflect.get(incodeInstance, prop)
    if (typeof value === 'function') {
      return value.bind(incodeInstance)
    }
    return value
  },
  set: (_, prop, value) => {
    return Reflect.set(incodeInstance, prop, value)
  },
})

export default incode
