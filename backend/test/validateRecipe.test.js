const test = require('node:test');
const assert = require('node:assert');
const { escapeRegex, sanitiseRecipeBody } = require('../utils/validateRecipe');

test('valid body is accepted and numbers are converted', () => {
  const { data, errors } = sanitiseRecipeBody({
    name: '  Koshari ', category: 'Dinner', prepTime: '20', servings: 6, difficulty: 'Medium'
  });
  assert.deepStrictEqual(errors, []);
  assert.deepStrictEqual(data, { name: 'Koshari', category: 'Dinner', prepTime: 20, servings: 6, difficulty: 'Medium' });
});

test('invalid category is reported instead of silently ignored', () => {
  const { errors } = sanitiseRecipeBody({ category: 'Brunch' });
  assert.match(errors.join(), /Brunch is not a valid category/);
});

test('invalid difficulty is reported', () => {
  assert.strictEqual(sanitiseRecipeBody({ difficulty: 'Extreme' }).errors.length, 1);
});

test('non-numeric times are reported', () => {
  const { errors } = sanitiseRecipeBody({ prepTime: 'abc', cookTime: 'ten' });
  assert.deepStrictEqual(errors, ['prepTime must be a number', 'cookTime must be a number']);
});

test('unknown fields such as _id and createdAt are dropped', () => {
  const { data } = sanitiseRecipeBody({ name: 'X', _id: 'abc', createdAt: '2000-01-01', __proto__: { admin: true } });
  assert.deepStrictEqual(Object.keys(data), ['name']);
});

test('absent fields stay absent so PUT can do partial updates', () => {
  assert.deepStrictEqual(sanitiseRecipeBody({ servings: 2 }).data, { servings: 2 });
});

test('escapeRegex neutralises regex special characters', () => {
  const pattern = new RegExp(escapeRegex('a.*(b)?'));
  assert.ok(pattern.test('xa.*(b)?y'));
  assert.ok(!pattern.test('aXXXb'));
});
