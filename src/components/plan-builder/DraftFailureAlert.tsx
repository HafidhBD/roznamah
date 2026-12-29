"use client";

import { Alert } from "@/components/ui";
import { t, type Lang } from "@/i18n/core";
import type { DraftAction } from "./useDraftEvents";

/** Visible feedback when adding or removing an occasion fails (plan builder and calendar). */
export function DraftFailureAlert({
  lang,
  failure,
  onDismiss,
  testId,
}: {
  lang: Lang;
  failure: DraftAction | null;
  onDismiss: () => void;
  testId: string;
}) {
  if (!failure) return null;
  return (
    <Alert
      tone="danger"
      testId={testId}
      onDismiss={onDismiss}
      dismissLabel={t(lang, "calendar.err.dismiss")}
    >
      {t(lang, failure === "add" ? "calendar.err.add" : "calendar.err.remove")}
    </Alert>
  );
}
