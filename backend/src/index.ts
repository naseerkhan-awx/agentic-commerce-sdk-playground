import { existsSync } from 'node:fs'
import path from 'node:path'
import cors from 'cors'
import express from 'express'
import { config, missingCredentials } from './config.js'
import { apiRouter } from './routes/api.js'
import { sessionTokenRouter } from './routes/sessionToken.js'

const app = express()
app.disable('x-powered-by')

// The Assistant SDK fetches the session token with credentials: 'include', so
// the origin is reflected (a wildcard '*' is rejected by browsers in that mode).
const corsOrigin =
  config.corsOrigin === '*'
    ? true
    : config.corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean)

app.use(cors({ origin: corsOrigin, credentials: true }))

// Keep the raw JSON body for any future webhook/signature verification.
app.use(express.json({ limit: '1mb' }))

// Session token lives at the root because the Assistant SDK calls
// `{backendUrl}/chat/generate_session_token` directly.
app.use(sessionTokenRouter)
app.use('/api', apiRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'not_found' })
})

const indexHtml = path.join(config.publicDir, 'index.html')
const hasFrontendBuild = existsSync(indexHtml)

if (hasFrontendBuild) {
  app.use(express.static(config.publicDir, { index: false }))
}

// SPA fallback for everything that is not an API route.
app.get('*', (_req, res, next) => {
  if (!hasFrontendBuild) {
    next()
    return
  }
  res.sendFile(indexHtml)
})

app.use((_req, res) => {
  res
    .status(404)
    .type('text/plain')
    .send(
      'Frontend build not found. Run `npm run build`, or use the Vite dev server at http://localhost:5173 during development.',
    )
})

app.listen(config.port, config.host, () => {
  const shownHost = config.host === '0.0.0.0' ? 'localhost' : config.host
  console.log(`[backend] listening on http://${shownHost}:${config.port}`)
  console.log(`[backend] airwallex environment: ${config.environment}`)
  console.log(`[backend] session token endpoint: POST /chat/generate_session_token`)

  if (hasFrontendBuild) {
    console.log(`[backend] serving frontend from ${config.publicDir}`)
  } else {
    console.log('[backend] no frontend build yet - use the Vite dev server during development')
  }

  if (missingCredentials().length > 0) {
    console.warn(
      `[backend] ${missingCredentials().join(' and ')} not set - the session token endpoint will answer 503 until backend/.env is filled in.`,
    )
  }
})
