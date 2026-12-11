# Multilingual voice laboratory

## Current scope

Phase 14 public workspace update: the conversation widget is text-only. The previously tested local speech adapter remains inactive development source; no audio playback or microphone is enabled in the public demo.

VoxNexus retains all eight original personas, 32 service definitions and 24 reviewed greetings. The React voice widget runs an explicit scripted, fictional session. It never requests microphone permission, invokes the Vapi SDK, records speech, starts a real call or creates an appointment. Session text is stored only in component memory, limited to 24 transcript entries, and can be cleared or discarded on close. No free-text input is collected.

| Language | Locale preference | Behavior |
| --- | --- | --- |
| English | en-IN | Localized greeting, sample turn and language switch |
| Hindi | hi-IN | Localized greeting, sample turn and language switch |
| Marathi | mr-IN | Localized greeting, sample turn and language switch |

The interface labels remain primarily English. The language selector changes conversation content explicitly, without automatic recognition or language detection.

## Modules and session lifecycle

- client/src/lib/voiceConfig.js: language labels and locale metadata; original Azure voice IDs retained for reference only.
- client/src/lib/voiceSession.js: pure immutable session transitions for start, language, sample, mute, clear, end and restart.
- client/src/lib/localSpeech.js: optional playback adapter for browser speech synthesis. Selects a matching language only when the voice reports localService=true. No fallback to remote voices. Playback requires a user action, and changing state or closing cancels owned playback. Stale callbacks are ignored.
- client/src/components/VoiceWidget.jsx: dialog, keyboard controls and text transcript; no public playback controls.

Device voices may be absent or not loaded. The text transcript always remains usable. The browser's localService flag is a capability declaration, not independently verified proof of OS-level network isolation. Playback quality and actual audio output vary by browser and installed voices.

## Provider configuration

Original Vapi, Azure, Deepgram, Groq and ElevenLabs references are retained as inactive source or dependency metadata. Current provider compatibility, costs, voice availability, microphone capture, live speech recognition and real model responses have not been verified. Do not provision or call live services. The public demonstration requires no provider key.

## Verification

Run node --test scripts/check-voice.mjs. The tests cover all 24 agent/language combinations, explicit language switching, immutable bounded transcripts, session lifecycle, invalid configuration, mocked local voice selection, cancellation, missing voice fallback and errors. Full-stack and disposable MongoDB CI remain required. Browser and physical device audio verification are distinct from mocked adapter verification.

## Verified implementation result

At implementation commit `ff7171ecea4f1d8effd7ac0fda80e61641755a2b`, [full-stack CI 48881646265](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48881646265) and [MongoDB CI 48881646146](https://github.com/brajesh31-dev/Multilingual-AI-Voice-Agent-and-CRM-Platform/actions/runs/48881646146) passed. Eight new voice tests and all 38 previous tests passed (46 total). The original React production build, server syntax and catalog smoke checks passed. This completes the scoped offline voice-session and mocked local playback adapter milestone. Phase 14 subsequently verified the text-only Hindi dialogue through Chromium. Physical audio, microphone capture and live provider compatibility remain unverified.
