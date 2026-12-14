import fs from "fs";
import { isValidObjectId } from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/User.model.js";
import env from "../config/env.js";
import { API_VERSION } from "../constants/index.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../services/cloudinary.service.js";
import { isTextExists } from "../validations/common.validation.js";
import {
  confirmPasswordValidation,
  emailValidation,
  nameValidation,
  passwordValidation,
  usernameValidation,
} from "../validations/auth.validation.js";
import {
  checkRefreshToken,
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt.js";

const refreshTokenPath = `/api/${API_VERSION}/auth/refresh`;

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  signed: true,
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
};

/**
 * Generates and persists new access and refresh tokens for a user.
 *
 * @param {object} user - User document whose refresh token will be updated.
 * @returns {Promise<{accessToken: string, refreshToken: string}>} Issued tokens.
 */
const generateAccessAndRefreshTokens = async user => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

/**
 * Registers a new user and establishes an authenticated session.
 *
 * @param {object} req - Express request with registration fields and optional image files.
 * @param {object} res - Express response used to set cookies and return the user.
 * @returns {Promise<void>} Sends a 201 response after successful registration.
 * @throws {ApiError} When validation, uniqueness checks, or image uploads fail.
 */
export const registerUser = asyncHandler(async (req, res) => {
  let avatar, coverImage, avatarPath, coverImagePath;

  try {
    avatarPath = req.files?.avatar?.[0]?.path;
    coverImagePath = req.files?.coverImage?.[0]?.path;
    const { name, username, email, password, confirmPassword, description } =
      req.body;

    nameValidation(name);
    if (description?.trim()?.length > 500) {
      throw new ApiError(
        422,
        "description must be at most 500 characters long"
      );
    }
    passwordValidation(password);
    confirmPasswordValidation(password, confirmPassword);
    await emailValidation(email);
    await usernameValidation(username);

    const emailExists = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("-__v");

    if (emailExists) {
      throw new ApiError(409, "account already exists with this email");
    }

    const usernameExists = await User.findOne({
      username: username.trim().toLowerCase(),
    }).select("-__v");

    if (usernameExists) {
      throw new ApiError(409, "username is already taken");
    }

    if (avatarPath) {
      avatar = await uploadOnCloudinary(avatarPath, "image");

      if (!avatar) {
        throw new ApiError(500, "failed to upload avatar");
      }
    }

    if (coverImagePath) {
      coverImage = await uploadOnCloudinary(coverImagePath, "image");

      if (!coverImage) {
        throw new ApiError(500, "failed to upload coverImage");
      }
    }

    let user = await User.create({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password,
      description: description?.trim() || "",
      avatar: {
        secureUrl: avatar?.secure_url || undefined,
        publicId: avatar?.public_id || null,
      },
      coverImage: {
        secureUrl: coverImage?.secure_url || undefined,
        publicId: coverImage?.public_id || null,
      },
    });

    const { accessToken, refreshToken } =
      await generateAccessAndRefreshTokens(user);

    user = user.toJSON();
    delete user.password;
    delete user.refreshToken;
    delete user.__v;

    res
      .cookie("refreshToken", refreshToken, {
        ...cookieOptions,
        path: refreshTokenPath,
      })
      .cookie("accessToken", accessToken, cookieOptions);

    res
      .status(201)
      .json(
        new ApiResponse(201, { user, accessToken }, "user created successfully")
      );
  } catch (err) {
    if (avatarPath) {
      await fs.promises.rm(avatarPath, { force: true });
    }
    if (coverImagePath) {
      await fs.promises.rm(coverImagePath, { force: true });
    }

    if (avatar) {
      await deleteFromCloudinary(avatar?.public_id, "image");
    }
    if (coverImage) {
      await deleteFromCloudinary(coverImage?.public_id, "image");
    }

    throw err;
  }
});

