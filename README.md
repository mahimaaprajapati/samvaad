# Samvaad

Samvaad is a gentle, multilingual companion for older adults and anyone who wants a simpler way to use everyday digital tools. The first screen centers a friendly character, with both voice and text conversations.

## Included

- Hindi, Hinglish, and English conversation with local sample replies (no live AI service is connected).
- Browser speech recognition and speech playback where the browser supports them.
- Reminders saved in this browser, with optional notifications while the app is open.
- In-browser OCR for document photos; OCR language files are downloaded from a public CDN when first used. Images are processed in the browser.
- Pension, banking, and healthcare sample guidance, clearly labelled as demonstrations.
- Consent-based preferences, accessibility controls, and an optional trusted contact.

Conversations, reminders, preferences, and trusted contact details are stored in the browser's local storage. This is not encrypted storage. Do not enter passwords, PINs, one-time codes, real banking credentials, or confidential government information. Reminder alerts cannot run reliably after the app is closed. Handwriting and low-quality Hindi OCR may be inaccurate.

## Run locally

Requires Bun 1.x.

```sh
bun install
bun run dev --host 0.0.0.0
```

Open `http://localhost:8080`. Voice input depends on browser support and microphone permission. Typing remains available in every browser.

## Docker

The included Docker setup runs the local development server on port 8080:

```sh
docker compose up --build
```

Then open `http://localhost:8080`.

## Verify

```sh
bunx vitest run src/test/samvaad.test.ts
```