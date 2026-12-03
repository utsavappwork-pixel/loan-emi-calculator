/**
 * A labelled text input paired with a range slider.
 * The text field accepts any typed value so it can be validated;
 * the slider offers a quick way to pick a value inside a common range.
 */
function InputField({
  id,
  label,
  value,
  onChange,
  error,
  prefix,
  suffix,
  slider,
  children,
}) {
  const errorId = `${id}-error`
  const numericValue = Number(String(value).replace(/[,\s]/g, ''))
  const sliderValue = Number.isFinite(numericValue)
    ? Math.min(Math.max(numericValue, slider.min), slider.max)
    : slider.min

  return (
    <div className="field">
      <div className="field__header">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
        {children}
      </div>

      <div className={`field__control${error ? ' field__control--invalid' : ''}`}>
        {prefix && (
          <span className="field__affix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          className="field__input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        {suffix && (
          <span className="field__affix" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      <p id={errorId} className="field__error" aria-live="polite">
        {error}
      </p>

      <input
        className="field__slider"
        type="range"
        min={slider.min}
        max={slider.max}
        step={slider.step}
        value={sliderValue}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`${label} slider`}
        aria-valuetext={slider.formatValue(sliderValue)}
        style={{ '--fill': `${((sliderValue - slider.min) / (slider.max - slider.min)) * 100}%` }}
      />
      <div className="field__range" aria-hidden="true">
        <span>{slider.formatValue(slider.min)}</span>
        <span>{slider.formatValue(slider.max)}</span>
      </div>

    </div>
  )
}

export default InputField
