'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export type ConsentChoice = 'allowed' | 'denied'

type ConsentState = {
  ready: boolean
  requiresConsent: boolean
  choice: ConsentChoice | null
  saveChoice: (choice: ConsentChoice) => void
}

const consentKey = 'vaiket-monetag-ad-consent-v1'
const consentLifetimeMs = 180 * 24 * 60 * 60 * 1000
const ConsentContext = createContext<ConsentState>({
  ready: false,
  requiresConsent: true,
  choice: null,
  saveChoice: () => undefined,
})

export function useMonetagConsent() {
  return useContext(ConsentContext)
}

function readConsent(): ConsentChoice | null {
  try {
    const raw = window.localStorage.getItem(consentKey)
    if (!raw) return null
    const saved = JSON.parse(raw) as { choice?: unknown; savedAt?: unknown }
    const isChoice = saved.choice === 'allowed' || saved.choice === 'denied'
    const age = typeof saved.savedAt === 'number' ? Date.now() - saved.savedAt : Number.NaN
    const isFresh = Number.isFinite(age) && age >= 0 && age < consentLifetimeMs
    if (isChoice && isFresh) return saved.choice as ConsentChoice
    window.localStorage.removeItem(consentKey)
  } catch {
    // If storage is unavailable, keep ads off until region policy is known.
  }
  return null
}

export default function MonetagConsent({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<ConsentChoice | null>(null)
  const [requiresConsent, setRequiresConsent] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/monetag-region', { cache: 'no-store', credentials: 'same-origin' })
      .then(response => {
        if (!response.ok) throw new Error('Unable to read regional ad policy')
        return response.json() as Promise<{ requiresConsent?: unknown }>
      })
      .then(policy => {
        if (!active) return
        setRequiresConsent(policy.requiresConsent !== false)
        setChoice(readConsent())
        setReady(true)
      })
      .catch(() => {
        // Geo lookup errors fail closed because the visitor's legal region is unknown.
        if (!active) return
        setRequiresConsent(true)
        setChoice(readConsent())
        setReady(true)
      })
    return () => { active = false }
  }, [])

  const saveChoice = useCallback((nextChoice: ConsentChoice) => {
    const adsWereEnabled = !requiresConsent || choice === 'allowed'
    try {
      window.localStorage.setItem(consentKey, JSON.stringify({ choice: nextChoice, savedAt: Date.now() }))
    } catch {
      // The current-page choice still applies; a future visit will ask again.
    }
    setChoice(nextChoice)
    if (adsWereEnabled && nextChoice === 'denied') window.location.reload()
  }, [choice, requiresConsent])

  useEffect(() => {
    function syncConsent(event: StorageEvent) {
      if (event.key !== consentKey) return
      const nextChoice = readConsent()
      const adsWereEnabled = !requiresConsent || choice === 'allowed'
      if (adsWereEnabled && nextChoice !== 'allowed') window.location.reload()
      setChoice(nextChoice)
    }
    window.addEventListener('storage', syncConsent)
    return () => window.removeEventListener('storage', syncConsent)
  }, [choice, requiresConsent])

  return <ConsentContext.Provider value={{ ready, requiresConsent, choice, saveChoice }}>{children}</ConsentContext.Provider>
}
