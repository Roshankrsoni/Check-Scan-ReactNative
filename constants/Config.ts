export type Credentials = { provider: 'OpenAI' | 'Gemini'; key: string };
export type Capture = { uri: string; width: number; height: number };

// Only camera captures can trigger uploads. Never put credentials in navigation state.
export const session: { auth?: Credentials; capture?: Capture } = {};
