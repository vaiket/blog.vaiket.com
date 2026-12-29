import MonetagAdScript from '../MonetagAdScript'

export const metadata = {
  title: 'Advertising privacy and choices | Vaiket Blog',
  description: 'How Monetag advertising is enabled on Vaiket Blog and how to change your ad consent choice.',
}

export default function AdvertisingPrivacyPage() {
  return <main className="advertising-privacy"><MonetagAdScript loadAds={false} />
    <p><a href="/">Vaiket Blog</a> · Advertising privacy</p>
    <h1>Advertising privacy and choices</h1>
    <p>Vaiket Blog loads the Monetag In-Page Push script on public blog pages. Where local rules require prior consent, the script stays off until you choose “Allow ads.” In other supported regions ads load automatically, and you can turn them off using “Ad privacy settings.” Your choice is saved in this browser for up to 180 days. India will require an affirmative choice from May 13, 2027 under the current staged commencement schedule for the Digital Personal Data Protection Act; this date may change if the Government changes the commencement schedule.</p>
    <h2>What the advertising service may process</h2>
    <p>When enabled, Monetag may receive technical and advertising information such as your IP address, browser and operating system details, page URL, referral source, and interactions with ads. Monetag’s policies describe its data handling and advertising cookies in more detail.</p>
    <ul>
      <li><a href="https://monetag.com/privacy/" target="_blank" rel="noreferrer">Monetag Privacy Policy</a></li>
      <li><a href="https://monetag.com/cookies-policy/" target="_blank" rel="noreferrer">Monetag Cookies Policy</a></li>
      <li><a href="https://monetag.com/es/opt-out/" target="_blank" rel="noreferrer">Monetag advertising opt-out</a></li>
    </ul>
    <p>Use the “Ad privacy settings” control at the bottom right of public blog pages to change your choice. A decision to decline prevents future page loads from requesting the ad script. Admin and API routes do not load Monetag ads.</p>
  </main>
}
