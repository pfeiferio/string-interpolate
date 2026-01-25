import type {ArgumentValue} from "./FilterArguments/Argument.js";

export const isNumericString = (value: string): boolean => {
  return /^[+-]?\d+(\.\d+)?$/.test(value.trim())
}

export function castValue(value: string): ArgumentValue {

  const isNumeric = isNumericString(value)
  if (isNumeric) {
    const valueAsFloat = parseFloat(value)
    if (!Number.isNaN(valueAsFloat) && Number.isFinite(valueAsFloat)) {
      return valueAsFloat
    }
  }

  const valueAsLowerCase = value.toLowerCase()

  if (valueAsLowerCase === 'true') return true
  if (valueAsLowerCase === 'false') return false
  if (valueAsLowerCase === 'null') return null

  return value
}
