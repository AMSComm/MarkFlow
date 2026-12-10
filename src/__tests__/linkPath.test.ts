import { describe, expect, it } from 'vitest'
import { normalizePosixPath, resolveLinkTarget } from '../utils/linkPath'

describe('normalizePosixPath', () => {
  it('resolves dot and parent segments while keeping leading slash', () => {
    expect(normalizePosixPath('/Users/huy/dev/amk/docs/mdm/./01.md')).toBe(
      '/Users/huy/dev/amk/docs/mdm/01.md'
    )
    expect(normalizePosixPath('/Users/huy/dev/amk/docs/mdm/../other/02.md')).toBe(
      '/Users/huy/dev/amk/docs/other/02.md'
    )
    expect(normalizePosixPath('/docs/../welcome.md')).toBe('/welcome.md')
    expect(normalizePosixPath('/')).toBe('/')
  })
})

describe('resolveLinkTarget', () => {
  it('resolves relative sibling links for external files outside workspace', () => {
    const base = '/Users/huy/dev/amk/docs/mdm/README.md'

    expect(resolveLinkTarget('01-apple-business-manager.md', base)).toEqual({
      path: '/Users/huy/dev/amk/docs/mdm/01-apple-business-manager.md',
      anchor: null,
    })

    expect(resolveLinkTarget('./02-mdm-nanomdm.md', base)).toEqual({
      path: '/Users/huy/dev/amk/docs/mdm/02-mdm-nanomdm.md',
      anchor: null,
    })

    expect(resolveLinkTarget('../other/guide.md#setup', base)).toEqual({
      path: '/Users/huy/dev/amk/docs/other/guide.md',
      anchor: 'setup',
    })
  })

  it('resolves relative links inside workspace subdirectories', () => {
    expect(resolveLinkTarget('setup.md', '/docs/intro.md')).toEqual({
      path: '/docs/setup.md',
      anchor: null,
    })

    expect(resolveLinkTarget('../welcome.md#highlights', '/docs/intro.md')).toEqual({
      path: '/welcome.md',
      anchor: 'highlights',
    })

    expect(resolveLinkTarget('architecture.md', '/welcome.md')).toEqual({
      path: '/architecture.md',
      anchor: null,
    })
  })

  it('preserves absolute / root-relative paths and decodes URI-encoded names', () => {
    expect(
      resolveLinkTarget('/architecture.md#flow', '/Users/huy/dev/amk/docs/mdm/README.md')
    ).toEqual({
      path: '/architecture.md',
      anchor: 'flow',
    })

    expect(
      resolveLinkTarget('My%20Guide.md', '/Users/huy/dev/amk/docs/mdm/README.md')
    ).toEqual({
      path: '/Users/huy/dev/amk/docs/mdm/My Guide.md',
      anchor: null,
    })
  })

  it('handles same-document anchor links', () => {
    expect(
      resolveLinkTarget('#quy-tac-chung', '/Users/huy/dev/amk/docs/mdm/README.md')
    ).toEqual({
      path: '',
      anchor: 'quy-tac-chung',
    })
  })
})
