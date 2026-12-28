import { Building2, CalendarDays, MapPin, Wallet } from 'lucide-react'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function Highlight({ text, query }) {
  if (!query.trim()) return text
  const terms = query.trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return text
  const expression = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'ig')
  return String(text).split(expression).map((part, index) =>
    terms.some((term) => part.toLocaleLowerCase() === term.toLocaleLowerCase())
      ? <mark key={`${part}-${index}`}>{part}</mark>
      : part,
  )
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function formatCapital(value) {
  const amount = Number(String(value).replace(/,/g, ''))
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : value
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

export default function CompanyCard({ company, query }) {
  const statusClass = company.status.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-')

  return (
    <article className="company-card">
      <div className="company-main">
        <div className="company-icon" aria-hidden="true"><Building2 size={19} /></div>
        <div className="company-identity">
          <h3><Highlight text={company.name} query={query} /></h3>
          <p className="company-number">{company.company_number}</p>
          {company.old_name.trim() && (
            <p className="old-name">
              <span>Formerly</span> <Highlight text={company.old_name} query={query} />
            </p>
          )}
        </div>
        <span className={`status-badge status-${statusClass}`}>{company.status}</span>
      </div>
      <div className="company-facts">
        <div className="company-fact"><MapPin size={15} aria-hidden="true" /><span>{company.state}</span></div>
        <div className="company-fact"><CalendarDays size={15} aria-hidden="true" /><span>Since {formatDate(company.incorporated)}</span></div>
        <div className="company-fact"><Wallet size={15} aria-hidden="true" /><span>{formatCapital(company.paid_up_capital_inr)} paid-up</span></div>
      </div>
    </article>
  )
}
