import { statusText } from "@/data/research";

/** The word a status key stands for, in sentence case ("VRF" is "Verified"). */
export function statusWord(key: string): string {
  const word = (statusText as Record<string, string>)[key] ?? key;
  return word.charAt(0) + word.slice(1).toLowerCase();
}

/** A status stamp prints the short key alone. Its word is the tooltip and the spoken name. */
export function Stamp({ status }: { status: string }) {
  const word = statusWord(status);
  return (
    <span className="stamp" data-s={status.toLowerCase()} title={word}>
      <b aria-hidden="true">{status}</b> <span className="sr-only">{word}</span>
    </span>
  );
}

/** The key to the stamps on a page, as one sentence: "VRF is verified, ACT active." */
export function StampKey({ keys }: { keys: readonly string[] }) {
  return <>{keys.map((k, i) => <span key={k}>{i > 0 && ", "}<b>{k}</b> {i === 0 && "is "}{statusWord(k).toLowerCase()}</span>)}.</>;
}
