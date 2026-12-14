/**
 * Serializes an application error as a JSON response.
 *
 * @param {Error} err - Error forwarded by an Express middleware or route.
 * @param {object} _req - Express request associated with the error.
 * @param {object} res - Express response used to send the error payload.
 * @param {Function} _next - Express error-forwarding callback (unused).
 * @returns {object} The response containing the error status and details.
 */
const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Something went wrong",
    errors: err.errors || [],
  });
};

export default errorHandler;
