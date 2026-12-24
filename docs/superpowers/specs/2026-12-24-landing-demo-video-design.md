# Demo video on the landing page

Date: 2026-12-24 · Size: small change · Approved in conversation

## Intent

Let visitors who are still deciding see the whole flow. Reuses the sign-in demo's files in `public/demo/`.

## Design

- New section right after the stats band (`Demo.tsx`, `id="demo"`), titled "See it work, *start to finish.*", with the
  player in `DemoPlayer.tsx`.
  Landscape from `md`, vertical below it.
- Tap to play, with sound and the browser's own controls. Only the poster loads before the tap.
- If the file can't load, the poster comes back with a short message, so it can be tried again.
- The hero gets a "Watch the demo" link next to the main button. It jumps to `#demo`.
- `README.md` shows the poster under Screenshots, linked to the video.

## Not included

The hero carousel and the sign-in demo are unchanged.
