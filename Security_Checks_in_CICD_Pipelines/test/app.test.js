const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../app');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('GET / returns the greeting and security headers', async () => {
  const response = await fetch(`${baseUrl}/`);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'Hello, World! This is a sample Node.js app.');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'SAMEORIGIN');
});

test('POST /data returns the received JSON object', async () => {
  const payload = { course: 'DevOps', lab: 9 };
  const response = await fetch(`${baseUrl}/data`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: 'Data received successfully.',
    data: payload,
  });
});

test('POST /data rejects invalid JSON values without exposing details', async () => {
  for (const body of ['null', '[]', '{}', '"text"']) {
    const response = await fetch(`${baseUrl}/data`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: 'Request body must be a non-empty JSON object.',
    });
  }
});

test('malformed JSON receives a generic client error', async () => {
  const response = await fetch(`${baseUrl}/data`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"invalid"',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invalid request.' });
});
