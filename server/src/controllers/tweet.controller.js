import { isValidObjectId } from "mongoose";
import Tweet from "../models/Tweet.model.js";
import Like from "../models/Like.model.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  hasAccess,
  isTextExists,
  maxTextLengthValidation,
} from "../validations/common.validation.js";

/**
 * Lists tweets belonging to the requested user, newest first.
 *
 * @param {object} req - Authenticated request containing the user ID parameter.
 * @param {object} res - Express response used to return the tweets.
 * @returns {Promise<object>} Sends a 200 response containing the user's tweets.
 * @throws {ApiError} When the user ID is invalid or the user does not exist.
 */
export const getUserTweets = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    throw new ApiError(404, "invalid userId");
  }

  const user = await User.findById(userId).select("_id");

  if (!user) {
    throw new ApiError(404, "user not found");
  }

  const tweets = await Tweet.find({ owner: userId })
    .sort({
      createdAt: -1,
    })
    .select("-__v");

  return res
    .status(200)
    .json(new ApiResponse(200, tweets, "user tweets fetched successfully"));
});

/**
 * Creates a tweet owned by the authenticated user.
 *
 * @param {object} req - Authenticated request containing tweet content.
 * @param {object} res - Express response used to return the created tweet.
 * @returns {Promise<object>} Sends a 201 response containing the new tweet.
 * @throws {ApiError} When content is missing or exceeds the supported length.
 */
export const createTweet = asyncHandler(async (req, res) => {
  const { content } = req.body;

  isTextExists(content, "tweet content");
  maxTextLengthValidation(content, "tweet content", 280);

  let tweet = await Tweet.create({
    content: content.trim(),
    owner: req.user._id,
  });

  tweet = tweet.toJSON();
  delete tweet.__v;

  return res
    .status(201)
    .json(new ApiResponse(201, tweet, "tweet created successfully"));
});

/**
 * Updates a tweet after verifying ownership and validating its content.
 *
 * @param {object} req - Authenticated request with tweet ID and replacement content.
 * @param {object} res - Express response used to return the updated tweet.
 * @returns {Promise<object>} Sends a 200 response containing the updated tweet.
 * @throws {ApiError} When the tweet is invalid, missing, or owned by another user.
 */
export const updateTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const { content } = req.body;

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(404, "invalid tweetId");
  }

  const tweet = await Tweet.findById(tweetId).select("-__v");

  if (!tweet) {
    throw new ApiError(404, "tweet not found");
  }

  hasAccess(tweet, req);

  isTextExists(content, "tweet content");
  maxTextLengthValidation(content, "tweet content", 280);

  tweet.content = content.trim();
  await tweet.save();

  return res
    .status(200)
    .json(new ApiResponse(200, tweet, "tweet updated successfully"));
});

/**
 * Deletes a tweet after verifying that the authenticated user owns it.
 *
 * @param {object} req - Authenticated request containing the tweet ID.
 * @param {object} res - Express response used to confirm deletion.
 * @returns {Promise<object>} Sends a 200 response after deletion.
 * @throws {ApiError} When the tweet is invalid, missing, or owned by another user.
 */
export const deleteTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(404, "invalid tweetId");
  }

  const tweet = await Tweet.findById(tweetId).select("-__v");

  if (!tweet) {
    throw new ApiError(404, "tweet not found");
  }

  hasAccess(tweet, req);

  await Promise.all([
    Tweet.findByIdAndDelete(tweetId),
    Like.deleteMany({ tweet: tweetId }),
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "tweet deleted successfully"));
});
