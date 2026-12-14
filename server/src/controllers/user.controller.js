import fs from "fs";
import { isValidObjectId } from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/User.model.js";
import Subscription from "../models/Subscription.model.js";
import Video from "../models/Video.model.js";
import Comment from "../models/Comment.model.js";
import Like from "../models/Like.model.js";
import Playlist from "../models/Playlist.model.js";
import Tweet from "../models/Tweet.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../services/cloudinary.service.js";
import {
  isFileExists,
  isTextExists,
  maxTextLengthValidation,
} from "../validations/common.validation.js";
import {
  emailValidation,
  nameValidation,
} from "../validations/auth.validation.js";

/**
 * Checks whether the requested username is available.
 *
 * @param {object} req - Express request containing the username path parameter.
 * @param {object} res - Express response used to return availability.
 * @returns {Promise<object>} Sends a 200 response with an availability flag.
 * @throws {ApiError} When the username fails validation.
 */
export const checkUsername = asyncHandler(async (req, res) => {
  const { username } = req.params;

  isTextExists(username, "username");

  const existingUser = await User.exists({
    username: username.trim().toLowerCase(),
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { available: !existingUser },
        existingUser ? "username is already taken" : "username is available"
      )
    );
});

/**
 * Returns a channel profile and its subscription statistics.
 *
 * @param {object} req - Express request with the channel username and optional user.
 * @param {object} res - Express response used to return channel details.
 * @returns {Promise<object>} Sends a 200 response with channel and subscription data.
 * @throws {ApiError} When the username is invalid or no channel exists.
 */
export const getUserChannel = asyncHandler(async (req, res) => {
  const { username } = req.params;

  isTextExists(username);

  const channelIdentifier = username.trim();
  const channel = await User.findOne(
    isValidObjectId(channelIdentifier)
      ? { _id: channelIdentifier }
      : { username: channelIdentifier.toLowerCase() }
  ).select("-email -watchHistory -__v");

  if (!channel) {
    throw new ApiError(404, "channel not found");
  }

  const [subscribersCount, subscribedCount, isSubscribed] = await Promise.all([
    Subscription.countDocuments({ channel: channel._id }),
    Subscription.countDocuments({ subscriber: channel._id }),
    req.user?._id
      ? Subscription.exists({
          channel: channel._id,
          subscriber: req.user._id,
        })
      : false,
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        channel,
        subscribersCount,
        subscribedCount,
        isSubscribed: !!isSubscribed,
      },
      "channel fetched successfully"
    )
  );
});

/**
 * Returns the authenticated user's profile document.
 *
 * @param {object} req - Authenticated Express request.
 * @param {object} res - Express response used to return the current user.
 * @returns {Promise<object>} Sends a 200 response containing the user.
 */
export const getMe = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "getMe fetched successfully"));
});

/**
 * Updates the authenticated user's name and email address.
 *
 * @param {object} req - Authenticated request containing the new name and email.
 * @param {object} res - Express response used to return the updated user.
 * @returns {Promise<object>} Sends a 200 response containing the updated user.
 * @throws {ApiError} When the name or email is invalid or already in use.
 */
export const updateAccountDetails = asyncHandler(async (req, res) => {
  const { name, email, description } = req.body;

  nameValidation(name);
  await emailValidation(email);
  maxTextLengthValidation(description, "description", 500);

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const emailExists = await User.findOne({
    email: normalizedEmail,
    _id: { $ne: req.user._id },
  }).select("_id");

  if (emailExists) {
    throw new ApiError(409, "account already exists with this email");
  }

  const accountUpdate = {
    name: normalizedName,
    email: normalizedEmail,
  };
  if (description !== undefined) {
    accountUpdate.description = description?.trim() || "";
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: accountUpdate,
    },
    {
      runValidators: true,
      returnDocument: "after",
    }
  ).select("-__v");

  return res
    .status(200)
    .json(new ApiResponse(200, user, "user details updated successfully"));
});

/**
 * Uploads a replacement avatar and updates the authenticated user's profile.
 *
 * @param {object} req - Authenticated request containing an uploaded avatar.
 * @param {object} res - Express response used to return the updated user.
 * @returns {Promise<object>} Sends a 200 response containing the updated user.
 * @throws {ApiError} When the avatar is missing or its upload fails.
 */
export const changeAvatar = asyncHandler(async (req, res) => {
  let avatarPath, avatar;

  try {
    avatarPath = req.file?.path;

    isFileExists(avatarPath, "avatar");

    avatar = await uploadOnCloudinary(avatarPath, "image");

    if (!avatar) {
      throw new ApiError(500, "failed to upload avatar");
    }

    let user;
    user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          avatar: {
            secureUrl: avatar.secure_url,
            publicId: avatar.public_id,
          },
        },
      },
      {
        runValidators: true,
        returnDocument: "after",
      }
    ).select("-__v");

    if (req.user.avatar?.publicId) {
      await deleteFromCloudinary(req.user.avatar.publicId, "image");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, user, "avatar changed successfully"));
  } catch (err) {
    if (avatarPath) {
      await fs.promises.rm(avatarPath, { force: true });
    }

    if (avatar) {
      await deleteFromCloudinary(avatar?.public_id, "image");
    }

    throw err;
  }
});

