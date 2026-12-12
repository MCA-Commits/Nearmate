/**
 * Handles requests to undefined routes and forwards a 404 error to errorMiddleware.
 */
function notFoundMiddleware(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export default notFoundMiddleware;
