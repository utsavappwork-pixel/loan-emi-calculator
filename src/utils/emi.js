export const LIMITS = {
  amount: { min: 1, max: 10_000_000_000 },
  rate: { min: 0, max: 50 },
  tenureYears: { min: 1 / 12, max: 40 },
  tenureMonths: { min: 1, max: 480 },
}

const NUMBER_PATTERN = /^\d+(\.\d+)?$/
const NEGATIVE_PATTERN = /^-\s*\d/

/**
 * Turns user text such as "5,00,000" into a number.
 * Returns { value } on success or { error } describing what is wrong.
 */
export function parseNumber(rawValue) {
  const text = String(rawValue ?? '').replace(/[,\s]/g, '')

  if (text === '') return { error: 'empty' }
  if (NEGATIVE_PATTERN.test(text)) return { error: 'negative' }
  if (!NUMBER_PATTERN.test(text)) return { error: 'invalid' }

  return { value: Number(text) }
}

const formatLimit = (value) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value)

function validateAmount(rawValue) {
  const { value, error } = parseNumber(rawValue)

  if (error === 'empty') return 'Enter a loan amount.'
  if (error === 'negative') return 'Loan amount cannot be negative.'
  if (error) return 'Enter the loan amount using numbers only.'
  if (value === 0) return 'Loan amount must be greater than zero.'
  if (value < LIMITS.amount.min) return 'Loan amount must be at least ₹1.'
  if (value > LIMITS.amount.max) {
    return `Loan amount cannot exceed ₹${formatLimit(LIMITS.amount.max)}.`
  }
  return null
}

function validateRate(rawValue) {
  const { value, error } = parseNumber(rawValue)

  if (error === 'empty') return 'Enter an annual interest rate.'
  if (error === 'negative') return 'Interest rate cannot be negative.'
  if (error) return 'Enter the interest rate using numbers only.'
  if (value > LIMITS.rate.max) {
    return `Interest rate cannot be more than ${LIMITS.rate.max}% a year.`
  }
  return null
}

function validateTenure(rawValue, unit) {
  const { value, error } = parseNumber(rawValue)
  const unitLabel = unit === 'years' ? 'years' : 'months'

  if (error === 'empty') return 'Enter the loan tenure.'
  if (error === 'negative') return 'Loan tenure cannot be negative.'
  if (error) return `Enter the tenure in ${unitLabel} using numbers only.`
  if (value === 0) return 'Loan tenure must be greater than zero.'

  if (unit === 'months') {
    if (!Number.isInteger(value)) return 'Tenure in months must be a whole number.'
    if (value > LIMITS.tenureMonths.max) {
      return `Tenure cannot be more than ${LIMITS.tenureMonths.max} months.`
    }
    return null
  }

  if (value > LIMITS.tenureYears.max) {
    return `Tenure cannot be more than ${LIMITS.tenureYears.max} years.`
  }
  // A small tolerance lets values converted from months, such as 0.5833 years, still count.
  if (Math.abs(value * 12 - Math.round(value * 12)) > 0.01) {
    return 'Use a tenure that works out to whole months, such as 2.5 years.'
  }
  return null
}

/**
 * Validates the raw form values.
 * Returns an object of field errors; an empty object means every field is valid.
 */
export function validateLoanInputs({ amount, rate, tenure, tenureUnit }) {
  const errors = {}
  const amountError = validateAmount(amount)
  const rateError = validateRate(rate)
  const tenureError = validateTenure(tenure, tenureUnit)

  if (amountError) errors.amount = amountError
  if (rateError) errors.rate = rateError
  if (tenureError) errors.tenure = tenureError
  return errors
}

export function toMonths(tenure, unit) {
  return unit === 'years' ? Math.round(tenure * 12) : tenure
}

/**
 * Standard reducing balance EMI:
 * EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), with r the monthly rate and n the months.
 * At a 0% rate the EMI is simply P / n.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const monthlyRate = annualRatePercent / 12 / 100

  const monthlyEmi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * (1 + monthlyRate) ** months) /
        ((1 + monthlyRate) ** months - 1)

  const totalPayment = monthlyEmi * months
  const totalInterest = totalPayment - principal

  return { monthlyEmi, totalInterest, totalPayment }
}

/**
 * Validates and calculates in one step.
 * Returns { errors, result } where result is null whenever any field is invalid.
 */
export function getLoanSummary(inputs) {
  const errors = validateLoanInputs(inputs)
  if (Object.keys(errors).length > 0) return { errors, result: null }

  const principal = parseNumber(inputs.amount).value
  const rate = parseNumber(inputs.rate).value
  const months = toMonths(parseNumber(inputs.tenure).value, inputs.tenureUnit)

  return {
    errors,
    result: { principal, months, ...calculateEmi(principal, rate, months) },
  }
}

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatRupees(value) {
  // Round to paise first so tiny floating point remainders never show as ₹-0.00.
  const rounded = Math.round(value * 100) / 100
  return rupeeFormatter.format(Object.is(rounded, -0) ? 0 : rounded)
}
