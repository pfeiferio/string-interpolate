export const symbolWhitespace = [' ', '\n', '\t'] as const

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
