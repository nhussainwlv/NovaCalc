import { MAX_DISPLAY_LENGTH } from './constants'

/** Smart formatting for calculator display values */
export function formatDisplay(value: number): string {
  if (!Number.isFinite(value)) return 'Error'

  if (Math.abs(value) >= 1e12 || (Math.abs(value) < 1e-9 && value !== 0)) {
    return value.toExponential(6)
  }

  // Round to 12 significant digits to collapse float noise (e.g. sin(30) → 0.5)
  const cleaned = parseFloat(value.toPrecision(12))
  let str = String(cleaned)

  if (str.includes('.')) {
    str = str.replace(/\.?0+$/, '')
  }

  if (str.length > MAX_DISPLAY_LENGTH) {
    return cleaned.toExponential(6)
  }

  return str
}

/** Format expression for secondary display line */
export function formatExpression(expr: string): string {
  if (expr.length > 40) {
    return '…' + expr.slice(-39)
  }
  return expr
}
