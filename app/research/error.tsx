"use client";

import { ErrorSheet } from "@/components/chrome/ErrorSheet";

export default function ResearchError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorSheet {...props} title="This report didn’t load." note="Something broke on the way here. The publication’s source is still public. Try again, or pick another entry from the ledger." />;
}
