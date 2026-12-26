/** One more element, with its class and its text, at the end of another. */
export const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, into: HTMLElement, text = '') => {
  const e = document.createElement(tag)
  e.className = name
  e.textContent = text
  into.append(e)
  return e
}
