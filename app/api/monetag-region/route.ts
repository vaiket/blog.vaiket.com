import { headers } from 'next/headers'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const countriesRequiringPriorAdConsent = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
])
const indiaDpdpConsentStart = Date.UTC(2027, 4, 13)

export async function GET() {
  const requestHeaders = await headers()
  const cloudflareCountry = requestHeaders.get('cf-ray') ? requestHeaders.get('cf-ipcountry') : null
  const countryCode = (cloudflareCountry || requestHeaders.get('x-vercel-ip-country') || '').trim().toUpperCase()
  const hasKnownCountry = /^[A-Z]{2}$/.test(countryCode) && countryCode !== 'XX'
  const configuredCountries = (process.env.MONETAG_CONSENT_COUNTRIES || '')
    .split(',')
    .map(country => country.trim().toUpperCase())
    .filter(country => /^[A-Z]{2}$/.test(country))
  const indiaRequiresConsent = countryCode === 'IN' && Date.now() >= indiaDpdpConsentStart
  const requiresConsent = !hasKnownCountry || countriesRequiringPriorAdConsent.has(countryCode) || configuredCountries.includes(countryCode) || indiaRequiresConsent

  return NextResponse.json(
    { requiresConsent },
    { headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
  )
}
