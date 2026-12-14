import ApiError from "../utils/ApiError.js";

/**
 * Validates a video visibility value.
 *
 * @param {string} visibility - Visibility value to validate.
 * @returns {true} Indicates that the value is either public or private.
 * @throws {ApiError} When the visibility value is unsupported.
 */
export const visibilityValidation = visibility => {
  if (!["public", "private"].includes(visibility)) {
    throw new ApiError(422, "visibility must be either public or private");
  }

  return true;
};
