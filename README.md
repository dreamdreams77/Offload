# SYS.OFFLOAD

A brain dump and bandwidth monitor for people whose working memory is already full.

Type a thought, hit Enter, it's gone from the screen and safe in the buffer. When there's room for one thing, pull one thing. No folders, tags, due dates, accounts or feelings wheel.

Vanilla HTML, CSS and JS. No dependencies, no build step, no network calls. Works offline.

## Use it

| Key | Does |
| --- | --- |
| `Cmd/Ctrl + K` | Focus the command bar from anywhere |
| `Enter` | Offload |
| `Shift + Enter` | New line |
| `Cmd/Ctrl + Enter` | Pull next tick |
| `Esc` | Close the buffer drawer |

**Next tick** shows one item, oldest first. `DONE` finishes it, `SNOOZE` sends it to the back of the queue, `DROP` deletes it. Done and dropped items can be undone for 7 seconds.

**Telemetry** is three sliders (RAM, CPU, PWR) and six switches. `ZONING OUT` brings up YouTube, Reddit and `FIDGET`: a clicky key, a dial and bubble wrap. Nothing in there is counted or saved. `LOG SNAPSHOT` adds a point to the graph, which shows the last seven. `COPY ASCII CARD` puts this on the clipboard:

```
+------------------------------------------------+
| SYS.OFFLOAD                   2026-01-15 16:42 |
+------------------------------------------------+
| RAM [################....]  80%      THRASHING |
| CPU [############........]  60%     THROTTLING |
| PWR [#####...............]  25%      LOW POWER |
+------------------------------------------------+
| [x] NEED SILENCE                               |
| [x] ZONING OUT                                 |
+------------------------------------------------+
```

On a phone it's three tabs: **Dump**, **Next** and **Status**. On a wide screen everything is on one page.

Themes, scanlines and sound are in the top bar, or under **Status** on a phone.

## Run locally

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. Opening `index.html` straight from disk also works, but without offline caching or install, since service workers need `localhost` or HTTPS.

## Host on GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings > Pages**. Under **Source**, choose **Deploy from a branch**.
3. Pick your branch and `/ (root)`, then save.

It goes live at `https://<user>.github.io/<repo>/` after a minute or so. All paths are relative, so any repo name works.

## Install

- **Chrome or Edge, desktop:** click the install icon in the address bar.
- **Safari, macOS Sonoma or later:** File > Add to Dock.
- **iPhone or iPad:** Share > Add to Home Screen.
- **Android:** browser menu > Install app or Add to Home screen.

After a deploy, the first launch still shows the old version while the new one downloads. The launch after that is current.

## Data

Everything is in `localStorage`, in this browser, on this device. Nothing syncs, and clearing site data erases it, so use `EXPORT JSON` now and then. Safari can also clear storage for sites you haven't opened in a while, so install it on iOS.

`IMPORT JSON` merges and never overwrites existing records. It also takes hand-written files. This is valid:

```json
["buy milk", "look into that flaky test", { "text": "https://example.com", "tag": "LINK" }]
```

An export looks like this:

```js
{
  "deck":      { "ram": 80, "cpu": 60, "pwr": 25, "flags": ["NEED SILENCE"] },
  "snapshots": [{ "at": "<ISO time>", "ram": 80, "cpu": 60, "pwr": 25, "flags": [] }],
  "items":     [{ "id": "...", "text": "...", "tag": "EXEC", "status": "open", "createdAt": "<ISO time>", "doneAt": null }]
}
```

From the devtools console, the live data is `JSON.parse(localStorage['sys.offload.v1'])`.

## Hack on it

| File | What's in it |
| --- | --- |
| `index.html` | Everything: themes at the top of the CSS, tagging rules, gauges and switches at the top of the JS |
| `sw.js` | Offline cache |
| `manifest.json` | Install metadata and icon |
