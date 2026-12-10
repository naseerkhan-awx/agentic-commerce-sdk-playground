import { createElement, init } from '@airwallex/components-sdk'
import type { AiShoppingAssistant, SDKOptions } from '@airwallex/components-sdk'
import type { AppConfig } from './api'

interface StartAssistantOptions {
  backendUrl: string
  sdkEnv: AppConfig['sdkEnv']
  environment: AppConfig['environment']
  target: HTMLElement
}

let element: AiShoppingAssistant.AiShoppingAssistantElement | null = null
let pending: Promise<void> | null = null

/**
 * Initialises the Assistant SDK once, mounts it full-screen and opens it.
 *
 * The SDK is a module-level singleton: `init`/`createElement` must not run
 * twice, so concurrent callers (React StrictMode re-runs effects) share the
 * same promise.
 */
export function startAssistant(options: StartAssistantOptions): Promise<void> {
  if (element) return Promise.resolve()
  if (pending) return pending

  pending = (async () => {
    await init({
      env: options.sdkEnv as SDKOptions['env'],
      enabledElements: ['aiShoppingAssistant'],
    })

    const assistant = await createElement('aiShoppingAssistant', {
      environment: options.environment,
      backendUrl: options.backendUrl,
      uiOptions: {
        // The panel is a fixed-position iframe; 100vw + side anchors it to the
        // whole viewport, so the chat is the entire page.
        displayMode: 'panel',
        panelWidth: '100vw',
        side: 'right',
        welcomeHeading: 'What are you shopping for?',
        composerPlaceholder: 'Ask about sizing, stock, or shipping…',
        suggestions: [
          { label: 'Best trail shoe?', prompt: 'Which trail running shoe do you recommend?' },
          { label: 'Shipping options', prompt: 'What shipping options do you offer?' },
        ],
      },
    })

    assistant.on('error', (payload) => {
      console.error(`[assistant] ${payload.code}: ${payload.message}`)
    })

    assistant.mount(options.target)
    assistant.open()
    element = assistant
  })()

  return pending.catch((error: unknown) => {
    pending = null
    element = null
    throw error
  })
}
