import http from 'node:http';
import { pathToFileURL } from 'node:url';

export function createApi() {
  const parcels = new Map();
  return http.createServer(async (req, res) => {
    function reply(status, body) {
      res.writeHead(status, {'content-type': 'application/json'});
      res.end(JSON.stringify(body));
    }
    if (req.method === 'POST' && req.url === '/parcels') {
      if (req.headers['content-type']?.split(';')[0] !== 'application/json')
        return reply(415, {error: 'JSON required'});
      let raw = '';
      for await (const chunk of req) raw += chunk;
      let parcel;
      try { parcel = JSON.parse(raw); } catch { return reply(400, {error: 'Invalid JSON'}); }
      if (typeof parcel?.id !== 'string' || !/^P-[0-9]{4}$/.test(parcel.id))
        return reply(422, {error: 'Invalid parcel ID'});
      if (parcels.has(parcel.id)) return reply(409, {error: 'Already registered'});
      const record = {id: parcel.id, status: 'received'};
      parcels.set(record.id, record);
      return reply(201, record);
    }
    if (req.method === 'GET' && req.url.startsWith('/parcels/')) {
      const record = parcels.get(req.url.slice('/parcels/'.length));
      if (record) return reply(200, record);
    }
    reply(404, {error: 'Not found'});
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  createApi().listen(3100, '127.0.0.1');
