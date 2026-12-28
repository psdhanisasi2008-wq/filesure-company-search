import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'
import { loadCompanies } from './data/companies.js'

vi.mock('./data/companies.js', () => ({ loadCompanies: vi.fn() }))

const records = [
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
]

describe('company search page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    loadCompanies.mockResolvedValue(records)
  })

  it('shows a real-data initial state and searchable records', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(await screen.findByText('Start with a company, name, or CIN')).toBeInTheDocument()
    expect(screen.getByText('2', { selector: '.total-number' })).toBeInTheDocument()
    await user.type(screen.getByRole('searchbox', { name: 'Search companies' }), 'Everline Fabrics')
    expect(await screen.findByText('U64234WB1998PTC181515')).toBeInTheDocument()
    expect(screen.getByText('Formerly')).toBeInTheDocument()
  })

  it('applies state and status filters, shows zero results, and clears all', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Start with a company, name, or CIN')
    await user.selectOptions(screen.getByLabelText('Filter by state'), 'West Bengal')
    await user.selectOptions(screen.getByLabelText('Filter by status'), 'Active')
    expect(await screen.findByText('U64234WB1998PTC181515')).toBeInTheDocument()
    await user.type(screen.getByRole('searchbox', { name: 'Search companies' }), 'not a company')
    expect(await screen.findByText('No companies found')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear search and filters' }))
    expect(await screen.findByText('Start with a company, name, or CIN')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter by state')).toHaveValue('')
    expect(screen.getByLabelText('Filter by status')).toHaveValue('')
  })

  it('offers an explicit retry when data loading fails', async () => {
    loadCompanies.mockRejectedValueOnce(new Error('Network unavailable'))
    render(<App />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Network unavailable')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(loadCompanies).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Start with a company, name, or CIN')).toBeInTheDocument()
  })
})
