export const symbolWhitespace = [' ', '\n', '\t'] as const

export type Delimiters = readonly [open: string, close: string]

export const defaultDelimiters: Delimiters = ['{{', '}}']

const escapeRegex = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Builds the global regex matching placeholders for the given delimiters.
 * Group 1 is the placeholder path, group 2 the filter chain.
 */
export function buildTemplateRegex([open, close]: Delimiters): RegExp {
  if (!open || !close) {
    throw new TypeError('Delimiters must be non-empty strings')
  }

  // a bare pipe cannot be told apart from the filter separator
  if (open === '|' || close === '|') {
    throw new TypeError('"|" cannot be used as a delimiter')
  }

  // No \s* around the groups and no repeated filter group: overlapping quantifiers
  // backtrack catastrophically on unclosed placeholders. Callers trim the groups.

  // the default delimiters also forbid single braces inside a placeholder
  if (open === defaultDelimiters[0] && close === defaultDelimiters[1]) {
    return /{{([^{}|]+)(\|[^{}]+)?}}/g
  }

  const start = escapeRegex(open)
  const end = escapeRegex(close)
  const char = `(?!${start}|${end})[\\s\\S]`

  return new RegExp(
    `${start}((?:(?!\\|)${char})+)((?!${end})\\|(?:${char})+)?${end}`,
    'g'
  )
}

export interface RemoveTreeNode {
  child?: Record<string, RemoveTreeNode>
  match?: boolean
}

/**
 * Builds a tree structure from dot-notation paths.
 */
export function buildTree(paths: string[]): RemoveTreeNode {
  const result: RemoveTreeNode = {}

  for (const path of paths) {
    const parts = path.split('.')
    let current: RemoveTreeNode = result

    parts.forEach((part, index) => {
      current.child ??= {}

      if (!current.child[part]) {
        current.child[part] = {}
      }

      if (index === parts.length - 1) {
        current.child[part].match = true
      }

      current = current.child[part]
    })
  }

  return result
}
