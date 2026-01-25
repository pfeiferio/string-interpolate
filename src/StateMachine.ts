export class StateMachine {

  private readonly _modeKey = Symbol()
  private readonly _modeValue = Symbol()

  private _currentMode: symbol

  private _skipWhitespaces = false

  constructor() {
    this._currentMode = this._modeKey
  }

  modeParseValue(): this {
    this._currentMode = this._modeValue
    return this
  }

  modeParseKey(): this {
    this._currentMode = this._modeKey
    return this
  }

  get isModeParseKey(): boolean {
    return this._currentMode === this._modeKey
  }

  get isModeParseValue(): boolean {
    return this._currentMode === this._modeValue
  }

  set skipWhitespaces(skipWhitespaces: boolean) {
    this._skipWhitespaces = skipWhitespaces
  }

  get skipWhitespaces(): boolean {
    return this._skipWhitespaces
  }
}
