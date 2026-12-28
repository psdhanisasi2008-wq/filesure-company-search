import Fuse from 'fuse.js'

export function normalizeText(value = '') {
  return String(value).trim().toLocaleLowerCase().replace(/\s+/g, ' ')
}

export function normalizeCompanyNumber(value = '') {
  return String(value).toLocaleUpperCase().replace(/[^A-Z0-9]/g, '')
}

function compareNames(left, right) {
  return left.name.localeCompare(right.name) || left.company_number.localeCompare(right.company_number)
}

function getNameMatchTier(company, query) {
  const currentName = normalizeText(company.name)
  const oldName = normalizeText(company.old_name)
  if (currentName === query || oldName === query) return 0

  const terms = query.split(' ').filter(Boolean)
  if (
    currentName.includes(query) ||
    oldName.includes(query) ||
    terms.every((term) => currentName.includes(term) || oldName.includes(term))
  ) {
    return 1
  }
  return null
}

export function searchCompanies(companies, {
  query = '',
  state = '',
  status = '',
  sortBy = 'relevance',
  sortDirection = 'asc',
} = {}) {
  const normalizedQuery = normalizeText(query)
  const normalizedNumberQuery = normalizeCompanyNumber(query)
  const hasNumberQuery = /\d/.test(normalizedNumberQuery)
  const filtered = companies.filter(
    (company) =>
      (!state || company.state === state) &&
      (!status || company.status === status),
  )

  if (!normalizedQuery) {
    return sortCompanies(filtered, sortBy === 'relevance' ? 'name' : sortBy, sortDirection)
  }

  const exactNumberMatches = []
  const partialNumberMatches = []
  const exactNameMatches = []
  const partialNameMatches = []
  const fuzzyCandidates = []

  for (const company of filtered) {
    const companyNumber = normalizeCompanyNumber(company.company_number)
    if (normalizedNumberQuery && companyNumber === normalizedNumberQuery) {
      exactNumberMatches.push(company)
      continue
    }
    if (normalizedNumberQuery && normalizedNumberQuery.length >= 4 && companyNumber.includes(normalizedNumberQuery)) {
      partialNumberMatches.push(company)
      continue
    }

    const tier = getNameMatchTier(company, normalizedQuery)
    if (tier === 0) exactNameMatches.push(company)
    else if (tier === 1) partialNameMatches.push(company)
    else if (!hasNumberQuery) fuzzyCandidates.push(company)
  }

  const fuse = new Fuse(fuzzyCandidates, {
    keys: [
      { name: 'name', weight: 0.68 },
      { name: 'old_name', weight: 0.32 },
    ],
    threshold: 0.3,
    ignoreLocation: true,
    minMatchCharLength: 2,
    shouldSort: true,
  })
  let fuzzyMatches = []
  if (!hasNumberQuery && normalizedQuery.split(' ').every((term) => term.length >= 2)) {
    const tokenResults = normalizedQuery.split(' ').map((term) =>
      new Map(fuse.search(term).map(({ item, score = 1 }) => [item.company_number, { item, score }])),
    )
    if (tokenResults.length) {
      fuzzyMatches = [...tokenResults[0].keys()]
        .filter((companyNumber) => tokenResults.every((matches) => matches.has(companyNumber)))
        .map((companyNumber) => {
          const matches = tokenResults.map((byCompany) => byCompany.get(companyNumber))
          return {
            company: matches[0].item,
            score: matches.reduce((total, match) => total + match.score, 0) / matches.length,
          }
        })
        .sort((left, right) => left.score - right.score)
        .map(({ company }) => company)
    }
  }

  const ranked = [
    ...exactNumberMatches,
    ...exactNameMatches,
    ...partialNumberMatches,
    ...partialNameMatches,
    ...fuzzyMatches,
  ]
  const seen = new Set()
  const unique = ranked.filter((company) => {
    if (seen.has(company.company_number)) return false
    seen.add(company.company_number)
    return true
  })

  if (sortBy === 'relevance' || !sortBy) return unique
  const tierByNumber = new Map()
  const tierGroups = [
    exactNumberMatches,
    exactNameMatches,
    partialNumberMatches,
    partialNameMatches,
    fuzzyMatches,
  ]
  tierGroups.forEach((group, tier) => {
    group.forEach((company) => tierByNumber.set(company.company_number, tier))
  })

  return unique.sort((left, right) => {
    const tierDifference = (tierByNumber.get(left.company_number) ?? 5) -
      (tierByNumber.get(right.company_number) ?? 5)
    if (tierDifference) return tierDifference
    const sorted = compareBy(left, right, sortBy)
    return sortDirection === 'desc' ? -sorted : sorted
  })
}

function sortCompanies(companies, sortBy, direction) {
  return [...companies].sort((left, right) => {
    const result = compareBy(left, right, sortBy)
    return direction === 'desc' ? -result : result
  })
}

function compareBy(left, right, sortBy) {
  if (sortBy === 'incorporated') {
    return left.incorporated.localeCompare(right.incorporated) || compareNames(left, right)
  }
  return compareNames(left, right)
}
