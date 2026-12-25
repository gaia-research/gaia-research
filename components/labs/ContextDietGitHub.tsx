"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { parsePublicGitHubUrl } from "@/lib/context-diet/github";

type GitHubFile = { name: string; url: string; size?: number; content?: string };
type GitHubAnswer = { ok: boolean; error?: string; file?: GitHubFile; files?: GitHubFile[] };

// parsePublicGitHubUrl's own refusals, said more plainly.
const LINK_ERRORS: Record<string, string> = {
  "Enter a complete public GitHub URL.": "That isn’t a full link. Start with https://github.com/",
  "Only public https://github.com URLs are supported.": "Only public https://github.com links work here.",
  "Use a GitHub repository or file URL.": "Link to a repo or a file, for example https://github.com/owner/repo",
  "Invalid GitHub repository name.": "That repo name isn’t one GitHub would accept.",
  "Use a repository URL or a GitHub /blob/ file link.": "Link to the repo itself, or to a file with /blob/ in its address.",
  "That link is not a recognized agent-context file.": "That file isn’t one agents read by default. Try a CLAUDE.md, AGENTS.md or .cursorrules, or paste the text instead.",
};

/** What is wrong with a link, or null. The server applies the same rules again. */
function linkProblem(url: string): string | null {
  try {
    parsePublicGitHubUrl(url);
    return null;
  } catch (error) {
    return (error instanceof Error && LINK_ERRORS[error.message]) || "We couldn’t read that link.";
  }
}

/** The server's refusals name a cause the reader can act on; its failures do not. */
class Refusal extends Error {}

async function askGitHub(url: string): Promise<GitHubAnswer> {
  const response = await fetch(`/api/context-diet/github?url=${encodeURIComponent(url)}`);
  const answer = (await response.json()) as GitHubAnswer;
  if (response.ok && answer.ok) return answer;
  if (response.status < 500 && answer.error) throw new Refusal(answer.error);
  throw new Error(answer.error);
}

export function ContextDietGitHub({ onFile }: { onFile: (name: string, content: string) => void }) {
  const [url, setUrl] = useState("");
  const [files, setFiles] = useState<GitHubFile[]>([]);
  const [chosen, setChosen] = useState("");
  const [busy, setBusy] = useState<"looking" | "fetching" | null>(null);
  const [error, setError] = useState<{ text: string; badLink: boolean } | null>(null);
  const firstFile = useRef<HTMLInputElement>(null);

  // A finished scan replaces the list: take the reader to it.
  useEffect(() => { if (files.length > 0) firstFile.current?.focus(); }, [files]);

  async function find(event: FormEvent) {
    event.preventDefault();
    const link = url.trim();
    if (busy || !link) return;
    setFiles([]);
    setChosen("");
    const problem = linkProblem(link);
    if (problem) return setError({ text: problem, badLink: true });

    setError(null);
    setBusy("looking");
    try {
      const answer = await askGitHub(link);
      const found = answer.file ? [answer.file] : answer.files ?? [];
      setFiles(found);
      if (found.length === 0) setError({ text: "We found none of the usual agent-context files in that repo. If yours has another name, paste its text instead.", badLink: false });
    } catch (reason) {
      setError(reason instanceof Refusal
        ? { text: reason.message, badLink: true }
        : { text: "We couldn’t read that repo from GitHub. Try again, or paste the file’s text instead.", badLink: false });
    } finally {
      setBusy(null);
    }
  }

  async function use() {
    const file = files.find((f) => f.url === chosen);
    if (!file) return;
    setError(null);
    setBusy("fetching");
    try {
      const content = file.content ?? (await askGitHub(file.url)).file?.content;
      if (content === undefined) throw new Error("The answer held no file.");
      onFile(file.name, content);
    } catch (reason) {
      setError({ text: reason instanceof Refusal ? reason.message : "We couldn’t fetch that file. Try again, or paste its text instead.", badLink: false });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <form onSubmit={find} noValidate>
        <div className="field">
          <label htmlFor="cdl-gh-url">Link to a public repo, or straight to the file</label>
          <div className="cdl-github-row">
            <input
              className="input"
              id="cdl-gh-url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://github.com/owner/repo"
              aria-describedby="cdl-gh-error cdl-gh-hint"
              aria-invalid={error?.badLink ?? false}
              autoComplete="off"
              spellCheck={false}
            />
            <button type="submit" className="btn" disabled={busy !== null || !url.trim()}>{busy === "looking" ? "Looking…" : "Find files"}</button>
          </div>
        </div>
      </form>
      <p className="field-error" id="cdl-gh-error" role="alert">{error?.text}</p>
      <p className="cdl-fine" id="cdl-gh-hint">We look for the usual agent-context files. Our server reads the repo’s file list and the one file you choose. It only follows github.com links.</p>
      <div aria-live="polite">
        {files.length > 0 && (
          <fieldset className="cdl-files">
            <legend>Which file should we weigh?</legend>
            {files.map((file, i) => (
              <label key={file.url}>
                <input ref={i === 0 ? firstFile : undefined} type="radio" name="github-context-file" checked={chosen === file.url} onChange={() => setChosen(file.url)} />
                <span>{file.name}</span>
                {file.size !== undefined && <small className="num">{`${file.size.toLocaleString("en-US")} bytes`}</small>}
              </label>
            ))}
            <button type="button" className="btn btn-primary" disabled={!chosen || busy !== null} onClick={use}>{busy === "fetching" ? "Fetching…" : "Use this file"}</button>
          </fieldset>
        )}
      </div>
    </>
  );
}
