import { DEG_TO_RAD, MATH_CONSTANTS } from './constants'

export class ExpressionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ExpressionError'
  }
}

type Token =
  | { type: 'number'; value: number }
  | { type: 'operator'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'function'; value: string }
  | { type: 'constant'; value: string }
  | { type: 'factorial' }
  | { type: 'percent' }

const FUNCTION_NAMES = ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'] as const

/** Tokenize a mathematical expression string */
function tokenize(input: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  const expr = input.replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/')

  while (i < expr.length) {
    const ch = expr[i]

    if (/\d/.test(ch) || (ch === '.' && /\d/.test(expr[i + 1] ?? ''))) {
      let num = ''
      while (i < expr.length && (/\d/.test(expr[i]) || expr[i] === '.')) {
        num += expr[i++]
      }
      tokens.push({ type: 'number', value: parseFloat(num) })
      continue
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' })
      i++
      continue
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' })
      i++
      continue
    }

    if (ch === '!') {
      tokens.push({ type: 'factorial' })
      i++
      continue
    }

    if (ch === '%') {
      tokens.push({ type: 'percent' })
      i++
      continue
    }

    if ('+-*/^'.includes(ch)) {
      // Unary minus detection
      if (ch === '-' && (tokens.length === 0 || isUnaryPosition(tokens))) {
        tokens.push({ type: 'operator', value: 'u-' })
      } else {
        tokens.push({ type: 'operator', value: ch })
      }
      i++
      continue
    }

    // Constants and functions
    if (/[a-zA-Zπ]/.test(ch)) {
      let name = ''
      while (i < expr.length && /[a-zA-Zπ]/.test(expr[i])) {
        name += expr[i++]
      }

      if (name in MATH_CONSTANTS) {
        tokens.push({ type: 'constant', value: name })
      } else if ((FUNCTION_NAMES as readonly string[]).includes(name)) {
        tokens.push({ type: 'function', value: name })
      } else {
        throw new ExpressionError(`Unknown identifier: ${name}`)
      }
      continue
    }

    throw new ExpressionError(`Unexpected character: ${ch}`)
  }

  return tokens
}

function isUnaryPosition(tokens: Token[]): boolean {
  const last = tokens[tokens.length - 1]
  return (
    !last ||
    last.type === 'operator' ||
    last.type === 'lparen' ||
    last.type === 'function'
  )
}

