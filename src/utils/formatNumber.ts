import { MAX_DISPLAY_LENGTH } from './constants'

/** Smart formatting for calculator display values */
export function formatDisplay(value: number): string {
  if (!Number.isFinite(value)) return 'Error'

  if (Math.abs(value) >= 1e12 || (Math.abs(value) < 1e-8 && value !== 0)) {
    return value.toExponential(8).replace(/\.?0+e/, 'e')
  }

  const rounded = parseFloat(value.toPrecision(MAX_DISPLAY_LENGTH))
  let str = String(rounded)

  if (str.length > MAX_DISPLAY_LENGTH) {
    return value.toExponential(MAX_DISPLAY_LENGTH - 4)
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
