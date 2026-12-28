import posthog from "posthog-js";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

if (token) {
  posthog.init(token, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    defaults: "2026-08-30",
    capture_exceptions: true,
    // Links server-side events from our API routes to the same visitor
    tracing_headers: [window.location.hostname],
    debug: process.env.NODE_ENV === "development",
  });

  // Contact links are spread across many pages, so they are tracked in one place
  document.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;

      const url = new URL(link.href);
      const eventName =
        url.hostname === "wa.me"
          ? "whatsapp_link_clicked"
          : url.protocol === "mailto:"
            ? "email_link_clicked"
            : url.protocol === "tel:"
              ? "phone_link_clicked"
              : null;
      if (!eventName) return;

      posthog.capture(eventName, {
        placement:
          link.closest<HTMLElement>("[data-ph-placement]")?.dataset.phPlacement ??
          link.closest("section[id]")?.id ??
          link.closest("nav, header, footer")?.tagName.toLowerCase() ??
          "page",
        // The message the site pre-fills into WhatsApp, which names the service
        prefilled_message: url.searchParams.get("text") ?? undefined,
      });
    },
    true,
  );
} else if (process.env.NODE_ENV === "development") {
  console.error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}
