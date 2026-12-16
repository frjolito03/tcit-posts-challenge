class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

class ValidationError extends HttpError {
  constructor(details) {
    super(400, 'Datos inválidos', details);
  }
}

class NotFoundError extends HttpError {
  constructor(message = 'Recurso no encontrado') {
    super(404, message);
  }
}

module.exports = { HttpError, ValidationError, NotFoundError };
