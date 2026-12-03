import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  calculateEmi,
  formatRupees,
  getLoanSummary,
  parseNumber,
  validateLoanInputs,
} from './emi.js'

// Expected figures were computed independently with 50 digit decimal arithmetic.
const close = (actual, expected, tolerance = 1e-4) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} is not close to ${expected}`)

const valid = { amount: '500000', rate: '8.5', tenure: '5', tenureUnit: 'years' }

describe('calculateEmi', () => {
  it('matches the standard formula for reference loans', () => {
    const cases = [
      [100000, 10, 12, 8791.588723, 105499.064676, 5499.064676],
      [1000000, 8.5, 240, 8678.232334, 2082775.760077, 1082775.760077],
      [500000, 7.25, 60, 9959.680676, 597580.84058, 97580.84058],
      [2500000.5, 9.99, 150, 29245.415641, 4386812.346168, 1886811.846168],
    ]
    for (const [principal, rate, months, emi, total, interest] of cases) {
      const result = calculateEmi(principal, rate, months)
      close(result.monthlyEmi, emi)
      close(result.totalPayment, total, 1e-3)
      close(result.totalInterest, interest, 1e-3)
    }
  })

  it('splits the principal evenly at a zero interest rate', () => {
    const result = calculateEmi(120000, 0, 12)
    assert.equal(result.monthlyEmi, 10000)
    assert.equal(result.totalPayment, 120000)
    assert.equal(result.totalInterest, 0)
  })

  it('stays finite for very large loans', () => {
    const result = calculateEmi(10_000_000_000, 50, 480)
    assert.ok(Number.isFinite(result.monthlyEmi))
    close(result.monthlyEmi / 416666667.954859, 1, 1e-12)
  })
})

describe('parseNumber', () => {
  it('accepts Indian comma grouping and decimals', () => {
    assert.deepEqual(parseNumber('5,00,000'), { value: 500000 })
    assert.deepEqual(parseNumber('7.25'), { value: 7.25 })
  })

  it('flags empty, negative and malformed text', () => {
    assert.equal(parseNumber('').error, 'empty')
    assert.equal(parseNumber('   ').error, 'empty')
    assert.equal(parseNumber('-100').error, 'negative')
    for (const text of ['abc', '1e5', '1.2.3', '12abc', '.5', '5.', 'Infinity', 'NaN']) {
      assert.equal(parseNumber(text).error, 'invalid', text)
    }
  })
})

describe('validateLoanInputs', () => {
  const errorsFor = (overrides) => validateLoanInputs({ ...valid, ...overrides })

  it('accepts valid values, decimals and a zero rate', () => {
    assert.deepEqual(errorsFor({}), {})
    assert.deepEqual(errorsFor({ amount: '250000.75', rate: '0', tenure: '2.5' }), {})
    assert.deepEqual(errorsFor({ tenure: '18', tenureUnit: 'months' }), {})
  })

  it('rejects empty values', () => {
    const errors = errorsFor({ amount: '', rate: '', tenure: '' })
    assert.equal(errors.amount, 'Enter a loan amount.')
    assert.equal(errors.rate, 'Enter an annual interest rate.')
    assert.equal(errors.tenure, 'Enter the loan tenure.')
  })

  it('rejects a zero or negative loan amount', () => {
    assert.equal(errorsFor({ amount: '0' }).amount, 'Loan amount must be greater than zero.')
    assert.equal(errorsFor({ amount: '-5000' }).amount, 'Loan amount cannot be negative.')
    assert.equal(errorsFor({ amount: '0.5' }).amount, 'Loan amount must be at least ₹1.')
  })

  it('rejects amounts above the limit', () => {
    assert.match(errorsFor({ amount: '10000000001' }).amount, /cannot exceed/)
    assert.deepEqual(errorsFor({ amount: '10000000000' }), {})
  })

  it('rejects negative, malformed and unrealistic rates', () => {
    assert.equal(errorsFor({ rate: '-1' }).rate, 'Interest rate cannot be negative.')
    assert.equal(errorsFor({ rate: 'ten' }).rate, 'Enter the interest rate using numbers only.')
    assert.match(errorsFor({ rate: '50.01' }).rate, /cannot be more than 50%/)
  })

  it('rejects zero, negative, fractional month and oversized tenures', () => {
    assert.equal(errorsFor({ tenure: '0' }).tenure, 'Loan tenure must be greater than zero.')
    assert.equal(errorsFor({ tenure: '-3' }).tenure, 'Loan tenure cannot be negative.')
    assert.match(errorsFor({ tenure: '2.3' }).tenure, /whole months/)
    assert.match(errorsFor({ tenure: '12.5', tenureUnit: 'months' }).tenure, /whole number/)
    assert.match(errorsFor({ tenure: '41' }).tenure, /40 years/)
    assert.match(errorsFor({ tenure: '481', tenureUnit: 'months' }).tenure, /480 months/)
  })
})

describe('getLoanSummary', () => {
  it('returns no result while any field is invalid', () => {
    assert.equal(getLoanSummary({ ...valid, rate: '-2' }).result, null)
  })

  it('converts years to months before calculating', () => {
    const { result } = getLoanSummary({ ...valid, amount: '1,00,000', rate: '10', tenure: '1' })
    assert.equal(result.months, 12)
    close(result.monthlyEmi, 8791.588723)
  })
})

describe('formatRupees', () => {
  it('uses the rupee symbol and Indian digit grouping', () => {
    assert.equal(formatRupees(10000000), '₹1,00,00,000.00')
    assert.equal(formatRupees(8791.588723), '₹8,791.59')
    assert.equal(formatRupees(-0.000001), '₹0.00')
  })
})
