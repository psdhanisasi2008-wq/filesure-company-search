import Papa from 'papaparse'

export const COMPANY_FIELDS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
]

export function parseCompanies(csvText) {
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
  })

  const headers = parsed.meta.fields ?? []
  const missingFields = COMPANY_FIELDS.filter((field) => !headers.includes(field))
  if (missingFields.length) {
    throw new Error(`Company data is missing required columns: ${missingFields.join(', ')}`)
  }
  if (parsed.errors.length) {
    throw new Error(`Could not read company data: ${parsed.errors[0].message}`)
  }

  return parsed.data
    .filter((record) => COMPANY_FIELDS.some((field) => String(record[field] ?? '').trim()))
    .map((record) =>
      Object.fromEntries(
        COMPANY_FIELDS.map((field) => [field, String(record[field] ?? '')]),
      ),
    )
    .filter((record) => record.company_number.trim() && record.name.trim())
}

export async function loadCompanies(fetchImpl = fetch) {
  const response = await fetchImpl('/companies.csv')
  if (!response.ok) {
    throw new Error(`Company data request failed (${response.status}).`)
  }
  return parseCompanies(await response.text())
}
