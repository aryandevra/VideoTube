import ApiError from "../utils/ApiError.js";

/**
 * Validates that a required text value contains non-whitespace characters.
 *
 * @param {string} text - Text value to validate.
 * @param {string} fieldName - Name used in the validation error message.
 * @returns {true} Indicates that the value is valid.
 * @throws {ApiError} When the value is empty or contains only whitespace.
 */
export const isTextExists = (text, fieldName) => {
  if (!text?.trim()) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  return true;
};

/**
 * Validates that a required file value was provided.
 *
 * @param {object} file - File value to validate.
 * @param {string} fieldName - Name used in the validation error message.
 * @returns {true} Indicates that the value is valid.
 * @throws {ApiError} When the file value is missing.
 */
export const isFileExists = (file, fieldName) => {
  if (!file) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  return true;
};

/**
 * Ensures trimmed text does not exceed the configured character limit.
 *
 * @param {string} text - Text value to validate.
 * @param {string} fieldname - Name used in the validation error message.
 * @param {number} length - Maximum permitted number of characters.
 * @returns {true} Indicates that the value is valid.
 * @throws {ApiError} When the trimmed value exceeds the limit.
 */
export const maxTextLengthValidation = (text, fieldname, length) => {
  if (text?.trim()?.length > length) {
    throw new ApiError(
      422,
      `${fieldname} must be at most ${length} characters long`
    );
  }

  return true;
};

/**
 * Parses and validates one-based pagination parameters.
 *
 * @param {number|string} page - Requested page number.
 * @param {number|string} limit - Maximum number of records per page.
 * @returns {{pageNumber: number, limitNumber: number}} Parsed pagination values.
 * @throws {ApiError} When either value is invalid or the limit exceeds 100.
 */
export const validatePagination = (page, limit) => {
  const pageNumber = Number(page);
  const limitNumber = Number(limit);

  if (
    !Number.isInteger(pageNumber) ||
    !Number.isInteger(limitNumber) ||
    pageNumber < 1 ||
    limitNumber < 1 ||
    limitNumber > 100
  ) {
    throw new ApiError(422, "invalid pagination parameters");
  }

  return { pageNumber, limitNumber };
};

/**
 * Confirms that the authenticated user owns the supplied asset.
 *
 * @param {object} object - document containing an owner or user ID.
 * @param {object} req - Express request containing the authenticated user.
 * @returns {true} Indicates that the authenticated user owns the document.
 * @throws {ApiError} When the authenticated user does not own the document.
 */
export const hasAccess = (object, req) => {
  let requestUserId = req.user?._id?.toString();

  if (
    object.owner?.toString() !== requestUserId &&
    object.user?.toString() !== requestUserId
  ) {
    throw new ApiError(403, "unauthorized access");
  }

  return true;
};
