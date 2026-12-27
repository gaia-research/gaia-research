/** A drawn warning triangle, set before a label whose baseline is at (x, y). */
export function Caution({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <path
      d={`M${x + 5} ${y - 9} l5.2 9.4 h-10.4 Z M${x + 5} ${y - 5.6} v2.8 M${x + 5} ${y - 1.4} v0.1`}
      fill="none"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
