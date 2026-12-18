// The two smoke-test landing pages. Each sign-up and each finished check is
// tagged with the page it came from, so the two can be compared.
export const landingSources = {
  hr: { id: "hr", path: "/levelup", label: "Level Up landing page (/levelup)" },
  founders: { id: "founders", path: "/for-founders", label: "Founders page (/for-founders)" },
} as const;

export type LandingSource = keyof typeof landingSources;

export function isLandingSource(value: unknown): value is LandingSource {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(landingSources, value);
}

// Browser storage keys shared by the landing pages and the /levelup check.
export const SOURCE_KEY = "merlin-landing-source";
export const SIGNUP_KEY = "merlin-landing-signup";
