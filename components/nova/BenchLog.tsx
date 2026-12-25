import { Icon } from "@/components/Icon";
import type { Evaluation } from "@/lib/nova-evaluations/parse";
import { StatusWord } from "./EvaluationSheet";

export const countOf = (evaluations: readonly Evaluation[]) => `${evaluations.length} ${evaluations.length === 1 ? "evaluation" : "evaluations"}`;

/** Every evaluation on one line each: number, question, scope, follow-ups, date and status. */
export function BenchLog({ id, evaluations }: { id: string; evaluations: readonly Evaluation[] }) {
  return (
    <section className="nova-log" aria-labelledby={id}>
      <div className="nova-log-head">
        <h2 id={id}>The bench log</h2>
        <p>{countOf(evaluations)}{evaluations.length > 1 && ", newest first"}</p>
      </div>
      <ol>
        {evaluations.map((e) => (
          <li key={e.id}>
            <span className="nova-log-no">{e.number}</span>
            <div className="nova-log-what">
              <a className="nova-log-q" href={`#${e.id}`}>{e.question}</a>
              {e.facts && <p>{e.facts.scope}</p>}
              {e.followUps.map((s) => <a key={s.id} className="nova-log-more" href={`#${s.id}`}><Icon name="plus" /><span>{s.text}</span></a>)}
            </div>
            {e.facts && <div className="nova-log-when"><time dateTime={e.facts.iso}>{e.facts.date}</time><StatusWord word={e.facts.status} /></div>}
          </li>
        ))}
      </ol>
    </section>
  );
}
