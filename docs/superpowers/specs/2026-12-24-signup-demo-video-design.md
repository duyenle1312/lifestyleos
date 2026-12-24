# Demo video on the sign-in screen

Date: 2026-12-24 · Size: small change · Approved in conversation

## Intent

Show new visitors how the app works before they sign up: shopping list, offline shopping, receipt scan, expenses, pantry.

## Design

- New `src/components/DemoVideo.tsx`, used once in `LoginView.tsx`. From `lg` it sits left of the form (landscape);
  below that it goes under the form (vertical), so sign-in stays at the top on phones.
- Autoplays muted in a loop, with Pause and "Sound on" buttons. "Sound on" restarts it from the beginning and it then
  plays once. No autoplay under reduced motion.
- Hidden on narrow screens while the emailed code is being typed. Removed if the file can't load, for example offline.
- Files in `public/demo/`, 720p, about 5 MB each. Only the shape in use is downloaded.
- `public/sw.js` skips `.mp4` requests: range responses (206) can't be cached and the file is too big for the shell cache.

## Not included

The landing page is unchanged.
