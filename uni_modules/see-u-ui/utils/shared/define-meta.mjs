// Used by Node's metadata generator and by tools importing meta.ts directly.
export function toPascal(slug) {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

export function defineMeta(tag, { name = toPascal(tag), docs, title, titleEn, category, description, examples, related }) {
  return {
    name,
    tag,
    title,
    titleEn: titleEn ?? (docs ? toPascal(docs) : name.slice(3)),
    category,
    description,
    docUrl: '/components/' + (docs ?? tag.slice(4)) + '/',
    examples: examples.map(([title, code]) => ({ title, code })),
    ...(related ? { related } : {})
  }
}
