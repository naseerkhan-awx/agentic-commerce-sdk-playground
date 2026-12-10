import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

/** Repository/package root of the backend, i.e. `backend/` in dev and in dist. */
export const backendRoot = fileURLToPath(new URL('..', import.meta.url))

dotenv.config({ path: path.join(backendRoot, '.env'), quiet: true })

export type AirwallexEnvironment = 'sandbox' | 'production'
export type AssistantSdkEnv = 'dev' | 'staging' | 'demo' | 'prod' | 'sandbox'

const API_BASE_URLS: Record<AirwallexEnvironment, string> = {
  sandbox: 'https://api.sandbox.airwallex.com',
  production: 'https://api.airwallex.com',
}

/**
 * `init({ env })` on the Assistant SDK selects which static host serves the
 * bundle. The assistant app for the sandbox API lives on the `demo` host (the
 * pairing the Airwallex docs use), so sandbox maps to `demo`. Override with
 * AIRWALLEX_SDK_ENV if Airwallex moves it.
 */
const DEFAULT_SDK_ENV: Record<AirwallexEnvironment, AssistantSdkEnv> = {
  sandbox: 'demo',
  production: 'prod',
}

function readString(name: string): string | undefined {
  const value = process.env[name]?.trim()
  return value ? value : undefined
}

function readEnvironment(): AirwallexEnvironment {
  const raw = readString('AIRWALLEX_ENV') ?? 'sandbox'
  if (raw !== 'sandbox' && raw !== 'production') {
    throw new Error(
      `AIRWALLEX_ENV must be "sandbox" or "production", received "${raw}".`,
    )
  }
  return raw
}

const environment = readEnvironment()

export const config = {
  port: Number(readString('PORT') ?? 3000),
  host: readString('HOST') ?? '127.0.0.1',

  environment,
  /** REST host used to mint access tokens. */
  apiBaseUrl: readString('AIRWALLEX_API_BASE_URL') ?? API_BASE_URLS[environment],
  sdkEnv: (readString('AIRWALLEX_SDK_ENV') ?? DEFAULT_SDK_ENV[environment]) as AssistantSdkEnv,

  clientId: readString('AIRWALLEX_CLIENT_ID'),
  apiKey: readString('AIRWALLEX_API_KEY'),

  /** Comma-separated list of allowed origins, or `*`. */
  corsOrigin: readString('CORS_ORIGIN') ?? '*',

  publicDir: path.join(backendRoot, 'public'),
} as const

export function missingCredentials(): string[] {
  const missing: string[] = []
  if (!config.clientId) missing.push('AIRWALLEX_CLIENT_ID')
  if (!config.apiKey) missing.push('AIRWALLEX_API_KEY')
  return missing
}
