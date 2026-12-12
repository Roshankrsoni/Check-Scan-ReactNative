# CheckScan

Expo 54 mobile check scanner with OpenAI GPT-6 Luna as the default and Gemini Flash as an option.

## Run

Install dependencies with `npm ci`, then run `npx expo start` and open on a camera-equipped device. Select a provider and paste your own [OpenAI API key](https://platform.openai.com/api-keys) or [Gemini key](https://aistudio.google.com/). Tap **Scan Check**, allow camera access and capture the entire check including the MICR line.

## Privacy and cost

- Keys stay in app memory until cleared, switched or the app process exits. Backgrounding may keep the session alive. Never put a key in Expo public environment variables.
- Capturing sends a JPEG directly to the selected provider using your API account. Retries can incur additional charges. There is no automatic fallback. OpenAI requests set `store: false`. Provider retention policies still apply.
- Camera and processed files may remain in the device cache. Copying JSON puts sensitive details on the system clipboard. Use synthetic checks when testing.
- Review every field against the original. Confidence scores are model estimates. This app cannot verify a signature or check authenticity.

## Development

Run `npx tsc --noEmit` and `node --test tests/ocr.test.mjs` (Node 24). Tests mock provider calls. On device, check portrait and landscape photos, rapid shutter taps, cancelling during analysis and retrying after a network error.
