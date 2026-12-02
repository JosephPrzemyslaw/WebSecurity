# CORS live demo — user list

Two origins on localhost; the browser's CORS check sits between them.

- **Page (origin A):** `http://localhost:3000` — serves `page/index.html`
- **Resource (origin B):** `http://localhost:4000` — serves `GET /users`

The demo walks the natural progression: **start with no CORS (blocked) → add the header
and it works.** You toggle it by editing `resourceServer/server.js` and restarting node.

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

> ⚠️ **Node reads `server.js` once, at startup.** After every edit to `server.js` you must
> stop it (**Ctrl+C**) and run `node resourceServer/server.js` again — otherwise the old
> version keeps serving and `curl` / the browser show the *previous* header.

## Same-origin baseline (the SOP line)

- **Load users (same-origin → :3000)** — fetches `./users-local.json` from the page's
  own origin. Always works, no CORS header involved — SOP allows same-origin reads.
- **Load users (cross-origin → :4000)** — the fetch the steps below are about.

Same `fetch()` code; only the origin differs. That is the line SOP draws — and the line
CORS exists to cross.

## Step 1 — no CORS header  →  BLOCKED

In `resourceServer/server.js`, the server sends **no** `Access-Control-Allow-Origin`:
```js
// (no CORS header here)
res.setHeader("Content-Type", "application/json; charset=utf-8");
res.end(JSON.stringify(users));
```
Restart node, reload the page, click **cross-origin → :4000** → **BLOCKED**. Open the
Network tab: the request still returns `200 OK` with the full JSON — the server sent it.
The browser just refuses to hand it to JavaScript because there is no header.

## Step 2 — set it to `*`  →  WORKS

Add the header:
```js
res.setHeader("Access-Control-Allow-Origin", "*");   // any origin may read
res.setHeader("Content-Type", "application/json; charset=utf-8");
res.end(JSON.stringify(users));
```
**Restart node**, reload, click cross-origin → the list loads. `*` means *any* origin may
read the response.

## Check from the shell

```
curl -v "http://localhost:4000/users"
```
Look at the `Access-Control-Allow-Origin` line (or its absence). `curl` shows what the
**running** server sends — so after editing `server.js`, restart node or you'll see the
old value.

## (Optional) Burp — remove the header live, without touching the server

With the server on `*`, add a Burp → Proxy → Match and replace rule:
- **Type:** `Response header`
- **Match:** `Access-Control-Allow-Origin: .*`   *(regex — matches the whole line)*
- **Replace:** *(leave empty)*

Reload → **BLOCKED**, same as Step 1 — but the real server is untouched. Forging/removing
the header in Burp only changes *your* browser.

## The two teaching points

1. **CORS gates the read, not the request.** The request always reaches the server and
   `200 OK` + data come back. CORS only decides whether the *browser* lets JavaScript
   read that response.
2. **The permission lives on the server's response** — and the live server, not the file
   on disk. Edit `server.js`, then restart node for it to take effect.
