# MABRIG RealityShield AI — Free-only trust engine

Camera-first media literacy and evidence inspection. No paid AI calls, Hive calls, arbitrary URL fetching, face recognition, verified deepfake classifier or authenticity probabilities.

## Capabilities
- JPEG, PNG, WebP image header identification, PNG header dimensions, SHA-256, EXIF/C2PA/JUMBF marker presence (not cryptographic verification). Audio/video are hash-only.
- URL syntax and hostname review, never external URL fetch or reputation lookup.
- Optional one-call vision-language review through the fixed OpenRouter `openrouter/free` route. Zero price ceilings, privacy-oriented provider routing, 350 output-token limit, 18-second timeout, no application retry or paid fallback. Model output is unverified commentary, never a fake/real score.
- Downloadable JSON evidence record; no application database or media retention.
- API endpoints: POST /api/analyze (multipart file or URL), POST /api/url-check (JSON url), GET /api/capabilities (non-secret configuration status).
- Maximum 3 MB upload, 2 MB optional vision input. The hosting provider may impose tighter limits.

## Vercel configuration
Keep OPENROUTER_API_KEY server-side. Set REALITYSHIELD_REVIEW_TOKEN to at least 24 random characters; only the owner should know it. Cloud review requires both variables, explicit checkbox consent, and the token on each request. No token stored in local storage. Without these, local evidence remains available. Re-deploy after adding environment variables. RESEND_API_KEY is unused. HIVE_API_KEY is not called by the analysis route. Consider a dedicated OpenRouter key with zero spending limit as an additional safeguard; verify account-level settings directly. Free OpenRouter capacity and provider privacy-compatible availability may vary; failure remains inconclusive. Hosting, bandwidth and infrastructure charges are distinct from model costs.

## Verify
Node 22: npm install; node --experimental-strip-types --test tests/free-review.test.mjs; npm run typecheck; npm run build.
The unit suite mocks OpenRouter; no real inference or model-quality benchmark is claimed.

For independent context verification use trusted original sources, public fact-checking portals or reverse-image search manually. Never submit sensitive media to an external service without permission.
