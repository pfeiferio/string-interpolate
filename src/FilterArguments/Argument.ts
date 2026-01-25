import {symbolWhitespace} from '../utils.js'

export type ArgumentValue = string | boolean | number | null

export class Argument {

  key: string = ''
  value: ArgumentValue = ''
  valueEndDelimiter: string | readonly string[] | null = null

  /**
   * Indicates whether the value delimiter is whitespace-based.
   */
  get endDelimiterIsWhitespace(): boolean {
    return this.valueEndDelimiter === symbolWhitespace
  }

  /**
   * Indicates whether the argument requires an explicit end delimiter.
   */
  get needsEndDelimiter(): boolean {
    return this.valueEndDelimiter !== symbolWhitespace
  }
}
