/** The peg mark: slot, pin, slot. Decorative. */
export function Pegs({ className }: { className?: string }) {
  return <span className={className ? `pegs ${className}` : "pegs"} aria-hidden="true"><i /><i /><i /></span>;
}
