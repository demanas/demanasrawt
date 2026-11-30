// Guards /jobs/* behind a password. Everything else is served straight from static assets.
// The password lives in the JOBS_PASSWORD secret (set with `npx wrangler secret put JOBS_PASSWORD`).

const COOKIE = "jobs_session";
const MAX_AGE = 60 * 60 * 24 * 180; // 180 days, so the home-screen app stays signed in

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (!path.startsWith("/jobs")) return env.ASSETS.fetch(request);

    if (path === "/jobs") return Response.redirect(url.origin + "/jobs/", 301);

    if (path === "/jobs/login" && request.method === "POST") return login(request, env, url);
    if (path === "/jobs/logout") return logout(url);

    if (await isSignedIn(request, env)) {
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set("Cache-Control", "private, no-store");
      out.headers.set("X-Robots-Tag", "noindex, nofollow");
      return out;
    }

    // Not signed in: only the page itself gets the login form; anything else (jobs.json) is refused.
    if (path === "/jobs/" || path === "/jobs/index.html") return loginPage(false);
    return new Response("Not found", { status: 404 });
  },
};

async function login(request, env, url) {
  const form = await request.formData();
  const given = String(form.get("password") || "");
  if (!env.JOBS_PASSWORD || !(await sameString(given, env.JOBS_PASSWORD))) {
    await new Promise(r => setTimeout(r, 800)); // slow down guessing
    return loginPage(true, 401);
  }
  const token = await sessionToken(env);
  return new Response(null, {
    status: 303,
    headers: {
      Location: url.origin + "/jobs/",
      "Set-Cookie": `${COOKIE}=${token}; Path=/jobs; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}

function logout(url) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: url.origin + "/",
      "Set-Cookie": `${COOKIE}=; Path=/jobs; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}

async function isSignedIn(request, env) {
  if (!env.JOBS_PASSWORD) return false;
  const cookies = request.headers.get("Cookie") || "";
  const m = cookies.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  return sameString(m[1], await sessionToken(env));
}

// The session token is an HMAC of a fixed label keyed by the password,
// so changing the password signs out every device.
async function sessionToken(env) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(env.JOBS_PASSWORD),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("jobs-session-v1"));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function sameString(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function loginPage(failed, status = 200) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<link rel="manifest" href="/manifest.json">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="apps">
<meta name="theme-color" content="#000000">
<title>jobs</title>
<link href="https://fonts.googleapis.com/css2?family=Exo+2:wght@200;300&display=swap" rel="stylesheet">
<style>
  body { margin: 0; min-height: 100vh; background: #0b0b0c; color: #e6e6e6;
         font-family: "Exo 2", system-ui, sans-serif; font-weight: 200; }
  main { box-sizing: border-box; padding: 56px 6vw; max-width: 520px; }
  a.home { color: #777; text-decoration: none; font-size: 1.1rem; }
  a.home:hover { color: #fff; }
  h1 { font-size: 2.2rem; font-weight: 300; color: #fff; margin: 28px 0 24px; }
  input, button { font: inherit; font-size: 1.15rem; color: #e6e6e6; background: transparent;
                  border: 1px solid #555; border-radius: 10px; padding: 12px 16px; }
  input { width: 100%; box-sizing: border-box; margin-bottom: 14px; }
  input:focus { outline: none; border-color: #aaa; }
  button { cursor: pointer; padding: 12px 24px; }
  button:hover { border-color: #aaa; color: #fff; }
  p.err { color: #c66; margin: 0 0 14px; }
</style>
</head>
<body>
<main>
  <a class="home" href="/">&larr; apps</a>
  <h1>jobs</h1>
  ${failed ? '<p class="err">wrong password.</p>' : ""}
  <form method="post" action="/jobs/login">
    <input type="password" name="password" placeholder="password" autocomplete="current-password" autofocus required>
    <button type="submit">enter</button>
  </form>
</main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
