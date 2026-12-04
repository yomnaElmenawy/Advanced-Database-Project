const test = require('node:test');
const assert = require('node:assert');

process.env.NODE_ENV = 'test';
const errorHandler = require('../middleware/errorHandler');

function run(err) {
  const res = {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  errorHandler(err, {}, res, () => {});
  return res;
}

test('validation errors become 400 with readable messages', () => {
  const res = run({ name: 'ValidationError', errors: { name: { message: 'Recipe name is required' } } });
  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(res.body.error, 'Recipe name is required');
});

test('bad ObjectId becomes 400', () => {
  assert.strictEqual(run({ name: 'CastError', kind: 'ObjectId' }).statusCode, 400);
});

test('bad number cast becomes 400, not 500', () => {
  const res = run({ name: 'CastError', kind: 'Number', path: 'prepTime' });
  assert.strictEqual(res.statusCode, 400);
  assert.match(res.body.error, /prepTime/);
});

test('blocked CORS origin becomes 403', () => {
  assert.strictEqual(run(new Error('CORS: origin http://evil.example not allowed')).statusCode, 403);
});

test('malformed JSON becomes 400', () => {
  assert.strictEqual(run({ type: 'entity.parse.failed' }).statusCode, 400);
});

test('unknown errors are 500 and do not leak details', () => {
  const res = run(new Error('secret internal detail'));
  assert.strictEqual(res.statusCode, 500);
  assert.strictEqual(res.body.error, 'Internal server error');
});
