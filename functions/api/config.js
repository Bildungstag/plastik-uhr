// Einstellungen der Plastik-Uhr (Startzeitpunkt, Unterzeile).
// GET  /api/config  -> aktuelle Einstellung (öffentlich, der Fernseher liest sie)
// POST /api/config  -> neue Einstellung speichern (nur mit Passwort)
// Speicher: Cloudflare KV, Bindung CONFIG. Passwort: Secret ADMIN_PASSWORT.

const SCHLUESSEL = "config";

function antwort(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function gleich(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function onRequestGet({ env }) {
  const roh = await env.CONFIG.get(SCHLUESSEL);
  return antwort(roh ? JSON.parse(roh) : { start: null, titel: "" });
}

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORT) return antwort({ fehler: "Kein Passwort auf dem Server eingerichtet." }, 503);
  let daten;
  try { daten = await request.json(); } catch { return antwort({ fehler: "Ungültige Anfrage." }, 400); }
  if (!gleich(daten.passwort, env.ADMIN_PASSWORT)) return antwort({ fehler: "Das Passwort stimmt nicht." }, 401);

  const t = Date.parse(daten.start);
  if (isNaN(t)) return antwort({ fehler: "Ungültiges Datum." }, 400);
  const titel = typeof daten.titel === "string" ? daten.titel.trim().slice(0, 140) : "";

  const konfig = { start: new Date(t).toISOString(), titel, aktualisiert: new Date().toISOString() };
  await env.CONFIG.put(SCHLUESSEL, JSON.stringify(konfig));
  return antwort(konfig);
}
