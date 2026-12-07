// Google Analytics 4 (property "Benzadid Intelligence", benzadidintelligence@gmail.com).
// The Measurement ID is a public id, not a secret.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-5ERKEYH0H1";

type Gtag = (...args: unknown[]) => void;

/** Send a GA4 event. Safe to call anywhere; does nothing before the tag loads or on the server. */
export function track(event: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  const g = (window as unknown as { gtag?: Gtag }).gtag;
  if (g) g("event", event, params);
}

/** A lead form was submitted successfully. form = contact | custom | course */
export function trackLead(form: string) {
  track("generate_lead", { form });
}
