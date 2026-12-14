import jwt from "jsonwebtoken";
import env from "../config/env.js";

const JWT_ALGORITHM = "HS256";

/**
 * Signs an access token containing the user's ID and username.
 *
 * @param {object} user - User document or object with `_id` and `username`.
 * @returns {string} Signed access token.
 */
export const generateAccessToken = user => {
  return jwt.sign(
    {
      _id: user._id.toString(),
      username: user.username,
    },
    env.JWT_ACCESS_SECRET,
    {
      algorithm: JWT_ALGORITHM,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    }
  );
};

/**
 * Signs a refresh token containing the user's ID.
 *
 * @param {object} user - User document or object with an `_id`.
 * @returns {string} Signed refresh token.
 */
export const generateRefreshToken = user => {
  return jwt.sign(
    {
      _id: user._id.toString(),
    },
    env.JWT_REFRESH_SECRET,
    {
      algorithm: JWT_ALGORITHM,
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    }
  );
};

/**
 * Verifies an access token using the configured access-token secret.
 *
 * @param {string} token - Access token to verify.
 * @returns {object} Decoded token payload.
 * @throws {Error} When the token is invalid, expired, or cannot be verified.
 */
export const checkAccessToken = token => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: [JWT_ALGORITHM],
  });
};

/**
 * Verifies a refresh token using the configured refresh-token secret.
 *
 * @param {string} token - Refresh token to verify.
 * @returns {object} Decoded token payload.
 * @throws {Error} When the token is invalid, expired, or cannot be verified.
 */
export const checkRefreshToken = token => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: [JWT_ALGORITHM],
  });
};
