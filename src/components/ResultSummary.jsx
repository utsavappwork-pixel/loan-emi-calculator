import { formatRupees } from '../utils/emi.js'


function ResultSummary({ result }) {
  if (!result) {
    return (
      <section className="results results--empty" aria-labelledby="results-title" aria-live="polite">
        <h2 id="results-title" className="results__eyebrow">
          Your monthly EMI
        </h2>
        <p className="results__placeholder">
          Correct the highlighted details to see your EMI, total interest and total payment.
        </p>
      </section>
    )
  }

  const { principal, months, monthlyEmi, totalInterest, totalPayment } = result
  const principalShare = (principal / totalPayment) * 100
  const principalPercent = Math.round(principalShare)
  const interestPercent = 100 - principalPercent

  return (
    <section className="results" aria-labelledby="results-title" aria-live="polite">
      <h2 id="results-title" className="results__eyebrow">
        Your monthly EMI
      </h2>
      <p className="results__emi">{formatRupees(monthlyEmi)}</p>
      <p className="results__caption">
        Payable every month for {months} {months === 1 ? 'month' : 'months'}
      </p>

      <div
        className="results__bar"
        role="img"
        aria-label={`Principal is ${principalPercent}% and interest is ${interestPercent}% of the total payment`}
      >
        <span className="results__bar-principal" style={{ width: `${principalShare}%` }} />
      </div>
      <ul className="results__legend">
        <li>
          <span className="results__dot results__dot--principal" aria-hidden="true" />
          Principal {principalPercent}%
        </li>
        <li>
          <span className="results__dot results__dot--interest" aria-hidden="true" />
          Interest {interestPercent}%
        </li>
      </ul>

      <dl className="results__totals">
        <div className="results__total">
          <dt>Total interest payable</dt>
          <dd>{formatRupees(totalInterest)}</dd>
        </div>
        <div className="results__total">
          <dt>Total payment</dt>
          <dd>{formatRupees(totalPayment)}</dd>
          <dd className="results__note">Principal plus interest</dd>
        </div>
      </dl>

      <p className="results__principal">
        Loan amount <strong>{formatRupees(principal)}</strong>
      </p>
    </section>
  )
}

export default ResultSummary
