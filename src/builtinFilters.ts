export type FilterFunction<Args = Record<string, any> | string | number> = (
  value: string | undefined,
  args?: Args
) => string | unknown

export type CustomFilters = Record<string, FilterFunction>

/* =========================
 * Built-in Filter Arguments
 * ========================= */

export interface AppendArgs {
  suffix: string
}

export interface ReplaceArgs {
  search: string
  replace: string
}

export interface TruncateArgs {
  length: number
  ending?: string
}

export interface DefaultArgs {
  default: unknown
}

export interface PadArgs {
  length: number
  padChar?: string
}

export interface ConcatArgs {
  text: string
}

export interface JsonArgs {
  pretty?: boolean
}

export interface TrimArgs {
  char?: string
}

export interface StripPrefixArgs {
  prefix: string
}

export interface StripSuffixArgs {
  suffix: string
}

/* =========================
 * Built-in Filters
 * ========================= */

export interface BuiltinFilters {
  uppercase: FilterFunction
  lowercase: FilterFunction
  capitalize: FilterFunction

  append: FilterFunction<AppendArgs>

  ltrim: FilterFunction<TrimArgs>
  rtrim: FilterFunction<TrimArgs>
  trim: FilterFunction<TrimArgs>

  stripPrefix: FilterFunction<StripPrefixArgs>
  stripSuffix: FilterFunction<StripSuffixArgs>

  replace: FilterFunction<ReplaceArgs>
  truncate: FilterFunction<TruncateArgs>
  default: FilterFunction<DefaultArgs>

  padStart: FilterFunction<PadArgs>
  padEnd: FilterFunction<PadArgs>

  concat: FilterFunction<ConcatArgs>
  json: FilterFunction<JsonArgs>
}

/**
 * Escapes special regex characters in a string
 */
const escapeRegex = (str: string): string => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export const builtinFilters: {
  uppercase: FilterFunction
  lowercase: FilterFunction
  capitalize: FilterFunction

  append: FilterFunction<AppendArgs>

  ltrim: FilterFunction<TrimArgs>
  rtrim: FilterFunction<TrimArgs>
  trim: FilterFunction<TrimArgs>

  stripPrefix: FilterFunction<StripPrefixArgs>
  stripSuffix: FilterFunction<StripSuffixArgs>

  replace: FilterFunction<ReplaceArgs>
  truncate: FilterFunction<TruncateArgs>
  default: FilterFunction<DefaultArgs>

  padStart: FilterFunction<PadArgs>
  padEnd: FilterFunction<PadArgs>

  concat: FilterFunction<ConcatArgs>
  json: FilterFunction<JsonArgs>
} = {

  uppercase: (value) =>
    typeof value === 'string' ? value.toUpperCase() : value,

  lowercase: (value) =>
    typeof value === 'string' ? value.toLowerCase() : value,

  capitalize: (value) =>
    typeof value === 'string'
      ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
      : value,

  append: (value, args?: AppendArgs) =>
    typeof value === 'string' && args?.suffix
      ? `${value}${args.suffix}`
      : value,

  ltrim: (value, args?: TrimArgs) => {
    if (typeof value !== 'string') return value
    const char = args?.char ?? ' '
    const escaped = escapeRegex(char)
    return value.replace(new RegExp(`^${escaped}+`), '')
  },

  rtrim: (value, args?: TrimArgs) => {
    if (typeof value !== 'string') return value
    const char = args?.char ?? ' '
    const escaped = escapeRegex(char)
    return value.replace(new RegExp(`${escaped}+$`), '')
  },

  trim: (value, args?: TrimArgs) => {
    if (typeof value !== 'string') return value
    const char = args?.char ?? ' '
    const escaped = escapeRegex(char)
    return value.replace(new RegExp(`^${escaped}+|${escaped}+$`, 'g'), '')
  },

  stripPrefix: (value, args?: StripPrefixArgs) =>
    typeof value === 'string' && args?.prefix && value.startsWith(args.prefix)
      ? value.slice(args.prefix.length)
      : value,

  stripSuffix: (value, args?: StripSuffixArgs) =>
    typeof value === 'string' && args?.suffix && value.endsWith(args.suffix)
      ? value.slice(0, -args.suffix.length)
      : value,

  replace: (value, args?: ReplaceArgs) =>
    typeof value === 'string' && args?.search !== undefined && args?.replace !== undefined
      ? value.replace(new RegExp(escapeRegex(args.search), 'g'), args.replace)
      : value,

  truncate: (value, args?: TruncateArgs) => {
    if (typeof value !== 'string' || !args?.length) return value
    const ending = args.ending ?? '...'
    return value.length > args.length
      ? value.substring(0, args.length) + ending
      : value
  },

  default: (value, args?: DefaultArgs) =>
    value !== undefined
      ? value
      : args?.default,

  padStart: (value, args?: PadArgs) =>
    typeof value === 'string' && args?.length
      ? value.padStart(args.length, args.padChar ?? ' ')
      : value,

  padEnd: (value, args?: PadArgs) =>
    typeof value === 'string' && args?.length
      ? value.padEnd(args.length, args.padChar ?? ' ')
      : value,

  concat: (value, args?: ConcatArgs) =>
    args?.text !== undefined ? `${value}${args.text}` : value,

  json: (value, args?: JsonArgs) => {
    try {
      return args?.pretty
        ? JSON.stringify(value, null, 2)
        : JSON.stringify(value)
    } catch (error) {
      // Handle circular references and other JSON errors
      return String(value)
    }
  }
}
