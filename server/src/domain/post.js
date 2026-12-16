const { ValidationError } = require('./errors');

// Reglas de negocio de un Post. Sin dependencias de Express ni de la base de datos.
const POST_LIMITS = { name: 100, description: 500 };

function cleanText(value, field, errors) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push({ field, message: `${field} es obligatorio` });
    return undefined;
  }
  const text = value.trim();
  if (text.length > POST_LIMITS[field]) {
    errors.push({ field, message: `${field} admite máximo ${POST_LIMITS[field]} caracteres` });
  }
  return text;
}

/** Valida y normaliza los datos de un post nuevo. Lanza ValidationError si no son válidos. */
function newPost(input) {
  const data = input && typeof input === 'object' ? input : {};
  const errors = [];
  const name = cleanText(data.name, 'name', errors);
  const description = cleanText(data.description, 'description', errors);
  if (errors.length) throw new ValidationError(errors);
  return { name, description };
}

/** Un id de post es un entero positivo. */
function parsePostId(raw) {
  const id = Number(raw);
  if (!/^\d+$/.test(String(raw)) || !Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError([{ field: 'id', message: 'id debe ser un entero positivo' }]);
  }
  return id;
}

module.exports = { newPost, parsePostId, POST_LIMITS };
