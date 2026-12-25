import { CopyButton } from "@/components/CopyButton";

/** A command as it would be typed, with a button that copies exactly what is shown. */
export default function CopyCommand({ command, className, label }: { command: string; className?: string; label?: string }) {
  return (
    <div className={className ? `cmd ${className}` : "cmd"}>
      <code>{command}</code>
      <CopyButton text={command} aria-label={label ?? `Copy the command: ${command}`} />
    </div>
  );
}
