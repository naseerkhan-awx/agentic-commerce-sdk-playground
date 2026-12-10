import { config, missingCredentials } from './config.js'

interface AirwallexLoginResponse {
  token?: string
  expires_at?: string
}

export interface SessionToken {
  accessToken: string
  expiresIn: number
}

export class AirwallexAuthError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details?: unknown,
  ) {
    super(message)
    this.name = 'AirwallexAuthError'
  }
}

/**
 * Airwallex access tokens are valid for 30 minutes. Reuse the token until it is
 * close to expiry so a busy storefront does not hit the login endpoint per chat.
 */
const EXPIRY_SAFETY_WINDOW_MS = 60_000

let cachedToken: { accessToken: string; expiresAtMs: number } | undefined

export async function getGuestAccessToken(): Promise<SessionToken> {
  const missing = missingCredentials()
  if (missing.length > 0) {
    throw new AirwallexAuthError(
      `Missing ${missing.join(' and ')}. Copy backend/.env.example to backend/.env and fill in your Airwallex API credentials.`,
      503,
    )
  }

  if (cachedToken && cachedToken.expiresAtMs - Date.now() > EXPIRY_SAFETY_WINDOW_MS) {
    return toSessionToken(cachedToken)
  }

  // Docs: POST /api/v1/authentication/login with x-client-id + x-api-key.
  const response = await fetch(`${config.apiBaseUrl}/api/v1/authentication/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': config.clientId!,
      'x-api-key': config.apiKey!,
    },
    body: '{}',
  })

  const body = (await response.json().catch(() => undefined)) as AirwallexLoginResponse | undefined

  if (!response.ok || !body?.token) {
    throw new AirwallexAuthError(
      `Airwallex login failed with status ${response.status}.`,
      502,
      body,
    )
  }

  const expiresAtMs = body.expires_at
    ? Date.parse(body.expires_at)
    : Date.now() + 30 * 60_000

  cachedToken = {
    accessToken: body.token,
    expiresAtMs: Number.isNaN(expiresAtMs) ? Date.now() + 30 * 60_000 : expiresAtMs,
  }

  return toSessionToken(cachedToken)
}

function toSessionToken(token: { accessToken: string; expiresAtMs: number }): SessionToken {
  return {
    accessToken: token.accessToken,
    expiresIn: Math.max(1, Math.floor((token.expiresAtMs - Date.now()) / 1000)),
  }
}
