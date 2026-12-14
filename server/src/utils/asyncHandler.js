/**
 * Wraps an asynchronous Express request handler and forwards rejections.
 *
 * @param {Function} requestHandler - Async request handler receiving req, res, and next.
 * @returns {Function} Express middleware that passes rejected promises to next.
 */
const asyncHandler = requestHandler => (req, res, next) =>
  Promise.resolve(requestHandler(req, res, next)).catch(next);

export default asyncHandler;
