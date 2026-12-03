`# Loan EMI Calculator

A responsive loan EMI calculator for Credit Samadhaan, built with React and Vite. Enter a loan amount, an annual interest rate and a tenure, and the page shows the monthly EMI, the total interest payable and the total payment. The results update as you type.

The visual design follows creditsamadhaan.com: its brand blue and accent green palette, Poppins headings with Open Sans body text, rounded cards and inputs, pill shaped buttons and the gradient page header used on the site's own calculator pages.

## Features

1. Loan amount in Indian Rupees, annual interest rate in percent and loan tenure in years or months.
2. Each input pairs a text field with a slider, so values can be typed exactly or picked quickly.
3. Monthly EMI shown prominently, with total interest payable and total payment shown separately.
4. A principal and interest breakdown bar.
5. Indian currency formatting with the ₹ symbol and lakh and crore digit grouping, for example ₹10,00,000.00.
6. Validation with clear messages for empty values, zero or negative amounts, negative or out of range interest rates, zero or negative tenure, text that is not a number, and amounts above ₹1,000 crore.
7. Decimal values are supported. A tenure in years must work out to whole months (2.5 years is 30 months).
8. A zero interest rate is handled separately, so the EMI is the loan amount divided by the number of months.
9. Accessible markup: every field has a label, errors are announced and linked to their inputs, focus states are visible and the layout works with a keyboard.
10. Responsive layout: one column on phones and tablets, two columns on desktop with the results kept in view.

## How the EMI is calculated

The calculator uses the standard reducing balance formula:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

`P` is the loan amount, `r` is the annual rate divided by 12 and by 100, and `n` is the tenure in months. When the rate is 0%, `EMI = P / n`. The total payment is `EMI × n` and the total interest is the total payment minus `P`. Results are shown to the nearest paisa.

## Technologies

1. React 19
2. Vite 8
3. Plain CSS with custom properties for the design tokens
4. Node's built in test runner for the calculation tests
5. Oxlint for linting

No other runtime dependencies are used.

## Project structure

```
loan-emi-calculator/
  index.html
  package.json
  vite.config.js
  public/
    favicon.svg
  src/
    main.jsx                 Application entry point
    App.jsx                  Page layout and header
    App.css                  Page, calculator and results styles
    index.css                Design tokens and base styles
    components/
      EmiCalculator.jsx      Form state and layout
      InputField.jsx         Labelled input with slider and error message
      ResultSummary.jsx      EMI, totals and breakdown
    utils/
      emi.js                 Parsing, validation, EMI formula and formatting
      emi.test.js            Unit tests for the calculation logic
```

## Installation

You need Node.js 22 or newer.

```bash
npm install
```

## Local development

```bash
npm run dev       # start the dev server at http://localhost:5173
npm test          # run the calculation and validation tests
npm run lint      # lint the source
npm run build     # create a production build in dist/
npm run preview   # serve the production build locally
```

## Publishing

To publish on GitHub, create an empty repository and run:

```bash
git init
git add .
git commit -m "Loan EMI Calculator"
git branch -M main
git remote add origin https://github.com/<your-username>/loan-emi-calculator.git
git push -u origin main
```

To open it in CodeSandbox, import the GitHub repository from codesandbox.io. It is detected as a Vite project and runs without extra setup.
