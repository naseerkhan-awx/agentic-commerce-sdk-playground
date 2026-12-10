import { Router } from 'express'
import { AirwallexAuthError, getGuestAccessToken } from '../airwallex.js'

/**
 * `POST /chat/generate_session_token`
 *
 * The Assistant SDK calls `{backendUrl}/chat/generate_session_token` before the
 * first message and reuses the returned Bearer token for chat completions and
 * the Airwallex commerce tools.
 *
 * Contract: https://www.airwallex.com/docs/payments/agentic-commerce-suite/merchant-hosted-endpoints
 */
export const sessionTokenRouter = Router()

sessionTokenRouter.post('/chat/generate_session_token', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')

  // A signed-in shopper sends your website session here. Minting a customer
  // client secret (instead of a guest token) is product-specific: validate the
  // session, then call Generate a client secret for a Customer.
  if (req.header('authorization')) {
    res.status(501).json({
      error: 'signed_in_shopper_not_implemented',
      message:
        'Signed-in shoppers are not wired up in this playground. Return the client secret from the Generate a client secret for a Customer endpoint here.',
    })
    return
  }

  try {
    const { accessToken, expiresIn } = await getGuestAccessToken()
    res.json({ access_token: accessToken, expires_in: expiresIn })
  } catch (error) {
    if (error instanceof AirwallexAuthError) {
      console.error(`[session-token] ${error.message}`, error.details ?? '')
      res.status(error.status).json({
        error: 'session_token_failed',
        message: error.message,
      })
      return
    }

    console.error('[session-token] unexpected error', error)
    res.status(500).json({
      error: 'session_token_failed',
      message: 'Unexpected error while minting a session token.',
    })
  }
})
