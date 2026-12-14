import { isValidObjectId } from "mongoose";
import Comment from "../models/Comment.model.js";
import Video from "../models/Video.model.js";
import Like from "../models/Like.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  hasAccess,
  isTextExists,
  maxTextLengthValidation,
  validatePagination,
} from "../validations/common.validation.js";

/**
 * Returns paginated comments for a video with public commenter details.
 *
 * @param {object} req - Express request with video ID, pagination query, and an optional user.
 * @param {object} res - Express response used to return the comment page.
 * @returns {Promise<void>} Sends a 200 response containing paginated comments.
 * @throws {ApiError} When the video ID is invalid, the video does not exist, or access is denied.
 */
export const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(404, "invalid videoId");
  }

  const video = await Video.findById(videoId).select("_id owner isPublished");

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  if (!video.isPublished) {
    hasAccess(video, req);
  }

  const { pageNumber, limitNumber } = validatePagination(page, limit);

  const comments = await Comment.aggregatePaginate(
    Comment.aggregate([
      { $match: { video: video._id } },
      { $sort: { createdAt: -1, _id: -1 } },
      { $project: { __v: 0 } },
    ]),
    {
      page: pageNumber,
      limit: limitNumber,
    }
  );

  const commentIds = comments.docs.map(({ _id }) => _id);
  const [populatedComments, likeStats] = await Promise.all([
    Comment.populate(comments.docs, {
      path: "user",
      select: "name username avatar",
    }),
    commentIds.length
      ? Like.aggregate([
          { $match: { comment: { $in: commentIds } } },
          {
            $group: {
              _id: "$comment",
              likeCount: { $sum: 1 },
              ...(req.user?._id
                ? {
                    isLiked: {
                      $max: {
                        $cond: [{ $eq: ["$likedBy", req.user._id] }, 1, 0],
                      },
                    },
                  }
                : {}),
            },
          },
        ])
      : [],
  ]);
  const likeStatsByCommentId = new Map(
    likeStats.map(stats => [stats._id.toString(), stats])
  );

  comments.docs = populatedComments.map(comment => {
    const stats = likeStatsByCommentId.get(comment._id.toString());

    return {
      ...comment,
      likeCount: stats?.likeCount || 0,
      isLiked: Boolean(stats?.isLiked),
    };
  });

  res
    .status(200)
    .json(new ApiResponse(200, comments, "comments fetched successfully"));
});

/**
 * Creates a comment on an existing video for the authenticated user.
 *
 * @param {object} req - Authenticated request with video ID and comment content.
 * @param {object} res - Express response used to return the created comment.
 * @returns {Promise<void>} Sends a 201 response containing the new comment.
 * @throws {ApiError} When the video or comment content is invalid.
 */
export const addComment = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { content } = req.body;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(404, "invalid videoId");
  }

  const video = await Video.findById(videoId).select("_id owner isPublished");

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  if (!video.isPublished) {
    hasAccess(video, req);
  }

  isTextExists(content, "comment");
  maxTextLengthValidation(content, "comment", 500);

  const comment = await Comment.create({
    content: content.trim(),
    video: videoId,
    user: req.user._id,
  });

  const populatedComment = await Comment.findById(comment._id)
    .populate("user", "name username avatar")
    .select("-__v");

  res
    .status(201)
    .json(new ApiResponse(201, populatedComment, "comment added successfully"));
});

/**
 * Updates a comment after verifying ownership and validating its content.
 *
 * @param {object} req - Authenticated request with comment ID and new content.
 * @param {object} res - Express response used to return the updated comment.
 * @returns {Promise<void>} Sends a 200 response containing the updated comment.
 * @throws {ApiError} When the comment is missing, invalid, or owned by another user.
 */
export const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(404, "invalid commentId");
  }

  const comment = await Comment.findById(commentId).select("-__v");

  if (!comment) {
    throw new ApiError(404, "comment not found");
  }

  const video = await Video.findById(comment.video).select(
    "_id owner isPublished"
  );

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  if (!video.isPublished) {
    hasAccess(video, req);
  }

  hasAccess(comment, req);
  isTextExists(content, "comment");
  maxTextLengthValidation(content, "comment", 500);

  comment.content = content.trim();
  await comment.save();

  const updatedComment = await Comment.findById(comment._id)
    .populate("user", "name username avatar")
    .select("-__v");

  res
    .status(200)
    .json(new ApiResponse(200, updatedComment, "comment updated successfully"));
});

/**
 * Deletes a comment after verifying that the authenticated user owns it.
 *
 * @param {object} req - Authenticated request containing the comment ID.
 * @param {object} res - Express response used to confirm deletion.
 * @returns {Promise<void>} Sends a 200 response after deletion.
 * @throws {ApiError} When the comment is missing, invalid, or owned by another user.
 */
export const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(404, "invalid commentId");
  }

  const comment = await Comment.findById(commentId).select("-__v");

  if (!comment) {
    throw new ApiError(404, "comment not found");
  }

  hasAccess(comment, req);
  await Promise.all([
    Comment.findByIdAndDelete(commentId),
    Like.deleteMany({ comment: commentId }),
  ]);

  res
    .status(200)
    .json(new ApiResponse(200, {}, "comment deleted successfully"));
});
