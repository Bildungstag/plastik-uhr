// Gemeinsame Anmeldung für Einstellungsseite und API (Passwort: Secret ADMIN_PASSWORT).
export const COOKIE = "plastikuhr_anmeldung";
export const DAUER_S = 30 * 86400;

export function gleich(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Cookie-Wert = SHA-256 aus Passwort -> ändert sich das Passwort, sind alte Anmeldungen ungültig
export async function marke(passwort) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("plastik-uhr|" + passwort));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function cookieLesen(request, name) {
  const roh = request.headers.get("cookie") || "";
  for (const teil of roh.split(";")) {
    const i = teil.indexOf("=");
    if (i > 0 && teil.slice(0, i).trim() === name) return teil.slice(i + 1).trim();
  }
  return null;
}

export async function angemeldet(request, env) {
  if (!env.ADMIN_PASSWORT) return false;
  const c = cookieLesen(request, COOKIE);
  return !!c && gleich(c, await marke(env.ADMIN_PASSWORT));
}
