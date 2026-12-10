export interface ResolvedLinkTarget {
  /** Resolved POSIX-style file path, or '' for same-document anchor links (e.g. '#section'). */
  path: string
  /** Optional anchor fragment without leading '#'. */
  anchor: string | null
}

/**
 * Normalize POSIX path segments (resolving '.' and '..') while keeping a leading '/'.
 */
export function normalizePosixPath(inputPath: string): string {
  const parts = inputPath.split('/')
  const stack: string[] = []
  for (const part of parts) {
    if (!part || part === '.') continue
    if (part === '..') {
      stack.pop()
    } else {
      stack.push(part)
    }
  }
  return `/${stack.join('/')}`
}

/**
 * Resolve a markdown link href against the current document's path.
 * Supports relative paths (e.g. '01-doc.md', './sub/doc.md', '../other.md')
 * for both workspace files and external files opened outside the workspace.
 */
export function resolveLinkTarget(
  rawHref: string,
  baseDocPath?: string | null
): ResolvedLinkTarget {
  let filePath = rawHref
  let anchor: string | null = null

  const hashIdx = filePath.indexOf('#')
  if (hashIdx !== -1) {
    anchor = filePath.slice(hashIdx + 1)
    filePath = filePath.slice(0, hashIdx)
  }

  if (!filePath) {
    return { path: '', anchor }
  }

  try {
    filePath = decodeURIComponent(filePath)
  } catch {
    // Keep raw filePath if percent-encoding is malformed
  }

  if (filePath.startsWith('/')) {
    return { path: normalizePosixPath(filePath), anchor }
  }

  const baseDir = baseDocPath
    ? baseDocPath.slice(0, baseDocPath.lastIndexOf('/'))
    : ''
  const combined = baseDir ? `${baseDir}/${filePath}` : `/${filePath}`

  return { path: normalizePosixPath(combined), anchor }
}
