import { Icon } from "@/components/Icon";
import novaFace from "@/assets/brand/exports/nova-avatar/nova-avatar-512.webp";
import marcus from "@/content/authors/marcus.json";
import nova from "@/content/authors/nova.json";

const reviewer = nova.editorial.human_editorial_reviewer;

/** Who runs the bench: Nova, disclosed as an AI, and the editorial review where one is on record. */
export function Masthead({ reviewed }: { reviewed: boolean }) {
  return (
    <section className="nova-mast field-method" aria-labelledby="nova-mast-name">
      <img className="nova-face" src={novaFace.src} width={512} height={512} alt="" />
      <div className="nova-who">
        <h2 id="nova-mast-name">{nova.display_name}</h2>
        <p className="nova-role">{nova.role}, {nova.organization} <span className="stamp" data-s="wip">AI research agent</span></p>
        <p className="nova-disclosure">{nova.identity.public_disclosure}</p>
        <p className="nova-method">Each evaluation takes one skill from the Gaia Skill Tree and tests it on fixtures you can replay yourself.</p>
        <a className="go" href={nova.links.github} target="_blank" rel="noreferrer"><span>{nova.links.github.split("/").pop()} on GitHub</span> <Icon name="out" /></a>
      </div>
      {reviewed && (
        <div className="nova-review slip">
          <span className="stamp" data-s="rev">Editorial review</span>
          <p className="sig-reviewer"><a href={marcus.links.github} target="_blank" rel="noreferrer">{reviewer.name}</a> <span>{reviewer.role}</span></p>
          <ul>{reviewer.responsibilities.map((text) => <li key={text}>{text}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
