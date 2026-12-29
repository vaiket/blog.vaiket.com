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
  const cloudflareToken = process.env.CLOUDFLARE_COUNTRY_HEADER_TOKEN
  const cloudflareTokenMatches = Boolean(
    cloudflareToken && requestHeaders.get('x-vaiket-cf-geo-token') === cloudflareToken,
  )
  const cloudflareCountry = cloudflareTokenMatches ? requestHeaders.get('cf-ipcountry') : null
  const isVercelRuntime = process.env.VERCEL === '1'
  const vercelCountry = isVercelRuntime ? requestHeaders.get('x-vercel-ip-country') : null
  const regionSource = cloudflareCountry ? 'cloudflare' : vercelCountry ? 'vercel' : 'unknown'
  const countryCode = (cloudflareCountry || vercelCountry || '').trim().toUpperCase()
  const hasKnownCountry = /^[A-Z]{2}$/.test(countryCode) && countryCode !== 'XX'
  const configuredCountries = (process.env.MONETAG_CONSENT_COUNTRIES || '')
    .split(',')
    .map(country => country.trim().toUpperCase())
    .filter(country => /^[A-Z]{2}$/.test(country))
  const countryRequiresConsent = countriesRequiringPriorAdConsent.has(countryCode)
  const configuredCountryRequiresConsent = configuredCountries.includes(countryCode)
  const indiaRequiresConsent = countryCode === 'IN' && Date.now() >= indiaDpdpConsentStart
  const requiresConsent = !hasKnownCountry || countryRequiresConsent || configuredCountryRequiresConsent || indiaRequiresConsent
  const consentReason = !hasKnownCountry
    ? 'unknown-region'
    : countryRequiresConsent
      ? 'regional-prior-consent'
      : configuredCountryRequiresConsent
        ? 'configured-prior-consent'
        : indiaRequiresConsent
          ? 'india-dpdp-commencement'
          : 'no-prior-consent-rule'

  return NextResponse.json(
    { requiresConsent, countryKnown: hasKnownCountry, regionSource, consentReason },
    { headers: { 'Cache-Control': 'private, no-store, max-age=0' } },
  )
}
