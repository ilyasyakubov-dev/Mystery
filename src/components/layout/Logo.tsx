import { Link } from 'react-router-dom'
import { Fingerprint } from 'lucide-react'
export const Logo = () => (
  <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-[0.2em]"><Fingerprint className="text-accent" />MYSTERY</Link>
)
