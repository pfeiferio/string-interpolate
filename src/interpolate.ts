import {builtinFilters, type CustomFilters, type FilterFunction} from './builtinFilters.js'
import {parseFilterArguments} from './parseFilterArguments.js'
import {buildTemplateRegex, buildTree, defaultDelimiters, type Delimiters} from './utils.js'

export interface InterpolateOptions {
  keep?: boolean
  remove?: string[]
  customFilters?: CustomFilters
  delimiters?: Delimiters
}

class FilterArgumentStack {

  /**
   * @private
   */
  #stack: {
    filterName: string,
    filter: FilterFunction
    filterArguments: Record<string, unknown>
  }[] = []

  #available: Record<string, boolean> = {}

  push(filterName: string, filter: FilterFunction, filterArguments: Record<string, unknown>) {
    this.#stack.push({
      filterName,
      filter,
      filterArguments
    })
    this.#available[filterName] = true
  }

  has(filterName: string): boolean {
    return this.#available[filterName] === true
  }

  exec(value: unknown, execOnlyFilter?: string): unknown {

    for (const {filterName, filter, filterArguments} of this.#stack) {
      if (execOnlyFilter !== undefined && execOnlyFilter !== filterName) {
        continue
      }

      if (value !== undefined && typeof value !== 'string') {
        value = filter(String(value), filterArguments)
      } else {
        value = filter(value, filterArguments)
      }
    }

    return value
  }
}

const parseFilterString = (filtersStr: string, combinedFilters: Record<string, FilterFunction<any>>): FilterArgumentStack => {
  const filterRegex = /([a-zA-Z0-9_]+)((?:\s+[a-zA-Z0-9_]+=\S+)*)/g
  const stack = new FilterArgumentStack()

  let filterMatch: RegExpExecArray | null
  while ((filterMatch = filterRegex.exec(filtersStr)) !== null) {
    const filterName: string = filterMatch[1]!
    const filterArguments = parseFilterArguments(filterMatch[2]!)

    const filter: FilterFunction | undefined = combinedFilters[filterName]

    if (!filter) {
      continue
    }

    stack.push(filterName, filter, filterArguments)
  }

  return stack
}

/**
 * Interpolates a string by replacing template placeholders with values from a replacements object
 * and optionally applying a chain of filters.
 *
 * Placeholders use the syntax `{{ key }}` (configurable via `delimiters`) and support dot notation for nested values.
 * Filters can be applied using a pipe syntax and receive named arguments.
 *
 * @param {string} template
 *   The template string containing placeholders, e.g. `{{ user.name | uppercase }}`.
 *
 * @param {Record<string, unknown>} replacements
 *   An object providing values for placeholders. Nested values can be accessed via dot notation.
 *
 * @param {Object} [options]
 *   Optional configuration object.
 *
 * @param {boolean} [options.keep=true]
 *   If true, placeholders without a matching value are left unchanged in the output.
 *   If false, unresolved placeholders are replaced with an empty string.
 *
 * @param {string[]} [options.remove]
 *   An optional list of placeholder path prefixes to remove when their resolved value
 *   (or any nested value) is `undefined`.
 *   Matching paths remove the placeholder and all nested placeholders,
 *   even if `keep` is set to `true`.
 *
 * @param {CustomFilters} [options.customFilters]
 *   An optional map of custom filter functions. Custom filters override built-in filters
 *   with the same name.
 *
 * @param {[string, string]} [options.delimiters=['{{', '}}']]
 *   Opening and closing delimiter of a placeholder. Both must be non-empty,
 *   and neither may be `|`.
 *
 * @returns {string}
 *   The interpolated string with all placeholders resolved and filters applied.
 *
 * @example
 * interpolate(
 *   '->{{ foo.bar }}<-',
 *   { foo: { bar: 55 } }
 * )
 * // ->55<-
 *
 * @example
 * interpolate(
 *   '->{{ foo.baz }}<-',
 *   { foo: { bar: 55 } },
 *   { keep: true }
 * )
 * // ->{{ foo.baz }}<-
 *
 * @example
 * interpolate(
 *   '->{{ greeting | uppercase }}<-',
 *   { greeting: 'hello' }
 * )
 * // ->HELLO<-
 *
 * @example
 * interpolate(
 *   '->{{ greeting | append suffix="!!!" }}<-',
 *   { greeting: 'hello' }
 * )
 * // ->hello!!!
 *
 * @example
 * interpolate(
 *   '{{ data | json pretty=true }}',
 *   { data: { a: 1 } }
 * )
 * // {
 * //   "a": 1
 * // }
 */
export function interpolate(
  template: string,
  replacements: Record<string, unknown>,
  {
    keep = true,
    remove = [],
    customFilters = {},
    delimiters = defaultDelimiters
  }: InterpolateOptions = {}
): string {

  const removeKeysPrepared = buildTree(remove)
  const combinedFilters: Record<string, FilterFunction<any>> = {
    ...builtinFilters,
    ...customFilters
  }

  const [open, close] = delimiters
  const templateRegex = buildTemplateRegex(delimiters)

  return template.replace(templateRegex, (match, placeholder, filtersStr) => {

    placeholder = placeholder.trim()
    const keys = placeholder.split('.')

    let value: unknown = replacements

    for (const part of keys) {
      if (value == null) break
      value = (value as Record<string, unknown>)[part]
    }

    let usePossibleDefaultValue = false
    let parsedFilterString;
    if (value === undefined) {

      usePossibleDefaultValue = !!filtersStr && filtersStr.includes('default=')

      if (usePossibleDefaultValue) {
        parsedFilterString = parseFilterString(filtersStr, combinedFilters)

        if (parsedFilterString.has('default')) {
          value = parsedFilterString.exec(value, 'default')
        }
      }
    }

    if (value === undefined) {

      if (!keep) return ''

      if (remove.length) {
        let current = removeKeysPrepared.child
        for (const part of keys) {
          if (!current || !current[part]) break
          if (current[part].match) return ''
          current = current[part].child
        }
      }

      return match
    }

    value = value ?? ''

    if (typeof value === 'function') {
      value = value(placeholder)
    }

    if (!filtersStr) {
      return String(value)
    }

    // the regex is global: without the reset, exec resumes after the previous match
    templateRegex.lastIndex = 0
    const innerPlaceholder = templateRegex.exec(String(value))

    if (innerPlaceholder) {
      const replacement = `${open} ${
        [
          innerPlaceholder[1]!.trim(),
          innerPlaceholder[2]?.trim() ?? '',
          filtersStr.trim()
        ]
          .filter(Boolean)
          .join(' ')
      } ${close}`

      return String(value).replace(innerPlaceholder[0], () => replacement)
    }

    parsedFilterString ??= parseFilterString(filtersStr, combinedFilters)
    value = parsedFilterString.exec(value)
    return value != null ? String(value) : ''
  })
}
