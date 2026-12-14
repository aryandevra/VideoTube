import ApiError from "../utils/ApiError.js";

/**
 * Validates that a name is present and meets the minimum length.
 *
 * @param {string} name - Name value to validate.
 * @returns {true} Indicates that the name is valid.
 * @throws {ApiError} When the name is missing or shorter than three characters.
 */
export const nameValidation = name => {
  const normalizedName = name?.trim();

  if (!normalizedName) {
    throw new ApiError(400, "name is required");
  }

  if (normalizedName.length < 3) {
    throw new ApiError(422, "name must be at least 3 characters long");
  }

  return true;
};

/**
 * Validates username length and allowed characters.
 *
 * @param {string} username - Username value to validate.
 * @returns {true} Indicates that the username is valid.
 * @throws {ApiError} When the username is missing or violates username rules.
 */
export const usernameValidation = username => {
  const normalizedUsername = username?.trim()?.toLowerCase();

  if (!normalizedUsername) {
    throw new ApiError(400, "username is required");
  }

  if (normalizedUsername.length < 3) {
    throw new ApiError(422, "username must be at least 3 characters long");
  }
  if (normalizedUsername.length > 20) {
    throw new ApiError(422, "username must be at most 20 characters long");
  }
  if (!/^[a-z][a-z0-9._]*$/.test(normalizedUsername)) {
    throw new ApiError(
      422,
      "username must start with a letter and contain only letters(a-z), numbers(0-9), periods(.) and underscores(_)"
    );
  }

  return true;
};

/**
 * Validates that an email value matches the supported address format.
 *
 * @param {string} email - Email address to validate.
 * @returns {true} Indicates that the email address is valid.
 * @throws {ApiError} When the email is missing or malformed.
 */
export const emailValidation = email => {
  const normalizedEmail = email?.trim()?.toLowerCase();

  if (!normalizedEmail) {
    throw new ApiError(400, "email is required");
  }

  if (
    !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(normalizedEmail)
  ) {
    throw new ApiError(422, "invalid email");
  }

  return true;
};

/**
 * Validates that a password meets the minimum length.
 *
 * @param {string} password - Password value to validate.
 * @returns {true} Indicates that the password is valid.
 * @throws {ApiError} When the password is missing or shorter than six characters.
 */
export const passwordValidation = password => {
  if (!password) {
    throw new ApiError(400, "password is required");
  }

  if (password.length < 6) {
    throw new ApiError(422, "password is at least 6 characters long");
  }

  return true;
};

/**
 * Ensures a password confirmation matches the original password.
 *
 * @param {string} password - Original password.
 * @param {string} confirmPassword - Confirmation value to compare.
 * @returns {true} Indicates that the values match.
 * @throws {ApiError} When the values differ.
 */
export const confirmPasswordValidation = (password, confirmPassword) => {
  if (password !== confirmPassword) {
    throw new ApiError(400, "passwords do not match");
  }

  return true;
};
