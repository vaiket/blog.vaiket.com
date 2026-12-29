'use client'

import { useEffect, useState } from 'react'
import { useMonetagConsent } from './MonetagConsent'

declare global {
  interface Window {
    __vaiketMonetagZone12595618Installed?: boolean
  }
}

const monetagSelector = 'script[data-zone="12595618"][src="https://nap5k.com/tag.min.js"]'

export default function MonetagAdScript({ loadAds = true }: { loadAds?: boolean }) {
  const { ready, requiresConsent, choice, saveChoice } = useMonetagConsent()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const mustAskFirst = loadAds && ready && requiresConsent && choice === null
  const canLoadAds = loadAds && ready && choice !== 'denied' && (!requiresConsent || choice === 'allowed')

  useEffect(() => {
    if (!canLoadAds) return

    const existingTag = document.querySelector<HTMLScriptElement>(monetagSelector)
    if (existingTag) {
      if (existingTag.parentElement !== document.head) document.head.appendChild(existingTag)
      window.__vaiketMonetagZone12595618Installed = true
      return
    }
    if (window.__vaiketMonetagZone12595618Installed) return

    const installer = document.createElement('script')
    installer.id = 'monetag-in-page-push-installer-12595618'
    installer.textContent = "(function(s){s.dataset.zone='12595618',s.src='https://nap5k.com/tag.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))"
    document.head.appendChild(installer)

    const monetagTag = document.querySelector<HTMLScriptElement>(monetagSelector)
    if (monetagTag && monetagTag.parentElement !== document.head) document.head.appendChild(monetagTag)
    window.__vaiketMonetagZone12595618Installed = true
  }, [canLoadAds])

  return <>
    {ready && (mustAskFirst || settingsOpen) && <section className="ad-consent-panel" role="dialog" aria-modal="false" aria-labelledby="ad-consent-title">
      <h2 id="ad-consent-title">{mustAskFirst ? 'Advertising privacy choice' : 'Advertising settings'}</h2>
      <p>{mustAskFirst
        ? <>Vaiket can load Monetag advertising on public blog pages if you allow it. Monetag may use cookies and browser or page information to deliver and measure ads. Read our <a href="/advertising-privacy">advertising privacy notice</a> and Monetag’s <a href="https://monetag.com/privacy/" target="_blank" rel="noreferrer">privacy policy</a>.</>
        : <>Ads {choice === 'denied' ? 'are currently off' : 'load automatically in your region unless you turn them off'}. You can change this choice here. Read our <a href="/advertising-privacy">advertising privacy notice</a>.</>}</p>
      <div className="ad-consent-actions">
        <button className="ad-allow-button" type="button" onClick={() => { saveChoice('allowed'); setSettingsOpen(false) }}>{mustAskFirst ? 'Allow ads' : 'Keep ads on'}</button>
        <button className="ad-deny-button" type="button" onClick={() => { saveChoice('denied'); setSettingsOpen(false) }}>{mustAskFirst ? 'Decline' : 'Turn ads off'}</button>
      </div>
    </section>}
    {ready && !mustAskFirst && !settingsOpen && <button className="ad-settings-button" type="button" onClick={() => setSettingsOpen(true)}>Ad privacy settings</button>}
  </>
}
