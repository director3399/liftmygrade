import { PostHog } from "posthog-node";

let posthogClient: PostHog | null = null;
let hasWarnedMissingToken = false;

export function getPostHogClient(): PostHog | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (!token) {
    if (!hasWarnedMissingToken && process.env.NODE_ENV !== "production") {
      hasWarnedMissingToken = true;
      console.warn(
        "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
      );
    }
    return null;
  }

  if (!posthogClient) {
    posthogClient = new PostHog(token, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      // Route handlers are short-lived: send right away and never stall the request
      flushAt: 1,
      flushInterval: 0,
      requestTimeout: 2000,
      fetchRetryCount: 0,
      enableExceptionAutocapture: true,
    });
  }

  return posthogClient;
}

// Reads the visitor's ids from the headers posthog-js adds to same-host requests.
// Client-controlled, so only use them for analytics.
export function getPostHogRequestContext(req: Request) {
  const distinctId = req.headers.get("x-posthog-distinct-id");
  const sessionId = req.headers.get("x-posthog-session-id");

  return {
    distinctId: distinctId || crypto.randomUUID(),
    properties: {
      ...(sessionId ? { $session_id: sessionId } : {}),
      // Without a browser id, don't create a person for a one-off random id
      ...(distinctId ? {} : { $process_person_profile: false }),
    },
  };
}
