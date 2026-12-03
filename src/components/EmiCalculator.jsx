import { useMemo, useState } from 'react'
import { getLoanSummary, parseNumber } from '../utils/emi.js'
import InputField from './InputField.jsx'
import ResultSummary from './ResultSummary.jsx'

const DEFAULT_INPUTS = {
  amount: '1000000',
  rate: '8.5',
  tenure: '20',
  tenureUnit: 'years',
}

const compactRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 0,
})

const SLIDERS = {
  amount: { min: 10000, max: 20000000, step: 10000, formatValue: (v) => compactRupees.format(v) },
  rate: { min: 0, max: 30, step: 0.05, formatValue: (v) => `${v}%` },
  years: { min: 1, max: 30, step: 1, formatValue: (v) => `${v} ${v === 1 ? 'year' : 'years'}` },
  months: { min: 1, max: 360, step: 1, formatValue: (v) => `${v} ${v === 1 ? 'month' : 'months'}` },
}

const TENURE_UNITS = [
  { value: 'years', label: 'Years' },
  { value: 'months', label: 'Months' },
]

function convertTenure(rawTenure, fromUnit, toUnit) {
  const { value, error } = parseNumber(rawTenure)
  if (error || fromUnit === toUnit) return rawTenure

  const converted = toUnit === 'months' ? value * 12 : value / 12
  return String(Number(converted.toFixed(4)))
}

function EmiCalculator() {
  const [inputs, setInputs] = useState(DEFAULT_INPUTS)
  const { errors, result } = useMemo(() => getLoanSummary(inputs), [inputs])

  const updateField = (field) => (value) => setInputs((current) => ({ ...current, [field]: value }))

  const changeTenureUnit = (unit) =>
    setInputs((current) => ({
      ...current,
      tenure: convertTenure(current.tenure, current.tenureUnit, unit),
      tenureUnit: unit,
    }))

  return (
    <div className="calculator">
      <form className="calculator__form" onSubmit={(event) => event.preventDefault()} noValidate>
        <div className="calculator__heading">
          <h2 className="calculator__title">Loan details</h2>
          <button
            type="button"
            className="button button--outline"
            onClick={() => setInputs(DEFAULT_INPUTS)}
          >
            Reset
          </button>
        </div>

        <InputField
          id="loan-amount"
          label="Loan amount"
          prefix="₹"
          value={inputs.amount}
          onChange={updateField('amount')}
          error={errors.amount}
          slider={SLIDERS.amount}
        />

        <InputField
          id="interest-rate"
          label="Annual interest rate"
          suffix="%"
          value={inputs.rate}
          onChange={updateField('rate')}
          error={errors.rate}
          slider={SLIDERS.rate}
        />

        <InputField
          id="loan-tenure"
          label="Loan tenure"
          suffix={inputs.tenureUnit === 'years' ? 'years' : 'months'}
          value={inputs.tenure}
          onChange={updateField('tenure')}
          error={errors.tenure}
          slider={SLIDERS[inputs.tenureUnit]}
        >
          <div className="segmented" role="group" aria-label="Tenure unit">
            {TENURE_UNITS.map((unit) => (
              <button
                key={unit.value}
                type="button"
                className="segmented__option"
                aria-pressed={inputs.tenureUnit === unit.value}
                onClick={() => changeTenureUnit(unit.value)}
              >
                {unit.label}
              </button>
            ))}
          </div>
        </InputField>
      </form>

      <ResultSummary result={result} />
    </div>
  )
}

export default EmiCalculator
