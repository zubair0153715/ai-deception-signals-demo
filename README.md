# AI Deception Signals Demo

**DEMO — signals only, not a lie detector.**

A viral-format dashboard (face mesh, signals, waveform, score) built honestly:
it measures real browser signals and labels everything it cannot do.

## What is actually measured (webcam / upload mode)
- Face landmarks — MediaPipe FaceMesh, 468 points, in-browser
- Blink rate — eye aspect ratio from eye landmarks
- Gaze deviation estimate — iris position between eye corners
- Head movement — std of nose-tip x over a rolling window
- Voice pitch variation — autocorrelation pitch (Web Audio), std over window
- Voice volume variation — RMS std over window

Nothing is uploaded. All processing is local.

## What is demo / synthetic
- 4 built-in scenarios: animated synthetic face + synthetic signal data, labelled on screen.
- The 0–100 "signal score" is deviation from a calm baseline. It is NOT a lie probability.

## The science (knowledge base inside the app)
- Human lie detection averages 54% (Bond & DePaulo 2006, 206 studies).
- No single cue is reliable (Hartwig & Bond 2011). Gaze aversion is near-zero; liars often hold MORE eye contact (Mann et al. 2012).
- Voice pitch is the strongest voice cue (small–moderate effect) — and it signals stress, not lying.
- Ekman FACS / micro-expressions, Vrij cognitive-load approach, polygraph limits (NRC 2003), voice-stress products near chance, breathing/voice physiology, baseline + culture rules.
- 5 signal entries + 12 research topics, every claim with a source. Click "research" next to any signal.

## Tests
`node tests/test_logic.js` — 25 tests (EAR/blink, gaze, variance, blink rate, pitch at 150/220 Hz, score, normalise). All passing.

Built by Zubair Ali, 2nd-year Pharm-D student, SMBBMU Larkana.
