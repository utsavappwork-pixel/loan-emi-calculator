import './App.css'
import EmiCalculator from './components/EmiCalculator.jsx'

function App() {
  return (
    <>
      <header className="hero">
        <div className="container">
          <p className="hero__eyebrow">Financial calculators</p>
          <h1 className="hero__title">Loan EMI Calculator</h1>
          <p className="hero__lead">
            Enter your loan amount, interest rate and tenure to see your monthly EMI, the total
            interest you will pay and the total amount you will repay.
          </p>
        </div>
      </header>

      <main className="container main">
        <EmiCalculator />
        <p className="disclaimer">
          Figures use the standard reducing balance EMI formula and are for planning only. Your
          lender&apos;s final EMI may differ slightly because of processing fees, insurance or
          rounding.
        </p>
      </main>
    </>
  )
}

export default App
