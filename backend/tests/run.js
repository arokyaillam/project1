import http from 'http';
import { request } from 'http';

const base = 'http://localhost:3000';

function ok(condition, msg) {
  if (!condition) { console.error('FAIL:', msg); process.exitCode = 1; }
  else console.log('ok:', msg);
}

async function postJson(path, body) {
  const bodyStr = JSON.stringify(body);
  return new Promise((res, rej) => {
    const req = http.request(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bodyStr) } }, (r) => {
      let data = '';
      r.on('data', (c) => data += c);
      r.on('end', () => res({ status: r.statusCode, body: data }));
    });
    req.on('error', rej);
    req.write(bodyStr);
    req.end();
  });
}

async function getJson(path, token) {
  return new Promise((res, rej) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const req = http.request(base + path, { method: 'GET', headers }, (r) => {
      let data = '';
      r.on('data', (c) => data += c);
      r.on('end', () => res({ status: r.statusCode, body: data }));
    });
    req.on('error', rej);
    req.end();
  });
}

(async function() {
  try {
    const h = await getJson('/health');
    ok(h.status === 200, '/health should return 200');

    const email = `test+${Date.now()}@example.com`;
  const reg = await postJson('/auth/register', { email, password: 'hunter2' });
  ok(reg.status === 200, '/auth/register should return 200');

  // invalid register
  const badReg = await postJson('/auth/register', { email: 'bad', password: '123' });
    // normalize responses that may be wrapped like { status: X, body: {...} }
    function normalize(resp) {
      // resp may be { status, body } or body may be a JSON-string of { status, body }
      try {
        let parsed = resp.body ? JSON.parse(resp.body) : null
        // unwrap stringified envelope
        if (parsed && typeof parsed === 'object' && 'status' in parsed && 'body' in parsed) {
          parsed = parsed.body
          return { status: parsed.status || resp.status, body: parsed }
        }
        // sometimes server returned { status: X, body: {...} } as top-level body
        if (parsed && typeof parsed === 'object' && 'ok' in parsed) return { status: resp.status, body: parsed }
        // fallback
        return { status: resp.status, body: parsed }
      } catch (e) {
        return { status: resp.status, body: null }
      }
    }

    const badRegNorm = normalize(badReg)
  console.log('DEBUG badReg raw:', badReg)
  console.log('DEBUG badRegNorm:', badRegNorm)
  ok(badRegNorm.body && badRegNorm.body.ok === false, 'invalid register returns error')
  // ensure validation details present and correctly shaped
  const details = badRegNorm.body ? badRegNorm.body.details : null
  ok(Array.isArray(details), 'validation details is an array')
  ok(details && details.length > 0, 'validation details not empty')
  ok(details && details[0] && details[0].path && details[0].message, 'validation detail has path and message')

  const login = await postJson('/auth/login', { email, password: 'hunter2' });
  ok(login.status === 200, '/auth/login should return 200');

  const token = JSON.parse(login.body).token;
  ok(typeof token === 'string' && token.length > 10, 'login returns a token');

  const me = await getJson('/auth/me', token);
  ok(me.status === 200, '/auth/me should return 200');

    console.log('Test run complete.');
  } catch (err) {
    console.error('Test run error', err);
    process.exitCode = 2;
  }
})();
