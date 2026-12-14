import fs from "fs";
import { isValidObjectId, Types } from "mongoose";
import User from "../models/User.model.js";
import Like from "../models/Like.model.js";
import Video from "../models/Video.model.js";
import Playlist from "../models/Playlist.model.js";
import Comment from "../models/Comment.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../services/cloudinary.service.js";
import {
  hasAccess,
  isFileExists,
  isTextExists,
  maxTextLengthValidation,
} from "../validations/common.validation.js";
import { visibilityValidation } from "../validations/video.validation.js";

/**
 * Returns a paginated, sorted list of published videos.
 *
 * @param {object} req - Express request with pagination, sorting, and filter query parameters.
 * @param {object} res - Express response used to send the video page.
 * @returns {Promise<void>} Sends a 200 response containing paginated videos and public owner details.
 * @throws {ApiError} When pagination, sorting, or the optional user ID is invalid.
 */
export const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    query,
    sortBy = "createdAt",
    sortType = "desc",
    userId,
  } = req.query;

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

  const allowedSortFields = [
    "createdAt",
    "updatedAt",
    "views",
    "duration",
    "title",
  ];

  if (!allowedSortFields.includes(sortBy)) {
    throw new ApiError(
      422,
      `sortBy must be one of ${allowedSortFields.join(", ")}`
    );
  }

  if (!["asc", "desc"].includes(sortType)) {
    throw new ApiError(422, "sortType must be either asc or desc");
  }

  const match = {
    isPublished: true,
  };

  if (userId) {
    if (isValidObjectId(userId)) {
      match.owner = new Types.ObjectId(userId);
    } else {
      throw new ApiError(422, "invalid userId");
    }
  }

  if (query?.trim()) {
    const escapedQuery = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    match.title = {
      $regex: escapedQuery,
      $options: "i",
    };
  }

  const videos = await Video.aggregatePaginate(
    [
      { $match: match },
      {
        $sort: {
          [sortBy]: sortType === "asc" ? 1 : -1,
          _id: -1,
        },
      },
      // Enrich only the selected page with creator profile data.
      "__PREPAGINATE__",
      {
        $lookup: {
          from: User.collection.name,
          let: { ownerId: "$owner" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$_id", "$$ownerId"] },
              },
            },
            {
              $project: {
                name: 1,
                username: 1,
                avatar: 1,
              },
            },
          ],
          as: "owner",
        },
      },
      {
        $unwind: {
          path: "$owner",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $project: { __v: 0 } },
    ],
    {
      page: pageNumber,
      limit: limitNumber,
    }
  );

  res
    .status(200)
    .json(new ApiResponse(200, videos, "videos fetched successfully"));
});

/**
 * Retrieves a video by ID and restricts private videos to their owner.
 *
 * @param {object} req - Express request with the video ID and optional user.
 * @param {object} res - Express response used to return the video.
 * @returns {Promise<void>} Sends a 200 response containing the video.
 * @throws {ApiError} When the ID is invalid, the video is missing, or access is denied.
 */
export const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const video = await Video.findById(videoId).select("-__v");

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  if (!video.isPublished) {
    hasAccess(video, req);
  }

  const updatedVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      $inc: {
        views: 1,
      },
    },
    {
      returnDocument: "after",
    }
  )
    .populate("owner", "username name avatar")
    .select("-__v");

  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: {
        watchHistory: videoId,
      },
    }).select("-__v");

    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        watchHistory: {
          $each: [videoId],
          $position: 0,
          $slice: 50,
        },
      },
    }).select("-__v");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updatedVideo, "Video fetched successfully"));
});

/**
 * Uploads a video and thumbnail, then creates its video record.
 *
 * @param {object} req - Authenticated request with video metadata and uploaded files.
 * @param {object} res - Express response used to return the created video.
 * @returns {Promise<void>} Sends a 201 response containing the new video.
 * @throws {ApiError} When validation or either upload fails.
 */
export const publishVideo = asyncHandler(async (req, res) => {
  let thumbnailPath, videoFilePath, thumbnail, videoFile;

  try {
    thumbnailPath = req.files?.thumbnail?.[0]?.path;
    videoFilePath = req.files?.video?.[0]?.path;
    const { title, description, visibility } = req.body;

    isTextExists(title, "title");
    maxTextLengthValidation(title, "title", 100);
    maxTextLengthValidation(description, "description", 500);
    visibilityValidation(visibility);

    isFileExists(thumbnailPath, "thumbnail");
    isFileExists(videoFilePath, "videoFile");

    thumbnail = await uploadOnCloudinary(thumbnailPath, "image");
    if (!thumbnail) {
      throw new ApiError(500, "failed to upload thumbnail");
    }

    videoFile = await uploadOnCloudinary(videoFilePath, "video");
    if (!videoFile) {
      await deleteFromCloudinary(thumbnail.public_id, "image");
      throw new ApiError(500, "failed to upload videoFile");
    }

    let video;
    video = await Video.create({
      videoFile: {
        secureUrl: videoFile.secure_url,
        publicId: videoFile.public_id,
      },
      thumbnail: {
        secureUrl: thumbnail.secure_url,
        publicId: thumbnail.public_id,
      },
      owner: req.user._id,
      title: title.trim(),
      description: description?.trim() || "",
      duration: videoFile.duration,
      isPublished: visibility === "public" ? true : false,
    });

    video = video.toJSON();
    delete video.__v;

    res
      .status(201)
      .json(new ApiResponse(201, video, "video publish successfully"));
  } catch (err) {
    if (thumbnailPath) {
      await fs.promises.rm(thumbnailPath, { force: true });
    }
    if (videoFilePath) {
      await fs.promises.rm(videoFilePath, { force: true });
    }

    if (thumbnail) {
      await deleteFromCloudinary(thumbnail?.public_id, "image");
    }
    if (videoFile) {
      await deleteFromCloudinary(videoFile?.public_id, "video");
    }

    throw err;
  }
});

