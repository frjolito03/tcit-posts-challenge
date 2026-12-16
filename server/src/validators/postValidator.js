const { ValidationError } = require('../errors');

const LIMITS = { name: 100, description: 500 };

function validateText(value, field, errors) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push({ field, message: `${field} es obligatorio` });
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length > LIMITS[field]) {
    errors.push({ field, message: `${field} admite máximo ${LIMITS[field]} caracteres` });
  }
  return trimmed;
}

/** Valida y normaliza el body de creación. Lanza ValidationError si algo falla. */
function validateCreatePost(body) {
  const errors = [];
  const source = body && typeof body === 'object' ? body : {};
  const name = validateText(source.name, 'name', errors);
  const description = validateText(source.description, 'description', errors);
  if (errors.length) throw new ValidationError(errors);
  return { name, description };
}

/** Valida que el id sea un entero positivo. */
function parsePostId(raw) {
  const id = Number(raw);
  if (!/^\d+$/.test(String(raw)) || !Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError([{ field: 'id', message: 'id debe ser un entero positivo' }]);
  }
  return id;
}

module.exports = { validateCreatePost, parsePostId, LIMITS };
