import MonetagConsent from './MonetagConsent'
import './consent.css'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <MonetagConsent>{children}</MonetagConsent>
}
