/**
 * Standardized API response wrapper for NearMate backend endpoints.
 */
class ApiResponse {
  constructor(success, message, data = null) {
    this.success = success;
    this.message = message;
    this.data = data;
  }

  static success(res, statusCode = 200, message = 'Success', data = null) {
    return res.status(statusCode).json(new ApiResponse(true, message, data));
  }

  static error(res, statusCode = 500, message = 'Something went wrong', data = null) {
    return res.status(statusCode).json(new ApiResponse(false, message, data));
  }
}

export default ApiResponse;
