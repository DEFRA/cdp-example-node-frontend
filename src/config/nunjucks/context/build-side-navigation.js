/**
 * Side navigation items for one feature's examples. Mirrors govukServiceNavigation: `current` marks the example's own
 * entry page, `active` any page inside that example.
 */
export function buildSideNavigation(examples, request) {
  const path = request?.path ?? ''

  return examples.map(({ text, href }) => ({
    text,
    href,
    current: path === href,
    active: path.startsWith(`${href}/`)
  }))
}
