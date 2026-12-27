import { CopyButton } from "@/components/CopyButton";

/** A command as it would be typed, with a button that copies exactly what is shown. */
export default function CopyCommand({ command, className, label, prompt }: { command: string; className?: string; label?: string; /** Shows a shell prompt, which is never copied. */ prompt?: boolean }) {
  return (
    <div className={className ? `cmd ${className}` : "cmd"}>
      <code>{prompt && <span className="cmd-prompt" aria-hidden="true">$ </span>}{command}</code>
      <CopyButton text={command} aria-label={label ?? `Copy the command: ${command}`} />
    </div>
  );
}
