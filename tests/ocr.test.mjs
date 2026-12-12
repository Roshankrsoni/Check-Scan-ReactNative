import test from 'node:test';
import assert from 'node:assert/strict';
import { extractCheckData } from '../services/ocr.ts';

const data = {
  bank_name: null, payer_name: null, payee_name: null, check_number: '0001',
  account_number: null, routing_number: null, micr_line: null, amount_numeric: 0,
  amount_words: null, check_date: null, signature_present: false, currency: null,
  confidence_score: { bank_name: 0, payer_name: 0, payee_name: 0, amount: 100, micr_line: 0 },
};
const signal = new AbortController().signal;
const auth = { provider: 'OpenAI', key: 'test-credential' };
const luna = value => Response.json({ status: 'completed', output: [
  { type: 'reasoning' },
  { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(value) }] },
] });

test('Luna sends a single structured vision request and preserves leading zeros', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => luna(data));
  assert.deepEqual(await extractCheckData('jpeg', auth, signal), data);
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, 'https://api.openai.com/v1/responses');
  assert.equal(options.headers.Authorization, 'Bearer test-credential');
  assert.equal(options.signal, signal);
  assert.ok(!options.body.includes(auth.key));
  const body = JSON.parse(options.body);
  assert.equal(body.model, 'gpt-6-luna');
  assert.equal(body.store, false);
  assert.equal(body.text.format.strict, true);
  assert.equal(body.input[0].content[0].image_url, 'data:image/jpeg;base64,jpeg');
});

test('Gemini uses its own authentication header', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({
    candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }],
  }));
  assert.deepEqual(await extractCheckData('jpeg', { ...auth, provider: 'Gemini' }, signal), data);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.ok(!url.includes(auth.key));
  assert.equal(options.headers['x-goog-api-key'], auth.key);
  assert.equal(options.headers.Authorization, undefined);
});

test('rejects incomplete data and invalid confidence', async t => {
  t.mock.method(globalThis, 'fetch', async () => luna({ ...data, confidence_score: { ...data.confidence_score, amount: 101 } }));
  await assert.rejects(extractCheckData('jpeg', auth, signal), /Incomplete/);
});

test('does not retry or echo provider errors', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(auth.key, { status: 429 }));
  await assert.rejects(extractCheckData('jpeg', auth, signal), error =>
    error.message.includes('quota') && !error.message.includes(auth.key));
  assert.equal(fetch.mock.callCount(), 1);
});
