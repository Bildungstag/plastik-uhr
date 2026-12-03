// Schützt /einstellungen: ohne Anmeldung gibt es nur die Anmeldeseite.
import { COOKIE, DAUER_S, gleich, marke, angemeldet } from "../../lib/auth.js";

function anmeldeseite(fehler) {
  const html = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Plastik-Uhr · Anmeldung</title><meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/bilder/h2org-logo.svg" type="image/svg+xml">
<style>
@font-face{font-family:"Barlow";src:url("/fonts/barlow-300.woff2") format("woff2");font-weight:300}
@font-face{font-family:"Barlow";src:url("/fonts/barlow-600.woff2") format("woff2");font-weight:600}
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font-family:"Barlow","Segoe UI",system-ui,sans-serif;color:#022e41;
  background:linear-gradient(180deg,rgba(2,46,65,.72),rgba(2,46,65,.9)),url("/bilder/wasser-standbild.jpg") center/cover,#022e41}
.karte{width:100%;max-width:400px;background:#fff;border-radius:18px;padding:32px;box-shadow:0 20px 50px rgba(0,0,0,.3)}
.kopf{display:flex;align-items:center;gap:14px;margin-bottom:22px;background:#022e41;margin:-32px -32px 24px;padding:22px 32px;border-radius:18px 18px 0 0}
.kopf img{height:34px}.kopf span{color:#fff;font-size:1.25rem;font-weight:300;border-left:1px solid rgba(255,255,255,.35);padding-left:14px}
label{display:block;font-weight:600;margin-bottom:8px}
input{width:100%;font:inherit;font-size:1.05rem;padding:12px 14px;border:2px solid #d5e3ec;border-radius:12px;color:#022e41}
input:focus{outline:none;border-color:#3c8aa5}
button{margin-top:18px;width:100%;font:inherit;font-weight:600;font-size:1.05rem;border:0;border-radius:999px;padding:13px;background:#3c8aa5;color:#fff;cursor:pointer}
button:hover{background:#4badd0}
.fehler{margin-top:14px;padding:10px 14px;border-radius:10px;background:#ffece7;color:#c23b1d;font-weight:600}
</style></head><body>
<form class="karte" method="post" action="/einstellungen/">
  <div class="kopf"><img src="/bilder/h2org-logo.svg" alt="H2Org"><span>Plastik-Uhr · Einstellungen</span></div>
  <label for="pw">Passwort</label>
  <input type="password" id="pw" name="passwort" autocomplete="current-password" autofocus required>
  <button type="submit">Anmelden</button>
  ${fehler ? '<p class="fehler">Das Passwort stimmt nicht.</p>' : ""}
</form></body></html>`;
  return new Response(html, { status: fehler ? 401 : 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  if (url.searchParams.has("abmelden")) {
    return new Response(null, { status: 303, headers: { location: "/einstellungen/",
      "set-cookie": `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` } });
  }

  if (request.method === "POST") {
    if (!env.ADMIN_PASSWORT) return anmeldeseite(true);
    const form = await request.formData().catch(() => null);
    const pw = form ? String(form.get("passwort") || "") : "";
    if (!gleich(pw, env.ADMIN_PASSWORT)) return anmeldeseite(true);
    return new Response(null, { status: 303, headers: { location: "/einstellungen/",
      "set-cookie": `${COOKIE}=${await marke(env.ADMIN_PASSWORT)}; Path=/; Max-Age=${DAUER_S}; HttpOnly; Secure; SameSite=Strict` } });
  }

  if (!(await angemeldet(request, env))) return anmeldeseite(false);
  const antwort = await next();
  const neu = new Response(antwort.body, antwort);
  neu.headers.set("cache-control", "no-store");
  return neu;
}
