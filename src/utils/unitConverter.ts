export type UnitCategory = 'length' | 'mass' | 'temperature' | 'volume' | 'speed'

export interface UnitDef {
  id: string
  label: string
}

export interface UnitCategoryDef {
  id: UnitCategory
  label: string
  units: UnitDef[]
}

/** Length → meters, mass → kg, volume → liters, speed → m/s */
const TO_BASE: Record<UnitCategory, Record<string, number>> = {
  length: {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    km: 1000,
    in: 0.0254,
    ft: 0.3048,
    yd: 0.9144,
    mi: 1609.344,
  },
  mass: {
    mg: 1e-6,
    g: 0.001,
    kg: 1,
    oz: 0.0283495,
    lb: 0.453592,
  },
  volume: {
    ml: 0.001,
    l: 1,
    floz: 0.0295735,
    cup: 0.236588,
    gal: 3.78541,
  },
  speed: {
    'm/s': 1,
    'km/h': 1 / 3.6,
    mph: 0.44704,
  },
  temperature: {},
}

export const UNIT_CATEGORIES: UnitCategoryDef[] = [
  {
    id: 'length',
    label: 'Length',
    units: [
      { id: 'mm', label: 'Millimeter (mm)' },
      { id: 'cm', label: 'Centimeter (cm)' },
      { id: 'm', label: 'Meter (m)' },
      { id: 'km', label: 'Kilometer (km)' },
      { id: 'in', label: 'Inch (in)' },
      { id: 'ft', label: 'Foot (ft)' },
      { id: 'yd', label: 'Yard (yd)' },
      { id: 'mi', label: 'Mile (mi)' },
    ],
  },
  {
    id: 'mass',
    label: 'Mass',
    units: [
      { id: 'mg', label: 'Milligram (mg)' },
      { id: 'g', label: 'Gram (g)' },
      { id: 'kg', label: 'Kilogram (kg)' },
      { id: 'oz', label: 'Ounce (oz)' },
      { id: 'lb', label: 'Pound (lb)' },
    ],
  },
  {
    id: 'temperature',
    label: 'Temp',
    units: [
      { id: 'c', label: 'Celsius (°C)' },
      { id: 'f', label: 'Fahrenheit (°F)' },
      { id: 'k', label: 'Kelvin (K)' },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    units: [
      { id: 'ml', label: 'Milliliter (ml)' },
      { id: 'l', label: 'Liter (L)' },
      { id: 'floz', label: 'Fluid oz (fl oz)' },
      { id: 'cup', label: 'Cup' },
      { id: 'gal', label: 'Gallon (gal)' },
    ],
  },
  {
    id: 'speed',
    label: 'Speed',
    units: [
      { id: 'm/s', label: 'Meters/sec (m/s)' },
      { id: 'km/h', label: 'Kilometers/hr (km/h)' },
      { id: 'mph', label: 'Miles/hr (mph)' },
    ],
  },
]

export class UnitConversionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UnitConversionError'
  }
}

function toCelsius(value: number, from: string): number {
  switch (from) {
    case 'c':
      return value
    case 'f':
      return ((value - 32) * 5) / 9
    case 'k':
      return value - 273.15
    default:
      throw new UnitConversionError(`Unknown temperature unit: ${from}`)
  }
}

function fromCelsius(celsius: number, to: string): number {
  switch (to) {
    case 'c':
      return celsius
    case 'f':
      return (celsius * 9) / 5 + 32
    case 'k':
      return celsius + 273.15
    default:
      throw new UnitConversionError(`Unknown temperature unit: ${to}`)
  }
}

export function convertUnits(
  value: number,
  from: string,
  to: string,
  category: UnitCategory,
): number {
  if (!Number.isFinite(value)) throw new UnitConversionError('Invalid value')

  if (from === to) return value

  if (category === 'temperature') {
    return fromCelsius(toCelsius(value, from), to)
  }

  const factors = TO_BASE[category]
  const fromFactor = factors[from]
  const toFactor = factors[to]

  if (fromFactor === undefined || toFactor === undefined) {
    throw new UnitConversionError('Unknown unit')
  }

  return (value * fromFactor) / toFactor
}

export function getDefaultUnits(category: UnitCategory): { from: string; to: string } {
  switch (category) {
    case 'length':
      return { from: 'cm', to: 'in' }
    case 'mass':
      return { from: 'kg', to: 'lb' }
    case 'temperature':
      return { from: 'c', to: 'f' }
    case 'volume':
      return { from: 'l', to: 'gal' }
    case 'speed':
      return { from: 'km/h', to: 'mph' }
  }
}
