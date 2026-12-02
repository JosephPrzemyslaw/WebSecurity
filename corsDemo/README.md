# CORS live demo — user list

Two origins on localhost; the browser's CORS check sits between them.

- **Page (origin A):** `http://localhost:3000` — serves `page/index.html`
- **Resource (origin B):** `http://localhost:4000` — serves `GET /users`

The resource server sends `Access-Control-Allow-Origin: *`. There are two demos:
**(1)** it works with `*`, and **(2)** you remove that header in Burp and it breaks.

## Run

**Terminal 1 — resource server (B), no dependencies:**
```
node resourceServer/server.js
```

**Terminal 2 — page (A), any static server:**
```
cd page && python3 -m http.server 3000
# or:  npx serve page -l 3000
```

Open `http://localhost:3000`. The page has two buttons.

## Same-origin baseline (the SOP line)

- **Load users (same-origin → :3000)** — fetches `./users-local.json` from the page's
  own origin. Always works, no CORS header involved — SOP allows same-origin reads.
- **Load users (cross-origin → :4000)** — the fetch the two demos below are about.

Same `fetch()` code; only the origin differs. That is the line SOP draws — and the line
CORS exists to cross.

## Demo 1 — with `*`  →  WORKS

Baseline, nothing to change. The server responds with:
```
Access-Control-Allow-Origin: *
```
Click **Load users** → the list loads. `*` means *any* origin may read the response,
so the cross-origin fetch from `:3000` is allowed.

## Demo 2 — remove the header in Burp  →  BLOCKED

1. Point your browser's proxy at Burp (`127.0.0.1:8080`); make sure localhost is proxied.
2. Burp → Proxy → **Match and replace rules** → Add:
   - **Type:** `Response header`
   - **Match:** `Access-Control-Allow-Origin: .*`   *(regex — matches the whole line)*
   - **Replace:** *(leave empty)*

Reload the page, click **Load users** → **BLOCKED**. Open the Network tab: the request
still returns `200 OK` with the full JSON — the server sent it. The browser simply
refuses to hand it to JavaScript because the header is now missing. Disable the rule
to recover.

## The two teaching points

1. **CORS gates the read, not the request.** The request always reaches the server and
   `200 OK` + data come back. CORS only decides whether the *browser* lets JavaScript
   read that response.
2. **The permission lives on the server's response.** Removing it in Burp only changes
   *your* browser — the real server still sends the data. The header is what the browser
   checks, and it has to come from the server.
