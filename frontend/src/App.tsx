import { useEffect, useRef, useState } from 'react'
import { BACKEND_URL, fetchConfig, type AppConfig } from './api'
import { startAssistant } from './assistant'

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [fatalError, setFatalError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    fetchConfig()
      .then((nextConfig) => {
        if (active) setConfig(nextConfig)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setFatalError(cause instanceof Error ? cause.message : 'Could not reach the backend.')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const target = mountRef.current
    if (!config || !target) return

    startAssistant({
      backendUrl: BACKEND_URL,
      sdkEnv: config.sdkEnv,
      environment: config.environment,
      target,
    }).catch((cause: unknown) => {
      setFatalError(cause instanceof Error ? cause.message : 'Could not start the assistant.')
    })
  }, [config])

  return (
    <div className="app">
      <div className="assistant-mount" ref={mountRef} />
      {fatalError && (
        <div className="fatal" role="alert">
          <h1>Assistant unavailable</h1>
          <p>{fatalError}</p>
        </div>
      )}
    </div>
  )
}