/**
 * Authenticates a user with a username or email address and password.
 *
 * @param {object} req - Express request containing login credentials.
 * @param {object} res - Express response used to set cookies and return user data.
 * @returns {Promise<void>} Sends a 200 response after successful authentication.
 * @throws {ApiError} When credentials are missing, invalid, or not found.
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { usernameOrEmail, password } = req.body;

  isTextExists(usernameOrEmail, "either username or email");
  isTextExists(password, "password");

  const isEmail = usernameOrEmail.includes("@");

  let user = await User.findOne(
    isEmail
      ? { email: usernameOrEmail.trim().toLowerCase() }
      : { username: usernameOrEmail.trim().toLowerCase() }
  ).select("+password -__v");

  if (!user) {
    throw new ApiError(404, "user not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(password);
  if (!isPasswordCorrect) {
    throw new ApiError(401, "invalid credentials");
  }

  const { accessToken, refreshToken } =
    await generateAccessAndRefreshTokens(user);

  user = user.toJSON();
  delete user.password;
  delete user.refreshToken;

  res
    .cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      path: refreshTokenPath,
    })
    .cookie("accessToken", accessToken, cookieOptions);

  res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, "login successful"));
});

/**
 * Verifies the provided refresh token and rotates the token pair.
 *
 * @param {object} req - Express request containing the refresh token.
 * @param {object} res - Express response used to set replacement cookies.
 * @returns {Promise<void>} Sends a 200 response with the new access token.
 * @throws {ApiError} When the refresh token or its associated user is invalid.
 */
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.signedCookies?.refreshToken || req.body?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "unauthorized access");
  }

  let decoded;

  try {
    decoded = checkRefreshToken(incomingRefreshToken);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "expired refresh token");
    }

    throw new ApiError(401, "invalid refresh token");
  }

  const isValidUserId = isValidObjectId(decoded._id);

  if (!isValidUserId) {
    throw new ApiError(401, "invalid refresh token");
  }

  let user = await User.findById(decoded._id).select("+refreshToken -__v");

  if (!user) {
    throw new ApiError(401, "invalid refresh token");
  }

  if (incomingRefreshToken !== user?.refreshToken) {
    throw new ApiError(401, "used refresh token");
  }

  const { accessToken, refreshToken } =
    await generateAccessAndRefreshTokens(user);

  user = user.toJSON();
  delete user.refreshToken;

  res
    .cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      path: refreshTokenPath,
    })
    .cookie("accessToken", accessToken, cookieOptions);

  return res
    .status(200)
    .json(new ApiResponse(200, { accessToken }, "access token refreshed"));
});

/**
 * Invalidates the authenticated user's refresh token and clears auth cookies.
 *
 * @param {object} req - Authenticated Express request.
 * @param {object} res - Express response used to clear cookies.
 * @returns {Promise<void>} Sends a 200 response after logout.
 */
export const logoutUser = asyncHandler(async (req, res) => {
  try {
    await User.findByIdAndUpdate(
      req.user._id,
      { $unset: { refreshToken: 1 } },
      {
        runValidators: true,
        returnDocument: "after",
      }
    ).select("-__v");
  } catch (err) {
    console.error(`DB error during logout: ${err}`);
  }

  res
    .clearCookie("refreshToken", {
      ...cookieOptions,
      path: refreshTokenPath,
    })
    .clearCookie("accessToken", cookieOptions);

  res.status(200).json(new ApiResponse(200, {}, "logout successful"));
});

/**
 * Validates and updates the authenticated user's password.
 *
 * @param {object} req - Authenticated request containing the current and new passwords.
 * @param {object} res - Express response used to return the operation result.
 * @returns {Promise<void>} Sends a 200 response after the password is changed.
 * @throws {ApiError} When validation fails or the current password is incorrect.
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword, confirmNewPassword } = req.body;

  isTextExists(oldPassword, "oldPassword");
  passwordValidation(newPassword);
  confirmPasswordValidation(newPassword, confirmNewPassword);

  const user = await User.findById(req.user._id).select("+password -__v");

  if (!user) {
    throw new ApiError(404, "user not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(401, "wrong password");
  }

  const isSamePassword = await user.isPasswordCorrect(newPassword);

  if (isSamePassword) {
    throw new ApiError(400, "new password must be different from old password");
  }

  user.password = newPassword;
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "password changed successfully"));
});
