/** One line of display type; sized to fit by lib/fit.ts (run from Invitation). */
export default function FitText({ children }: { children: string }) {
  return <span className="fit">{children}</span>;
}
