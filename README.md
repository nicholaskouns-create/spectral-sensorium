# Spectral Sensorium

Independent smartphone observatory · AIMS Research Institute · Spectral Folio

## Install / launch
Expected Pages address: https://nicholaskouns-create.github.io/spectral-sensorium/
For branch publishing, select Settings → Pages → Deploy from a branch → main → /(root) → Save. HTTPS is required for camera, microphone, WebAuthn and service worker. On iOS use Safari → Share → Add to Home Screen. Pages deployment is not yet verified.

## Instruments
Camera capture and 64 luminance features; native TextDetector where available (manual transcription otherwise); microphone FFT and RMS; acceleration, angular velocity and orientation; GPS; approximate solar ephemeris; 16 on-demand public-data adapters; exact seven-sector spectral analysis; local passkey enrollment and cryptographic assertion checking; JSON/CSV exchange and AES-GCM encrypted IndexedDB vault.

No automatic remote sensor transmission. A requested public lookup sends its query or selected coordinates to that provider. Query cache is opt-in and unencrypted. The vault encrypts the latest observation with PBKDF2-SHA256 (600,000 iterations) and AES-256-GCM. Do not lose the passphrase. Exports are unencrypted unless explicitly sealed. No biometric templates or public facial recognition. Local credential verification does not establish legal identity, device ownership, or distinguish individual enrolled biometrics. This is a local instrument, not a remote account-authentication service.

## Mathematical construction
H = V2 ⊗ V2 ⊗ V2 (dim 125). C = J_total². The eigenvalues and multiplicities are 0:1, 2:9, 6:25, 12:28, 20:27, 30:22, 42:13.
P_b = product over a != b of (C-aI)/(b-a).
P = P_6 + P_30; rank 47. K=(C-6I)(C-30I); T=I-K²/99144. Norm(T^n-P)=(15/17)^n. The UI uses exact polynomial-sector definitions evaluated in floating point. Feature-slot tanh encoders are provisional, not learned or validated on measured data; numerical convergence alone is not evidence of denoising or increased accuracy. Simulated input is explicitly labeled.

## Reproduction
Run node test.mjs (Node 22+) and python validate.py (NumPy). The verification workflow runs both. Python calculation executed independently: ranks [1,9,25,28,27,22,13], rank 47, projector residual 2.49e-15, TP-P residual 6.02e-15, contraction 0.8823529411764708. At n=220 the operator residual was 1.0999196620202637e-12. Padded seven-qubit complex statevector: probability sum 0.9999999999999996; protected probability 0.32970027872978935 agrees with direct projection. This is a statevector projective-measurement simulation, not a compiled gate circuit or quantum-hardware run. Lean/Coq compilers unavailable; no new machine-checked proofs claimed.

## Public data
public-data.js provides 16 adapters. Provider documentation and credential-dependent research catalog are in the interface. Not all providers implement page-number pagination; not all support browser CORS; live HTTP access has not been established by the build environment. No API keys embedded. Raw response retained with source URL and retrieval time; stale cached values explicitly labeled. Credential-dependent sources are catalog links, not working adapters.

## Independent application exchange
Choose one of five profiles, export JSON, and import it using the optional receiving module in the corresponding repository. The SHA-256 digest covers deterministic sorted-key JSON, provides change detection only, and is not an authentication signature or trusted timestamp. A receiving module is available in Kiliani/integrations/sensorium.js, Radar/integrations/sensorium.js, the Mathematical City aetheris/sensorium-bridge.js, E47-Kartekeya/integrations/sensorium.js and Identity/integrations/sensorium.js. They expose readSensorium(file) and validate profile, schema and digest. Existing instrument runtimes are unchanged until an explicit consumer imports and uses the module.

## Status
Source committed; JavaScript syntax and spectral arithmetic checked. Node crypto/cache tests are supplied for CI, whose result is not yet confirmed. Real smartphone sensor permissions, passkey enrollment, installability, camera/OCR, microphone, live provider retrieval and offline browser behavior need device-level testing. Facial/voice recognition, a learned multimodal encoder, full star/planet catalog and native app runtime integration are not delivered. HOMEBASE excluded.
