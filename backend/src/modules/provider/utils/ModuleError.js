class ModuleError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = 'ModuleError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = { ModuleError };
