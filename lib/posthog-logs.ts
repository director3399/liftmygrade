import { SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { after } from "next/server";

// A dedicated logger for PostHog Logs. Only lines passed to logToPostHog are
// exported: console output and the global OpenTelemetry providers are untouched.
let loggerProvider: LoggerProvider | null = null;
let hasWarnedMissingConfig = false;

function getLoggerProvider(): LoggerProvider | null {
  if (loggerProvider) return loggerProvider;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  if (!token || !host) {
    if (!hasWarnedMissingConfig && process.env.NODE_ENV !== "production") {
      hasWarnedMissingConfig = true;
      const variable = token
        ? "NEXT_PUBLIC_POSTHOG_HOST"
        : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN";
      console.warn(
        `${variable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${variable} is configured`,
      );
    }
    return null;
  }

  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "liftmygrade" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/+$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeoutMillis: 2000,
        }),
      }),
    ],
  });

  return loggerProvider;
}

// Never pass form fields or error messages here: they can hold personal data.
export function logToPostHog(
  req: Request,
  level: "info" | "error",
  body: string,
  attributes: Record<string, string | number> = {},
) {
  const provider = getLoggerProvider();
  if (!provider) return;

  // Ids posthog-js adds to same-host requests, linking the log to person and replay
  const distinctId = req.headers.get("x-posthog-distinct-id");
  const sessionId = req.headers.get("x-posthog-session-id");

  provider.getLogger("liftmygrade").emit({
    body,
    severityNumber: level === "error" ? SeverityNumber.ERROR : SeverityNumber.INFO,
    severityText: level.toUpperCase(),
    attributes: {
      ...attributes,
      ...(distinctId ? { posthogDistinctId: distinctId } : {}),
      ...(sessionId ? { sessionId } : {}),
    },
  });

  // Send after the response, so the visitor never waits on log delivery
  after(() => provider.forceFlush().catch(() => {}));
}
