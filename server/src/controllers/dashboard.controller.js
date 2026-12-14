import Video from "../models/Video.model.js";
import Subscription from "../models/Subscription.model.js";
import Like from "../models/Like.model.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Calculates video, subscriber, like, and view totals for the current channel.
 *
 * @param {object} req - Authenticated request identifying the channel.
 * @param {object} res - Express response used to return the statistics.
 * @returns {Promise<void>} Sends a 200 response containing channel totals.
 */
export const getChannelStats = asyncHandler(async (req, res) => {
  const channelId = req.user._id;

  const userVideos = await Video.find({ owner: channelId }).select("_id");

  const [totalVideos, totalSubscribers, totalLikes, totalViewsResult] =
    await Promise.all([
      Video.countDocuments({ owner: channelId }),
      Subscription.countDocuments({ channel: channelId }),
      Like.countDocuments({
        video: { $in: userVideos.map(video => video._id) },
      }),
      Video.aggregate([
        { $match: { owner: channelId } },
        { $group: { _id: null, totalViews: { $sum: "$views" } } },
      ]),
    ]);

  const totalViews = totalViewsResult[0]?.totalViews ?? 0;

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { totalVideos, totalSubscribers, totalLikes, totalViews },
        "channel stats fetched successfully"
      )
    );
});

/**
 * Returns videos owned by the authenticated channel, newest first.
 *
 * @param {object} req - Authenticated request identifying the channel.
 * @param {object} res - Express response used to return channel videos.
 * @returns {Promise<void>} Sends a 200 response containing the video list.
 */
export const getChannelVideos = asyncHandler(async (req, res) => {
  const channelId = req.user._id;

  const videos = await Video.find({ owner: channelId })
    .sort({
      createdAt: -1,
    })
    .select("-__v");

  res
    .status(200)
    .json(new ApiResponse(200, videos, "channel videos fetched successfully"));
});
