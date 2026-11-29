// Exercises the real Express router without a database or a listening socket.
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { app } = require('../../dist/server.js');

test('health and the OpenAPI contract are exposed', async () => {
  const health = await request(app).get('/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');
  const contract = await request(app).get('/openapi.json');
  assert.equal(contract.status, 200);
  assert.ok(contract.body.openapi);
  assert.ok(contract.body.paths['/products']);
});

test('protected routes reject anonymous requests', async () => {
  for (const path of ['/users/me', '/orders']) {
    const response = await request(app).get(path);
    assert.equal(response.status, 401, path);
  }
});

test('malformed JSON produces a clear client error', async () => {
  const response = await request(app).post('/auth/login')
    .set('Content-Type', 'application/json').send('{"email":');
  assert.equal(response.status, 400);
  assert.equal(response.body.message, 'JSON inválido');
});
