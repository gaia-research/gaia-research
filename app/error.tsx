"use client";

import { ErrorSheet } from "@/components/chrome/ErrorSheet";

export default function PageError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorSheet {...props} title="This page didn’t load." note="Something broke on the way here. Try again, or carry on from the ledger." />;
}
