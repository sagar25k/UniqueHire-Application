/**
 * Whether components should hold their animations still.
 *
 * Always false: UniqueHire wants its animations shown to every visitor. Windows
 * reports "reduce motion" whenever its "Animation effects" setting is off, which
 * used to freeze the site on those PCs. To respect that preference again, return
 * the `(prefers-reduced-motion: reduce)` media query from here.
 */
export function useReducedMotion(): boolean {
  return false
}
