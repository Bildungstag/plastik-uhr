// Einstellungen der Plastik-Uhr (Startzeitpunkt, Unterzeile).
// GET  /api/config  -> aktuelle Einstellung (öffentlich, der Fernseher liest sie)
// POST /api/config  -> neue Einstellung speichern (ohne Passwort, auf Julians Wunsch 2026-12-03)
// Speicher: Cloudflare KV, Bindung CONFIG.

const SCHLUESSEL = "config";

function antwort(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function onRequestGet({ env }) {
  const roh = await env.CONFIG.get(SCHLUESSEL);
  return antwort(roh ? JSON.parse(roh) : { start: null, titel: "" });
}

export async function onRequestPost({ request, env }) {
  let daten;
  try { daten = await request.json(); } catch { return antwort({ fehler: "Ungültige Anfrage." }, 400); }

  const t = Date.parse(daten.start);
  if (isNaN(t)) return antwort({ fehler: "Ungültiges Datum." }, 400);
  if (t > Date.now() + 366 * 86400000) return antwort({ fehler: "Datum zu weit in der Zukunft." }, 400);
  const titel = typeof daten.titel === "string" ? daten.titel.trim().slice(0, 140) : "";

  const konfig = { start: new Date(t).toISOString(), titel, aktualisiert: new Date().toISOString() };
  await env.CONFIG.put(SCHLUESSEL, JSON.stringify(konfig));
  return antwort(konfig);
}
