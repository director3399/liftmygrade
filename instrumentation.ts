import type { Instrumentation } from "next";

export async function register() {
  // posthog-node needs the Node.js runtime. Creating the client at boot also
  // starts its autocapture of uncaught exceptions and unhandled rejections.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getPostHogClient } = await import("./lib/posthog-server");
    getPostHogClient();
  }
}

// Called by Next.js when a Server Component, Route Handler or Server Action throws
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { getPostHogClient } = await import("./lib/posthog-server");
  const distinctId = request.headers["x-posthog-distinct-id"];
  const sessionId = request.headers["x-posthog-session-id"];

  await getPostHogClient()
    ?.captureExceptionImmediate(error, {
      distinctId: Array.isArray(distinctId) ? distinctId[0] : distinctId,
      properties: {
        $session_id: Array.isArray(sessionId) ? sessionId[0] : sessionId,
        route_path: context.routePath,
        route_type: context.routeType,
      },
    })
    .catch(() => {});
};
