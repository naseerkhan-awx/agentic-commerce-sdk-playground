export interface AppConfig {
  environment: 'sandbox' | 'production'
  sdkEnv: 'dev' | 'staging' | 'demo' | 'prod' | 'sandbox'
}

/**
 * Origin the Assistant SDK should call for session tokens. In dev this is the
 * Express server (see .env.development); in a production build the frontend and
 * backend share an origin, so window.location.origin is right.
 */
export const BACKEND_URL = (
  (import.meta.env.VITE_BACKEND_URL as string | undefined)?.trim() ||
  window.location.origin
).replace(/\/+$/, '')

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BACKEND_URL}${path}`, {
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`${path} responded with ${response.status}`)
  }

  return (await response.json()) as T
}

export const fetchConfig = () => getJson<AppConfig>('/api/config')
