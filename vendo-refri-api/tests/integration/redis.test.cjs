// Run only against an isolated Redis instance: this test invalidates the catalog.
process.env.REDIS_URL ||= 'redis://127.0.0.1:6379';
process.env.CACHE_TTL_SECONDS = '1';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createClient } = require('redis');
const { redis, connectRedis, cached, invalidateCatalog, publishOrder } = require('../../dist/shared/redis');

test('Redis cache TTL, invalidation and Pub/Sub', { timeout: 10000 }, async () => {
  connectRedis();
  await new Promise((resolve, reject) => {
    if (redis.isReady) return resolve();
    redis.once('ready', resolve);
    redis.once('error', reject);
  });
  const subscriber = createClient({ url: process.env.REDIS_URL });
  subscriber.on('error', () => {});
  await subscriber.connect();
  try {
    let loads = 0;
    const load = async () => ({ value: ++loads });
    const suffix = `test:${Date.now()}`;
    assert.deepEqual(await cached(suffix, load), { value: 1 });
    assert.deepEqual(await cached(suffix, load), { value: 1 });
    const generation = await redis.get('vr:catalog:generation');
    const key = `vr:catalog:${generation}:${suffix}`;
    const remainingMs = await redis.pTTL(key);
    assert.ok(remainingMs > 0 && remainingMs <= 1000);
    await invalidateCatalog();
    assert.notEqual(await redis.get('vr:catalog:generation'), generation);
    assert.deepEqual(await cached(suffix, load), { value: 2 });
    await new Promise(resolve => setTimeout(resolve, 1200));
    assert.deepEqual(await cached(suffix, load), { value: 3 });

    let receive;
    const received = new Promise(resolve => { receive = resolve; });
    await subscriber.subscribe('orders.created', message => receive(JSON.parse(message)));
    await publishOrder('orders.created', 'test-order');
    const event = await Promise.race([received, new Promise((_, reject) => setTimeout(() => reject(Error('event timeout')), 2000))]);
    assert.equal(event.orderId, 'test-order');
    assert.equal(event.type, 'orders.created');
    assert.ok(event.eventId);
  } finally {
    await subscriber.quit();
    await redis.quit();
  }
});
