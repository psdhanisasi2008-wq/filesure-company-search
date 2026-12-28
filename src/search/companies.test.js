import { describe, expect, it } from 'vitest'
import { searchCompanies } from './companies.js'

const companies = [
  {
    company_number: 'U63241UP2023PTC100000',
    name: 'Chandika Textiles Private Limited',
    old_name: '',
    state: 'Uttar Pradesh',
    incorporated: '2023-07-22',
    status: 'Strike Off',
    paid_up_capital_inr: '14200000',
  },
  {
    company_number: 'U64234WB1998PTC181515',
    name: 'Chandika Textiles Private Limited',
    old_name: 'Everline Fabrics Pvt Ltd',
    state: 'West Bengal',
    incorporated: '1998-01-04',
    status: 'Active',
    paid_up_capital_inr: '2000000',
  },
  {
    company_number: 'U91543WB1991PTC100411',
    name: 'Quillon Agro India Private Limited',
    old_name: 'Harbourly Foods Private Limited',
    state: 'West Bengal',
    incorporated: '1991-10-04',
    status: 'Active',
    paid_up_capital_inr: '6500000',
  },
  {
    company_number: 'U16488TG1997PTC100685',
    name: 'Manthan Logistics Private Limited',
    old_name: '',
    state: 'Telangana',
    incorporated: '1997-10-23',
    status: 'Under Liquidation',
    paid_up_capital_inr: '3000000',
  },
]

describe('searchCompanies', () => {
  it('finds an exact company name independent of case and extra spaces', () => {
    const results = searchCompanies(companies, { query: '  CHANDIKA   TEXTILES PRIVATE LIMITED ' })
    expect(results).toHaveLength(2)
    expect(results.map(({ company_number }) => company_number)).toEqual([
      'U63241UP2023PTC100000',
      'U64234WB1998PTC181515',
    ])
  })

  it('finds a misspelled company name with a bounded fuzzy match', () => {
    expect(searchCompanies(companies, { query: 'Chandkia Textiles' })
      .map(({ company_number }) => company_number))
      .toEqual(['U63241UP2023PTC100000', 'U64234WB1998PTC181515'])
  })

  it('searches old names and does not require an old name', () => {
    expect(searchCompanies(companies, { query: 'Harbourly Foods' }).map(({ company_number }) => company_number))
      .toEqual(['U91543WB1991PTC100411'])
    expect(searchCompanies(companies, { query: 'Manthan Logistics' })).toHaveLength(1)
  })

  it('ranks an exact company number ahead of name and substring matches', () => {
    const results = searchCompanies(companies, { query: ' U64234-WB-1998-PTC-181515 ' })
    expect(results.map(({ company_number }) => company_number)).toEqual(['U64234WB1998PTC181515'])
  })

  it('supports partial company numbers without fuzzy name fallbacks', () => {
    expect(searchCompanies(companies, { query: 'WB1998' }).map(({ company_number }) => company_number))
      .toEqual(['U64234WB1998PTC181515'])
    expect(searchCompanies(companies, { query: 'WB9999' })).toEqual([])
  })

  it('ranks an exact name before another company’s partial CIN match', () => {
    const records = [
      { ...companies[0], company_number: 'U11111DL2020PLC111111', name: 'WB1998' },
      companies[1],
    ]
    expect(searchCompanies(records, { query: 'WB1998' }).map(({ name }) => name))
      .toEqual(['WB1998', 'Chandika Textiles Private Limited'])
  })

  it('applies state and status filters together', () => {
    expect(searchCompanies(companies, { state: 'West Bengal', status: 'Active' }).map(({ company_number }) => company_number))
      .toEqual(['U64234WB1998PTC181515', 'U91543WB1991PTC100411'])
  })

  it('combines a name query with the selected filters', () => {
    expect(searchCompanies(companies, {
      query: 'Chandika',
      state: 'West Bengal',
      status: 'Active',
    }).map(({ company_number }) => company_number)).toEqual(['U64234WB1998PTC181515'])
  })

  it('returns no matches rather than unrelated fuzzy results', () => {
    expect(searchCompanies(companies, { query: 'zzzzzz unrelated corporation' })).toEqual([])
  })

  it('sorts an empty-query filtered directory by name or incorporation date', () => {
    expect(searchCompanies(companies, { sortBy: 'name' }).map(({ name }) => name)).toEqual([
      'Chandika Textiles Private Limited',
      'Chandika Textiles Private Limited',
      'Manthan Logistics Private Limited',
      'Quillon Agro India Private Limited',
    ])
    expect(searchCompanies(companies, { sortBy: 'incorporated', sortDirection: 'desc' })[0].incorporated)
      .toBe('2023-07-22')
  })

  it('returns each company number once', () => {
    const records = [...companies, companies[0]]
    expect(searchCompanies(records, { query: 'Chandika' }).map(({ company_number }) => company_number))
      .toEqual(['U63241UP2023PTC100000', 'U64234WB1998PTC181515'])
  })
})
