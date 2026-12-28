import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownAZ,
  ArrowDownUp,
  ArrowUp,
  BriefcaseBusiness,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FileSearch,
  FilterX,
  LoaderCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import CompanyCard from './components/CompanyCard.jsx'
import { loadCompanies } from './data/companies.js'
import { searchCompanies } from './search/companies.js'

const PAGE_SIZE = 10

export default function App() {
  const [companies, setCompanies] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortBy, setSortBy] = useState('relevance')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)

  async function fetchCompanies() {
    setLoadState('loading')
    setLoadError('')
    try {
      const records = await loadCompanies()
      setCompanies(records)
      setLoadState('loaded')
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Company data could not be loaded.')
      setLoadState('error')
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const states = useMemo(() => [...new Set(companies.map(({ state }) => state))].sort(), [companies])
  const statuses = useMemo(() => [...new Set(companies.map(({ status }) => status))].sort(), [companies])
  const hasFilters = Boolean(stateFilter || statusFilter)
  const hasSearch = Boolean(query.trim())
  const hasCriteria = hasSearch || hasFilters
  const results = useMemo(
    () => searchCompanies(companies, {
      query,
      state: stateFilter,
      status: statusFilter,
      sortBy,
      sortDirection,
    }),
    [companies, query, stateFilter, statusFilter, sortBy, sortDirection],
  )
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  const visibleResults = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const examples = useMemo(() => {
    const currentName = companies[0]?.name
    const oldName = companies.find(({ old_name }) => old_name)?.old_name
    const number = companies[0]?.company_number
    return [currentName, oldName, number].filter(Boolean)
  }, [companies])

  useEffect(() => setPage(1), [query, stateFilter, statusFilter, sortBy, sortDirection])

  function clearAll() {
    setQuery('')
    setStateFilter('')
    setStatusFilter('')
    setSortBy('relevance')
    setSortDirection('asc')
    setPage(1)
  }

  function changeSort(value) {
    if (sortBy === value) setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')
    else {
      setSortBy(value)
      setSortDirection('asc')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="FileSure home">
          <span className="wordmark-symbol" aria-hidden="true"><ShieldCheck size={19} strokeWidth={2.2} /></span>
          <span>File<span>Sure</span></span>
        </a>
        <div className="topbar-context"><BriefcaseBusiness size={15} aria-hidden="true" /> Company directory</div>
        <span className="sample-chip">Sample data</span>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> COMPANY SEARCH</div>
            <h1 id="page-title">Find any Indian company<span>.</span></h1>
            <p>Search by company name, former name, or company identification number.</p>
          </div>
          {loadState === 'loaded' && (
            <div className="directory-total" aria-label={`${companies.length} sample company records`}>
              <span className="total-number">{companies.length.toLocaleString('en-IN')}</span>
              <span className="total-label">sample company records</span>
            </div>
          )}
          <div className="search-panel">
            <label htmlFor="company-search">Search companies</label>
            <div className="search-input-wrap">
              <Search size={20} aria-hidden="true" />
              <input
                id="company-search"
                type="search"
                value={query}
                maxLength={200}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try a company name, former name, or CIN"
                autoComplete="off"
                aria-describedby="search-help"
                disabled={loadState !== 'loaded'}
              />
              {query && (
                <button className="clear-search" type="button" aria-label="Clear search text" onClick={() => setQuery('')}>
                  <X size={17} />
                </button>
              )}
            </div>
            <p id="search-help" className="search-hint">Spelling doesn’t need to be exact. Search supports partial matches too.</p>
          </div>
        </section>

        <section className="directory" aria-label="Company search results">
          <div className="directory-heading">
            <div>
              <div className="section-kicker">DIRECTORY</div>
              <h2>{hasCriteria ? 'Search results' : 'Explore the directory'}</h2>
            </div>
            {loadState === 'loaded' && hasCriteria && (
              <div className="results-count" aria-live="polite">
                <strong>{results.length.toLocaleString('en-IN')}</strong> {results.length === 1 ? 'company' : 'companies'} found
              </div>
            )}
          </div>

          <div className="control-bar">
            <div className="filters" aria-label="Company filters">
              <label className="filter-control">
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span className="sr-only">Filter by state</span>
                <select value={stateFilter} onChange={(event) => setStateFilter(event.target.value)} disabled={loadState !== 'loaded'}>
                  <option value="">All states</option>
                  {states.map((state) => <option key={state} value={state}>{state}</option>)}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>
              <label className="filter-control">
                <span className="sr-only">Filter by status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} disabled={loadState !== 'loaded'}>
                  <option value="">All statuses</option>
                  {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>
              {hasFilters && (
                <button className="reset-filters" type="button" onClick={clearAll}>
                  <FilterX size={15} /> Clear all
                </button>
              )}
            </div>
            <div className="sort-controls">
              <span>Sort by</span>
              <button
                className={`sort-button ${sortBy === 'name' ? 'selected' : ''}`}
                type="button"
                onClick={() => changeSort('name')}
                aria-label={`Sort by company name, ${sortBy === 'name' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'ascending'}`}
              >
                <ArrowDownAZ size={15} /> Name {sortBy === 'name' && (sortDirection === 'asc' ? <ArrowUp size={13} /> : <ArrowDownUp size={13} />)}
              </button>
              <button
                className={`sort-button ${sortBy === 'incorporated' ? 'selected' : ''}`}
                type="button"
                onClick={() => changeSort('incorporated')}
                aria-label={`Sort by incorporation date, ${sortBy === 'incorporated' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'ascending'}`}
              >
                <ArrowDownUp size={14} /> Date {sortBy === 'incorporated' && (sortDirection === 'asc' ? <ArrowUp size={13} /> : <ArrowDownUp size={13} />)}
              </button>
            </div>
          </div>

          {loadState === 'loading' && (
            <div className="loading-state" role="status">
              <LoaderCircle size={23} className="spin" />
              <span>Loading company directory…</span>
            </div>
          )}
          {loadState === 'error' && (
            <div className="error-state" role="alert">
              <div className="empty-icon"><FileSearch size={23} /></div>
              <h3>We couldn’t load the company directory</h3>
              <p>{loadError}</p>
              <button className="primary-button" type="button" onClick={fetchCompanies}><RotateCcw size={15} /> Try again</button>
            </div>
          )}
          {loadState === 'loaded' && !hasCriteria && (
            <div className="welcome-state">
              <div className="welcome-icon"><FileSearch size={22} /></div>
              <h3>Start with a company, name, or CIN</h3>
              <p>This sample directory includes {companies.length.toLocaleString('en-IN')} records. Try an example:</p>
              <div className="example-searches">
                {examples.map((example) => (
                  <button type="button" key={example} onClick={() => setQuery(example)}>{example}<ChevronRight size={14} /></button>
                ))}
              </div>
              <span className="sample-disclaimer"><CircleHelp size={13} /> Sample dataset for search demonstration</span>
            </div>
          )}
          {loadState === 'loaded' && hasCriteria && results.length === 0 && (
            <div className="empty-state" role="status">
              <div className="empty-icon"><FileSearch size={23} /></div>
              <h3>No companies found</h3>
              <p>Try checking the spelling, searching a former name, or using a shorter term. You can also clear filters.</p>
              <button className="text-button" type="button" onClick={clearAll}>Clear search and filters <RotateCcw size={14} /></button>
            </div>
          )}
          {loadState === 'loaded' && hasCriteria && results.length > 0 && (
            <>
              {(hasSearch || hasFilters) && (
                <div className="active-summary" aria-label="Active search and filters">
                  {hasSearch && <span className="active-chip">“{query.trim()}” <button type="button" aria-label="Remove search term" onClick={() => setQuery('')}><X size={12} /></button></span>}
                  {stateFilter && <span className="active-chip">{stateFilter} <button type="button" aria-label="Remove state filter" onClick={() => setStateFilter('')}><X size={12} /></button></span>}
                  {statusFilter && <span className="active-chip">{statusFilter} <button type="button" aria-label="Remove status filter" onClick={() => setStatusFilter('')}><X size={12} /></button></span>}
                  {hasFilters && <button className="clear-inline" type="button" onClick={clearAll}>Clear all</button>}
                </div>
              )}
              <div className="result-list">
                {visibleResults.map((company) => (
                  <CompanyCard key={company.company_number} company={company} query={query} />
                ))}
              </div>
              {results.length > PAGE_SIZE && (
                <nav className="pagination" aria-label="Result pages">
                  <span>Showing {((page - 1) * PAGE_SIZE + 1).toLocaleString('en-IN')}–{Math.min(page * PAGE_SIZE, results.length).toLocaleString('en-IN')} of {results.length.toLocaleString('en-IN')}</span>
                  <div className="page-buttons">
                    <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={17} /></button>
                    <span>Page {page} of {totalPages}</span>
                    <button type="button" aria-label="Next page" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)}><ChevronRight size={17} /></button>
                  </div>
                </nav>
              )}
            </>
          )}
          {loadState === 'loaded' && !hasCriteria && (
            <div className="directory-footnote"><span><ShieldCheck size={14} /> Data shown is a sample dataset</span><button type="button" onClick={clearAll}>Reset <RotateCcw size={13} /></button></div>
          )}
        </section>
      </main>
      <footer className="footer">
        <span>FileSure <span className="footer-dot">·</span> Company search</span>
        <span>Sample dataset — not official MCA data</span>
      </footer>
    </div>
  )
}
