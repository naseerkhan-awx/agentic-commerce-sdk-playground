import { Router } from 'express'
import { config, missingCredentials } from '../config.js'

export const apiRouter = Router()

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    environment: config.environment,
    credentialsConfigured: missingCredentials().length === 0,
  })
})

/**
 * Runtime configuration for the frontend. Keeping this on the backend means
 * the same frontend build works in every environment without rebuilding.
 */
apiRouter.get('/config', (_req, res) => {
  res.json({
    environment: config.environment,
    sdkEnv: config.sdkEnv,
  })
})
