import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { loadCompanies, parseCompanies } from './companies.js'
import { searchCompanies } from '../search/companies.js'

const header = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr'

describe('company data loading', () => {
  it('parses CSV fields and preserves blank former names as empty strings', () => {
    const records = parseCompanies(`${header}\nU12345DL2020PLC123456,Example Limited,,Delhi,2020-01-02,Active,100000`)
    expect(records).toEqual([{
      company_number: 'U12345DL2020PLC123456',
      name: 'Example Limited',
      old_name: '',
      state: 'Delhi',
      incorporated: '2020-01-02',
      status: 'Active',
      paid_up_capital_inr: '100000',
    }])
  })

  it('preserves non-empty source field values without trimming them', () => {
    const records = parseCompanies(`${header}\nU12345DL2020PLC123456,"  Example Limited  ","  Legacy Name  ",Delhi,2020-01-02,Active,100000`)
    expect(records[0].name).toBe('  Example Limited  ')
    expect(records[0].old_name).toBe('  Legacy Name  ')
  })

  it('rejects missing required columns and malformed CSV rows', () => {
    expect(() => parseCompanies('company_number,name\nU123,Example'))
      .toThrow('missing required columns')
    expect(() => parseCompanies(`${header}\nU123,Too,Many,CSV,Fields,Active,1,extra`))
      .toThrow('Could not read company data')
  })

  it('loads the public CSV and reports an HTTP failure', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `${header}\nU12345DL2020PLC123456,Example Limited,,Delhi,2020-01-02,Active,100000`,
    })
    expect(await loadCompanies(fetchImpl)).toHaveLength(1)
    expect(fetchImpl).toHaveBeenCalledWith('/companies.csv')
    await expect(loadCompanies(vi.fn().mockResolvedValue({ ok: false, status: 404 })))
      .rejects.toThrow('request failed (404)')
  })

  it('searches the supplied 600-row CSV using a real typo and former name', async () => {
    const csv = await readFile(join(process.cwd(), 'public', 'companies.csv'), 'utf8')
    const records = parseCompanies(csv)
    expect(records).toHaveLength(600)
    expect(searchCompanies(records, { query: 'Chandkia Textiles' })
      .map(({ company_number }) => company_number)).toContain('U63241UP2023PTC100000')
    expect(searchCompanies(records, { query: 'Everline Foods' })
      .map(({ company_number }) => company_number)).toEqual(['U91543WB1991PTC100411'])
  })
})
