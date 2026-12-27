// Talks to the apps-ai function (Supabase), which holds the AI keys and a small storage. Vercel gives every
// request a short-lived signed token; that token is all it needs, so there is no key to store here.
// APPS_AI_URL is the function's address. When it is not set, everything that needs it stays hidden.
export const isAiEnabled = () => Boolean(process.env.APPS_AI_URL);

const unavailable = message => Object.assign(new Error(message), { status: 503, expose: true });

async function call(req, body, timeout) {
  const response = await fetch(process.env.APPS_AI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${req.get('x-vercel-oidc-token')}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout)
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return response.json();
}

export async function askAI(req, { system, messages, json = false, fast = false, maxTokens = 800 }) {
  try {
    const { text } = await call(req, { system, messages, json, fast, maxTokens }, 50_000);
    return json ? JSON.parse(text) : text;
  } catch (cause) {
    console.error('AI request failed:', cause.message);
    throw unavailable('The AI is busy right now. Please try again in a minute.');
  }
}

async function store(req, body) {
  try {
    return await call(req, body, 8_000);
  } catch (cause) {
    console.error('Storage request failed:', cause.message);
    throw unavailable('This cannot be saved right now. Please try again in a minute.');
  }
}

// Reads a counter, or adds one to it
export async function count(req, key, add = 0) {
  const result = await store(req, { op: 'count', key, add });
  return Number.isInteger(result?.count) && result.count > 0 ? result.count : 0;
}

// Whether this is still within `max` uses of `key` today
export const allowToday = async (req, key, max) => (await store(req, { op: 'limit', key, max }))?.allowed === true;