/**
 * Uploads a replacement cover image and updates the authenticated user's profile.
 *
 * @param {object} req - Authenticated request containing an uploaded cover image.
 * @param {object} res - Express response used to return the updated user.
 * @returns {Promise<object>} Sends a 200 response containing the updated user.
 * @throws {ApiError} When the image is missing or its upload fails.
 */
export const changeCoverImage = asyncHandler(async (req, res) => {
  let coverImagePath, coverImage;

  try {
    coverImagePath = req.file?.path;

    isFileExists(coverImagePath, "coverImage");

    coverImage = await uploadOnCloudinary(coverImagePath, "image");

    if (!coverImage) {
      throw new ApiError(500, "failed to upload coverImage");
    }

    let user;
    user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          coverImage: {
            secureUrl: coverImage.secure_url,
            publicId: coverImage.public_id,
          },
        },
      },
      {
        runValidators: true,
        returnDocument: "after",
      }
    ).select("-__v");

    if (req.user.coverImage?.publicId) {
      await deleteFromCloudinary(req.user.coverImage.publicId, "image");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, user, "coverImage changed successfully"));
  } catch (err) {
    if (coverImagePath) {
      await fs.promises.rm(coverImagePath, { force: true });
    }

    if (coverImage) {
      await deleteFromCloudinary(coverImage?.public_id, "image");
    }

    throw err;
  }
});

/**
 * Returns the authenticated user's watch history and video-owner details.
 *
 * @param {object} req - Authenticated Express request.
 * @param {object} res - Express response used to return the watch history.
 * @returns {Promise<object>} Sends a 200 response containing watched videos.
 */
export const getWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select("watchHistory")
    .populate({
      path: "watchHistory",
      match: { isPublished: true },
      populate: {
        path: "owner",
        select: "name username avatar",
      },
    });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        user.watchHistory.filter(Boolean),
        "watchHistory fetched successfully"
      )
    );
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const user = await User.findById(userId).select("avatar coverImage");

  if (!user) {
    throw new ApiError(404, "user not found");
  }

  // Get user's content
  const videos = await Video.find({ owner: userId }).select(
    "_id videoFile thumbnail"
  );

  const videoIds = videos.map(video => video._id);

  const comments = await Comment.find({
    $or: [
      { user: userId },
      ...(videoIds.length ? [{ video: { $in: videoIds } }] : []),
    ],
  }).select("_id");

  const commentIds = comments.map(comment => comment._id);

  const tweets = await Tweet.find({ owner: userId }).select("_id");
  const tweetIds = tweets.map(tweet => tweet._id);

  // Delete related likes
  const likeConditions = [{ likedBy: userId }];

  if (videoIds.length) {
    likeConditions.push({
      video: { $in: videoIds },
    });
  }

  if (commentIds.length) {
    likeConditions.push({
      comment: { $in: commentIds },
    });
  }

  if (tweetIds.length) {
    likeConditions.push({
      tweet: { $in: tweetIds },
    });
  }

  await Like.deleteMany({
    $or: likeConditions,
  });

  // Delete comments
  await Comment.deleteMany({
    $or: [
      { user: userId },
      ...(videoIds.length ? [{ video: { $in: videoIds } }] : []),
    ],
  });

  // Remove videos from other playlists
  if (videoIds.length) {
    await Playlist.updateMany(
      { videos: { $in: videoIds } },
      {
        $pull: {
          videos: { $in: videoIds },
        },
      }
    );
  }

  // Delete user's playlists
  await Playlist.deleteMany({
    owner: userId,
  });

  // Remove videos from watch histories
  if (videoIds.length) {
    await User.updateMany(
      { watchHistory: { $in: videoIds } },
      {
        $pull: {
          watchHistory: { $in: videoIds },
        },
      }
    );
  }

  // Delete videos and tweets
  await Video.deleteMany({
    owner: userId,
  });

  await Tweet.deleteMany({
    owner: userId,
  });

  // Delete subscriptions
  await Subscription.deleteMany({
    $or: [{ subscriber: userId }, { channel: userId }],
  });

  // Delete Cloudinary assets
  const cloudinaryTasks = [];

  if (user.avatar?.publicId) {
    cloudinaryTasks.push(deleteFromCloudinary(user.avatar.publicId, "image"));
  }

  if (user.coverImage?.publicId) {
    cloudinaryTasks.push(
      deleteFromCloudinary(user.coverImage.publicId, "image")
    );
  }

  for (const video of videos) {
    if (video.videoFile?.publicId) {
      cloudinaryTasks.push(
        deleteFromCloudinary(video.videoFile.publicId, "video")
      );
    }

    if (video.thumbnail?.publicId) {
      cloudinaryTasks.push(
        deleteFromCloudinary(video.thumbnail.publicId, "image")
      );
    }
  }

  const results = await Promise.allSettled(cloudinaryTasks);

  const failed = results.filter(result => result.status === "rejected");

  if (failed.length) {
    console.error(
      `Failed to delete ${failed.length} Cloudinary asset(s) for user ${userId}`
    );
  }

  // Delete user
  await User.findByIdAndDelete(userId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "account deleted successfully"));
});
