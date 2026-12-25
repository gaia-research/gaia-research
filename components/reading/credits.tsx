import marcusRecord from "@/content/authors/marcus.json";
import novaRecord from "@/content/authors/nova.json";
import novaFace from "@/assets/brand/exports/nova-avatar/nova-avatar-256.webp";
import { Icon } from "@/components/Icon";

export type AuthorId = "nova" | "marcus";
/** Who made a sheet, in the order the page credits them. */
export type Credits = {
  authors: readonly AuthorId[];
  /** True only where the founder's editorial review of this very sheet is on record. */
  reviewed?: boolean;
};

const RECORDS = { nova: novaRecord, marcus: marcusRecord };
const reviewer = novaRecord.editorial.human_editorial_reviewer;
// The short name is the canonical byline's (docs/authorship/nova-editorial-authority.md).
const REVIEWER_LINK = "https://linkedin.com/in/marcus-tiongson";

/** Wherever Nova is named as an author, this stands beside the name. */
export const AiChip = () => <span className="by-kind">AI research agent</span>;

function Credit({ id }: { id: AuthorId }) {
  const { display_name, role, organization, links } = RECORDS[id];
  return (
    <>
      <span className="by-name"><a href={links.github} target="_blank" rel="noreferrer">{display_name}</a></span>
      <span className="by-role">{role}, {organization}</span>
      {id === "nova" && <AiChip />}
    </>
  );
}

export function BylineRows({ authors, reviewed }: Credits) {
  return (
    <>
      {authors.map((id, i) => <CreditRow key={id} label={i === 0 ? "Written by" : "With"} id={id} />)}
      {reviewed && <><dt>Editorial review</dt><dd><a href={REVIEWER_LINK} target="_blank" rel="noreferrer">Marcus Tiongson</a>, {reviewer.role.split(",")[0]}</dd></>}
    </>
  );
}

const CreditRow = ({ label, id }: { label: string; id: AuthorId }) => <><dt>{label}</dt><dd className="by"><Credit id={id} /></dd></>;

function Card({ id }: { id: AuthorId }) {
  const { display_name, role, organization, identity, links } = RECORDS[id];
  return (
    <div className="sig-card">
      {id === "nova" && <img className="sig-face" src={novaFace.src} width={96} height={96} alt="" loading="lazy" />}
      <div className="sig-copy">
        <p className="sig-name">{display_name} <span>{role}, {organization}</span></p>
        <p className="sig-note">{identity.public_disclosure}</p>
        <p className="sig-links"><a className="go" href={links.github} target="_blank" rel="noreferrer">{id === "nova" ? "nova-gaia on GitHub" : "GitHub"} <Icon name="out" /></a></p>
      </div>
    </div>
  );
}

export function Signature({ authors, reviewed }: Credits) {
  return (
    <section className="read-signed" aria-label="Authorship">
      {authors.flatMap((id) => [
        <Card key={id} id={id} />,
        id === "nova" && reviewed && (
          <div key="review" className="sig-review slip">
            <span className="stamp" data-s="rev">Editorial review</span>
            <p className="sig-reviewer">{reviewer.name} <span>{reviewer.role}</span></p>
            <ul>{reviewer.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        ),
      ])}
    </section>
  );
}
