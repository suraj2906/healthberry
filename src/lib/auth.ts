// Minimal single-clinic auth: one shared staff password. On login we set an
// httpOnly cookie holding the AUTH_SECRET; middleware checks it on every
// clinician route. Good enough for one clinic on a trusted device.

export const SESSION_COOKIE = "hb_session";

export function sessionToken(): string {
  return process.env.AUTH_SECRET ?? "dev-secret";
}

export function checkPassword(password: string): boolean {
  const expected = process.env.CLINICIAN_PASSWORD ?? "healthberry2026";
  return typeof password === "string" && password === expected;
}
