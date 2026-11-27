# Samvaad implementation plan

Build the supplied Samvaad specification as a mobile-first, accessible companion app with a warm, calm visual system and an original animated mascot.

## Experience
- Create a shared app shell with minimal navigation and separate Home, Conversations, Reminders, and Preferences pages.
- Build the home companion interaction, multilingual text/voice conversation, local intent-based replies, listening/speaking states, and honest browser support notices.
- Add reminder create/edit/complete/delete flows, document upload with local OCR and read-aloud, guided pension/banking/health information, consent-based preferences, and trusted-contact confirmation.
- Persist supported user data in localStorage, with clear/consent controls and safe empty states.

## Technical approach
- Use small React modules for shared state, conversation intent handling, voice input/output, mascot, and page flows within the existing TanStack Start stack.
- Keep browser APIs behind client effects and local data; no paid services, secret keys, or backend.
- Define the visual palette, typography, accessibility modes, and animations in the global design tokens; provide route-specific metadata.
- Include a small focused test for the reminder parsing/validation rules and verify core UI behavior in the running preview.
