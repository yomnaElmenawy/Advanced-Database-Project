// ============================================================
// utils/validateRecipe.js — whitelist + type-check request bodies
// No database or framework dependencies, so it can be unit tested.
// ============================================================

const VALID_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Drink'];
const VALID_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const TEXT_FIELDS = ['name', 'description', 'ingredients', 'instructions'];
const NUMBER_FIELDS = ['prepTime', 'cookTime', 'servings'];

// Escape special regex characters to prevent regex injection
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Returns { data, errors }.
 * - Only known fields are copied (prevents _id / timestamp tampering).
 * - Fields that are absent stay undefined, so PUT can do partial updates.
 * - Invalid enum or number values produce an error instead of being
 *   silently dropped (previously an invalid category on update was ignored
 *   and the API still answered 200).
 */
function sanitiseRecipeBody(body = {}) {
  const data = {};
  const errors = [];

  for (const field of TEXT_FIELDS) {
    if (body[field] != null) data[field] = String(body[field]).trim();
  }

  for (const field of NUMBER_FIELDS) {
    if (body[field] == null || body[field] === '') continue;
    const value = Number(body[field]);
    if (!Number.isFinite(value)) {
      errors.push(`${field} must be a number`);
    } else {
      data[field] = value;
    }
  }

  if (body.category != null) {
    if (VALID_CATEGORIES.includes(body.category)) data.category = body.category;
    else errors.push(`${body.category} is not a valid category`);
  }

  if (body.difficulty != null) {
    if (VALID_DIFFICULTIES.includes(body.difficulty)) data.difficulty = body.difficulty;
    else errors.push(`${body.difficulty} is not a valid difficulty`);
  }

  return { data, errors };
}

module.exports = { VALID_CATEGORIES, VALID_DIFFICULTIES, escapeRegex, sanitiseRecipeBody };
