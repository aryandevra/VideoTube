import { isValidObjectId } from "mongoose";
import Comment from "../models/Comment.model.js";
import Like from "../models/Like.model.js";
import Tweet from "../models/Tweet.model.js";
import Video from "../models/Video.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Lists published videos liked by the authenticated user, newest like first.
 *
 * @param {object} req - Authenticated Express request.
 * @param {object} res - Express response used to return liked videos.
 * @returns {Promise<object>} Sends a 200 response containing liked videos.
 */
export const getLikedVideos = asyncHandler(async (req, res) => {
  const likedVideos = await Like.find({ likedBy: req.user._id })
    .populate({
      path: "video",
      match: { isPublished: true },
      select: "-__v",
      populate: {
        path: "owner",
        select: "name username avatar",
      },
    })
    .sort({ createdAt: -1 })
    .select("-__v");

  const videos = likedVideos.filter(like => like.video).map(like => like.video);

  return res
    .status(200)
    .json(new ApiResponse(200, videos, "liked videos fetched successfully"));
});

/**
 * Toggles the authenticated user's like on a video.
 *
 * @param {object} req - Authenticated request containing the video ID.
 * @param {object} res - Express response used to return the like state and count.
 * @returns {Promise<object>} Sends a 200 or 201 response with the like state.
 * @throws {ApiError} When the video ID is invalid or the video does not exist.
 */
export const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(404, "invalid videoId");
  }

  const video = await Video.findById(videoId).select("_id");

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  const existingLike = await Like.findOne({
    video: videoId,
    likedBy: req.user._id,
  }).select("-__v");

  if (existingLike) {
    await Like.findByIdAndDelete(existingLike._id);

    const likeCount = await Like.countDocuments({ video: videoId });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { liked: false, likeCount },
          "video unliked successfully"
        )
      );
  }

  await Like.create({
    video: videoId,
    likedBy: req.user._id,
  });

  const likeCount = await Like.countDocuments({ video: videoId });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { liked: true, likeCount },
        "video liked successfully"
      )
    );
});

/**
 * Toggles the authenticated user's like on a comment.
 *
 * @param {object} req - Authenticated request containing the comment ID.
 * @param {object} res - Express response used to return the like state and count.
 * @returns {Promise<object>} Sends a 200 or 201 response with the like state.
 * @throws {ApiError} When the comment ID is invalid or the comment does not exist.
 */
export const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(404, "invalid commentId");
  }

  const comment = await Comment.findById(commentId).select("_id");

  if (!comment) {
    throw new ApiError(404, "comment not found");
  }

  const existingLike = await Like.findOne({
    comment: commentId,
    likedBy: req.user._id,
  }).select("-__v");

  if (existingLike) {
    await Like.findByIdAndDelete(existingLike._id);

    const likeCount = await Like.countDocuments({ comment: commentId });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { liked: false, likeCount },
          "comment unliked successfully"
        )
      );
  }

  await Like.create({
    comment: commentId,
    likedBy: req.user._id,
  });

  const likeCount = await Like.countDocuments({ comment: commentId });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { liked: true, likeCount },
        "comment liked successfully"
      )
    );
});

/**
 * Toggles the authenticated user's like on a tweet.
 *
 * @param {object} req - Authenticated request containing the tweet ID.
 * @param {object} res - Express response used to return the like state and count.
 * @returns {Promise<object>} Sends a 200 or 201 response with the like state.
 * @throws {ApiError} When the tweet ID is invalid or the tweet does not exist.
 */
export const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(404, "invalid tweetId");
  }

  const tweet = await Tweet.findById(tweetId).select("_id");

  if (!tweet) {
    throw new ApiError(404, "tweet not found");
  }

  const existingLike = await Like.findOne({
    tweet: tweetId,
    likedBy: req.user._id,
  }).select("-__v");

  if (existingLike) {
    await Like.findByIdAndDelete(existingLike._id);

    const likeCount = await Like.countDocuments({ tweet: tweetId });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { liked: false, likeCount },
          "tweet unliked successfully"
        )
      );
  }

  await Like.create({
    tweet: tweetId,
    likedBy: req.user._id,
  });

  const likeCount = await Like.countDocuments({ tweet: tweetId });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { liked: true, likeCount },
        "tweet liked successfully"
      )
    );
});
