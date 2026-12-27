"use client";

import NextError from "next/error";
import posthog from "posthog-js";
import { useEffect } from "react";

// React render errors are caught by Next.js before they reach window.onerror,
// so they have to be reported from here.
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    // global-error replaces the root layout, so it needs its own html and body
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
