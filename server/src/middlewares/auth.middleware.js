import { isValidObjectId } from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.model.js";
import { checkAccessToken } from "../utils/jwt.js";

/**
 * Creates middleware that verifies a request's access token.
 *
 * @param {boolean} optional - Whether requests without a token may continue.
 * @returns {Function} Express middleware that sets `req.user` when authenticated.
 */
const authenticate = optional =>
  asyncHandler(async (req, _res, next) => {
    const authHeader = req.headers?.authorization;

    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.signedCookies?.accessToken;

    if (!token) {
      if (optional) {
        return next();
      }

      throw new ApiError(401, "unauthorized access");
    }

    try {
      const decoded = checkAccessToken(token);

      const isValidUserId = isValidObjectId(decoded._id);

      if (!isValidUserId) {
        throw new ApiError(401, "invalid access token");
      }

      const user = await User.findById(decoded._id).select("-__v");

      if (!user) {
        throw new ApiError(401, "invalid access token");
      }

      req.user = user;

      return next();
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }

      if (err.name === "TokenExpiredError") {
        throw new ApiError(401, "access token expired");
      }

      throw new ApiError(401, "invalid access token");
    }
  });

export const verifyAccessToken = authenticate(false);
export const optionalVerifyAccessToken = authenticate(true);