/**
 * Updates an owned video's metadata, visibility, or thumbnail.
 *
 * @param {object} req - Authenticated request with the video ID and update fields.
 * @param {object} res - Express response used to return the updated video.
 * @returns {Promise<void>} Sends a 200 response containing the updated video.
 * @throws {ApiError} When validation fails, no update is provided, or access is denied.
 */
export const updateVideo = asyncHandler(async (req, res) => {
  let thumbnailPath, thumbnail;

  try {
    thumbnailPath = req.file?.path;
    const { videoId } = req.params;
    const { title, description, visibility } = req.body;

    const isValidVideoId = isValidObjectId(videoId);
    if (!isValidVideoId) {
      throw new ApiError(404, "invalid videoId");
    }

    let video = await Video.findById(videoId).select("-__v");

    if (!video) {
      throw new ApiError(404, "video not found");
    }

    hasAccess(video, req);

    const update = {};

    if (title !== undefined) {
      isTextExists(title, "title");
      maxTextLengthValidation(title, "title", 100);
      update.title = title.trim();
    }

    if (description !== undefined) {
      maxTextLengthValidation(description, "description", 500);
      update.description = description?.trim() || "";
    }

    if (visibility !== undefined) {
      visibilityValidation(visibility);
      update.isPublished = visibility === "public" ? true : false;
    }

    const oldThumbnail = video.thumbnail;

    if (thumbnailPath) {
      thumbnail = await uploadOnCloudinary(thumbnailPath, "image");
      if (!thumbnail) {
        throw new ApiError(500, "failed to upload thumbnail");
      }

      update.thumbnail = {
        secureUrl: thumbnail.secure_url,
        publicId: thumbnail.public_id,
      };
    }

    if (Object.keys(update).length === 0) {
      throw new ApiError(400, "at least one field is required");
    }

    video = await Video.findByIdAndUpdate(
      videoId,
      {
        $set: update,
      },
      {
        runValidators: true,
        returnDocument: "after",
      }
    ).select("-__v");

    if (thumbnail && oldThumbnail?.publicId) {
      await deleteFromCloudinary(oldThumbnail.publicId, "image");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, video, "video details updated successfully"));
  } catch (err) {
    if (thumbnailPath) {
      await fs.promises.rm(thumbnailPath, { force: true });
    }

    if (thumbnail) {
      await deleteFromCloudinary(thumbnail.public_id, "image");
    }

    throw err;
  }
});

/**
 * Deletes a video owned by the authenticated user and its Cloudinary assets.
 *
 * @param {object} req - Authenticated request containing the video ID.
 * @param {object} res - Express response used to confirm deletion.
 * @returns {Promise<void>} Sends a 200 response after deletion.
 * @throws {ApiError} When the ID is invalid, the video is missing, or access is denied.
 */
export const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "invalid videoId");
  }

  const video = await Video.findById(videoId).select(
    "owner videoFile.publicId thumbnail.publicId"
  );

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  hasAccess(video, req);

  const comments = await Comment.find({ video: videoId }).select("_id").lean();

  const commentIds = comments.map(comment => comment._id);

  await Promise.all([
    Video.deleteOne({ _id: videoId }),

    Like.deleteMany({
      $or: [
        { video: videoId },
        ...(commentIds.length ? [{ comment: { $in: commentIds } }] : []),
      ],
    }),

    Comment.deleteMany({ video: videoId }),

    User.updateMany(
      { watchHistory: videoId },
      { $pull: { watchHistory: videoId } }
    ),

    Playlist.updateMany({ videos: videoId }, { $pull: { videos: videoId } }),
  ]);

  const cloudinaryResults = await Promise.allSettled([
    deleteFromCloudinary(video.thumbnail.publicId, "image"),
    deleteFromCloudinary(video.videoFile.publicId, "video"),
  ]);

  const failedDeletions = cloudinaryResults.filter(
    result => result.status === "rejected"
  );

  if (failedDeletions.length) {
    console.error(
      `Cloudinary cleanup failed for video ${videoId}`,
      failedDeletions.map(result => result.reason)
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "video deleted successfully"));
});
