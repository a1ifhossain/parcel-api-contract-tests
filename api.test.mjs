import {test, beforeEach, afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createApi} from './server.mjs';

let server, base;
beforeEach(async () => {
  server = createApi().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
afterEach(async () => {
  await new Promise(resolve => server.close(resolve));
});
function post(body, type = 'application/json') {
  return fetch(base + '/parcels', {method: 'POST', headers: {'content-type': type}, body});
}
test('registered parcel is retrievable with its initial status', async () => {
  const expected = {id: 'P-0042', status: 'received'};
  const created = await post(JSON.stringify({id: expected.id}));
  assert.equal(created.status, 201);
  assert.deepEqual(await created.json(), expected);
  const found = await fetch(base + '/parcels/P-0042');
  assert.equal(found.status, 200);
  assert.match(found.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await found.json(), expected);
});
test('simultaneous duplicate registrations admit one parcel', async () => {
  const requests = [1, 2].map(() => post('{"id":"P-0042"}'));
  assert.deepEqual((await Promise.all(requests)).map(r => r.status).sort(), [201, 409]);
});
for (const [name, body, type, status, error] of [
  ['malformed JSON','{','application/json',400,'Invalid JSON'],
  ['invalid identifier','{"id":"42"}','application/json',422,'Invalid parcel ID'],
  ['unsupported format','P-0042','text/plain',415,'JSON required']
]) test(name, async () => {
  const response = await post(body, type);
  assert.equal(response.status, status);
  assert.deepEqual(await response.json(), {error});
});
test('missing parcel returns a JSON error', async () => {
  const response = await fetch(base + '/parcels/P-0000');
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {error: 'Not found'});
});
