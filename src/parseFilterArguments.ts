import {castValue} from './castValue.js'
import {StateMachine} from './StateMachine.js'
import {Arguments} from './FilterArguments/Arguments.js'
import {symbolWhitespace} from './utils.js'

/**
 * Parses a filter argument string into an argument object.
 *
 * @param argsStr - Raw argument string
 * @returns Parsed filter arguments
 *
 * @example
 * length=10 ending="..."
 */
export function parseFilterArguments(
  argsStr: string
): Record<string, unknown> {

  argsStr = argsStr.trim()

  if (!argsStr) {
    return {}
  }

  const state = new StateMachine()
  const filterArguments = new Arguments(state)

  const chars: string[] = argsStr.split('')

  for (let i = 0; i < chars.length; i++) {

    const argument = filterArguments.argument

    const char: string = chars[i]!
    const charIsEqualSign = char === '='
    const charIsWhitespaces = char.trim() === ''
    const charIsLast = chars.length - 1 === i
    const charIsPossibleDelimiter = char === '"' || char === "'"

    const charIsEndDelimiter =
      argument.valueEndDelimiter === null
        ? false
        : (argument.endDelimiterIsWhitespace && charIsWhitespaces)
        || (char === argument.valueEndDelimiter)

    if (charIsWhitespaces && state.skipWhitespaces) {
      continue
    }

    state.skipWhitespaces = false

    if (state.isModeParseKey) {
      if (charIsEqualSign) {
        state.modeParseValue()
      } else {
        argument.key += char
      }
      continue
    }

    if (!argument.key) {
      continue
    }

    if (argument.valueEndDelimiter === null) {
      if (charIsPossibleDelimiter) {
        argument.valueEndDelimiter = char
        continue
      }

      argument.valueEndDelimiter = symbolWhitespace
    }

    if (
      charIsLast &&
      argument.needsEndDelimiter &&
      !charIsEndDelimiter
    ) {
      continue
    }

    if (
      !(charIsEndDelimiter || charIsLast) ||
      (charIsLast && argument.endDelimiterIsWhitespace)
    ) {
      argument.value += char
    }

    if (charIsEndDelimiter || charIsLast) {

      if (argument.endDelimiterIsWhitespace && typeof argument.value === 'string') {
        argument.value = castValue(argument.value)
      }

      filterArguments.commitCurrent()
    }
  }

  return filterArguments.args
}
