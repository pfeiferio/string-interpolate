import {Argument} from './Argument.js'
import {StateMachine} from '../StateMachine.js'

export class Arguments {

  private _currentArgument: Argument | null = null
  private _arguments: Record<string, unknown> = {}

  /**
   * Returns the current argument or creates a new one if none exists.
   */
  get argument(): Argument {
    if (this._currentArgument === null) {
      this._currentArgument = new Argument()
    }
    return this._currentArgument
  }

  /**
   * Returns all parsed arguments.
   */
  get args(): Record<string, unknown> {
    return this._arguments
  }

  /**
   * Commits the current argument and resets the parser state.
   */
  commitCurrent(): void {
    const arg = this.argument
    this._arguments[arg.key] = arg.value

    this._state.modeParseKey()
    this._state.skipWhitespaces = true

    this._currentArgument = null
  }

  private _state: StateMachine

  constructor(state: StateMachine) {
    this._state = state
  }
}
