import * as DOMPurify from 'dompurify'

export interface SanitizeConfig {
  allowedTags?: string[]
  allowedAttributes?: Record<string, string[]>
  allowDataAttributes?: boolean
}

const DEFAULT_ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'span',
  'div',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'table',
  'thead',
  'tbody',
  'tr',
  'td',
  'th',
  'blockquote',
  'code',
  'pre',
]

const DEFAULT_ALLOWED_ATTRIBUTES: Record<string, string[]> = {
  a: ['href', 'title', 'target', 'rel'],
  img: ['src', 'alt', 'title', 'width', 'height'],
  span: ['style', 'class'],
  div: ['style', 'class'],
  p: ['style', 'class'],
  h1: ['style', 'class'],
  h2: ['style', 'class'],
  h3: ['style', 'class'],
  h4: ['style', 'class'],
  h5: ['style', 'class'],
  h6: ['style', 'class'],
  table: ['style', 'class'],
  td: ['style', 'class', 'colspan', 'rowspan'],
  th: ['style', 'class', 'colspan', 'rowspan'],
  ul: ['style', 'class'],
  ol: ['style', 'class'],
  li: ['style', 'class'],
  blockquote: ['style', 'class'],
  code: ['style', 'class'],
  pre: ['style', 'class'],
}

export function sanitizeHtml(
  dirtyHtml: string,
  config: SanitizeConfig = {}
): string {
  const { allowedTags = DEFAULT_ALLOWED_TAGS, allowedAttributes = DEFAULT_ALLOWED_ATTRIBUTES, allowDataAttributes = false } = config

  const sanitized = DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: Object.values(allowedAttributes).flat(),
    ALLOW_DATA_ATTR: allowDataAttributes,
    ADD_ATTR: allowDataAttributes ? ['data-*'] : [],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
  })

  return sanitized
}

export function sanitizeHtmlStrict(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's'],
    ALLOWED_ATTR: [],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
  })
}

export function sanitizeHtmlWithLinks(dirtyHtml: string): string {
  return sanitizeHtml(dirtyHtml, {
    allowedTags: [...DEFAULT_ALLOWED_TAGS],
    allowedAttributes: DEFAULT_ALLOWED_ATTRIBUTES,
    allowDataAttributes: false,
  })
}

export function sanitizeHtmlWithStyles(dirtyHtml: string): string {
  return sanitizeHtml(dirtyHtml, {
    allowedTags: DEFAULT_ALLOWED_TAGS,
    allowedAttributes: DEFAULT_ALLOWED_ATTRIBUTES,
    allowDataAttributes: false,
  })
}

export function stripAllHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  })
}

export function isValidHtml(html: string): boolean {
  const sanitized = sanitizeHtml(html)
  return sanitized === html
}

export function getSanitizationDiff(dirtyHtml: string): {
  original: string
  sanitized: string
  wasModified: boolean
} {
  const sanitized = sanitizeHtml(dirtyHtml)
  return {
    original: dirtyHtml,
    sanitized,
    wasModified: dirtyHtml !== sanitized,
  }
}

export default {
  sanitizeHtml,
  sanitizeHtmlStrict,
  sanitizeHtmlWithLinks,
  sanitizeHtmlWithStyles,
  stripAllHtml,
  isValidHtml,
  getSanitizationDiff,
}
