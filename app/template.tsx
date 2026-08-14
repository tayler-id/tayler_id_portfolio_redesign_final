// A template (not a layout) re-mounts on every navigation, which is what makes
// an enter animation possible in the App Router. The animation itself is CSS,
// so prefers-reduced-motion and the accessibility panel classes kill it without
// any JS branching.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route-enter">{children}</div>
}