/** Recursive descent parser and evaluator */
class Parser {
  private tokens: Token[]
  private pos = 0

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  parse(): number {
    if (this.tokens.length === 0) throw new ExpressionError('Empty expression')
    const result = this.parseExpression()
    if (this.pos < this.tokens.length) {
      throw new ExpressionError('Unexpected tokens after expression')
    }
    return result
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos]
  }

  private consume(): Token {
    return this.tokens[this.pos++]
  }

  private parseExpression(): number {
    return this.parseAddSub()
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv()

    while (this.peek()?.type === 'operator' && ['+', '-'].includes((this.peek() as Token & { value: string }).value)) {
      const op = (this.consume() as { type: 'operator'; value: string }).value
      const right = this.parseMulDiv()
      left = op === '+' ? left + right : left - right
    }

    return left
  }

  private parseMulDiv(): number {
    let left = this.parsePower()

    while (true) {
      const token = this.peek()

      if (token?.type === 'operator' && ['*', '/'].includes(token.value)) {
        const op = (this.consume() as { type: 'operator'; value: string }).value
        const right = this.parsePower()
        if (op === '/' && right === 0) throw new ExpressionError('Division by zero')
        left = op === '*' ? left * right : left / right
        continue
      }

      if (this.canImplicitMultiply(token)) {
        left *= this.parsePower()
        continue
      }

      break
    }

    return left
  }

  private canImplicitMultiply(token: Token | undefined): boolean {
    return (
      !!token &&
      (token.type === 'number' ||
        token.type === 'lparen' ||
        token.type === 'function' ||
        token.type === 'constant')
    )
  }

  private parsePower(): number {
    let left = this.parseUnary()

    while (this.peek()?.type === 'operator' && (this.peek() as Token & { value: string }).value === '^') {
      this.consume()
      const right = this.parseUnary()
      left = Math.pow(left, right)
    }

    return left
  }

  private parseUnary(): number {
    if (this.peek()?.type === 'operator' && (this.peek() as Token & { value: string }).value === 'u-') {
      this.consume()
      return -this.parseUnary()
    }
    return this.parsePostfix()
  }

  private parsePostfix(): number {
    let value = this.parsePrimary()

    while (this.peek()?.type === 'factorial' || this.peek()?.type === 'percent') {
      const token = this.consume()
      if (token.type === 'factorial') {
        if (value < 0 || !Number.isInteger(value)) {
          throw new ExpressionError('Invalid factorial')
        }
        if (value > 170) throw new ExpressionError('Factorial too large')
        value = factorial(value)
      } else {
        value = value / 100
      }
    }

    return value
  }

  private parsePrimary(): number {
    const token = this.peek()

    if (!token) throw new ExpressionError('Unexpected end of expression')

    if (token.type === 'number') {
      this.consume()
      return token.value
    }

    if (token.type === 'constant') {
      this.consume()
      return MATH_CONSTANTS[token.value]!
    }

    if (token.type === 'function') {
      const fn = (this.consume() as { type: 'function'; value: string }).value
      if (this.peek()?.type !== 'lparen') {
        throw new ExpressionError(`Expected '(' after ${fn}`)
      }
      this.consume() // (
      const arg = this.parseExpression()
      if (this.peek()?.type !== 'rparen') {
        throw new ExpressionError(`Expected ')' after ${fn} argument`)
      }
      this.consume() // )
      return applyFunction(fn, arg)
    }

    if (token.type === 'lparen') {
      this.consume()
      const value = this.parseExpression()
      if (this.peek()?.type !== 'rparen') {
        throw new ExpressionError('Missing closing parenthesis')
      }
      this.consume()
      return value
    }

    throw new ExpressionError(`Unexpected token: ${JSON.stringify(token)}`)
  }
}

function factorial(n: number): number {
  if (n <= 1) return 1
  let result = 1
  for (let i = 2; i <= n; i++) result *= i
  return result
}

function applyFunction(name: string, arg: number): number {
  switch (name) {
    case 'sin':
      return Math.sin(arg * DEG_TO_RAD)
    case 'cos':
      return Math.cos(arg * DEG_TO_RAD)
    case 'tan': {
      const rad = arg * DEG_TO_RAD
      if (Math.abs(Math.cos(rad)) < 1e-15) throw new ExpressionError('Undefined')
      return Math.tan(rad)
    }
    case 'log':
      if (arg <= 0) throw new ExpressionError('Invalid log argument')
      return Math.log10(arg)
    case 'ln':
      if (arg <= 0) throw new ExpressionError('Invalid ln argument')
      return Math.log(arg)
    case 'sqrt':
      if (arg < 0) throw new ExpressionError('Invalid sqrt argument')
      return Math.sqrt(arg)
    default:
      throw new ExpressionError(`Unknown function: ${name}`)
  }
}

/** Evaluate a mathematical expression string safely */
export function evaluateExpression(expression: string): number {
  if (!expression.trim()) throw new ExpressionError('Empty expression')
  const tokens = tokenize(expression)
  const parser = new Parser(tokens)
  const result = parser.parse()
  if (!Number.isFinite(result)) throw new ExpressionError('Result is not finite')
  return result
}

/** Validate expression without full evaluation (for live preview) */
export function tryEvaluate(expression: string): { ok: true; value: number } | { ok: false; error: string } {
  try {
    const value = evaluateExpression(expression)
    return { ok: true, value }
  } catch (e) {
    return { ok: false, error: e instanceof ExpressionError ? e.message : 'Error' }
  }
}
